import React from "react";

const ProductSkeletonLoader = ({ count = 1 }) => {
  const safeCount = Math.max(1, Math.min(24, Number(count) || 1));

  return (
    <>
      {Array.from({ length: safeCount }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex w-full flex-col justify-between rounded-2xl border border-emerald-100 bg-white p-3.5 shadow-sm motion-safe:animate-pulse"
        >
          <div>
            <div className="h-40 w-full rounded-xl bg-emerald-50" />

            <div className="mt-3.5 px-0.5">
              <div className="h-5 w-20 rounded-md bg-emerald-50" />
              <div className="mt-1.5 h-5 w-4/5 rounded-md bg-slate-100" />
              <div className="mt-1 h-3.5 w-16 rounded-md bg-slate-100" />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-emerald-50 px-0.5 pt-3">
            <div className="flex flex-col gap-1">
              <div className="h-5 w-20 rounded-md bg-emerald-50" />
              <div className="h-3 w-12 rounded-md bg-slate-100" />
            </div>

            <div className="h-9 w-20 rounded-xl border border-emerald-100 bg-emerald-50" />
          </div>
        </div>
      ))}
    </>
  );
};

export default React.memo(ProductSkeletonLoader);