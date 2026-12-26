import { Link } from "react-router";
import { FaBoxOpen, FaArrowLeft, FaSearch } from "react-icons/fa";

const NoProductFoundPage = ({
  title = "Oops! Nothing to show",
  message = "No products found.",
  description = "Try exploring another category to discover fresh products for your everyday needs.",
  showButton = true,
  buttonLabel = "Back to Shop",
  buttonTo = "/shop",
}) => {
  return (
    <div className="flex min-h-80 w-full items-center justify-center rounded-2xl border border-emerald-100 bg-linear-to-b from-white to-emerald-50/50 p-5 shadow-sm sm:p-8">
      <div className="flex max-w-md flex-col items-center text-center">
        <div className="relative mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 ring-8 ring-emerald-50/60 sm:mb-6 sm:h-24 sm:w-24">
          <FaBoxOpen
            className="text-4xl text-emerald-600 sm:text-5xl"
            aria-hidden="true"
          />

          <div className="absolute -right-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full border-4 border-white bg-emerald-100 text-emerald-700 sm:h-9 sm:w-9">
            <FaSearch className="text-xs" aria-hidden="true" />
          </div>
        </div>

        <span className="mb-3 rounded-full bg-emerald-100 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-emerald-700">
          Nothing here yet
        </span>

        <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
          {title}
        </h2>

        <p className="mt-2 max-w-sm text-xs leading-6 text-slate-500 sm:text-sm">
          {message} {description}
        </p>

        {showButton && (
          <Link
            to={buttonTo}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-emerald-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-xl active:translate-y-0 sm:text-sm"
          >
            <FaArrowLeft className="text-xs" aria-hidden="true" />
            <span>{buttonLabel}</span>
          </Link>
        )}

        <div className="mt-6 flex items-center gap-2 text-xs text-slate-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span>Fresh choices are just a click away</span>
        </div>
      </div>
    </div>
  );
};

export default NoProductFoundPage;