import { useEffect } from "react";
import { Outlet, useLocation } from "react-router";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";

export default function CommonLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-800 antialiased selection:bg-emerald-100 selection:text-emerald-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-80 focus:rounded-lg focus:bg-emerald-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-md"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" className="w-full flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}