import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import {
  FaAppleAlt,
  FaCarrot,
  FaCoffee,
  FaDrumstickBite,
  FaFire,
} from "react-icons/fa";
import { FaBasketShopping } from "react-icons/fa6";

const CATEGORY_DESIGNS = [
  {
    id: "fresh-vegetables",
    name: "Fresh Vegetables",
    icon: FaCarrot,
    badgeBg:
      "bg-emerald-500/10 text-emerald-600 border-emerald-200/60 group-hover:bg-emerald-500 group-hover:text-white",
    cardHover: "hover:border-emerald-300 hover:shadow-emerald-500/10",
    textHover: "group-hover:text-emerald-600",
  },
  {
    id: "fruits",
    name: "Fresh Fruits",
    icon: FaAppleAlt,
    badgeBg:
      "bg-rose-500/10 text-rose-600 border-rose-200/60 group-hover:bg-rose-500 group-hover:text-white",
    cardHover: "hover:border-rose-300 hover:shadow-rose-500/10",
    textHover: "group-hover:text-rose-600",
  },
  {
    id: "meats",
    name: "Meat & Seafood",
    icon: FaDrumstickBite,
    badgeBg:
      "bg-amber-500/10 text-amber-600 border-amber-200/60 group-hover:bg-amber-500 group-hover:text-white",
    cardHover: "hover:border-amber-300 hover:shadow-amber-500/10",
    textHover: "group-hover:text-amber-600",
  },
  {
    id: "milk-dairy",
    name: "Milk & Dairy",
    icon: FaCoffee,
    badgeBg:
      "bg-sky-500/10 text-sky-600 border-sky-200/60 group-hover:bg-sky-500 group-hover:text-white",
    cardHover: "hover:border-sky-300 hover:shadow-sky-500/10",
    textHover: "group-hover:text-sky-600",
  },
  {
    id: "grocery",
    name: "Grocery Essentials",
    icon: FaBasketShopping,
    badgeBg:
      "bg-indigo-500/10 text-indigo-600 border-indigo-200/60 group-hover:bg-indigo-500 group-hover:text-white",
    cardHover: "hover:border-indigo-300 hover:shadow-indigo-500/10",
    textHover: "group-hover:text-indigo-600",
  },
];

const DEFAULT_DESIGN = {
  icon: FaBasketShopping,
  badgeBg:
    "bg-emerald-500/10 text-emerald-600 border-emerald-200/60 group-hover:bg-emerald-500 group-hover:text-white",
  cardHover: "hover:border-emerald-300 hover:shadow-emerald-500/10",
  textHover: "group-hover:text-emerald-600",
};

export default function PopularCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCategories = useCallback(async (signal) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/category/categories`,
        {
          method: "GET",
          signal,
        }
      );

      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.message || "Failed to fetch categories");
      }

      const apiCategories = Array.isArray(result.data)
        ? result.data
        : result.data?.categories || [];

      const activeCategories = apiCategories
        .filter(
          (category) =>
            (category.status || "ACTIVE").toUpperCase() === "ACTIVE"
        )
        .map((category) => {
          const categoryName = category.name?.trim().toLowerCase();
          const categorySlug = category.slug?.trim().toLowerCase();

          const design =
            CATEGORY_DESIGNS.find(
              (item) =>
                item.id === categorySlug ||
                item.id === categoryName ||
                item.name.toLowerCase() === categoryName
            ) || DEFAULT_DESIGN;

          const id = category._id || category.id;

          return {
            ...category,
            id,
            slug: category.slug || id,
            name: category.name,
            icon: design.icon,
            badgeBg: design.badgeBg,
            cardHover: design.cardHover,
            textHover: design.textHover,
          };
        });

      setCategories(activeCategories.slice(0, 5));
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error("Fetch categories error:", err);
        setError("Could not load categories right now.");
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchCategories(controller.signal);

    return () => controller.abort();
  }, [fetchCategories]);

  return (
    <section className="space-y-5 rounded-3xl border border-rose-100/70 bg-linear-to-br from-rose-50/60 via-amber-50/30 to-slate-50 p-5 sm:p-7">
      <div className="flex items-center justify-between border-b border-rose-100/80 pb-4">
        <div>
          <div className="mb-0.5 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-600">
            <FaFire
              className="h-3.5 w-3.5 animate-pulse text-rose-500"
              aria-hidden="true"
            />
            <span>Top Featured</span>
          </div>

          <h2 className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
            Popular Categories
          </h2>
        </div>

        <Link
          to="/shop"
          className="text-xs font-bold text-rose-600 transition-colors hover:text-rose-700 sm:text-sm"
        >
          View All →
        </Link>
      </div>

      {loading ? (
        <div
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 md:grid-cols-5"
          role="status"
          aria-label="Loading categories"
        >
          {Array.from({ length: 5 }, (_, index) => (
            <div
              key={index}
              aria-hidden="true"
              className="h-32 rounded-xl border border-slate-200/70 bg-white/70 motion-safe:animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="py-8 text-center">
          <p className="text-sm text-red-600">{error}</p>
          <button
            type="button"
            onClick={() => fetchCategories()}
            className="mt-3 cursor-pointer rounded-lg bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700"
          >
            Try Again
          </button>
        </div>
      ) : categories.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">
          No categories available right now.
        </p>
      ) : (
        <div className="grid grid-cols-2 items-stretch justify-center gap-3 sm:grid-cols-3 sm:gap-5 md:grid-cols-5">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <Link
                key={category.id}
                to={`/shop/${category.id}/${category.slug}`}
                className={`group relative flex w-full cursor-pointer flex-col items-center justify-between overflow-hidden rounded-xl border border-slate-200/70 bg-white/90 p-3 text-center shadow-sm backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-4 ${category.cardHover}`}
              >
                <div className="absolute left-1/2 top-0 h-0.5 w-0 -translate-x-1/2 rounded-full bg-slate-400/30 transition-all duration-300 group-hover:w-1/2" />

                <div
                  className={`mb-2 flex h-11 w-11 items-center justify-center rounded-full border shadow-sm transition-all duration-300 group-hover:scale-110 sm:h-12 sm:w-12 ${category.badgeBg}`}
                >
                  <Icon
                    className="h-5 w-5 transition-transform duration-300 group-hover:rotate-6"
                    aria-hidden="true"
                  />
                </div>

                <h3
                  className={`mb-2 line-clamp-2 px-0.5 text-xs font-bold leading-tight tracking-tight text-slate-800 transition-colors sm:text-sm ${category.textHover}`}
                >
                  {category.name}
                </h3>

                <span className="rounded-full border border-slate-100 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-400 transition-colors group-hover:bg-slate-100 group-hover:text-slate-700">
                  Explore →
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}