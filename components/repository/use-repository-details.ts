"use client";

import { useCallback, useEffect, useState } from "react";
import type { Commit, Issue, PullRequest } from "@/lib/github/types";

export interface RepositoryDetails {
  repo: {
    owner: string;
    name: string;
    fullName: string;
    description: string;
    defaultBranch: string;
    language: string | null;
    isPrivate: boolean;
    htmlUrl: string;
    pushedAt: string | null;
    topics: string[];
  };
  stats: {
    stars: number;
    forks: number;
    branches: number;
    openPullRequests: number;
    openIssues: number;
  };
  summary: string | null;
  summaryGeneratedAt: string | null;
  commits: Commit[];
  pullRequests: PullRequest[];
  issues: Issue[];
  branches: string[];
  readme: string | null;
  activity: Array<{
    id: string;
    type: string;
    title: string | null;
    description: string | null;
    occurredAt: string;
  }>;
}

const DETAILS_TTL_MS = 60 * 1000;

interface CacheEntry {
  at: number;
  data?: RepositoryDetails;
  promise?: Promise<RepositoryDetails>;
}

// Module-level cache survives client navigations, so revisiting a repo (or
// opening one that was prefetched on hover) renders instantly.
const detailsCache = new Map<string, CacheEntry>();
const cacheKey = (owner: string, name: string) =>
  `${owner}/${name}`.toLowerCase();

const detailsUrl = (owner: string, name: string) =>
  `/api/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`;

async function fetchDetails(
  owner: string,
  name: string,
): Promise<RepositoryDetails> {
  const res = await fetch(detailsUrl(owner, name), { cache: "no-store" });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error ?? "Could not load repository.");
  return body as RepositoryDetails;
}

function loadDetails(owner: string, name: string, force = false) {
  const key = cacheKey(owner, name);
  const entry = detailsCache.get(key);
  if (entry?.promise) return entry.promise;
  if (!force && entry?.data && Date.now() - entry.at < DETAILS_TTL_MS) {
    return Promise.resolve(entry.data);
  }

  const promise: Promise<RepositoryDetails> = fetchDetails(owner, name).then(
    (data) => {
      detailsCache.set(key, { at: Date.now(), data });
      return data;
    },
    (err) => {
      const current = detailsCache.get(key);
      if (current?.promise === promise) {
        detailsCache.set(key, { at: current.at, data: current.data });
      }
      throw err;
    },
  );
  detailsCache.set(key, { at: entry?.at ?? 0, data: entry?.data, promise });
  return promise;
}

/** Warm the cache, e.g. when the user hovers a repository link. */
export function prefetchRepositoryDetails(owner: string, name: string) {
  loadDetails(owner, name).catch(() => {});
}

export function useRepositoryDetails(owner: string, name: string) {
  // Render cached data immediately (stale-while-revalidate).
  const [data, setData] = useState<RepositoryDetails | null>(
    () => detailsCache.get(cacheKey(owner, name))?.data ?? null,
  );
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    loadDetails(owner, name)
      .then((d) => active && setData(d))
      .catch((err: Error) => active && setError(err.message))
      .finally(() => active && setIsLoading(false));
    return () => {
      active = false;
    };
  }, [owner, name]);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setData(await loadDetails(owner, name, true));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsLoading(false);
    }
  }, [owner, name]);

  return { data, error, isLoading, reload };
}

interface SummaryResult {
  summary: string | null;
  generatedAt: string | null;
}

const summaryRequests = new Map<string, Promise<SummaryResult>>();

function requestSummary(owner: string, name: string): Promise<SummaryResult> {
  const key = cacheKey(owner, name);
  const existing = summaryRequests.get(key);
  if (existing) return existing;

  const request = fetch(`${detailsUrl(owner, name)}/summary`, {
    cache: "no-store",
  })
    .then(async (res) => {
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? "Summary failed.");
      const entry = detailsCache.get(key);
      if (entry?.data && body.summary) {
        entry.data = {
          ...entry.data,
          summary: body.summary,
          summaryGeneratedAt: body.generatedAt,
        };
      }
      return body as SummaryResult;
    })
    .finally(() => summaryRequests.delete(key));
  summaryRequests.set(key, request);
  return request;
}

/**
 * Uses the stored summary from the details payload when present; otherwise
 * generates one in the background so the page never waits on the LLM.
 */
export function useRepositorySummary(
  owner: string,
  name: string,
  details: RepositoryDetails | null,
) {
  const key = cacheKey(owner, name);
  const [generated, setGenerated] = useState<
    (SummaryResult & { key: string }) | null
  >(null);
  const needsGeneration = Boolean(details && !details.summary);

  useEffect(() => {
    if (!needsGeneration) return;
    let active = true;
    requestSummary(owner, name)
      .then((body) => active && setGenerated({ key, ...body }))
      .catch(
        () => active && setGenerated({ key, summary: null, generatedAt: null }),
      );
    return () => {
      active = false;
    };
  }, [key, owner, name, needsGeneration]);

  if (details?.summary) {
    return {
      summary: details.summary,
      generatedAt: details.summaryGeneratedAt,
      isGenerating: false,
    };
  }
  const mine = generated?.key === key ? generated : null;
  return {
    summary: mine?.summary ?? null,
    generatedAt: mine?.generatedAt ?? null,
    isGenerating: needsGeneration && !mine,
  };
}
