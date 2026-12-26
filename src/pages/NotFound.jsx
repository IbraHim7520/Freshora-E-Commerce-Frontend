import { Link } from "react-router";
import { motion } from "framer-motion";
import { FaHome, FaSearch, FaShoppingBag } from "react-icons/fa";

export default function NotFound() {
  return (
    <div className="flex min-h-[80vh] w-full flex-col items-center justify-center bg-emerald-50/25 px-3 py-10 text-center sm:px-6 sm:py-12">
      <div className="flex w-full max-w-lg flex-col items-center rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm sm:rounded-3xl sm:p-10">
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="relative mb-5 sm:mb-6"
        >
          <div
            aria-hidden="true"
            className="select-none text-7xl font-extrabold leading-none text-emerald-100 sm:text-8xl md:text-9xl"
          >
            404
          </div>

          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center"
          >
            <span className="animate-bounce text-4xl sm:text-5xl md:text-6xl">
              🥬
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="max-w-md space-y-2.5 sm:space-y-3"
        >
          <span className="inline-block rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 sm:text-xs">
            Page Not Found
          </span>

          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl md:text-4xl">
            Oops! Cannot Reach This Page
          </h1>

          <p className="text-xs leading-relaxed text-slate-500 sm:text-sm md:text-base">
            The page you&apos;re trying to access may have been removed or the
            URL you entered is invalid.
          </p>
        </motion.div>

        <motion.div
          initial={{ y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.2 }}
          className="mt-7 flex w-full flex-col items-stretch justify-center gap-3 sm:mt-8 sm:w-auto sm:flex-row sm:items-center"
        >
          <Link
            to="/"
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white shadow-sm transition-all hover:bg-emerald-700 hover:shadow-md active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 sm:text-sm"
          >
            <FaHome className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Back To Home</span>
          </Link>

          <Link
            to="/shop"
            className="flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-5 py-3 text-xs font-bold text-emerald-800 transition-all hover:border-emerald-300 hover:bg-emerald-100/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 sm:text-sm"
          >
            <FaShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Shop Catalog</span>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.3 }}
          className="mt-8 flex w-full items-center justify-center gap-1.5 border-t border-emerald-50 pt-5 text-xs text-slate-400 sm:mt-10"
        >
          <FaSearch
            className="h-3.5 w-3.5 shrink-0 text-emerald-600"
            aria-hidden="true"
          />
          <span>Try searching for items in our navbar search bar above</span>
        </motion.div>
      </div>
    </div>
  );
}