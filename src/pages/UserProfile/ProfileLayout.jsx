import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import axios from "axios";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import {
  FaArrowLeft,
  FaBox,
  FaEnvelope,
  FaIdCard,
  FaLock,
  FaRegCalendarAlt,
  FaSignOutAlt,
  FaStar,
  FaTrash,
  FaUser,
} from "react-icons/fa";
import { ArrowUpRight, Star, Trash } from "lucide-react";
import envConfig from "../../utils/env.config";
import { useAuth } from "../../utils/useAuth";
import LoadingPage from "../../components/ui/Loading";


const API_BASE_URL = envConfig.BACKEND_URL || import.meta.env.VITE_API_BASE_URL;

const formatDate = (value) => {
  if (!value) return "Unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unavailable";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function ProfileLayout() {
  const [activeTab, setActiveTab] = useState("profile");
  const [myOrders, setMyOrders] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const navigate = useNavigate();
  const { userData, setUserData, loading } = useAuth();

  const user = userData?.user;

  const menuItems = [
    { id: "profile", label: "My Profile", icon: <FaUser aria-hidden="true" /> },
    { id: "orders", label: "My Orders", icon: <FaBox aria-hidden="true" /> },
    { id: "reviews", label: "My Reviews", icon: <FaStar aria-hidden="true" /> },
    {
      id: "password",
      label: "Change Password",
      icon: <FaLock aria-hidden="true" />,
    },
  ];

  useEffect(() => {
    const ordersController = new AbortController();
    const reviewsController = new AbortController();

    const fetchMyOrders = async () => {
      try {
        const result = await axios.get(`${API_BASE_URL}/orders/my-orders`, {
          withCredentials: true,
          signal: ordersController.signal,
        });
        setMyOrders(Array.isArray(result.data?.data) ? result.data.data : []);
      } catch (error) {
        if (error?.code !== "ERR_CANCELED") {
          setMyOrders([]);
        }
      }
    };

    const fetchMyReviews = async () => {
      try {
        const result = await axios.get(`${API_BASE_URL}/product/my-reviews`, {
          withCredentials: true,
          signal: reviewsController.signal,
        });
        setMyReviews(Array.isArray(result.data?.data) ? result.data.data : []);
      } catch (error) {
        if (error?.code !== "ERR_CANCELED") {
          setMyReviews([]);
        }
      }
    };

    fetchMyOrders();
    fetchMyReviews();

    return () => {
      ordersController.abort();
      reviewsController.abort();
    };
  }, []);

  if (loading) {
    return <LoadingPage />;
  }

  const handleLogout = async () => {
    if (loggingOut) return;
    try {
      setLoggingOut(true);
      await axios.post(
        `${API_BASE_URL}/auth/logout`,
        {},
        { withCredentials: true }
      );
      setUserData(null);
      toast.success("Logged out successfully.");
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to log out.");
    } finally {
      setLoggingOut(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (updatingPassword) return;

    const formElement = e.currentTarget;
    const formData = new FormData(formElement);

    const currentPassword = String(formData.get("currentPassword") || "");
    const newPassword = String(formData.get("newPassword") || "");
    const confirmPassword = String(formData.get("confirmPassword") || "");

    if (newPassword !== confirmPassword) {
      toast.error("Password didn't match!");
      return;
    }

    if (currentPassword === newPassword) {
      toast.error("New password must be different!");
      return;
    }

    try {
      setUpdatingPassword(true);
      const passChangeData = await axios.patch(
        `${API_BASE_URL}/auth/password`,
        { currentPassword, newPassword, confirmPassword },
        { withCredentials: true }
      );

      if (passChangeData.data?.success) {
        toast.success("Password changed! Please login again.");
        await axios.post(
          `${API_BASE_URL}/auth/logout`,
          {},
          { withCredentials: true }
        );
        setUserData(null);
        formElement.reset();
        navigate("/login", { replace: true });
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to update password!"
      );
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleDeleteAccountNotice = () => {
    Swal.fire({
      title: "Delete Account?",
      text: "Account deletion requires support verification. Please contact support to proceed.",
      icon: "info",
      confirmButtonColor: "#059669",
    });
  };

  const username = user?.username || "User";
  const email = user?.email || "Not provided";
  const userId = user?.id || user?._id || "Unavailable";
  const joinedDate = formatDate(user?.createdAt);

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-emerald-600"
          >
            <FaArrowLeft className="text-xs" aria-hidden="true" />
            Back to Home
          </Link>

          <h1 className="mt-5 text-2xl font-bold text-slate-900 sm:text-3xl">
            My Account
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your account and view your activity.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
          <aside className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-lg font-bold uppercase text-emerald-700">
                  {username.charAt(0) || "U"}
                </div>
                <div className="min-w-0">
                  <h2 className="truncate font-bold text-slate-900">
                    {username}
                  </h2>
                  <p className="truncate text-xs text-slate-500">{email}</p>
                </div>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-xs text-slate-400">Member since</p>
                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {joinedDate}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-3">
              <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Account
              </p>

              <nav aria-label="Account sections" className="mt-1 space-y-1">
                {menuItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    aria-current={activeTab === item.id ? "page" : undefined}
                    className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                      activeTab === item.id
                        ? "bg-emerald-50 text-emerald-700"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-sm">{item.icon}</span>
                    {item.label}
                  </button>
                ))}
              </nav>

              <div className="my-3 border-t border-slate-100" />

              <button
                type="button"
                disabled={loggingOut}
                onClick={handleLogout}
                className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-500 transition hover:bg-red-50 disabled:opacity-60"
              >
                <FaSignOutAlt aria-hidden="true" />
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            </div>
          </aside>

          <main className="min-w-0">
            {activeTab === "profile" && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
                  <h2 className="text-lg font-bold text-slate-900">
                    Personal Information
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Your personal account details.
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <p className="flex items-center gap-2 text-xs font-medium text-slate-400">
                        <FaUser aria-hidden="true" /> Full Name
                      </p>
                      <p className="mt-2 text-sm font-semibold text-slate-800">
                        {username}
                      </p>
                    </div>

                    <div>
                      <p className="flex items-center gap-2 text-xs font-medium text-slate-400">
                        <FaEnvelope aria-hidden="true" /> Email Address
                      </p>
                      <p className="mt-2 break-all text-sm font-semibold text-slate-800">
                        {email}
                      </p>
                    </div>

                    <div>
                      <p className="flex items-center gap-2 text-xs font-medium text-slate-400">
                        <FaIdCard aria-hidden="true" /> User ID
                      </p>
                      <p className="mt-2 break-all text-sm font-semibold text-slate-800">
                        {userId}
                      </p>
                    </div>

                    <div>
                      <p className="flex items-center gap-2 text-xs font-medium text-slate-400">
                        <FaRegCalendarAlt aria-hidden="true" /> Joined Date
                      </p>
                      <p className="mt-2 text-sm font-semibold text-slate-800">
                        {joinedDate}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                        <FaBox aria-hidden="true" />
                      </div>
                      <p className="text-sm font-medium text-slate-500">
                        Total Orders
                      </p>
                    </div>
                    <p className="mt-4 text-3xl font-bold text-slate-900">
                      {myOrders.length}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
                        <FaStar aria-hidden="true" />
                      </div>
                      <p className="text-sm font-medium text-slate-500">
                        Reviews Posted
                      </p>
                    </div>
                    <p className="mt-4 text-3xl font-bold text-slate-900">
                      {myReviews.length}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-red-100 bg-white p-5 sm:p-6">
                  <h3 className="font-bold text-slate-900">Delete Account</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Permanently delete your account and associated data.
                  </p>
                  <button
                    type="button"
                    onClick={handleDeleteAccountNotice}
                    className="mt-4 flex cursor-pointer items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    <FaTrash className="text-xs" aria-hidden="true" />
                    Delete Account
                  </button>
                </div>
              </div>
            )}

            {activeTab === "orders" && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
                <h2 className="text-lg font-bold text-slate-900">My Orders</h2>
                <p className="mt-1 text-sm text-slate-500">
                  View and track your previous orders.
                </p>

                <div className="mt-6 space-y-3">
                  {myOrders.length > 0 ? (
                    myOrders.map((order) => (
                      <OrderCard
                        key={order._id || order.orderId}
                        order={order}
                        setMyOrders={setMyOrders}
                      />
                    ))
                  ) : (
                    <p className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
                      You haven&apos;t placed any orders yet.
                    </p>
                  )}
                </div>
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
                <h2 className="text-lg font-bold text-slate-900">My Reviews</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Reviews and feedback shared by you.
                </p>

                <div className="mt-6 space-y-4">
                  {myReviews.length > 0 ? (
                    myReviews.map((review) => (
                      <ReviewCard
                        key={review._id || review.id}
                        review={review}
                        setMyReviews={setMyReviews}
                      />
                    ))
                  ) : (
                    <p className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-500">
                      You haven&apos;t posted any reviews yet.
                    </p>
                  )}
                </div>
              </div>
            )}

            {activeTab === "password" && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
                <h2 className="text-lg font-bold text-slate-900">
                  Change Password
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Update your password to keep your account secure.
                </p>

                <form
                  onSubmit={handleUpdatePassword}
                  className="mt-6 max-w-lg space-y-5"
                >
                  <div>
                    <label
                      htmlFor="currentPassword"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Current Password
                    </label>
                    <input
                      id="currentPassword"
                      type="password"
                      name="currentPassword"
                      autoComplete="current-password"
                      required
                      placeholder="Enter current password"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="newPassword"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      New Password
                    </label>
                    <input
                      id="newPassword"
                      type="password"
                      name="newPassword"
                      autoComplete="new-password"
                      minLength={8}
                      required
                      placeholder="Enter new password"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Confirm New Password
                    </label>
                    <input
                      id="confirmPassword"
                      type="password"
                      name="confirmPassword"
                      autoComplete="new-password"
                      minLength={8}
                      required
                      placeholder="Confirm new password"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={updatingPassword}
                    className="cursor-pointer rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {updatingPassword ? "Updating..." : "Update Password"}
                  </button>
                </form>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default ProfileLayout;

const OrderCard = ({ order, setMyOrders }) => {
  const statusStyles = {
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    Processing: "bg-blue-50 text-blue-700 border-blue-200",
    Shipped: "bg-purple-50 text-purple-700 border-purple-200",
    Delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Cancelled: "bg-red-50 text-red-700 border-red-200",
  };

  const handleOrderDelete = async (orderID) => {
    if (!orderID) return;

    const confirm = await Swal.fire({
      title: "Delete Order?",
      text: "Are you sure you want to delete this order?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#059669",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
    });

    if (!confirm.isConfirmed) return;

    try {
      const result = await axios.delete(
        `${API_BASE_URL}/orders/delete-order/${orderID}`,
        { withCredentials: true }
      );

      if (result.data?.success) {
        setMyOrders((prev) => prev.filter((item) => item._id !== orderID));
        Swal.fire({
          title: "Deleted!",
          text: "Order deleted successfully.",
          icon: "success",
          confirmButtonColor: "#059669",
        });
      }
    } catch (error) {
      Swal.fire({
        title: "Failed!",
        text: error?.response?.data?.message || "Failed to delete order!",
        icon: "error",
        confirmButtonColor: "#059669",
      });
    }
  };

  const statusStyle =
    statusStyles[order?.orderStatus] ||
    "bg-slate-50 text-slate-600 border-slate-200";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Order ID
          </p>
          <h3 className="mt-1 text-sm font-bold text-slate-800">
            #{String(order?._id || order?.orderId || "").slice(-8).toUpperCase()}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {formatDate(order?.createdAt)}
          </p>
        </div>

        <span
          className={`w-fit rounded-full border px-3 py-1.5 text-xs font-semibold ${statusStyle}`}
        >
          {order?.orderStatus || "Unknown"}
        </span>
      </div>

      <div className="my-5 border-t border-slate-100" />

      <div className="space-y-4">
        {order?.items?.map((item, index) => {
          const imageSrc =
            typeof item?.image === "string"
              ? item.image
              : item?.image?.url || "/placeholder.png";

          return (
            <div
              key={item.productId || index}
              className="flex items-center gap-3"
            >
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-50">
                <img
                  src={imageSrc}
                  alt={item.name || "Ordered item"}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h4 className="truncate text-sm font-semibold text-slate-800">
                  {item.name}
                </h4>
                <p className="mt-1 text-xs text-slate-500">
                  ৳{item.unitPrice} × {item.quantity}
                </p>
              </div>

              <p className="shrink-0 text-sm font-bold text-slate-800">
                ৳{item.totalPrice}
              </p>
            </div>
          );
        })}
      </div>

      <div className="my-5 border-t border-slate-100" />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-400">DELIVERY ADDRESS</p>
          <p className="mt-1 text-sm font-medium text-slate-700">
            {order?.deliveryAddress?.address}, {order?.deliveryAddress?.area}
          </p>
          <p className="text-xs text-slate-500">
            {order?.deliveryAddress?.city}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            {order?.totalItems || 0} items · {order?.paymentMethod || "COD"}
          </p>
        </div>

        <div className="flex items-center justify-between gap-5 sm:flex-col sm:items-end">
          <p className="text-xs font-medium text-slate-400">TOTAL AMOUNT</p>
          <p className="text-xl font-extrabold text-emerald-600">
            ৳{Number(order?.totalAmount || 0).toLocaleString("en-BD")}
          </p>

          <button
            type="button"
            onClick={() => handleOrderDelete(order?._id)}
            className="btn btn-sm cursor-pointer bg-red-500 px-5 text-white hover:bg-red-600"
          >
            Cancel Order
          </button>
        </div>
      </div>
    </div>
  );
};

const ReviewCard = ({ review, setMyReviews }) => {
  const rating = Number(review?.starRating || 0);

  const handleDeleteReview = async (id) => {
    if (!id) return;

    const confirm = await Swal.fire({
      title: "Delete Review?",
      text: "Are you sure you want to delete this review?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#059669",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
    });

    if (!confirm.isConfirmed) return;

    try {
      const result = await axios.delete(`${API_BASE_URL}/product/delete/${id}`, {
        withCredentials: true,
      });

      if (result.data?.success) {
        setMyReviews((prev) => prev.filter((item) => item._id !== id));
        Swal.fire({
          title: "Deleted!",
          text: "Your review has been deleted successfully.",
          icon: "success",
          confirmButtonColor: "#059669",
        });
      }
    } catch (error) {
      Swal.fire({
        title: "Failed!",
        text: error?.response?.data?.message || "Failed to delete review!",
        icon: "error",
        confirmButtonColor: "#059669",
      });
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1" aria-label={`Rated ${rating} out of 5`}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              size={17}
              aria-hidden="true"
              className={
                star <= rating
                  ? "fill-amber-400 text-amber-400"
                  : "text-slate-200"
              }
            />
          ))}
          <span className="ml-2 text-sm font-bold text-slate-700">
            {rating.toFixed(1)}
          </span>
        </div>

        <span className="text-xs text-slate-400">
          {formatDate(review?.reviewDate)}
        </span>
      </div>

      <div className="my-4 border-t border-slate-100" />

      <p className="text-sm leading-7 text-slate-600">
        {review?.reviewContent || "No review content available."}
      </p>

      <div className="mt-5 flex justify-end gap-2">
        <Link
          to={`/products/${review?.productID}`}
          className="group inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
        >
          View Product
          <ArrowUpRight
            size={16}
            aria-hidden="true"
            className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </Link>

        <button
          type="button"
          className="btn btn-sm cursor-pointer bg-red-500 px-5 text-white hover:bg-red-600"
          onClick={() => handleDeleteReview(review?._id)}
        >
          Delete Review
          <Trash size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};