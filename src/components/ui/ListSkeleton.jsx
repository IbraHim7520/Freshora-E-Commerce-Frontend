function ListSkeleton({ count = 5 }) {
  const safeCount = Math.max(1, Math.min(20, Number(count) || 5));

  return (
    <div className="space-y-3" role="status" aria-label="Loading items">
      {Array.from({ length: safeCount }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white/80 p-4 dark:border-gray-700 dark:bg-gray-900/60 motion-safe:animate-pulse"
        >
          <div className="h-14 w-14 shrink-0 rounded-lg bg-gray-200 dark:bg-gray-700" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 rounded bg-gray-200 dark:bg-gray-700" />
            <div className="h-3 w-2/3 rounded bg-gray-200 dark:bg-gray-700" />
          </div>
          <div className="h-8 w-16 shrink-0 rounded-lg bg-gray-200 dark:bg-gray-700" />
        </div>
      ))}
    </div>
  );
}

export default ListSkeleton;