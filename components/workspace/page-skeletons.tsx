import { Skeleton } from "@/components/ui/skeleton";

function StatTileSkeleton() {
  return (
    <div className='flex flex-col gap-4 rounded-xl border bg-card p-5'>
      <div className='flex items-center justify-between'>
        <Skeleton className='h-4 w-24' />
        <Skeleton className='size-8 rounded-lg' />
      </div>
      <div className='space-y-2'>
        <Skeleton className='h-8 w-20' />
        <Skeleton className='h-3.5 w-28' />
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className='mx-auto w-full max-w-7xl space-y-6 p-4 md:p-8' aria-busy='true'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
        <div className='space-y-2'>
          <Skeleton className='h-7 w-56' />
          <Skeleton className='h-4 w-72' />
        </div>
        <Skeleton className='h-9 w-40' />
      </div>
      <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
        {Array.from({ length: 4 }, (_, i) => (
          <StatTileSkeleton key={i} />
        ))}
      </div>
      <div className='grid gap-4 lg:grid-cols-[1fr_1.4fr]'>
        <Skeleton className='h-72 rounded-xl' />
        <Skeleton className='h-72 rounded-xl' />
      </div>
      <Skeleton className='h-96 rounded-xl' />
    </div>
  );
}

export function RepositorySkeleton() {
  return (
    <div className='flex h-full flex-col' aria-busy='true'>
      <div className='border-b'>
        <div className='mx-auto w-full max-w-7xl space-y-3 px-4 pt-6 md:px-8'>
          <Skeleton className='h-7 w-64' />
          <Skeleton className='h-4 w-96 max-w-full' />
          <div className='flex gap-2'>
            <Skeleton className='h-5 w-16 rounded-full' />
            <Skeleton className='h-5 w-20 rounded-full' />
            <Skeleton className='h-5 w-14 rounded-full' />
          </div>
          <div className='flex gap-6 pb-3 pt-4'>
            <Skeleton className='h-4 w-16' />
            <Skeleton className='h-4 w-16' />
            <Skeleton className='h-4 w-16' />
          </div>
        </div>
      </div>
      <div className='mx-auto w-full max-w-7xl space-y-6 p-4 md:p-8'>
        <div className='grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5'>
          {Array.from({ length: 5 }, (_, i) => (
            <StatTileSkeleton key={i} />
          ))}
        </div>
        <div className='grid gap-6 lg:grid-cols-2'>
          <Skeleton className='h-64 rounded-xl' />
          <Skeleton className='h-64 rounded-xl' />
        </div>
      </div>
    </div>
  );
}

export function ChatSkeleton() {
  return (
    <div className='flex h-full flex-col' aria-busy='true'>
      <div className='flex flex-1 flex-col items-center gap-3 pt-[10vh]'>
        <Skeleton className='size-12 rounded-xl' />
        <Skeleton className='h-6 w-64' />
        <Skeleton className='h-4 w-80 max-w-full' />
        <div className='mt-6 grid w-full max-w-2xl gap-2 px-4 sm:grid-cols-2'>
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className='h-14 rounded-xl' />
          ))}
        </div>
      </div>
      <div className='mx-auto w-full max-w-3xl p-4'>
        <Skeleton className='h-24 rounded-2xl' />
      </div>
    </div>
  );
}
