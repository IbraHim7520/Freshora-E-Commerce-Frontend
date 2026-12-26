import { useMemo } from "react";
import { useOutletContext, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import ProductSkeletonLoader from "../components/ui/ProductSkeletonLoader";
import ProductErrorState from "../components/ui/ProductErrorState";
import NoProductFoundPage from "../components/ui/NoProductFound";
import ProductCard from "../components/product/ProductCard";

const getEffectivePrice = (product) => {
  const regular = Number(product?.regularPrice) || 0;
  const discount = Math.min(100, Math.max(0, Number(product?.discount) || 0));
  return regular - (regular * discount) / 100;
};

const fetchCategoryProducts = async (categoryId, signal) => {
  const response = await fetch(
    `${import.meta.env.VITE_API_BASE_URL}/product/categoryProduct/${categoryId}`,
    { signal }
  );

  const result = await response.json().catch(() => null);

  if (!response.ok || result?.success === false) {
    throw new Error(result?.message || "Failed to fetch category products");
  }

  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.data?.products)) return result.data.products;
  return [];
};

const formatCategoryName = (categoryName) => {
  if (!categoryName) return "Category Products";
  try {
    return decodeURIComponent(categoryName).replace(/-/g, " ");
  } catch {
    return categoryName.replace(/-/g, " ");
  }
};

export default function CategoryProducts() {
  const { categoryId, categoryName } = useParams();
  const outletContext = useOutletContext() || {};
  const sortBy = outletContext.sortBy || "featured";

  const {
    data = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["category-products", categoryId],
    enabled: Boolean(categoryId),
    queryFn: ({ signal }) => fetchCategoryProducts(categoryId, signal),
    staleTime: 60_000,
    retry: 1,
  });

  const sortedProducts = useMemo(() => {
    const list = [...data];
    if (sortBy === "price-low") {
      return list.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    }
    if (sortBy === "price-high") {
      return list.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
    }
    if (sortBy === "rating") {
      return list.sort((a, b) => (Number(b?.rating) || 0) - (Number(a?.rating) || 0));
    }
    return list;
  }, [data, sortBy]);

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

  if (isError) {
    return <ProductErrorState errorMessage={error.message} onRetry={refetch} />;
  }

  if (sortedProducts.length === 0) {
    return <NoProductFoundPage />;
  }

  const formattedTitle = formatCategoryName(categoryName);

  return (
    <div className="w-full">
      <div className="mb-4 flex flex-col gap-2 rounded-2xl border border-emerald-100 bg-linear-to-r from-emerald-50/80 via-white to-white p-4 shadow-sm sm:mb-5 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <span className="inline-block rounded-md bg-emerald-100/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
            Category
          </span>

          <h2 className="mt-1 text-lg font-extrabold capitalize text-slate-900 sm:text-xl">
            {formattedTitle}
          </h2>

          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            Explore fresh products from this category
          </p>
        </div>

        <span className="inline-flex shrink-0 items-center self-start rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 sm:self-center">
          {sortedProducts.length}{" "}
          {sortedProducts.length === 1 ? "Product" : "Products"} Available
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4 2xl:grid-cols-5">
        {sortedProducts.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
}