import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import axios from "axios";
import toast from "react-hot-toast";
import {
  FaBars,
  FaChevronDown,
  FaSearch,
  FaShoppingCart,
  FaSignOutAlt,
  FaTachometerAlt,
  FaTimes,
  FaUser,
} from "react-icons/fa";
import WebLogo from "../ui/WebLogo";
import { useAuth } from "../../utils/useAuth";
import envConfig from "../../utils/env.config";

export default function Navbar() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { userData, setUserData } = useAuth();

  const [searchValue, setSearchValue] = useState("");
  const [searchData, setSearchData] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const profileDropdownRef = useRef(null);
  const desktopSearchRef = useRef(null);
  const mobileSearchRef = useRef(null);

  useEffect(() => {
    const query = searchValue.trim();

    if (!query) {
      setSearchData([]);
      setSearchLoading(false);
      setSearchError(false);
      setSearchOpen(false);
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setSearchLoading(true);
      setSearchError(false);

      try {
        const searchResponse = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/product/search?q=${encodeURIComponent(query)}`,
          { signal: controller.signal }
        );

        if (!searchResponse.ok) {
          throw new Error("Failed to search products");
        }

        const searchDataResponse = await searchResponse.json();

        if (!controller.signal.aborted) {
          setSearchData(
            Array.isArray(searchDataResponse?.data)
              ? searchDataResponse.data
              : []
          );
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Product search error:", error);
          setSearchData([]);
          setSearchError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearchLoading(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchValue, retryCount]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target)
      ) {
        setProfileMenuOpen(false);
      }

      const clickedInsideDesktopSearch =
        desktopSearchRef.current &&
        desktopSearchRef.current.contains(event.target);
      const clickedInsideMobileSearch =
        mobileSearchRef.current &&
        mobileSearchRef.current.contains(event.target);

      if (!clickedInsideDesktopSearch && !clickedInsideMobileSearch) {
        setSearchOpen(false);
      }
    }

    function handleEscapeKey(event) {
      if (event.key === "Escape") {
        setProfileMenuOpen(false);
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscapeKey);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscapeKey);
    };
  }, []);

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
        setProfileMenuOpen(false);
        setMobileMenuOpen(false);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Logout failed!");
    } finally {
      setIsLoggingOut(false);
    }
  };

  function handleSearchChange(value) {
    setSearchValue(value);
    setSearchOpen(Boolean(value.trim()));
  }

  function handleSearchKeyDown(event) {
    if (event.key === "Escape") {
      setSearchOpen(false);
      return;
    }

    if (event.key === "Enter" && searchValue.trim()) {
      event.preventDefault();
      const target = `/shop?search=${encodeURIComponent(searchValue.trim())}`;
      clearSearch();
      setMobileMenuOpen(false);
      navigate(target);
    }
  }

  function clearSearch() {
    setSearchValue("");
    setSearchData([]);
    setSearchOpen(false);
    setSearchError(false);
  }

  const user = userData?.user;
  const isAdmin = user?.role?.toLowerCase() === "admin";
  const userInitial = user?.username?.trim()?.charAt(0)?.toUpperCase() || "U";
  const userShortName = user?.username?.trim()?.split(" ")[0] || "Account";

  function renderSearchResults() {
    if (!searchOpen || !searchValue.trim()) {
      return null;
    }

    return (
      <div className="absolute left-0 top-full z-60 mt-1.5 w-full rounded-xl border border-emerald-100 bg-white p-2 shadow-lg shadow-slate-900/10">
        {searchLoading ? (
          <div className="flex h-36 w-full flex-col items-center justify-center gap-2 p-1">
            <span
              className="loading loading-spinner loading-md text-emerald-600"
              aria-hidden="true"
            />
            <p className="text-xs text-slate-500 sm:text-sm">
              Searching products...
            </p>
          </div>
        ) : searchError ? (
          <div className="flex h-36 w-full flex-col items-center justify-center p-2">
            <p className="text-sm font-semibold text-slate-800 sm:text-base">
              Search Failed!
            </p>
            <p className="mt-0.5 text-center text-xs text-slate-500">
              Something went wrong. Please try again.
            </p>
            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="mt-2 cursor-pointer text-xs font-semibold text-emerald-600 hover:text-emerald-700 sm:text-sm"
            >
              Try Again
            </button>
          </div>
        ) : searchData.length === 0 ? (
          <div className="flex h-36 w-full flex-col items-center justify-center p-2">
            <p className="text-sm font-medium text-slate-800 sm:text-base">
              No Product Found!
            </p>
            <p className="mt-0.5 text-center text-xs text-slate-500">
              Try searching for something else.
            </p>
          </div>
        ) : (
          <div className="max-h-80 divide-y divide-slate-50 overflow-y-auto">
            {searchData.map((product) => {
              const productId = product?._id;
              const productName = product?.name;
              const productImage = product?.images?.[0]?.url;

              return (
                <Link
                  key={productId}
                  to={`/products/${productId}`}
                  onClick={clearSearch}
                  className="flex items-center justify-between gap-3 rounded-lg p-2 transition-colors hover:bg-emerald-50"
                >
                  <div className="flex w-full min-w-0 items-center justify-start gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-emerald-100 bg-emerald-50">
                      {productImage ? (
                        <img
                          src={productImage}
                          alt={productName || "Product"}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-xs font-semibold text-emerald-700">
                          {(productName || "P").charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs font-medium text-slate-700 sm:text-sm">
                      {productName || "Unnamed Product"}
                    </p>
                  </div>
                </Link>
              );
            })}

            <Link
              to={`/shop?search=${encodeURIComponent(searchValue.trim())}`}
              onClick={clearSearch}
              className="mt-1 block rounded-lg pb-2 pt-2.5 text-center text-xs font-semibold text-emerald-600 transition-colors hover:bg-emerald-50/60 hover:text-emerald-700 sm:text-sm"
            >
              View all matching products →
            </Link>
          </div>
        )}
      </div>
    );
  }

  function renderProfileDropdownMenu() {
    if (!profileMenuOpen || !user) {
      return null;
    }

    return (
      <div
        role="menu"
        className="absolute right-0 z-70 mt-2 w-60 rounded-2xl border border-emerald-100 bg-white p-2 shadow-xl shadow-slate-900/10"
      >
        <div className="mb-1 border-b border-slate-100 px-3 py-2.5">
          <p className="truncate text-sm font-semibold text-slate-800">
            {user.username || "User"}
          </p>
          {user.email && (
            <p className="mt-0.5 truncate text-xs text-slate-500">
              {user.email}
            </p>
          )}
          <span className="mt-1.5 inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
            {user.role || "Member"}
          </span>
        </div>

        <div className="flex flex-col gap-0.5">
          {isAdmin ? (
            <Link
              to="/dashboard"
              role="menuitem"
              onClick={() => setProfileMenuOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-emerald-50 hover:text-emerald-700 sm:text-sm"
            >
              <FaTachometerAlt
                className="shrink-0 text-xs text-emerald-600"
                aria-hidden="true"
              />
              <span>Dashboard</span>
            </Link>
          ) : (
            <Link
              to="/profile"
              role="menuitem"
              onClick={() => setProfileMenuOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-emerald-50 hover:text-emerald-700 sm:text-sm"
            >
              <FaUser
                className="shrink-0 text-xs text-emerald-600"
                aria-hidden="true"
              />
              <span>Profile</span>
            </Link>
          )}

          <div className="my-1 border-t border-slate-100" />

          <button
            type="button"
            role="menuitem"
            disabled={isLoggingOut}
            onClick={handleLogout}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60 sm:text-sm"
          >
            <FaSignOutAlt className="shrink-0 text-xs" aria-hidden="true" />
            <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-emerald-100/80 bg-white/95 shadow-sm backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-3 sm:px-5 lg:px-6">
        <div className="flex h-14 items-center justify-between gap-3 sm:h-16 sm:gap-6">
          <div className="shrink-0">
            <WebLogo />
          </div>

          <div className="hidden items-center gap-6 lg:flex">
            <Link
              to="/"
              className="text-sm font-semibold text-slate-700 transition-colors hover:text-emerald-600"
            >
              Home
            </Link>

            <Link
              to="/shop"
              className="text-sm font-semibold text-slate-700 transition-colors hover:text-emerald-600"
            >
              Shop
            </Link>
          </div>

          <div
            ref={desktopSearchRef}
            className="hidden max-w-sm flex-1 md:flex lg:max-w-md"
          >
            <div className="relative w-full">
              <FaSearch
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400"
                aria-hidden="true"
              />

              <input
                type="search"
                value={searchValue}
                onChange={(e) => handleSearchChange(e.target.value)}
                onFocus={() => {
                  if (searchValue.trim()) setSearchOpen(true);
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search products..."
                aria-label="Search products"
                autoComplete="off"
                className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-8 text-xs text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-500/15 sm:h-10 sm:text-sm"
              />

              {searchValue && (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-xs text-slate-400 hover:text-slate-600"
                >
                  <FaTimes aria-hidden="true" />
                </button>
              )}

              {renderSearchResults()}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <Link
              to={user ? "/cart" : "/login"}
              className="relative flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-600 sm:h-10 sm:w-10"
              aria-label="Shopping Cart"
            >
              <FaShoppingCart className="text-sm sm:text-base" aria-hidden="true" />
            </Link>

            {user ? (
              <div ref={profileDropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((prev) => !prev)}
                  aria-expanded={profileMenuOpen}
                  aria-haspopup="menu"
                  className="flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/80 pl-1.5 pr-2.5 text-emerald-900 transition-all hover:bg-emerald-100/80 sm:h-10"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                    {userInitial}
                  </span>
                  <span className="hidden max-w-24 truncate text-xs font-semibold sm:inline sm:text-sm">
                    {userShortName}
                  </span>
                  <FaChevronDown
                    className={`text-[10px] text-emerald-700 transition-transform duration-200 ${
                      profileMenuOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {renderProfileDropdownMenu()}
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-emerald-700 sm:flex sm:h-10 sm:text-sm"
              >
                <FaUser className="text-xs" aria-hidden="true" />
                <span>Account</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200/70 bg-slate-50 text-slate-700 transition-colors hover:bg-emerald-50 hover:text-emerald-600 lg:hidden sm:h-10 sm:w-10"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <FaTimes className="text-sm" aria-hidden="true" />
              ) : (
                <FaBars className="text-sm" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <div ref={mobileSearchRef} className="pb-2.5 md:hidden">
          <div className="relative">
            <FaSearch
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400"
              aria-hidden="true"
            />

            <input
              type="search"
              value={searchValue}
              onChange={(e) => handleSearchChange(e.target.value)}
              onFocus={() => {
                if (searchValue.trim()) setSearchOpen(true);
              }}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search groceries..."
              aria-label="Search groceries"
              autoComplete="off"
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-8 text-xs text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-500/15"
            />

            {searchValue && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-xs text-slate-400 hover:text-slate-600"
              >
                <FaTimes aria-hidden="true" />
              </button>
            )}

            {renderSearchResults()}
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-emerald-100 py-3 lg:hidden">
            <div className="flex flex-col gap-1">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-emerald-50 hover:text-emerald-700"
              >
                Home
              </Link>

              <Link
                to="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-emerald-50 hover:text-emerald-700"
              >
                Shop
              </Link>

              {!user && (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="mt-1.5 flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 sm:hidden"
                >
                  <FaUser className="text-xs" aria-hidden="true" />
                  <span>Account</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}