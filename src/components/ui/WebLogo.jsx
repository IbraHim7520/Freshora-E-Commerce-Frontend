import { FaStore } from "react-icons/fa";
import { Link } from "react-router";

export default function WebLogo({
  primary = "Fresh",
  accent = "ora",
  tagline = "Fresh Everyday",
  to = "/",
}) {
  return (
    <Link
      to={to}
      aria-label={`${primary}${accent} home`}
      className="group inline-flex shrink-0 items-center gap-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 sm:gap-2.5"
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-linear-to-br from-emerald-500 to-emerald-700 shadow-sm transition-all duration-200 group-hover:scale-105 group-hover:shadow-md sm:h-9 sm:w-9">
        <FaStore
          className="text-sm text-white sm:text-base"
          aria-hidden="true"
        />
      </div>

      <div className="leading-none">
        <span className="block text-base font-extrabold tracking-tight text-slate-900 transition-colors group-hover:text-emerald-700 sm:text-lg">
          {primary}
          <span className="text-emerald-600">{accent}</span>
        </span>

        <span className="mt-0.5 block text-[8px] font-semibold uppercase tracking-widest text-emerald-700/80 sm:text-[9px]">
          {tagline}
        </span>
      </div>
    </Link>
  );
}