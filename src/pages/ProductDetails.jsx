import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  FaArrowRight,
  FaBoxOpen,
  FaCheckCircle,
  FaExclamationCircle,
  FaHeart,
  FaRegCommentDots,
  FaShieldAlt,
  FaShoppingCart,
  FaStar,
  FaTruck,
  FaUndo,
} from 'react-icons/fa';
import { useAuth } from '../utils/useAuth';
import envConfig from '../utils/env.config';

const API_BASE_URL = envConfig.BACKEND_URL || import.meta.env.VITE_API_BASE_URL;

const fetchSingleProduct = async (id, signal) => {
  const res = await fetch(`${API_BASE_URL}/product/details/${id}`, { signal });
  const data = await res.json().catch(() => null);

  if (!res.ok || data?.success === false) {
    throw new Error(data?.message || 'Failed to fetch product details');
  }

  return data?.data;
};

const fetchProductReviews = async (id, signal) => {
  const { data } = await axios.get(`${API_BASE_URL}/product/reviews/${id}`, {
    withCredentials: true,
    signal,
  });

  return data?.success && Array.isArray(data?.data) ? data.data : [];
};

const formatPrice = (price) =>
  `৳${Number(price || 0).toLocaleString('en-BD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function RatingStars({ rating = 0, size = 'text-sm' }) {
  return (
    <div className={`flex items-center gap-1 ${size}`} aria-hidden="true">
      {[1, 2, 3, 4, 5].map((star) => (
        <FaStar
          key={star}
          className={
            star <= Math.round(Number(rating))
              ? 'text-amber-400'
              : 'text-emerald-100'
          }
        />
      ))}
    </div>
  );
}

export default function ProductDetailsPage() {
  const { productId } = useParams();
  const { userData } = useAuth();
  const reviewDialogRef = useRef(null);

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewContent, setReviewContent] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [productReviews, setProductReviews] = useState([]);

  useEffect(() => {
    setSelectedImageIndex(0);
    setQuantity(1);
    setActiveTab('description');
  }, [productId]);

  const {
    data: product,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['product-details', productId],
    queryFn: ({ signal }) => fetchSingleProduct(productId, signal),
    enabled: Boolean(productId),
    staleTime: 60_000,
    retry: 1,
  });

  const { data: fetchedReviews } = useQuery({
    queryKey: ['product-reviews', productId],
    queryFn: ({ signal }) => fetchProductReviews(productId, signal),
    enabled: Boolean(productId),
    staleTime: 30_000,
    retry: 1,
  });

  useEffect(() => {
    if (Array.isArray(fetchedReviews)) {
      setProductReviews(fetchedReviews);
    }
  }, [fetchedReviews]);

  if (isLoading) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center gap-4 bg-emerald-50/30 px-4">
        <span
          className="loading loading-spinner loading-lg text-emerald-600"
          aria-hidden="true"
        />
        <p className="text-xs font-medium text-slate-500 sm:text-sm">
          Preparing your product details...
        </p>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 bg-emerald-50/20 px-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-red-100 bg-red-50 text-red-600">
          <FaExclamationCircle className="text-2xl" aria-hidden="true" />
        </div>

        <h2 className="text-xl font-bold text-slate-900">
          Unable to load product
        </h2>

        <p className="max-w-sm text-xs text-slate-500 sm:text-sm">
          Something went wrong while loading this product. Please try again.
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="cursor-pointer rounded-xl bg-emerald-600 px-6 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 sm:text-sm"
        >
          Try Again
        </button>
      </div>
    );
  }

  const images = Array.isArray(product.images) ? product.images : [];
  const getImageUrl = (image) =>
    typeof image === 'string' ? image : image?.url || '';
  const activeImage = getImageUrl(images[selectedImageIndex]);

  const regularPrice = Number(product.regularPrice) || 0;
  const discountPercent = Math.min(
    100,
    Math.max(0, Number(product.discount) || 0)
  );
  const finalPrice = regularPrice - (regularPrice * discountPercent) / 100;

  const stockCount = Math.max(0, Number(product.stock) || 0);
  const isInStock = product.status === 'in-stock' && stockCount > 0;

  const averageRating =
    productReviews.length > 0
      ? productReviews.reduce(
          (sum, item) => sum + (Number(item.starRating) || 0),
          0
        ) / productReviews.length
      : Number(product.rating) || 0;

  const reviewCount =
    productReviews.length > 0
      ? productReviews.length
      : Number(product.reviewCount) || 0;

  const description =
    product.description || 'No description is available for this product yet.';

  const currentUser = userData?.user;

  const handleAddToCart = async () => {
    const userId = currentUser?.id || currentUser?._id || null;
    if (!userId) {
      toast.error('Please login before!');
      return;
    }

    try {
      setAddingToCart(true);
      const { data } = await axios.post(
        `${API_BASE_URL}/carts/add`,
        {
          userId,
          productId: product._id || productId,
          totalQuantity: quantity,
          price: finalPrice,
        },
        { withCredentials: true }
      );

      toast.success(data?.message || 'Product added to cart.');
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Something went wrong!');
    } finally {
      setAddingToCart(false);
    }
  };

  const handlePostReview = async () => {
    const trimmed = reviewContent.trim();
    if (reviewRating < 1 || reviewRating > 5) {
      toast.error('Please select a star rating from 1 to 5.');
      return;
    }
    if (!trimmed) {
      toast.error('Please write a short review.');
      return;
    }

    const payload = {
      reviewContent: trimmed,
      starRating: reviewRating,
      productID: productId,
    };

    try {
      setSubmittingReview(true);
      const { data } = await axios.post(
        `${API_BASE_URL}/product/create-review`,
        payload,
        { withCredentials: true }
      );

      if (data?.success) {
        toast.success(data.message || 'Review posted.');
        setProductReviews((prev) => [
          {
            ...payload,
            _id: data?.data?._id || `temp-${Date.now()}`,
            reviewDate: new Date().toISOString(),
            reviewerId: currentUser?._id || currentUser?.id,
            userName: currentUser?.username || 'Customer',
          },
          ...prev,
        ]);
        setReviewRating(0);
        setReviewContent('');
        reviewDialogRef.current?.close();
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  const tabs = [
    { id: 'description', label: 'Description' },
    { id: 'details', label: 'Product Details' },
    { id: 'reviews', label: `Reviews (${reviewCount})` },
  ];

  return (
    <div className="min-h-screen bg-emerald-50/25 pb-12 sm:pb-16">
      <dialog
        ref={reviewDialogRef}
        id="review_modal"
        className="modal modal-bottom sm:modal-middle"
      >
        <div className="modal-box overflow-hidden rounded-2xl border border-emerald-100 bg-white p-0 shadow-xl sm:rounded-3xl">
          <div className="border-b border-emerald-100 bg-linear-to-r from-emerald-50/80 via-white to-white px-5 py-4">
            <span className="inline-block rounded-md bg-emerald-100/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              Customer Feedback
            </span>
            <h3 className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl">
              Write a Review
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              Share your rating and thoughts on this product.
            </p>
          </div>

          <div className="space-y-5 p-5">
            <div>
              <span className="mb-2 block text-xs font-bold text-slate-700">
                Your Rating
              </span>
              <div className="flex w-full items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50/40 px-4 py-3">
                <div className="rating rating-xl">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <input
                      key={star}
                      type="radio"
                      name="review-rating"
                      className="mask mask-star-2 cursor-pointer bg-amber-400"
                      aria-label={`${star} star`}
                      checked={reviewRating === star}
                      onChange={() => setReviewRating(star)}
                    />
                  ))}
                </div>
                <span className="text-base font-extrabold text-amber-600">
                  {reviewRating}.0
                  <span className="ml-1 font-medium text-slate-400">/ 5</span>
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="review-textarea"
                className="mb-1.5 block text-xs font-bold text-slate-700"
              >
                Your Review (max 30 words)
              </label>
              <textarea
                id="review-textarea"
                rows={4}
                placeholder="Write your review here..."
                value={reviewContent}
                onChange={(e) => setReviewContent(e.target.value)}
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/15 sm:text-sm"
              />
            </div>

            <div className="modal-action mt-5 flex items-center justify-end gap-2.5 border-t border-emerald-50 pt-4">
              <button
                type="button"
                onClick={() => reviewDialogRef.current?.close()}
                className="h-10 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 sm:text-sm"
              >
                Close
              </button>
              <button
                type="button"
                disabled={submittingReview}
                onClick={handlePostReview}
                className="h-10 cursor-pointer rounded-xl bg-emerald-600 px-5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
              >
                {submittingReview ? 'Posting...' : 'Post Review'}
              </button>
            </div>
          </div>
        </div>
      </dialog>

      <div className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 sm:mb-6 sm:gap-2"
        >
          <Link to="/" className="font-medium transition hover:text-emerald-700">
            Home
          </Link>
          <FaArrowRight className="text-[9px] text-emerald-300" aria-hidden="true" />
          <Link to="/shop" className="font-medium transition hover:text-emerald-700">
            Shop
          </Link>
          <FaArrowRight className="text-[9px] text-emerald-300" aria-hidden="true" />
          <span className="font-semibold text-emerald-700">
            {product?.categoryName || 'Grocery'}
          </span>
          <FaArrowRight className="text-[9px] text-emerald-300" aria-hidden="true" />
          <span className="max-w-44 truncate font-semibold text-slate-800 sm:max-w-xs">
            {product.name}
          </span>
        </nav>

        <section className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm sm:rounded-3xl">
          <div className="grid grid-cols-1 gap-0 lg:grid-cols-2">
            <div className="p-4 sm:p-7 lg:p-9">
              <div className="group relative flex aspect-square max-h-[520px] w-full items-center justify-center overflow-hidden rounded-2xl border border-emerald-100/80 bg-emerald-50/50 sm:rounded-3xl">
                {activeImage ? (
                  <img
                    src={activeImage}
                    alt={product.name}
                    className="h-full w-full object-contain p-5 transition duration-500 group-hover:scale-[1.04] sm:p-8"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-3 text-emerald-700/50">
                    <FaBoxOpen className="text-5xl" aria-hidden="true" />
                    <span className="text-xs font-medium sm:text-sm">
                      No product image
                    </span>
                  </div>
                )}

                {discountPercent > 0 && (
                  <div className="absolute left-3 top-3 rounded-full bg-emerald-600 px-3 py-1.5 text-[11px] font-bold tracking-wide text-white shadow-sm sm:left-4 sm:top-4">
                    -{discountPercent}% OFF
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setIsWishlisted((prev) => !prev)}
                  aria-label="Toggle wishlist"
                  aria-pressed={isWishlisted}
                  className={`absolute right-3 top-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border shadow-sm transition sm:right-4 sm:top-4 sm:h-11 sm:w-11 ${
                    isWishlisted
                      ? 'border-emerald-200 bg-emerald-600 text-white'
                      : 'border-emerald-100 bg-white/95 text-slate-500 hover:bg-emerald-50 hover:text-emerald-700'
                  }`}
                >
                  <FaHeart className="text-sm" aria-hidden="true" />
                </button>

                <div className="absolute bottom-3 right-3 rounded-full border border-emerald-100 bg-white/90 px-3 py-1 text-xs font-semibold text-emerald-800 backdrop-blur sm:bottom-4 sm:right-4">
                  {images.length
                    ? `${selectedImageIndex + 1} / ${images.length}`
                    : 'Product'}
                </div>
              </div>

              {images.length > 1 && (
                <div className="mt-3.5 flex gap-2.5 overflow-x-auto pb-1 sm:mt-4 sm:gap-3">
                  {images.map((image, index) => {
                    const imageUrl = getImageUrl(image);
                    return (
                      <button
                        type="button"
                        key={image?._id || imageUrl || index}
                        onClick={() => setSelectedImageIndex(index)}
                        aria-label={`View product image ${index + 1}`}
                        aria-pressed={selectedImageIndex === index}
                        className={`h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 bg-emerald-50/50 p-1 transition sm:h-20 sm:w-20 ${
                          selectedImageIndex === index
                            ? 'border-emerald-600 ring-2 ring-emerald-500/20'
                            : 'border-emerald-100 hover:border-emerald-300'
                        }`}
                      >
                        {imageUrl && (
                          <img
                            src={imageUrl}
                            alt={`${product.name} view ${index + 1}`}
                            className="h-full w-full rounded-lg object-contain"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="mt-5 grid grid-cols-1 gap-3 sm:mt-6 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-3.5 sm:p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                    <FaTruck className="text-sm" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800 sm:text-sm">
                      Home Delivery
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500 sm:text-xs">
                      Delivered to your doorstep
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-3.5 sm:p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                    <FaShieldAlt className="text-sm" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800 sm:text-sm">
                      Secure Shopping
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500 sm:text-xs">
                      Shop with confidence
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col border-t border-emerald-100 p-4 sm:p-8 lg:border-l lg:border-t-0 lg:p-10">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <span className="rounded-lg border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  {product.categoryName || 'General'}
                </span>

                {product.sku && (
                  <span className="text-xs text-slate-400">
                    SKU:{' '}
                    <span className="font-semibold text-slate-600">
                      {product.sku}
                    </span>
                  </span>
                )}
              </div>

              <h1 className="mt-4 text-xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                {product.name}
              </h1>

              <div className="mt-3.5 flex flex-wrap items-center gap-2.5 sm:gap-3">
                {averageRating > 0 ? (
                  <>
                    <div className="flex items-center gap-1.5">
                      <RatingStars rating={averageRating} />
                      <span className="text-xs font-bold text-slate-800 sm:text-sm">
                        {averageRating.toFixed(1)}
                      </span>
                    </div>
                    <span className="h-4 w-px bg-slate-200" aria-hidden="true" />
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('reviews');
                        document
                          .getElementById('product-information')
                          ?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="cursor-pointer text-xs font-medium text-slate-500 underline decoration-emerald-200 underline-offset-4 transition hover:text-emerald-700 sm:text-sm"
                    >
                      {reviewCount} {reviewCount === 1 ? 'review' : 'reviews'}
                    </button>
                  </>
                ) : (
                  <span className="text-xs text-slate-500 sm:text-sm">
                    Not rated yet
                  </span>
                )}

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    isInStock
                      ? 'border border-emerald-200/70 bg-emerald-50 text-emerald-700'
                      : 'border border-red-200/70 bg-red-50 text-red-600'
                  }`}
                >
                  {isInStock ? (
                    <FaCheckCircle aria-hidden="true" />
                  ) : (
                    <FaExclamationCircle aria-hidden="true" />
                  )}
                  <span>
                    {isInStock
                      ? stockCount <= 5
                        ? `Only ${stockCount} left`
                        : 'In Stock'
                      : 'Out of Stock'}
                  </span>
                </span>
              </div>

              <div className="my-5 border-t border-emerald-50 sm:my-6" />

              <div>
                <div className="flex flex-wrap items-baseline gap-2.5 sm:gap-3">
                  <span className="text-2xl font-extrabold tracking-tight text-emerald-700 sm:text-3xl lg:text-4xl">
                    {formatPrice(finalPrice)}
                  </span>

                  {discountPercent > 0 && (
                    <>
                      <span className="text-sm font-medium text-slate-400 line-through sm:text-base">
                        {formatPrice(regularPrice)}
                      </span>
                      <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                        {discountPercent}% OFF
                      </span>
                    </>
                  )}
                </div>

                <p className="mt-1.5 text-xs text-slate-500">
                  Inclusive of applicable taxes
                </p>

                {discountPercent > 0 && (
                  <p className="mt-3 inline-flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 sm:text-sm">
                    <FaCheckCircle
                      className="shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                    <span>You save {formatPrice(regularPrice - finalPrice)}</span>
                  </p>
                )}
              </div>

              <p className="mt-5 text-xs leading-6 text-slate-600 sm:text-sm sm:leading-7">
                {description}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:grid-cols-3 sm:gap-3">
                <div className="rounded-xl border border-emerald-100 bg-emerald-50/30 p-3">
                  <p className="text-[11px] font-medium text-slate-400">Unit</p>
                  <p className="mt-1 text-xs font-bold text-slate-800 sm:text-sm">
                    {product.unit || 'Piece'}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-100 bg-emerald-50/30 p-3">
                  <p className="text-[11px] font-medium text-slate-400">Weight</p>
                  <p className="mt-1 text-xs font-bold text-slate-800 sm:text-sm">
                    {product.weight != null
                      ? `${product.weight} Kg`
                      : 'Not specified'}
                  </p>
                </div>

                <div className="col-span-2 rounded-xl border border-emerald-100 bg-emerald-50/30 p-3 sm:col-span-1">
                  <p className="text-[11px] font-medium text-slate-400">
                    Availability
                  </p>
                  <p
                    className={`mt-1 text-xs font-bold sm:text-sm ${
                      isInStock ? 'text-emerald-700' : 'text-red-600'
                    }`}
                  >
                    {isInStock ? 'Available' : 'Unavailable'}
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-emerald-50 pt-5 sm:mt-8 sm:pt-6">
                <p className="mb-3 text-xs font-bold text-slate-800 sm:text-sm">
                  Choose quantity
                </p>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="flex h-11 w-fit items-center rounded-xl border border-emerald-200 bg-white sm:h-12">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                      className="h-full w-10 cursor-pointer rounded-l-xl text-base font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40 sm:w-11"
                    >
                      −
                    </button>

                    <span className="min-w-10 text-center text-sm font-bold text-slate-800">
                      {quantity}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(stockCount || 1, q + 1))
                      }
                      disabled={!isInStock || quantity >= stockCount}
                      aria-label="Increase quantity"
                      className="h-full w-10 cursor-pointer rounded-r-xl text-base font-semibold text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40 sm:w-11"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={!isInStock || addingToCart}
                    className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none sm:h-12 sm:text-sm"
                  >
                    <FaShoppingCart className="text-xs sm:text-sm" aria-hidden="true" />
                    <span>
                      {addingToCart
                        ? 'Adding...'
                        : isInStock
                          ? 'Add to Cart'
                          : 'Out of Stock'}
                    </span>
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50/50 p-3.5 sm:p-4">
                  <div>
                    <p className="text-xs text-slate-500">
                      Total for {quantity} {quantity === 1 ? 'item' : 'items'}
                    </p>
                    <p className="mt-0.5 text-lg font-extrabold text-emerald-700 sm:text-xl">
                      {formatPrice(finalPrice * quantity)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                    <FaShieldAlt className="shrink-0 text-emerald-600" aria-hidden="true" />
                    <span>Secure shopping</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 border-t border-emerald-50 pt-5 sm:mt-6 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <FaTruck className="mt-0.5 shrink-0 text-sm text-emerald-600" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-slate-800 sm:text-sm">
                      Convenient delivery
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                      Delivery options depend on your location.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FaUndo className="mt-0.5 shrink-0 text-sm text-emerald-600" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-slate-800 sm:text-sm">
                      Shopping support
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                      Contact support for return and refund policies.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="product-information"
          className="mt-6 overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm sm:mt-8 sm:rounded-3xl"
        >
          <div className="flex gap-5 overflow-x-auto border-b border-emerald-100/80 px-4 sm:gap-8 sm:px-8">
            {tabs.map((tab) => (
              <button
                type="button"
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative shrink-0 cursor-pointer py-4 text-xs font-semibold transition sm:py-5 sm:text-sm ${
                  activeTab === tab.id
                    ? 'text-emerald-700'
                    : 'text-slate-500 hover:text-emerald-700'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-emerald-600" />
                )}
              </button>
            ))}
          </div>

          <div className="p-4 sm:p-8 lg:p-10">
            {activeTab === 'description' && (
              <div className="max-w-3xl">
                <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                  About this product
                </h2>

                <p className="mt-3 whitespace-pre-line text-xs leading-6 text-slate-600 sm:mt-4 sm:text-sm sm:leading-7">
                  {description}
                </p>

                {Array.isArray(product.tags) && product.tags.length > 0 && (
                  <div className="mt-6">
                    <h3 className="mb-3 text-xs font-bold text-slate-800 sm:text-sm">
                      Product tags
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {product.tags.map((tag, index) => {
                        const tagLabel = typeof tag === 'string' ? tag : tag?.name;
                        return (
                          <span
                            key={tag?._id || tagLabel || index}
                            className="rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
                          >
                            {tagLabel}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'details' && (
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                  Product specifications
                </h2>
                <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">
                  Essential information about this product.
                </p>

                <div className="mt-5 max-w-3xl overflow-hidden rounded-2xl border border-emerald-100 sm:mt-6">
                  {[
                    ['Product name', product.name],
                    ['Category', product.categoryName || 'General'],
                    ['SKU', product.sku || 'Not specified'],
                    ['Unit', product.unit || 'Piece'],
                    [
                      'Weight',
                      product.weight != null
                        ? `${product.weight} Kg`
                        : 'Not specified',
                    ],
                    ['Regular price', formatPrice(regularPrice)],
                    ['Discount', `${discountPercent}%`],
                    ['Selling price', formatPrice(finalPrice)],
                    ['Availability', isInStock ? 'In Stock' : 'Out of Stock'],
                  ].map(([label, value], index) => (
                    <div
                      key={label}
                      className={`grid grid-cols-2 gap-4 px-4 py-3.5 text-xs sm:px-5 sm:text-sm ${
                        index % 2 === 0 ? 'bg-emerald-50/35' : 'bg-white'
                      }`}
                    >
                      <span className="text-slate-500">{label}</span>
                      <span className="wrap-break-word font-semibold text-slate-800">
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
                <div className="w-full rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5 sm:p-6 lg:w-72 lg:shrink-0">
                  <p className="text-xs font-semibold text-slate-600 sm:text-sm">
                    Customer rating
                  </p>

                  <div className="mt-2.5 flex items-end gap-2">
                    <span className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                      {averageRating > 0 ? averageRating.toFixed(1) : '0'}
                    </span>
                    <span className="mb-1 text-xs text-slate-500 sm:text-sm">
                      / 5.0
                    </span>
                  </div>

                  <div className="mt-3">
                    <RatingStars rating={averageRating} size="text-sm sm:text-base" />
                  </div>

                  <div className="mt-4 border-t border-emerald-200/60 pt-4 sm:mt-5">
                    <div className="flex items-start gap-3">
                      <FaRegCommentDots
                        className="mt-0.5 shrink-0 text-base text-emerald-700 sm:text-lg"
                        aria-hidden="true"
                      />
                      <p className="text-xs leading-relaxed text-slate-600">
                        Customer feedback helps other shoppers make informed
                        decisions.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex w-full items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                        Customer reviews
                      </h2>
                      <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                        Feedback about {product.name}
                      </p>
                    </div>
                    {currentUser && (
                      <button
                        type="button"
                        onClick={() => reviewDialogRef.current?.showModal()}
                        className="btn cursor-pointer bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        Post Review
                      </button>
                    )}
                  </div>

                  {productReviews.length > 0 ? (
                    <div className="mt-5 divide-y divide-emerald-100/80 sm:mt-6">
                      {productReviews.map((review, index) => {
                        const reviewerName = review.userName || 'Customer';
                        const reviewScore = Number(review.starRating) || 0;

                        return (
                          <article
                            key={review._id || review.id || index}
                            className="py-4 first:pt-0 last:pb-0 sm:py-5"
                          >
                            <div className="flex items-start gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold uppercase text-emerald-800 sm:h-11 sm:w-11 sm:text-sm">
                                {reviewerName.charAt(0)}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div>
                                    <p className="text-xs font-bold text-slate-800 sm:text-sm">
                                      {reviewerName}
                                    </p>
                                    {review.reviewDate && (
                                      <p className="mt-0.5 text-[11px] text-slate-400 sm:text-xs">
                                        {new Date(
                                          review.reviewDate
                                        ).toLocaleDateString('en-BD', {
                                          day: 'numeric',
                                          month: 'short',
                                          year: 'numeric',
                                        })}
                                      </p>
                                    )}
                                  </div>

                                  <RatingStars rating={reviewScore} />
                                </div>

                                <p className="mt-2.5 whitespace-pre-line text-xs leading-6 text-slate-600 sm:text-sm sm:leading-7">
                                  {review.reviewContent ||
                                    'No written comment provided.'}
                                </p>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/20 px-4 py-10 text-center sm:mt-6 sm:px-5 sm:py-12">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 sm:h-14 sm:w-14">
                        <FaRegCommentDots
                          className="text-xl sm:text-2xl"
                          aria-hidden="true"
                        />
                      </div>
                      <h3 className="mt-3.5 text-sm font-bold text-slate-800 sm:text-base">
                        No customer reviews yet
                      </h3>
                      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-500 sm:text-sm">
                        Reviews will appear here when customers share their
                        experience with this product.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 rounded-2xl border border-emerald-100 bg-white px-4 py-4 text-xs font-medium text-slate-500 shadow-sm sm:mt-6 sm:gap-x-8 sm:py-5">
          <span className="flex items-center gap-2">
            <FaCheckCircle className="shrink-0 text-emerald-600" aria-hidden="true" />
            <span>Quality-focused shopping</span>
          </span>
          <span className="flex items-center gap-2">
            <FaShieldAlt className="shrink-0 text-emerald-600" aria-hidden="true" />
            <span>Secure shopping experience</span>
          </span>
          <span className="flex items-center gap-2">
            <FaTruck className="shrink-0 text-emerald-600" aria-hidden="true" />
            <span>Convenient home delivery</span>
          </span>
        </div>
      </div>
    </div>
  );
}