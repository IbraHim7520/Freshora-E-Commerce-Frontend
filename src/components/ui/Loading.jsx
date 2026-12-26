import { FaBasketShopping, FaLeaf } from "react-icons/fa6";
import { motion } from "framer-motion";

const LoadingPage = ({ message = "Preparing something fresh" }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen w-full items-center justify-center bg-linear-to-br from-emerald-50 via-white to-teal-50 px-4 py-8 sm:px-6"
    >
      <div className="w-full max-w-md text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.75 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45 }}
          className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center sm:mb-8 sm:h-28 sm:w-28"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full border-2 border-dashed border-emerald-200"
          />

          <motion.div
            animate={{ y: [0, -7, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="relative flex h-16 w-16 items-center justify-center rounded-3xl bg-linear-to-br from-emerald-500 to-teal-600 text-white shadow-xl shadow-emerald-500/25 sm:h-20 sm:w-20"
          >
            <FaBasketShopping className="text-2xl sm:text-3xl" aria-hidden="true" />

            <motion.span
              animate={{ rotate: [0, 15, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border-4 border-white bg-amber-400 text-emerald-900 sm:h-8 sm:w-8"
            >
              <FaLeaf className="text-xs" aria-hidden="true" />
            </motion.span>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.45 }}
        >
          <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl md:text-4xl">
            Fresh<span className="text-emerald-600">ora</span>
          </h1>

          <p className="mt-2 text-xs font-medium text-slate-500 sm:mt-3 sm:text-sm md:text-base">
            Freshness is on its way to you
          </p>
        </motion.div>

        <div className="mx-auto mt-7 w-full max-w-xs sm:mt-9">
          <div className="mb-3 flex items-center justify-center gap-2">
            <motion.span
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              className="h-2 w-2 shrink-0 rounded-full bg-emerald-500"
            />

            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700 sm:text-xs sm:tracking-[0.2em]">
              {message}
            </p>
          </div>

          <div className="h-1.5 overflow-hidden rounded-full bg-emerald-100">
            <motion.div
              animate={{ x: ["-100%", "250%"] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              className="h-full w-2/5 rounded-full bg-linear-to-r from-emerald-400 to-teal-600"
            />
          </div>
        </div>

        <motion.p
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          className="mt-6 text-xs text-slate-400 sm:mt-8"
        >
          Bringing goodness to your doorstep
        </motion.p>

        <div className="mt-6 flex justify-center gap-2 sm:mt-8">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-200" />
          <span className="h-1.5 w-5 rounded-full bg-emerald-500" />
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-200" />
        </div>
      </div>
    </div>
  );
};

export default LoadingPage;