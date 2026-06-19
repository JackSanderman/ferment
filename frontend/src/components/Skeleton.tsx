'use client';

export function ShelfSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex flex-col items-center">
          <div className="h-40 w-24 animate-pulse rounded-[24px] rounded-t-xl bg-cellar-700/60" />
          <div className="mt-3 h-3 w-20 animate-pulse rounded bg-cellar-700/60" />
          <div className="mt-2 h-3 w-14 animate-pulse rounded bg-cellar-700/40" />
        </div>
      ))}
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[320px_1fr]">
      <div className="mx-auto h-80 w-60 animate-pulse rounded-[28px] rounded-t-2xl bg-cellar-700/50" />
      <div className="space-y-4">
        <div className="h-4 w-32 animate-pulse rounded bg-cellar-700/60" />
        <div className="h-10 w-3/4 animate-pulse rounded bg-cellar-700/60" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-cellar-700/40" />
        <div className="h-24 w-full animate-pulse rounded-xl bg-cellar-700/40" />
      </div>
    </div>
  );
}
