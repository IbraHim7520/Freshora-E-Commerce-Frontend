import { NavLink, Outlet, useSearchParams } from 'react-router';
import {
  FaAppleAlt,
  FaBoxOpen,
  FaBreadSlice,
  FaCheese,
  FaCoffee,
  FaDrumstickBite,
  FaFish,
  FaSlidersH,
  FaThLarge,
} from 'react-icons/fa';
import { useQuery } from '@tanstack/react-query';
import LoadingPage from '../components/ui/Loading';

const CATEGORY_ICONS = {
  fruits: FaAppleAlt,
  meat: FaDrumstickBite,
  dairy: FaCheese,
  pantry: FaBreadSlice,
  beverages: FaCoffee,
  seafood: FaFish,
  'frozen-foods': FaBoxOpen,
};

const fetchCategories = async ({ signal }) => {
  const response = await fetch(
    `${import.meta.env.VITE_API_BASE_URL}/category/categories`,
    { signal }
  );

  const result = await response.json().catch(() => null);

  if (!response.ok || result?.success === false) {
    throw new Error(result?.message || 'Failed to fetch categories');
  }

  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.data?.categories)) return result.data.categories;
  return [];
};

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const sortBy = searchParams.get('sort') || 'featured';

  const {
    data: categoriesData = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
    staleTime: 60_000,
    retry: 1,
  });

  if (isLoading) {
    return <LoadingPage />;
  }

  const handleSortChange = (e) => {
    const nextParams = new URLSearchParams(searchParams);
    const value = e.target.value;

    if (value === 'featured') {
      nextParams.delete('sort');
    } else {
      nextParams.set('sort', value);
    }

    setSearchParams(nextParams, { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50/50 py-3 sm:py-5">
      <div className="mx-auto max-w-full px-2.5 sm:px-4 md:px-5 lg:px-6">
        <div className="mb-3 flex items-center justify-between gap-3 sm:mb-4">
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-xl">
              Explore Products
            </h1>
            <p className="text-[11px] text-slate-500 sm:text-xs">
              Fresh quality groceries delivered in 15 minutes
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="shop-sort"
              className="hidden text-xs font-medium text-slate-500 sm:inline-block"
            >
              Sort by:
            </label>

            <select
              id="shop-sort"
              value={sortBy}
              onChange={handleSortChange}
              className="h-8 cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 shadow-sm outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 sm:h-9"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col items-start gap-3 sm:gap-4 lg:flex-row lg:gap-5">
          <aside
            aria-label="Product categories"
            className="w-full shrink-0 rounded-2xl border border-slate-100 bg-white p-2.5 shadow-sm sm:p-3 lg:sticky lg:top-20 lg:w-64"
          >
            <div className="mb-2 flex items-center justify-between border-b border-slate-100 px-1 pb-2">
              <h2 className="flex items-center gap-1.5 text-xs font-bold text-slate-900 sm:text-sm">
                <FaSlidersH
                  className="text-xs text-emerald-600"
                  aria-hidden="true"
                />
                <span>Categories</span>
              </h2>

              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                {categoriesData.length} Categories
              </span>
            </div>

            <nav className="no-scrollbar flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-x-visible lg:pb-0">
              <NavLink
                to="/shop"
                end
                className={({ isActive }) =>
                  `flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                  }`
                }
              >
                <FaThLarge className="shrink-0 text-sm" aria-hidden="true" />
                <span>All Products</span>
              </NavLink>

              {isError && (
                <div className="flex items-center gap-2 px-3 py-2 text-xs text-red-500">
                  <span>{error?.message || 'Failed to load categories.'}</span>
                  <button
                    type="button"
                    onClick={() => refetch()}
                    className="cursor-pointer font-semibold underline hover:text-red-600"
                  >
                    Retry
                  </button>
                </div>
              )}

              {!isError &&
                categoriesData.map((category) => {
                  const categorySlug = (
                    category?.slug ||
                    category?.name ||
                    'category'
                  )
                    .trim()
                    .toLowerCase()
                    .replace(/\s+/g, '-');

                  const Icon = CATEGORY_ICONS[categorySlug] || FaBoxOpen;

                  return (
                    <NavLink
                      key={category._id}
                      to={`/shop/${category._id}/${encodeURIComponent(categorySlug)}`}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                          isActive
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                        }`
                      }
                    >
                      <Icon className="shrink-0 text-sm" aria-hidden="true" />
                      <span>{category.name}</span>
                    </NavLink>
                  );
                })}
            </nav>
          </aside>

          <main className="min-h-125 w-full min-w-0 flex-1 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm sm:p-4 md:p-5">
            <Outlet context={{ sortBy }} />
          </main>
        </div>
      </div>
    </div>
  );
}