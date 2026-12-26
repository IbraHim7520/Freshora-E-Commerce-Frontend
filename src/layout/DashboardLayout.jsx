import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router";
import axios from "axios";
import toast from "react-hot-toast";
import {
  ChartNoAxesCombined,
  Layers,
  LogOut,
  Menu,
  Package,
  ShoppingCart,
  Star,
  Upload,
  Users,
  X,
} from "lucide-react";
import { MdDashboard } from "react-icons/md";
import WebLogo from "../components/ui/WebLogo";
import { useAuth } from "../utils/useAuth";
import envConfig from "../utils/env.config";

const SIDEBAR_LINKS = [
  {
    path: "/dashboard",
    name: "Dashboard Home",
    icon: MdDashboard,
    end: true,
  },
  {
    path: "/dashboard/upload",
    name: "Product Upload",
    icon: Upload,
  },
  {
    path: "/dashboard/products",
    name: "Manage Products",
    icon: Package,
  },
  {
    path: "/dashboard/categories",
    name: "Manage Categories",
    icon: Layers,
  },
  {
    path: "/dashboard/orders",
    name: "Manage Orders",
    icon: ShoppingCart,
  },
  {
    path: "/dashboard/customers",
    name: "Manage Customers",
    icon: Users,
  },
  {
    path: "/dashboard/reviews",
    name: "Manage Reviews",
    icon: Star,
  },
  {
    path: "/dashboard/analytics",
    name: "Sales & Analytics",
    icon: ChartNoAxesCombined,
  },
];

export default function DashboardLayout() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { userData, setUserData } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!mobileSidebarOpen) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMobileSidebarOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [mobileSidebarOpen]);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      const res = await axios.post(
        `${envConfig.BACKEND_URL}/auth/logout`,
        {},
        { withCredentials: true }
      );

      if (res.data?.success) {
        toast.success("Logout successful!");
        setUserData(null);
        setMobileSidebarOpen(false);
        navigate("/login");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Logout failed!");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const adminName =
    userData?.user?.username?.trim()?.split(" ")[0] || "Admin";
  const adminInitial = adminName.charAt(0).toUpperCase();

  return (
    <div className="flex min-h-screen flex-col bg-emerald-50/30">
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-emerald-100 bg-white/95 px-4 shadow-sm backdrop-blur-md sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen((prev) => !prev)}
            aria-label="Toggle sidebar"
            aria-expanded={mobileSidebarOpen}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition-colors hover:bg-emerald-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 md:hidden"
          >
            {mobileSidebarOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>

          <WebLogo />
        </div>

        <div className="flex items-center gap-2.5 sm:gap-4">
          <div className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50/80 px-2.5 py-1.5 sm:px-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
              {adminInitial}
            </span>
            <p className="hidden text-xs font-semibold text-slate-700 sm:block sm:text-sm">
              Hi, <span className="text-emerald-700">{adminName}</span>
            </p>
          </div>

          <button
            type="button"
            disabled={isLoggingOut}
            onClick={handleLogout}
            className="inline-flex h-9 r items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4 sm:text-sm"
          >
            <LogOut className="size-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">
              {isLoggingOut ? "Logging out..." : "Logout"}
            </span>
          </button>
        </div>
      </header>

      <div className="relative flex flex-1">
        {mobileSidebarOpen && (
          <div
            onClick={() => setMobileSidebarOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 top-16 z-30 bg-slate-900/30 backdrop-blur-[1px] md:hidden"
          />
        )}

        <aside
          aria-label="Admin sidebar"
          className={`fixed left-0 top-16 z-30 h-[calc(100vh-4rem)] w-64 shrink-0 overflow-y-auto border-r border-emerald-100 bg-white transition-transform duration-300 ease-out md:sticky ${
            mobileSidebarOpen
              ? "translate-x-0 shadow-xl"
              : "-translate-x-full md:translate-x-0"
          }`}
        >
          <nav className="flex flex-col gap-1 p-3">
            {SIDEBAR_LINKS.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  to={item.path}
                  key={item.path}
                  end={item.end}
                  onClick={() => setMobileSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                      isActive
                        ? "bg-emerald-600 font-semibold text-white shadow-sm"
                        : "font-medium text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                    }`
                  }
                >
                  <Icon className="size-5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}