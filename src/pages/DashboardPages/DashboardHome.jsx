import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import axios from "axios";
import toast from "react-hot-toast";
import {
  ArrowRight,
  CalendarDays,
  ChartNoAxesCombined,
  CheckCircle,
  Clock,
  CreditCard,
  Package,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Truck,
  Wallet,
  XCircle,
} from "lucide-react";
import envConfig from "../../utils/env.config";

const API_BASE_URL = envConfig.BACKEND_URL || import.meta.env.VITE_API_BASE_URL;

const currency = (amount = 0) =>
  `৳${Number(amount || 0).toLocaleString("en-BD")}`;

function DashboardHome() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = useCallback(async (signal) => {
    try {
      setLoading(true);

      const response = await axios.get(`${API_BASE_URL}/users/analytics`, {
        withCredentials: true,
        signal,
      });

      if (response.data?.success) {
        setAnalytics(response.data.data);
      } else {
        throw new Error(response.data?.message || "Analytics fetch failed");
      }
    } catch (error) {
      if (error?.code === "ERR_CANCELED") return;
      console.error(error);
      toast.error("Failed to load dashboard data");
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchAnalytics(controller.signal);
    return () => controller.abort();
  }, [fetchAnalytics]);

  const stats = [
    {
      title: "Total Orders",
      value: analytics?.totalOrders ?? 0,
      icon: ShoppingBag,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      title: "Total Revenue",
      value: currency(analytics?.totalRevenue),
      icon: Wallet,
      color: "text-green-600",
      bg: "bg-green-100",
    },
    {
      title: "Pending Orders",
      value: analytics?.pendingOrders ?? 0,
      icon: Clock,
      color: "text-yellow-600",
      bg: "bg-yellow-100",
    },
    {
      title: "Delivered Orders",
      value: analytics?.deliveredOrders ?? 0,
      icon: CheckCircle,
      color: "text-emerald-600",
      bg: "bg-emerald-100",
    },
  ];

  const orderStatuses = [
    {
      title: "Pending",
      value: analytics?.pendingOrders ?? 0,
      icon: Clock,
      color: "bg-yellow-500",
    },
    {
      title: "Processing",
      value: analytics?.processingOrders ?? 0,
      icon: Package,
      color: "bg-blue-500",
    },
    {
      title: "Shipped",
      value: analytics?.shippedOrders ?? 0,
      icon: Truck,
      color: "bg-purple-500",
    },
    {
      title: "Delivered",
      value: analytics?.deliveredOrders ?? 0,
      icon: CheckCircle,
      color: "bg-green-500",
    },
    {
      title: "Cancelled",
      value: analytics?.cancelledOrders ?? 0,
      icon: XCircle,
      color: "bg-red-500",
    },
  ];

  const financialOverview = [
    {
      title: "Collected Amount",
      value: currency(analytics?.collectedAmount),
      color: "text-green-600",
      icon: Wallet,
    },
    {
      title: "Unpaid Amount",
      value: currency(analytics?.unpaidAmount),
      color: "text-red-500",
      icon: CreditCard,
    },
    {
      title: "Pending Order Value",
      value: currency(analytics?.pendingAmount),
      color: "text-yellow-600",
      icon: Clock,
    },
    {
      title: "Average Order Value",
      value: currency(analytics?.averageOrderValue),
      color: "text-blue-600",
      icon: TrendingUp,
    },
  ];

  if (loading) {
    return (
      <div className="space-y-5 animate-pulse p-6">
        <div className="h-10 w-64 rounded-lg bg-slate-200 dark:bg-slate-800" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-32 rounded-2xl bg-slate-200 dark:bg-slate-800"
            />
          ))}
        </div>
        <div className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-7 bg-slate-50 p-4 md:p-6 dark:bg-slate-950">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 md:text-3xl dark:text-white">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome back! Here&apos;s what&apos;s happening with your store.
          </p>
          <p className="mt-2 flex items-center gap-2 text-xs text-slate-400">
            <CalendarDays size={14} aria-hidden="true" />
            {new Date().toLocaleDateString("en-BD", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchAnalytics()}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
        >
          <RefreshCw size={16} aria-hidden="true" />
          Refresh
        </button>
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">
            Store Overview
          </h2>

          <Link
            to="/dashboard/analytics"
            className="flex items-center gap-1 text-sm text-blue-600 hover:underline"
          >
            Detailed Analytics <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">{item.title}</p>

                  <div className={`rounded-xl p-2.5 ${item.bg} ${item.color}`}>
                    <Icon size={20} aria-hidden="true" />
                  </div>
                </div>

                <h3 className="mt-4 text-2xl font-bold text-slate-800 dark:text-white">
                  {item.value}
                </h3>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-6 text-white">
          <div className="flex items-center gap-2">
            <ShoppingBag size={20} aria-hidden="true" />
            <h3 className="font-semibold">Today&apos;s Orders</h3>
          </div>

          <h2 className="mt-5 text-4xl font-bold">
            {analytics?.todayOrders ?? 0}
          </h2>

          <p className="mt-2 text-sm text-blue-100">Orders received today</p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 p-6 text-white">
          <div className="flex items-center gap-2">
            <Wallet size={20} aria-hidden="true" />
            <h3 className="font-semibold">Today&apos;s Revenue</h3>
          </div>

          <h2 className="mt-5 text-4xl font-bold">
            {currency(analytics?.todayRevenue)}
          </h2>

          <p className="mt-2 text-sm text-emerald-100">
            Delivered orders today
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">
              Order Status
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Current order distribution
            </p>
          </div>

          <ChartNoAxesCombined
            className="text-blue-500"
            size={22}
            aria-hidden="true"
          />
        </div>

        <div className="space-y-5">
          {orderStatuses.map((item) => {
            const totalOrders = Number(analytics?.totalOrders || 0);
            const rawPercentage = totalOrders
              ? (Number(item.value || 0) / totalOrders) * 100
              : 0;
            const percentage = Math.min(100, Math.max(0, rawPercentage));

            const Icon = item.icon;

            return (
              <div key={item.title}>
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon
                      size={17}
                      className="text-slate-500"
                      aria-hidden="true"
                    />
                    <span className="text-sm text-slate-700 dark:text-slate-300">
                      {item.title}
                    </span>
                  </div>

                  <span className="text-sm font-bold text-slate-800 dark:text-white">
                    {item.value}
                    <span className="ml-2 text-xs font-normal text-slate-400">
                      ({percentage.toFixed(1)}%)
                    </span>
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-bold text-slate-800 dark:text-white">
          Financial Overview
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {financialOverview.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <Icon size={21} className={item.color} aria-hidden="true" />

                <p className="mt-4 text-sm text-slate-500">{item.title}</p>

                <h3 className={`mt-2 text-xl font-bold ${item.color}`}>
                  {item.value}
                </h3>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-bold text-slate-800 dark:text-white">
            Store Performance
          </h3>

          <div className="mt-6 flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Delivery Success Rate</p>
              <h2 className="mt-2 text-3xl font-bold text-green-600">
                {Number(analytics?.deliverySuccessRate ?? 0).toFixed(1)}%
              </h2>
            </div>

            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600">
              <TrendingUp size={27} aria-hidden="true" />
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Based on delivered orders compared to all orders.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-bold text-slate-800 dark:text-white">
            Order Activity
          </h3>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-slate-500">Active Orders</p>
              <h2 className="mt-2 text-3xl font-bold text-blue-600">
                {analytics?.activeOrders ?? 0}
              </h2>
            </div>

            <div>
              <p className="text-sm text-slate-500">Running Orders</p>
              <h2 className="mt-2 text-3xl font-bold text-purple-600">
                {analytics?.runningOrders ?? 0}
              </h2>
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Pending, processing and shipped orders.
          </p>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 py-3 dark:border-slate-800">
        <p className="text-xs text-slate-500">Freshora Admin Dashboard</p>

        <Link
          to="/dashboard/analytics"
          className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline"
        >
          View Full Analytics <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

export default DashboardHome;