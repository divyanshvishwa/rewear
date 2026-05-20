import { Skeleton } from './ui';

export function ListingCardSkeleton() {
  return (
    <div className="card overflow-hidden p-0">
      <Skeleton className="aspect-[4/5] w-full rounded-none" />
      <div className="p-3.5 space-y-2">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  );
}

export function ListingGridSkeleton({ n = 8 }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: n }).map((_, i) => <ListingCardSkeleton key={i} />)}
    </div>
  );
}
