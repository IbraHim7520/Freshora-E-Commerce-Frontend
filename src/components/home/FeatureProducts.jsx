import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { FaArrowRight } from 'react-icons/fa';
import ProductCard from '../product/ProductCard';
import ProductSkeletonLoader from '../ui/ProductSkeletonLoader';
import ProductErrorState from '../ui/ProductErrorState';
import NoProductFound from '../ui/NoProductFound';

const fetchFeaturedProduct = async ({ signal }) => {
  const response = await fetch(
    `${import.meta.env.VITE_API_BASE_URL}/product/featured-product`,
    {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      signal,
    }
  );

  const result = await response.json().catch(() => null);

  if (!response.ok || result?.success === false) {
    throw new Error(result?.message || 'Failed to fetch featured products');
  }

  return Array.isArray(result?.data) ? result.data : [];
};

export default function FeaturedProducts({ onAddToCart }) {
  const {
    data: featuredProductList = [],
    isLoading: featuredProductLoading,
    isError: featuredProductError,
    error,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['featured-products'],
    queryFn: fetchFeaturedProduct,
    staleTime: 60_000,
    retry: 1,
  });

  return (
    <section className="space-y-4 rounded-2xl border border-slate-100 bg-white/80 px-2.5 py-3.5 sm:space-y-5 sm:rounded-3xl sm:px-4 sm:py-5 md:px-5 lg:px-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 sm:pb-4">
        <div>
          <span className="mb-0.5 block text-[11px] font-bold uppercase tracking-wider text-emerald-600">
            Handpicked Daily
          </span>

          <h2 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            Featured Products
          </h2>
        </div>

        <Link
          to="/shop"
          className="group inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-emerald-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700 sm:text-sm"
        >
          <span>View All</span>
          <FaArrowRight
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 lg:gap-4">
        {featuredProductLoading ? (
          <ProductSkeletonLoader count={12} />
        ) : featuredProductError ? (
          <div className="col-span-full">
            <ProductErrorState
              onRetry={() => refetch()}
              isRetrying={isFetching}
              errorMessage={
                error?.message ||
                'Failed to fetch featured products. Something went wrong on our end.'
              }
            />
          </div>
        ) : featuredProductList.length === 0 ? (
          <div className="col-span-full">
            <NoProductFound />
          </div>
        ) : (
          featuredProductList.map((product) => (
            <ProductCard
              key={product?._id || product?.id}
              product={product}
              onAddToCart={onAddToCart}
            />
          ))
        )}
      </div>
    </section>
  );
}