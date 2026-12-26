import React from 'react';
import { Link } from 'react-router';

const FALLBACK_IMAGE = 'https://via.placeholder.com/300?text=No+Image';

function ProductCard({ product, onAddToCart }) {
  const imageUrl =
    product?.images?.[0]?.url ||
    product?.images?.[0] ||
    FALLBACK_IMAGE;

  const regularPrice = Number(product?.regularPrice) || 0;
  const discountPercent = Number(product?.discount) || 0;
  const isOutOfStock =
    product?.status !== 'in-stock' ||
    (typeof product?.stock === 'number' && product.stock <= 0);

  const finalPrice =
    discountPercent > 0
      ? regularPrice - (regularPrice * discountPercent) / 100
      : regularPrice;

  const handleAddClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isOutOfStock && onAddToCart) {
      onAddToCart(product);
    }
  };

  const handleImageError = (e) => {
    if (e.currentTarget.src !== FALLBACK_IMAGE) {
      e.currentTarget.src = FALLBACK_IMAGE;
    }
  };

  return (
    <Link
      to={`/products/${product?._id}`}
      className="group relative flex w-full flex-col justify-between rounded-2xl border border-emerald-100 bg-white p-3.5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
    >
      <div>
        <div className="relative flex h-40 w-full items-center justify-center overflow-hidden rounded-xl bg-emerald-50/60">
          <img
            src={imageUrl}
            alt={product?.name || 'Product'}
            loading="lazy"
            onError={handleImageError}
            className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${
              isOutOfStock ? 'opacity-50 grayscale' : ''
            }`}
          />

          {discountPercent > 0 && !isOutOfStock && (
            <span className="absolute left-2.5 top-2.5 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-white shadow-sm">
              -{discountPercent}%
            </span>
          )}

          {isOutOfStock && (
            <span className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-[1px]">
              <span className="rounded-full bg-gray-800 px-3 py-1 text-xs font-medium text-white">
                Out of Stock
              </span>
            </span>
          )}
        </div>

        <div className="mt-3.5 px-0.5">
          <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
            {product?.categoryName || 'General'}
          </span>

          <h3
            className="mt-1.5 line-clamp-1 text-base font-semibold leading-snug text-gray-800 transition-colors group-hover:text-emerald-700"
            title={product?.name}
          >
            {product?.name || 'Unnamed Product'}
          </h3>

          <p className="mt-0.5 text-xs font-medium text-gray-400">
            {product?.unit ? `Per ${product.unit}` : '1 Unit'}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-emerald-50 px-0.5 pt-3">
        <div className="flex flex-col">
          <span className="text-lg font-bold leading-none text-emerald-700">
            ৳{finalPrice.toFixed(2)}
          </span>

          {discountPercent > 0 && (
            <span className="mt-1 text-xs text-gray-400 line-through">
              ৳{regularPrice.toFixed(2)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleAddClick}
          disabled={isOutOfStock}
          aria-label={`Add ${product?.name || 'product'} to cart`}
          className={`flex h-9 items-center justify-center gap-1.5 rounded-xl px-3.5 text-sm font-semibold transition-all duration-200 ${
            isOutOfStock
              ? 'cursor-not-allowed bg-gray-100 text-gray-400'
              : 'cursor-pointer border border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-600 hover:bg-emerald-600 hover:text-white active:scale-95'
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
              clipRule="evenodd"
            />
          </svg>
          <span>Add</span>
        </button>
      </div>
    </Link>
  );
}

export default React.memo(ProductCard);