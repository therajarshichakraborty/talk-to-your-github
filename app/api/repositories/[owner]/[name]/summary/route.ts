import { generateText } from "ai";
import { headers } from "next/headers";
import { chatModel } from "@/features/chat/openai";
import { auth } from "@/lib/auth";
import { githubGet, repoPath, toErrorMessage } from "@/lib/github/client";
import {
  buildSummaryPrompt,
  findSummary,
  saveSummary,
  SUMMARY_SYSTEM_PROMPT,
} from "@/lib/summaries";
import { getCommits } from "@/lib/tools/get-commits";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RawRepo {
  full_name: string;
  description: string | null;
  language: string | null;
}

async function fetchReadme(userId: string, owner: string, name: string) {
  try {
    const data = await githubGet<{ content: string; encoding: string }>(
      { userId },
      repoPath(owner, name, "/readme"),
    );
    return Buffer.from(data.content, data.encoding as BufferEncoding).toString(
      "utf-8",
    );
  } catch {
    return null;
  }
}

// Coalesce concurrent generations for the same repo (e.g. double mounts).
const inFlight = new Map<string, Promise<string | null>>();

async function generate(userId: string, owner: string, name: string) {
  const [repo, commits, readme] = await Promise.all([
    githubGet<RawRepo>({ userId }, repoPath(owner, name)),
    getCommits({ userId, owner, repo: name, perPage: 5 }),
    fetchReadme(userId, owner, name),
  ]);

  const { text } = await generateText({
    model: chatModel,
    system: SUMMARY_SYSTEM_PROMPT,
    prompt: buildSummaryPrompt({
      fullName: repo.full_name,
      description: repo.description,
      language: repo.language,
      commits: commits.commits.map((c) => c.message),
      readme,
    }),
    maxTokens: 220,
    temperature: 0.3,
  });

  const summary = text.trim();
  if (!summary) return null;
  await saveSummary({ userId, owner, name }, summary);
  return summary;
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ owner: string; name: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { owner, name } = await params;
  const userId = session.user.id;

  const stored = await findSummary({ userId, owner, name });
  if (stored?.summary) {
    return Response.json({
      summary: stored.summary,
      generatedAt: stored.generatedAt?.toISOString() ?? null,
    });
  }

  const key = `${userId}:${owner}/${name}`.toLowerCase();
  let job = inFlight.get(key);
  if (!job) {
    job = generate(userId, owner, name).finally(() => inFlight.delete(key));
    inFlight.set(key, job);
  }

  try {
    const summary = await job;
    return Response.json({
      summary,
      generatedAt: summary ? new Date().toISOString() : null,
    });
  } catch (error) {
    console.error(`[repo] summary failed for ${owner}/${name}`, error);
    return Response.json({ error: toErrorMessage(error) }, { status: 502 });
  }
}
