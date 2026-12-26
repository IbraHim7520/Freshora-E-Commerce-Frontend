import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import ProductSkeletonLoader from "../components/ui/ProductSkeletonLoader";
import ProductErrorState from "../components/ui/ProductErrorState";
import NoProductFoundPage from "../components/ui/NoProductFound";
import ProductCard from "../components/product/ProductCard";

const PAGE_LIMIT = 15;

const getEffectivePrice = (product) => {
  const regular = Number(product?.regularPrice) || 0;
  const discount = Math.min(100, Math.max(0, Number(product?.discount) || 0));
  return regular - (regular * discount) / 100;
};

const fetchAllProducts = async ({ page, limit, signal }) => {
  const response = await fetch(
    `${import.meta.env.VITE_API_BASE_URL}/product/get-all-products?page=${page}&limit=${limit}`,
    { signal }
  );

  const result = await response.json().catch(() => null);

  if (!response.ok || result?.success === false) {
    throw new Error(result?.message || "Failed to fetch products");
  }

  return result;
};

export default function AllProductsPage() {
  const [page, setPage] = useState(1);
  const outletContext = useOutletContext() || {};
  const sortBy = outletContext.sortBy || "featured";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  const { data, isLoading, error, refetch, isPlaceholderData } = useQuery({
    queryKey: ["all-products", page, PAGE_LIMIT],
    queryFn: ({ signal }) =>
      fetchAllProducts({ page, limit: PAGE_LIMIT, signal }),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
    retry: 1,
  });


const products = useMemo(() => {
  const rawProducts = Array.isArray(data?.data) ? data.data : [];
  const list = [...rawProducts];

  if (sortBy === "price-low") {
    return list.sort(
      (a, b) => getEffectivePrice(a) - getEffectivePrice(b)
    );
  }

  if (sortBy === "price-high") {
    return list.sort(
      (a, b) => getEffectivePrice(b) - getEffectivePrice(a)
    );
  }

  if (sortBy === "rating") {
    return list.sort(
      (a, b) => (Number(b?.rating) || 0) - (Number(a?.rating) || 0)
    );
  }

  return list;
}, [data, sortBy]);

  const pagination = data?.pagination ?? {
    currentPage: page,
    totalPages: 1,
    totalProducts: products.length,
    hasNextPage: false,
    hasPrevPage: false,
  };

  if (isLoading) {
    return (
      <div
        aria-busy="true"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4 2xl:grid-cols-5"
      >
        <ProductSkeletonLoader count={10} />
      </div>
    );
  }

  if (error) {
    return (
      <ProductErrorState
        errorMessage={error.message || "Failed to fetch products"}
        onRetry={refetch}
      />
    );
  }

  if (products.length === 0) {
    return <NoProductFoundPage showButton={false} />;
  }

  const getPageNumbers = () => {
    const pages = [];
    const total = Number(pagination.totalPages) || 1;
    const current = Number(pagination.currentPage) || 1;

    if (total <= 5) {
      for (let i = 1; i <= total; i++) pages.push(i);
    } else if (current <= 3) {
      pages.push(1, 2, 3, 4, "...", total);
    } else if (current >= total - 2) {
      pages.push(1, "...", total - 3, total - 2, total - 1, total);
    } else {
      pages.push(1, "...", current - 1, current, current + 1, "...", total);
    }

    return pages;
  };

  return (
    <div className="w-full">
      <div className="mb-4 flex flex-col gap-2 rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50/80 via-white to-white p-4 shadow-sm sm:mb-5 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <span className="inline-block rounded-md bg-emerald-100/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
            Catalog
          </span>

          <h2 className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl">
            All Fresh Products
          </h2>

          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            Browse our complete collection of fresh groceries and daily essentials
          </p>
        </div>

        <span className="inline-flex shrink-0 items-center self-start rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 sm:self-center">
          {pagination.totalProducts}{" "}
          {pagination.totalProducts === 1 ? "Product" : "Products"} Available
        </span>
      </div>

      <div
        aria-busy={isPlaceholderData}
        className={`grid grid-cols-2 gap-3 transition-opacity duration-200 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4 2xl:grid-cols-5 ${
          isPlaceholderData ? "opacity-60" : "opacity-100"
        }`}
      >
        {products.map((product) => (
          <ProductCard key={product?._id} product={product} />
        ))}
      </div>

      {pagination.totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-emerald-100 bg-white px-4 py-3.5 shadow-sm sm:flex-row"
        >
          <p className="text-xs text-slate-500 sm:text-sm">
            Page{" "}
            <span className="font-bold text-slate-800">
              {pagination.currentPage}
            </span>{" "}
            of{" "}
            <span className="font-bold text-emerald-700">
              {pagination.totalPages}
            </span>
          </p>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              disabled={!pagination.hasPrevPage || isPlaceholderData}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <FaChevronLeft className="text-[10px]" aria-hidden="true" />
              <span>Prev</span>
            </button>

            {getPageNumbers().map((item, idx) =>
              item === "..." ? (
                <span
                  key={`ellipsis-${idx}`}
                  aria-hidden="true"
                  className="px-2 text-xs font-semibold text-slate-400"
                >
                  ...
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  onClick={() => setPage(item)}
                  disabled={isPlaceholderData}
                  aria-current={
                    pagination.currentPage === item ? "page" : undefined
                  }
                  className={`h-9 min-w-9 cursor-pointer rounded-xl px-3 text-xs font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                    pagination.currentPage === item
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "border border-emerald-100 bg-emerald-50/40 text-slate-700 hover:bg-emerald-100/70 hover:text-emerald-800"
                  }`}
                >
                  {item}
                </button>
              )
            )}

            <button
              type="button"
              onClick={() => setPage((prev) => prev + 1)}
              disabled={!pagination.hasNextPage || isPlaceholderData}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>Next</span>
              <FaChevronRight className="text-[10px]" aria-hidden="true" />
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}