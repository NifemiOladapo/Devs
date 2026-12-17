const CARD_COUNT = 6;

function BoardCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="h-36 animate-pulse bg-muted" />
      <div className="p-3">
        <div className="flex h-5 items-center">
          <div className="h-3.5 w-3/5 animate-pulse rounded bg-muted" />
        </div>
        <div className="mt-1 flex h-4 items-center">
          <div className="h-3 w-2/5 animate-pulse rounded bg-muted" />
        </div>
      </div>
    </div>
  );
}

export default function DashboardSkeleton() {
  return (
    <section aria-busy="true">
      <span className="sr-only" role="status">
        Loading boards
      </span>

      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Boards
        </h1>
        <div className="h-9 w-[104px] animate-pulse rounded-md bg-muted" />
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="h-10 w-60 animate-pulse rounded-lg bg-muted" />
        <div className="h-9.5 w-full animate-pulse rounded-md bg-muted sm:w-64" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: CARD_COUNT }, (_, i) => (
          <BoardCardSkeleton key={i} />
        ))}
      </div>
    </section>
  );
}
