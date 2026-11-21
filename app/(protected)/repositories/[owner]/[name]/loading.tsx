import { Skeleton } from "@/components/ui/skeleton";
import { AppShell } from "@/components/workspace/app-shell";
import { RepositorySkeleton } from "@/components/workspace/page-skeletons";

export default function RepositoryLoading() {
  return (
    <AppShell
      contentClassName='overflow-hidden'
      title={
        <span className='flex items-center gap-1.5 text-sm'>
          <span className='text-muted-foreground'>Repositories</span>
          <span className='text-muted-foreground'>/</span>
          <Skeleton className='h-4 w-28' />
        </span>
      }
    >
      <RepositorySkeleton />
    </AppShell>
  );
}
