"use client";

import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  const [isRetrying, startTransition] = useTransition();

  useEffect(() => {
    console.error("Dashboard failed to load:", error);
  }, [error]);

  const retry = () => {
    startTransition(() => {
      router.refresh(); // re-run the server component (and the query)
      reset(); // then clear the error boundary
    });
  };

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <div
        role="alert"
        className="rounded-xl border border-dashed border-border py-16 text-center"
      >
        <p className="text-sm font-medium text-foreground">
          Couldn&apos;t load your boards
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Something went wrong on our end. Try again in a moment.
        </p>
        <button
          onClick={retry}
          disabled={isRetrying}
          className="mt-4 rounded-md bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
        >
          {isRetrying ? "Retrying…" : "Try again"}
        </button>
      </div>
    </main>
  );
}