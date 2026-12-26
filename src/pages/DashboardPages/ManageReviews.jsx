import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  FiCalendar,
  FiMessageSquare,
  FiPackage,
  FiRefreshCw,
  FiStar,
  FiTrash2,
  FiUser,
} from "react-icons/fi";
import envConfig from "../../utils/env.config";
import ListSkeleton from "../../components/ui/ListSkeleton";

const API_BASE_URL = envConfig.BACKEND_URL || import.meta.env.VITE_API_BASE_URL;

const formatDate = (date) => {
  if (!date) return "N/A";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "N/A";
  return parsed.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const ManageReviewsPage = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const fetchReviews = useCallback(async (signal) => {
    try {
      setLoading(true);
      setError("");

      const result = await axios.get(`${API_BASE_URL}/product/reviews`, {
        withCredentials: true,
        signal,
      });

      const list = Array.isArray(result?.data?.data) ? result.data.data : [];
      setReviews(list);
    } catch (err) {
      if (err?.code === "ERR_CANCELED") return;
      console.error(err);
      setError("Failed to load reviews. Please try again.");
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchReviews(controller.signal);
    return () => controller.abort();
  }, [fetchReviews]);

  const handleDeleteReview = async (reviewId) => {
    if (!reviewId || deletingId) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this review?"
    );
    if (!confirmed) return;

    try {
      setDeletingId(reviewId);

      await axios.delete(`${API_BASE_URL}/product/reviews/${reviewId}`, {
        withCredentials: true,
      });

      setReviews((prev) => prev.filter((review) => review._id !== reviewId));
      toast.success("Review deleted.");
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Failed to delete review.");
    } finally {
      setDeletingId(null);
    }
  };

  const averageRating = reviews.length
    ? (
        reviews.reduce(
          (sum, review) => sum + Number(review.starRating || 0),
          0
        ) / reviews.length
      ).toFixed(1)
    : "0.0";

  const fiveStarReviews = reviews.filter(
    (review) => Number(review.starRating) === 5
  ).length;

  if (loading) {
    return <ListSkeleton count={8} />;
  }

  if (error) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center dark:bg-slate-900">
        <p className="mb-4 text-red-500">{error}</p>

        <button
          type="button"
          onClick={() => fetchReviews()}
          className="cursor-pointer rounded-lg bg-emerald-600 px-5 py-2 text-white transition hover:bg-emerald-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
            Manage Reviews
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor customer feedback and manage product reviews.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchReviews()}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <FiRefreshCw aria-hidden="true" />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <FiMessageSquare size={22} aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Total Reviews</p>
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
                {reviews.length}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-50 p-3 text-amber-500">
              <FiStar size={22} aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Average Rating</p>
              <h2 className="flex items-center gap-2 text-2xl font-bold text-slate-800 dark:text-white">
                {averageRating}
                <span className="text-base text-amber-400" aria-hidden="true">
                  ★
                </span>
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <FiStar size={22} aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm text-slate-500">5 Star Reviews</p>
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
                {fiveStarReviews}
              </h2>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">
            Customer Reviews
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            All customer feedback and ratings
          </p>
        </div>

        <span className="text-sm font-medium text-slate-500">
          {reviews.length} Reviews
        </span>
      </div>

      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="rounded-2xl border border-slate-100 bg-white py-16 text-center dark:border-slate-800 dark:bg-slate-900">
            <FiMessageSquare
              className="mx-auto mb-3 text-4xl text-slate-300"
              aria-hidden="true"
            />
            <h3 className="font-semibold text-slate-700 dark:text-white">
              No Reviews Yet
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Customer reviews will appear here.
            </p>
          </div>
        ) : (
          reviews.map((review) => {
            const ratingValue = Number(review.starRating || 0);
            const isDeleting = deletingId === review._id;

            return (
              <div
                key={review._id}
                className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30">
                      <FiUser size={20} aria-hidden="true" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-slate-800 dark:text-white">
                        {review.username || "Unknown Customer"}
                      </h3>
                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                        <FiCalendar size={12} aria-hidden="true" />
                        {formatDate(review.reviewDate)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <div
                      className="flex items-center gap-1"
                      aria-label={`Rating: ${ratingValue} out of 5`}
                    >
                      {[1, 2, 3, 4, 5].map((star) => (
                        <FiStar
                          key={star}
                          size={16}
                          aria-hidden="true"
                          className={
                            star <= ratingValue
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-300"
                          }
                        />
                      ))}

                      <span className="ml-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {ratingValue}/5
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteReview(review._id)}
                      disabled={isDeleting}
                      title="Delete Review"
                      aria-label={`Delete review by ${review.username || "customer"}`}
                      className="cursor-pointer rounded-lg bg-red-50 p-2 text-red-500 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-red-900/20 dark:hover:bg-red-900/40"
                    >
                      {isDeleting ? (
                        <FiRefreshCw
                          className="animate-spin"
                          size={17}
                          aria-hidden="true"
                        />
                      ) : (
                        <FiTrash2 size={17} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
                  <img
                    src={review.productImage || "/placeholder.png"}
                    alt={review.productName || "Product"}
                    className="h-12 w-12 shrink-0 rounded-lg bg-slate-200 object-cover"
                  />

                  <div className="min-w-0">
                    <p className="mb-1 flex items-center gap-1 text-[11px] text-slate-400">
                      <FiPackage size={12} aria-hidden="true" />
                      Reviewed Product
                    </p>
                    <h4 className="truncate text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {review.productName || "Unknown Product"}
                    </h4>
                  </div>
                </div>

                <div className="mt-4">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Customer Feedback
                  </p>
                  <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {review.reviewContent || "No written feedback provided."}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ManageReviewsPage;