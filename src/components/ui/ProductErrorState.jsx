const ProductErrorState = ({
  onRetry,
  isRetrying = false,
  badge = "Connection Error",
  title = "Oops! Something went wrong",
  errorMessage = "Failed to fetch products. Something went wrong on our end.",
  retryLabel = "Try Again",
}) => {
  return (
    <div
      role="alert"
      className="flex min-h-80 w-full flex-col items-center justify-center rounded-2xl border border-red-200/80 bg-linear-to-b from-white to-red-50/40 p-5 text-center shadow-sm sm:p-8"
    >
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600 ring-8 ring-red-50/60 sm:mb-5 sm:h-20 sm:w-20">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.75}
          stroke="currentColor"
          className="h-8 w-8 sm:h-10 sm:w-10"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
          />
        </svg>
      </div>

      <span className="mb-2.5 rounded-full bg-red-100 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-red-700">
        {badge}
      </span>

      <h3 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
        {title}
      </h3>

      <p className="mt-2 max-w-sm text-xs leading-6 text-slate-500 sm:text-sm">
        {errorMessage}
      </p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          className="mt-6 inline-flex  items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-600/20 transition-all duration-200 hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className={`h-4 w-4 ${isRetrying ? "animate-spin" : ""}`}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"
            />
          </svg>
          <span>{isRetrying ? "Retrying..." : retryLabel}</span>
        </button>
      )}
    </div>
  );
};

export default ProductErrorState;