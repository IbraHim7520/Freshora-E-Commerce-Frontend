import { useState } from "react";
import { Link } from "react-router";
import axios from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  FaArrowLeft,
  FaCheckCircle,
  FaMapMarkerAlt,
  FaShieldAlt,
  FaShoppingCart,
  FaTrash,
  FaTruck,
} from "react-icons/fa";
import envConfig from "../utils/env.config.js";

const API_BASE_URL = envConfig.BACKEND_URL || import.meta.env.VITE_API_BASE_URL;

const getCartData = async ({ signal }) => {
  const res = await axios.get(`${API_BASE_URL}/carts/my-cart`, {
    withCredentials: true,
    signal,
  });

  const payload = res.data?.data;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
};

const formatPrice = (price) => `৳${Number(price || 0).toLocaleString("en-BD")}`;

const CartPage = () => {
  const queryClient = useQueryClient();
  const [submittingOrder, setSubmittingOrder] = useState(false);

  const {
    data: cartData = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["my-cart"],
    queryFn: getCartData,
    staleTime: 30_000,
    retry: 1,
  });

  const deleteCartMutation = useMutation({
    mutationFn: async (cartId) => {
      const res = await axios.delete(`${API_BASE_URL}/carts/${cartId}`, {
        withCredentials: true,
      });
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(data?.message || "Item removed from cart");
      queryClient.invalidateQueries({ queryKey: ["my-cart"] });
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to remove item");
    },
  });

  const subtotal = cartData.reduce(
    (total, item) => total + Number(item.totalPrice || 0),
    0
  );

  const totalItems = cartData.reduce(
    (total, item) => total + Number(item.totalQuantity || 0),
    0
  );

  if (isLoading) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center gap-3 bg-emerald-50/25 px-4">
        <span
          className="loading loading-spinner loading-lg text-emerald-600"
          aria-hidden="true"
        />
        <p className="text-xs font-medium text-slate-500 sm:text-sm">
          Loading your shopping cart...
        </p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center gap-4 bg-emerald-50/25 px-4 text-center">
        <div className="w-full max-w-md rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-base font-bold text-slate-800 sm:text-lg">
            Failed to load your cart.
          </p>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Please check your connection and try again.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-5 cursor-pointer rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 sm:text-sm"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const handleDeleteCartItem = (cartItemId) => {
    if (!cartItemId || deleteCartMutation.isPending) return;
    deleteCartMutation.mutate(cartItemId);
  };

  const handleConfirmOrder = async (e) => {
    e.preventDefault();

    if (cartData.length === 0 || submittingOrder) return;

    const formElement = e.currentTarget;
    const formData = new FormData(formElement);
    const readTrimmed = (key) => String(formData.get(key) || "").trim();

    const orderData = {
      customerName: readTrimmed("customerName"),
      phone: readTrimmed("phone"),
      address: readTrimmed("address"),
      area: readTrimmed("area"),
      city: readTrimmed("city"),
      postalCode: readTrimmed("postalCode"),
      deliveryNote: readTrimmed("deliveryNote"),
      items: cartData.map((item) => ({
        productId: item?.productId?._id || item?.productId,
        quantity: Number(item.totalQuantity) || 1,
        unitPrice: Number(item.unitPrice) || 0,
        totalPrice: Number(item.totalPrice) || 0,
      })),
      subtotal,
      totalItems,
    };

    try {
      setSubmittingOrder(true);
      const res = await axios.post(`${API_BASE_URL}/orders/create`, orderData, {
        withCredentials: true,
      });

      if (res.data?.success) {
        toast.success("Order placed successfully!");
        formElement.reset();
        queryClient.invalidateQueries({ queryKey: ["my-cart"] });
        queryClient.invalidateQueries({ queryKey: ["my-orders"] });
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to place order!");
    } finally {
      setSubmittingOrder(false);
    }
  };

  return (
    <section className="min-h-screen bg-emerald-50/25 px-3 py-6 sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm sm:mb-8 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-600 sm:h-10 sm:w-10">
                <FaShoppingCart className="text-base sm:text-lg" aria-hidden="true" />
              </div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl lg:text-3xl">
                Shopping Cart
              </h1>
            </div>
            <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">
              You have{" "}
              <span className="font-semibold text-emerald-700">
                {totalItems}
              </span>{" "}
              {totalItems === 1 ? "item" : "items"} in your cart.
            </p>
          </div>

          <Link
            to="/shop"
            className="inline-flex items-center gap-2 self-start rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 sm:self-center sm:text-sm"
          >
            <FaArrowLeft className="text-xs" aria-hidden="true" />
            <span>Continue Shopping</span>
          </Link>
        </div>

        {cartData.length === 0 ? (
          <div className="rounded-2xl border border-emerald-100 bg-white px-5 py-14 text-center shadow-sm sm:rounded-3xl sm:px-5 sm:py-20">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 ring-8 ring-emerald-50/60">
              <FaShoppingCart className="text-3xl text-emerald-600" aria-hidden="true" />
            </div>

            <span className="mb-2.5 inline-block rounded-full bg-emerald-100/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              Empty Basket
            </span>

            <h2 className="mb-2 text-xl font-extrabold text-slate-900 sm:text-2xl">
              Your cart is empty!
            </h2>

            <p className="mx-auto mb-6 max-w-md text-xs leading-relaxed text-slate-500 sm:text-sm">
              Looks like you haven&apos;t added anything to your cart yet.
              Explore fresh groceries and daily essentials.
            </p>

            <Link
              to="/shop"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 sm:text-sm"
            >
              <FaArrowLeft className="text-xs" aria-hidden="true" />
              <span>Continue Shopping</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3 lg:gap-8">
            <div className="space-y-3.5 sm:space-y-4 lg:col-span-2">
              {cartData.map((item) => {
                const productId = item?.productId?._id || item?.productId;
                const productImage = item?.image?.url || item?.image || "";
                const isDeletingThis =
                  deleteCartMutation.isPending &&
                  deleteCartMutation.variables === item?._id;

                return (
                  <div
                    key={item._id}
                    className="flex flex-col gap-3.5 rounded-2xl border border-emerald-100 bg-white p-3.5 shadow-sm transition hover:border-emerald-200 hover:shadow-md sm:flex-row sm:items-center sm:gap-4 sm:p-4"
                  >
                    <Link
                      to={`/products/${productId}`}
                      className="flex h-36 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border border-emerald-100/80 bg-emerald-50/50 sm:h-24 sm:w-24"
                    >
                      {productImage ? (
                        <img
                          src={productImage}
                          alt={item.name || "Cart item"}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <FaShoppingCart
                          className="text-2xl text-emerald-300"
                          aria-hidden="true"
                        />
                      )}
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="min-w-0">
                        <Link
                          to={`/products/${productId}`}
                          className="line-clamp-1 text-base font-bold text-slate-800 transition-colors hover:text-emerald-700 sm:text-lg"
                        >
                          {item.name}
                        </Link>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 sm:text-sm">
                          <span>
                            Unit Price:{" "}
                            <strong className="font-semibold text-slate-700">
                              {formatPrice(item.unitPrice)}
                            </strong>
                          </span>
                          <span>
                            Qty:{" "}
                            <strong className="font-semibold text-emerald-700">
                              {item.totalQuantity}
                            </strong>
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center justify-between gap-4 border-t border-emerald-50 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                        <p className="text-base font-extrabold text-emerald-700 sm:text-lg">
                          {formatPrice(item.totalPrice)}
                        </p>

                        <button
                          type="button"
                          disabled={isDeletingThis}
                          onClick={() => handleDeleteCartItem(item?._id)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-red-100 bg-red-50/60 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:border-red-200 hover:bg-red-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <FaTrash className="text-[11px]" aria-hidden="true" />
                          <span>{isDeletingThis ? "Removing..." : "Remove"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              <div className="grid grid-cols-1 gap-3 rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm sm:grid-cols-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <FaTruck className="text-sm" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      Fast Doorstep Delivery
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Freshly packed and delivered on time
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <FaShieldAlt className="text-sm" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      Quality Assured
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Checked for freshness before dispatch
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleConfirmOrder}
              className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-6 lg:sticky lg:top-20"
            >
              <div className="mb-5 flex items-center gap-2">
                <FaMapMarkerAlt
                  className="text-sm text-emerald-600"
                  aria-hidden="true"
                />
                <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                  Delivery Information
                </h2>
              </div>

              <div className="mb-3.5">
                <label
                  htmlFor="customerName"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Full Name *
                </label>
                <input
                  id="customerName"
                  type="text"
                  name="customerName"
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 text-xs text-slate-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/15 sm:h-11 sm:text-sm"
                />
              </div>

              <div className="mb-3.5">
                <label
                  htmlFor="phone"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Phone Number *
                </label>
                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  placeholder="01XXXXXXXXX"
                  pattern="01[0-9]{9}"
                  autoComplete="tel"
                  required
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 text-xs text-slate-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/15 sm:h-11 sm:text-sm"
                />
              </div>

              <div className="mb-3.5">
                <label
                  htmlFor="address"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Full Address *
                </label>
                <textarea
                  id="address"
                  name="address"
                  rows={2}
                  placeholder="House number, road number, building..."
                  autoComplete="street-address"
                  required
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-xs text-slate-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/15 sm:text-sm"
                />
              </div>

              <div className="mb-3.5">
                <label
                  htmlFor="area"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Area / Thana *
                </label>
                <input
                  id="area"
                  type="text"
                  name="area"
                  placeholder="e.g. Dhanmondi"
                  required
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 text-xs text-slate-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/15 sm:h-11 sm:text-sm"
                />
              </div>

              <div className="mb-3.5 grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="city"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    City *
                  </label>
                  <input
                    id="city"
                    type="text"
                    name="city"
                    placeholder="Dhaka"
                    autoComplete="address-level2"
                    required
                    className="h-10 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs text-slate-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/15 sm:h-11 sm:text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="postalCode"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Postal Code
                  </label>
                  <input
                    id="postalCode"
                    type="text"
                    name="postalCode"
                    placeholder="1205"
                    autoComplete="postal-code"
                    className="h-10 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-xs text-slate-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/15 sm:h-11 sm:text-sm"
                  />
                </div>
              </div>

              <div className="mb-5">
                <label
                  htmlFor="deliveryNote"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Delivery Note (Optional)
                </label>
                <textarea
                  id="deliveryNote"
                  name="deliveryNote"
                  rows={2}
                  placeholder="Any special instructions..."
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-xs text-slate-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/15 sm:text-sm"
                />
              </div>

              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
                <h2 className="mb-3.5 text-base font-extrabold text-slate-900 sm:text-lg">
                  Order Summary
                </h2>

                <div className="space-y-2.5 border-b border-emerald-200/60 pb-3.5 text-xs sm:text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Total Items</span>
                    <span className="font-semibold text-slate-800">
                      {totalItems}
                    </span>
                  </div>

                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span className="font-semibold text-slate-800">
                      {formatPrice(subtotal)}
                    </span>
                  </div>

                  <div className="flex justify-between text-slate-600">
                    <span>Delivery Fee</span>
                    <span className="font-semibold text-emerald-700">
                      Calculated at checkout
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3.5">
                  <span className="text-sm font-bold text-slate-800 sm:text-base">
                    Total
                  </span>

                  <span className="text-xl font-extrabold text-emerald-700 sm:text-2xl">
                    {formatPrice(subtotal)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submittingOrder}
                className="mt-4 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:h-12 sm:text-sm"
              >
                <FaCheckCircle className="text-xs sm:text-sm" aria-hidden="true" />
                <span>
                  {submittingOrder ? "Placing Order..." : "Confirm Order"}
                </span>
              </button>

              <p className="mt-3 text-center text-[11px] text-slate-400">
                Please verify your delivery information before confirming.
              </p>
            </form>
          </div>
        )}
      </div>
    </section>
  );
};

export default CartPage;