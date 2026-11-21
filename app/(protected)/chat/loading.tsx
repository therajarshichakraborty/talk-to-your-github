import { AppShell } from "@/components/workspace/app-shell";
import { ChatSkeleton } from "@/components/workspace/page-skeletons";

export default function ChatLoading() {
  return (
    <AppShell title='Assistant · All repositories' contentClassName='overflow-hidden'>
      <ChatSkeleton />
    </AppShell>
  );
}
