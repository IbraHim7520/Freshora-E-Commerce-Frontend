import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Trash } from "lucide-react";
import {
  FiCalendar,
  FiCreditCard,
  FiMapPin,
  FiPackage,
  FiPhone,
  FiRefreshCw,
  FiShoppingBag,
  FiTruck,
  FiUser,
} from "react-icons/fi";
import envConfig from "../../utils/env.config";
import ListSkeleton from "../../components/ui/ListSkeleton";

const API_BASE_URL = envConfig.BACKEND_URL || import.meta.env.VITE_API_BASE_URL;

const statusStyles = {
  Pending: "bg-amber-50 text-amber-600 border-amber-200",
  Processing: "bg-blue-50 text-blue-600 border-blue-200",
  Shipped: "bg-purple-50 text-purple-600 border-purple-200",
  Delivered: "bg-emerald-50 text-emerald-600 border-emerald-200",
  Cancelled: "bg-red-50 text-red-600 border-red-200",
};

const orderStatuses = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const formatDate = (date) => {
  if (!date) return "N/A";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "N/A";
  return parsed.toLocaleString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const formatPrice = (price) =>
  `৳${Number(price || 0).toLocaleString("en-BD")}`;

const ManageOrdersPage = () => {
  const [ordersData, setOrdersData] = useState([]);
  const [orderLoading, setOrderLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingOrder, setUpdatingOrder] = useState(null);
  const [deletingOrder, setDeletingOrder] = useState(null);

  const fetchOrderData = useCallback(async (signal) => {
    try {
      setOrderLoading(true);
      setError("");

      const result = await axios.get(`${API_BASE_URL}/orders/all-orders`, {
        withCredentials: true,
        signal,
      });

      const list = Array.isArray(result?.data?.data) ? result.data.data : [];
      setOrdersData(list);
    } catch (err) {
      if (err?.code === "ERR_CANCELED") return;
      console.error(err);
      setError("Failed to load orders. Please try again.");
    } finally {
      if (!signal?.aborted) {
        setOrderLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchOrderData(controller.signal);
    return () => controller.abort();
  }, [fetchOrderData]);

  const counts = useMemo(() => {
    let pending = 0;
    let shipped = 0;
    let delivered = 0;

    for (const order of ordersData) {
      if (order.orderStatus === "Pending") pending += 1;
      else if (order.orderStatus === "Shipped") shipped += 1;
      else if (order.orderStatus === "Delivered") delivered += 1;
    }

    return {
      total: ordersData.length,
      pending,
      shipped,
      delivered,
    };
  }, [ordersData]);

  const handleStatusChange = async (orderId, newStatus) => {
    if (!orderId || updatingOrder === orderId) return;

    const previousOrders = ordersData;
    setUpdatingOrder(orderId);

    setOrdersData((prev) =>
      prev.map((order) =>
        order._id === orderId ? { ...order, orderStatus: newStatus } : order
      )
    );

    try {
      await axios.patch(
        `${API_BASE_URL}/orders/update-status/${orderId}`,
        { orderStatus: newStatus },
        { withCredentials: true }
      );
      toast.success("Status Updated!");
    } catch (err) {
      console.error(err);
      setOrdersData(previousOrders);
      toast.error(err?.response?.data?.message || "Status update failed!");
    } finally {
      setUpdatingOrder(null);
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!orderId || deletingOrder === orderId) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this order?"
    );
    if (!confirmed) return;

    try {
      setDeletingOrder(orderId);

      await axios.delete(`${API_BASE_URL}/orders/delete-order/${orderId}`, {
        withCredentials: true,
      });

      setOrdersData((prev) => prev.filter((order) => order._id !== orderId));
      toast.success("Order deleted successfully!");
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Failed to delete order!");
    } finally {
      setDeletingOrder(null);
    }
  };

  if (orderLoading) {
    return <ListSkeleton count={8} />;
  }

  if (error) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center dark:bg-slate-900">
        <p className="mb-4 text-red-500">{error}</p>
        <button
          type="button"
          onClick={() => fetchOrderData()}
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
            Manage Orders
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage and track all customer orders.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchOrderData()}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <FiRefreshCw aria-hidden="true" />
          Refresh Orders
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <FiShoppingBag size={20} aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Total Orders</p>
              <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                {counts.total}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <FiPackage size={20} aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Pending</p>
              <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                {counts.pending}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
              <FiTruck size={20} aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Shipped</p>
              <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                {counts.shipped}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <FiPackage size={20} aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Delivered</p>
              <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                {counts.delivered}
              </h2>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-5">
        {ordersData.length === 0 ? (
          <div className="rounded-2xl border border-slate-100 bg-white py-16 text-center dark:border-slate-800 dark:bg-slate-900">
            <FiShoppingBag
              className="mx-auto mb-3 text-4xl text-slate-300"
              aria-hidden="true"
            />
            <h3 className="font-semibold text-slate-700 dark:text-white">
              No Orders Found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Customer orders will appear here.
            </p>
          </div>
        ) : (
          ordersData.map((order) => {
            const shortId = String(order._id || "").slice(-8).toUpperCase();
            const isUpdating = updatingOrder === order._id;
            const isDeleting = deletingOrder === order._id;

            return (
              <div
                key={order._id}
                className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="border-b border-slate-100 p-4 sm:p-5 dark:border-slate-800">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div>
                      <div className="mb-2 flex items-center gap-2">
                        <FiPackage
                          className="text-emerald-600"
                          aria-hidden="true"
                        />
                        <h3 className="font-bold text-slate-800 dark:text-white">
                          Order #{shortId || "N/A"}
                        </h3>
                      </div>

                      <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <FiCalendar aria-hidden="true" />
                          {formatDate(order.createdAt)}
                        </span>

                        <span className="flex items-center gap-1">
                          <FiShoppingBag aria-hidden="true" />
                          {order.totalItems} Items
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                          statusStyles[order.orderStatus] ||
                          statusStyles.Pending
                        }`}
                      >
                        {order.orderStatus}
                      </span>

                      <div className="flex items-center gap-2">
                        <select
                          aria-label={`Order status for ${shortId || "order"}`}
                          value={order.orderStatus}
                          disabled={isUpdating || isDeleting}
                          onChange={(e) =>
                            handleStatusChange(order._id, e.target.value)
                          }
                          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none focus:border-emerald-500 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        >
                          {orderStatuses.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>

                        {isUpdating && (
                          <span className="text-xs text-emerald-600">
                            Updating...
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteOrder(order._id)}
                          disabled={isDeleting || isUpdating}
                          aria-label={`Delete order ${shortId || ""}`}
                          title="Delete Order"
                          className="cursor-pointer rounded-lg bg-red-50 px-3 py-2 text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isDeleting ? (
                            <FiRefreshCw
                              size={16}
                              className="animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <Trash size={16} aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 p-4 sm:p-5 xl:grid-cols-3">
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">
                      Customer Information
                    </h4>

                    <div className="space-y-3 text-sm">
                      <div className="flex items-start gap-3">
                        <FiUser
                          className="mt-1 shrink-0 text-slate-400"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-xs text-slate-400">
                            Customer Name
                          </p>
                          <p className="font-medium text-slate-700 dark:text-slate-200">
                            {order.customerName}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <FiPhone
                          className="mt-1 shrink-0 text-slate-400"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-xs text-slate-400">Phone Number</p>
                          <p className="font-medium text-slate-700 dark:text-slate-200">
                            {order.phone}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <FiMapPin
                          className="mt-1 shrink-0 text-slate-400"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-xs text-slate-400">
                            Delivery Address
                          </p>
                          <p className="font-medium text-slate-700 dark:text-slate-200">
                            {order.deliveryAddress?.address},{" "}
                            {order.deliveryAddress?.area},{" "}
                            {order.deliveryAddress?.city} -{" "}
                            {order.deliveryAddress?.postalCode}
                          </p>
                          {order.deliveryAddress?.deliveryNote && (
                            <p className="mt-1 text-xs text-slate-400">
                              Note: {order.deliveryAddress.deliveryNote}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 xl:col-span-2">
                    <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">
                      Ordered Products
                    </h4>

                    <div className="space-y-3">
                      {order.items?.map((item, index) => (
                        <div
                          key={item.productId || index}
                          className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70"
                        >
                          <img
                            src={item.image?.url || "/placeholder.png"}
                            alt={item.name}
                            className="h-14 w-14 shrink-0 rounded-lg bg-slate-200 object-cover"
                          />

                          <div className="min-w-0 flex-1">
                            <h5 className="truncate text-sm font-semibold text-slate-700 dark:text-white">
                              {item.name}
                            </h5>
                            <p className="mt-1 text-xs text-slate-500">
                              Qty: {item.quantity} ×{" "}
                              {formatPrice(item.unitPrice)}
                            </p>
                          </div>

                          <p className="text-sm font-bold text-slate-800 dark:text-white">
                            {formatPrice(item.totalPrice)}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 gap-4 pt-3 sm:grid-cols-2">
                      <div className="space-y-2 rounded-xl border border-slate-100 p-4 dark:border-slate-700">
                        <h5 className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-white">
                          <FiCreditCard
                            className="text-emerald-600"
                            aria-hidden="true"
                          />
                          Payment Information
                        </h5>

                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Method</span>
                          <span className="font-semibold text-slate-700 dark:text-slate-200">
                            {order.paymentMethod}
                          </span>
                        </div>

                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Payment Status</span>
                          <span
                            className={`font-semibold ${
                              order.paymentStatus === "Paid"
                                ? "text-emerald-600"
                                : "text-amber-600"
                            }`}
                          >
                            {order.paymentStatus}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2 rounded-xl border border-slate-100 p-4 dark:border-slate-700">
                        <h5 className="text-sm font-semibold text-slate-700 dark:text-white">
                          Order Summary
                        </h5>

                        <div className="flex justify-between text-xs text-slate-500">
                          <span>Subtotal</span>
                          <span>{formatPrice(order.subtotal)}</span>
                        </div>

                        <div className="flex justify-between text-xs text-slate-500">
                          <span>Delivery Fee</span>
                          <span>{formatPrice(order.deliveryFee)}</span>
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-100 pt-2 dark:border-slate-700">
                          <span className="text-sm font-bold text-slate-700 dark:text-white">
                            Total
                          </span>
                          <span className="text-lg font-bold text-emerald-600">
                            {formatPrice(order.totalAmount)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ManageOrdersPage;