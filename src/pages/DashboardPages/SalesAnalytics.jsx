import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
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
import toast from "react-hot-toast";
import envConfig from "../../utils/env.config";
import axios from "axios";

const API_BASE_URL = envConfig.BACKEND_URL || import.meta.env.VITE_API_BASE_URL;

const STATUS_COLOR_MAP = {
  Delivered: "#16A34A",
  Pending: "#EAB308",
  Processing: "#3B82F6",
  Shipped: "#8B5CF6",
  Cancelled: "#EF4444",
};

const currency = (amount = 0) =>
  `৳${Number(amount || 0).toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;

const StatCard = ({ title, value, icon: Icon, color, description }) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
    <div className="mb-4 flex items-center justify-between">
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
        {title}
      </p>
      <div className={`rounded-xl p-2.5 ${color}`}>
        <Icon size={21} aria-hidden="true" />
      </div>
    </div>

    <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
      {value}
    </h3>

    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
      {description}
    </p>
  </div>
);

const LoadingSkeleton = () => (
  <div aria-busy="true" className="animate-pulse space-y-6">
    <div className="h-10 w-64 rounded-lg bg-slate-200 dark:bg-slate-800" />

    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="h-36 rounded-2xl bg-slate-200 dark:bg-slate-800"
        />
      ))}
    </div>

    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <div className="h-80 rounded-2xl bg-slate-200 dark:bg-slate-800" />
      <div className="h-80 rounded-2xl bg-slate-200 dark:bg-slate-800" />
    </div>
  </div>
);

const SalesAnalyticsPage = () => {
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState(false);

  const fetchAnalytics = useCallback(async (signal) => {
    try {
      setLoading(true);
      setError(false);

      const result = await axios.get(`${API_BASE_URL}/users/analytics`, {
        withCredentials: true,
        signal,
      });

      if (result.data?.success) {
        setAnalytics(result.data.data);
      } else {
        throw new Error("Failed to fetch analytics");
      }
    } catch (err) {
      if (err?.code === "ERR_CANCELED") return;
      console.error("Analytics Error:", err);
      setError(true);
      toast.error("Failed to load sales analytics");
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

  const statusData = useMemo(() => {
    if (!analytics) return [];
    return [
      { name: "Delivered", value: Number(analytics.deliveredOrders) || 0 },
      { name: "Pending", value: Number(analytics.pendingOrders) || 0 },
      { name: "Processing", value: Number(analytics.processingOrders) || 0 },
      { name: "Shipped", value: Number(analytics.shippedOrders) || 0 },
      { name: "Cancelled", value: Number(analytics.cancelledOrders) || 0 },
    ].filter((item) => item.value > 0);
  }, [analytics]);

  const financialData = useMemo(() => {
    if (!analytics) return [];
    return [
      { name: "Revenue", amount: Number(analytics.totalRevenue) || 0 },
      { name: "Collected", amount: Number(analytics.collectedAmount) || 0 },
      { name: "Unpaid", amount: Number(analytics.unpaidAmount) || 0 },
      { name: "Pending Orders", amount: Number(analytics.pendingAmount) || 0 },
    ];
  }, [analytics]);

  if (loading) {
    return (
      <div className="p-4 md:p-6">
        <LoadingSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-5 text-center">
        <div className="mb-4 rounded-full bg-red-100 p-4 text-red-500">
          <ChartNoAxesCombined size={32} aria-hidden="true" />
        </div>

        <h2 className="text-xl font-bold text-slate-800 dark:text-white">
          Failed to load analytics
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Something went wrong while fetching sales data.
        </p>

        <button
          type="button"
          onClick={() => fetchAnalytics()}
          className="mt-5 flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          <RefreshCw size={16} aria-hidden="true" />
          Try Again
        </button>
      </div>
    );
  }

  if (!analytics || Number(analytics.totalOrders) === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-5 text-center">
        <Package size={45} className="mb-4 text-slate-400" aria-hidden="true" />

        <h2 className="text-xl font-bold text-slate-800 dark:text-white">
          No Orders Yet
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Your sales analytics will appear here when orders arrive.
        </p>
      </div>
    );
  }

  const {
    totalOrders = 0,
    pendingOrders = 0,
    processingOrders = 0,
    shippedOrders = 0,
    runningOrders = 0,
    activeOrders = 0,
    deliveredOrders = 0,
    cancelledOrders = 0,
    totalRevenue = 0,
    pendingAmount = 0,
    collectedAmount = 0,
    unpaidAmount = 0,
    averageOrderValue = 0,
    deliverySuccessRate = 0,
    todayOrders = 0,
    todayRevenue = 0,
  } = analytics;

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 md:p-6 dark:bg-slate-950">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 md:text-3xl dark:text-white">
            Sales Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Overview of your store performance and orders.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchAnalytics()}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <RefreshCw size={16} aria-hidden="true" />
          Refresh Data
        </button>
      </div>

      <section>
        <h2 className="mb-4 text-lg font-bold text-slate-800 dark:text-white">
          Order Overview
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            title="Total Orders"
            value={totalOrders}
            icon={ShoppingBag}
            color="bg-emerald-100 text-emerald-700"
            description="All orders received"
          />

          <StatCard
            title="Total Revenue"
            value={currency(totalRevenue)}
            icon={Wallet}
            color="bg-green-100 text-green-600"
            description="Revenue from delivered orders"
          />

          <StatCard
            title="Pending Orders"
            value={pendingOrders}
            icon={Clock}
            color="bg-yellow-100 text-yellow-600"
            description="Waiting for confirmation"
          />

          <StatCard
            title="Running Orders"
            value={runningOrders}
            icon={Truck}
            color="bg-blue-100 text-blue-600"
            description="Processing + Shipped"
          />

          <StatCard
            title="Delivered Orders"
            value={deliveredOrders}
            icon={CheckCircle}
            color="bg-emerald-100 text-emerald-600"
            description="Successfully delivered"
          />

          <StatCard
            title="Cancelled Orders"
            value={cancelledOrders}
            icon={XCircle}
            color="bg-red-100 text-red-600"
            description="Cancelled orders"
          />
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-bold text-slate-800 dark:text-white">
          Financial Overview
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Collected Amount"
            value={currency(collectedAmount)}
            icon={Wallet}
            color="bg-green-100 text-green-600"
            description="Payments marked as paid"
          />

          <StatCard
            title="Unpaid Amount"
            value={currency(unpaidAmount)}
            icon={CreditCard}
            color="bg-red-100 text-red-600"
            description="Payments not yet completed"
          />

          <StatCard
            title="Pending Order Value"
            value={currency(pendingAmount)}
            icon={Package}
            color="bg-yellow-100 text-yellow-600"
            description="Undelivered order value"
          />

          <StatCard
            title="Average Order Value"
            value={currency(averageOrderValue)}
            icon={TrendingUp}
            color="bg-purple-100 text-purple-600"
            description="Average delivered order"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">
            Order Distribution
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Breakdown of all order statuses
          </p>

          <div className="mt-4 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  innerRadius={60}
                  paddingAngle={3}
                >
                  {statusData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={STATUS_COLOR_MAP[entry.name] || "#16A34A"}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [`${value} Orders`, name]} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap justify-center gap-x-5 gap-y-3">
            {statusData.map((item) => (
              <div
                key={item.name}
                className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{
                    backgroundColor: STATUS_COLOR_MAP[item.name] || "#16A34A",
                  }}
                />
                {item.name} ({item.value})
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">
            Financial Summary
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Revenue and payment overview
          </p>

          <div className="mt-4 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={financialData}
                margin={{ top: 15, right: 10, left: 10, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11 }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={55}
                />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickFormatter={(value) =>
                    `৳${value >= 1000 ? `${(value / 1000).toFixed(0)}k` : value}`
                  }
                />
                <Tooltip formatter={(value) => currency(value)} />
                <Bar
                  dataKey="amount"
                  fill="#059669"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={55}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-5 text-lg font-bold text-slate-800 dark:text-white">
            Order Performance
          </h2>

          <div className="space-y-5">
            {[
              {
                name: "Delivery Success Rate",
                value: deliverySuccessRate,
                color: "bg-emerald-500",
              },
              {
                name: "Pending Orders",
                value: totalOrders ? (pendingOrders / totalOrders) * 100 : 0,
                color: "bg-yellow-500",
              },
              {
                name: "Cancelled Orders",
                value: totalOrders ? (cancelledOrders / totalOrders) * 100 : 0,
                color: "bg-red-500",
              },
            ].map((item) => (
              <div key={item.name}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-slate-600 dark:text-slate-300">
                    {item.name}
                  </span>
                  <span className="font-bold text-slate-800 dark:text-white">
                    {Number(item.value).toFixed(1)}%
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{
                      width: `${Math.min(100, Math.max(0, Number(item.value) || 0))}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 p-6 text-white">
          <div className="mb-6 flex items-center gap-2">
            <CalendarDays size={21} aria-hidden="true" />
            <h2 className="text-lg font-bold">Today&apos;s Performance</h2>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-white/10 p-4">
              <ShoppingBag size={23} aria-hidden="true" />
              <h3 className="mt-3 text-3xl font-bold">{todayOrders}</h3>
              <p className="mt-1 text-sm text-emerald-100">Today&apos;s Orders</p>
            </div>

            <div className="rounded-xl bg-white/10 p-4">
              <Wallet size={23} aria-hidden="true" />
              <h3 className="mt-3 text-2xl font-bold">
                {currency(todayRevenue)}
              </h3>
              <p className="mt-1 text-sm text-emerald-100">
                Today&apos;s Revenue
              </p>
            </div>
          </div>

          <div className="mt-5 border-t border-white/20 pt-4">
            <p className="text-sm text-emerald-100">Active Orders</p>
            <h3 className="mt-1 text-3xl font-bold">{activeOrders}</h3>
            <p className="mt-1 text-xs text-emerald-100">
              {processingOrders} Processing · {shippedOrders} Shipped ·{" "}
              {pendingOrders} Pending
            </p>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 py-2 text-xs text-slate-500 dark:text-slate-400">
        <p>Freshora Admin Analytics</p>
        <p>Data fetched from your store orders</p>
      </div>
    </div>
  );
};

export default SalesAnalyticsPage;