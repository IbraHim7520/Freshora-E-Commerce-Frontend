import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { FaArrowRight, FaClock, FaFire } from "react-icons/fa";
import ProductCard from "../product/ProductCard";
import ProductSkeletonLoader from "../ui/ProductSkeletonLoader";
import ProductErrorState from "../ui/ProductErrorState";
import NoProductFound from "../ui/NoProductFound";

const INITIAL_TIME = {
  hours: 5,
  minutes: 45,
  seconds: 30,
};

const fetchDealsProduct = async ({ signal }) => {
  const response = await fetch(
    `${import.meta.env.VITE_API_BASE_URL}/product/deals-product`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      signal,
    }
  );

  const result = await response.json().catch(() => null);

  if (!response.ok || result?.success === false) {
    throw new Error(result?.message || "Failed to fetch deals products");
  }

  return Array.isArray(result?.data) ? result.data : [];
};

const formatDigit = (num) => {
  const safe = Math.max(0, Number.isFinite(Number(num)) ? Number(num) : 0);
  return String(safe).padStart(2, "0");
};

export default function DealsOfTheDay({ onAddToCart }) {
  const [timeLeft, setTimeLeft] = useState(INITIAL_TIME);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        }
        if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        }
        if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const {
    data: dealsProductList = [],
    isLoading: dealsProductLoading,
    isError: dealsProductError,
    error,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["deals-product"],
    queryFn: fetchDealsProduct,
    staleTime: 60_000,
    retry: 1,
  });

  const isExpired =
    timeLeft.hours === 0 && timeLeft.minutes === 0 && timeLeft.seconds === 0;

  return (
    <section className="space-y-4 rounded-2xl border border-rose-100 bg-linear-to-br from-rose-50/70 via-amber-50/40 to-slate-50 px-2.5 py-3.5 sm:space-y-5 sm:rounded-3xl sm:px-4 sm:py-5 md:px-5 lg:px-6">
      <div className="flex flex-col justify-between gap-2.5 border-b border-rose-100/80 pb-3 sm:flex-row sm:items-center sm:gap-4 sm:pb-4">
        <div>
          <div className="mb-0.5 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-rose-600">
            <FaFire
              className="h-3.5 w-3.5 animate-pulse text-rose-500"
              aria-hidden="true"
            />
            <span>Limited Quantity Offers</span>
          </div>

          <h2 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            Deals Of The Day
          </h2>
        </div>

        <div
          className="flex w-fit items-center gap-2 rounded-xl border border-rose-200/80 bg-white px-2.5 py-1.5 shadow-sm sm:px-3 sm:py-2"
          aria-live="polite"
        >
          <div className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-slate-600 sm:text-xs">
            <FaClock className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
            <span className="hidden sm:inline">
              {isExpired ? "Ended:" : "Ends In:"}
            </span>
          </div>

          <div className="flex items-center gap-1 font-mono text-xs font-bold text-slate-900 sm:text-sm">
            <span className="rounded bg-slate-900 px-1.5 py-0.5 text-white">
              {formatDigit(timeLeft.hours)}
            </span>
            <span aria-hidden="true">:</span>
            <span className="rounded bg-slate-900 px-1.5 py-0.5 text-white">
              {formatDigit(timeLeft.minutes)}
            </span>
            <span aria-hidden="true">:</span>
            <span className="rounded bg-rose-600 px-1.5 py-0.5 text-white">
              {formatDigit(timeLeft.seconds)}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 lg:gap-4">
        {dealsProductLoading ? (
          <ProductSkeletonLoader count={6} />
        ) : dealsProductError ? (
          <div className="col-span-full">
            <ProductErrorState
              onRetry={() => refetch()}
              isRetrying={isFetching}
              errorMessage={
                error?.message ||
                "Failed to fetch deals products. Something went wrong on our end."
              }
            />
          </div>
        ) : dealsProductList.length === 0 ? (
          <div className="col-span-full">
            <NoProductFound message="No flash deals available right now." />
          </div>
        ) : (
          dealsProductList.map((product) => (
            <ProductCard
              key={product._id || product.id}
              product={product}
              onAddToCart={onAddToCart}
            />
          ))
        )}
      </div>

      <div className="pt-0.5 text-center">
        <Link
          to="/shop?filter=deals"
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-100/50 hover:text-rose-700 sm:text-sm"
        >
          <span>See All Flash Deals</span>
          <FaArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}