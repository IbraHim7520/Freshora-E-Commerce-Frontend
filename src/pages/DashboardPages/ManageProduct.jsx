import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import axios from "axios";
import Swal from "sweetalert2";
import { useForm } from "@tanstack/react-form";
import {
  AlertTriangle,
  ArrowUpDown,
  Boxes,
  ChevronLeft,
  ChevronRight,
  Download,
  Package,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  XCircle,
} from "lucide-react";
import envConfig from "../../utils/env.config";

const API_BASE_URL = envConfig.BACKEND_URL || import.meta.env.VITE_API_BASE_URL;
const LIMIT = 15;

const initialEditValues = {
  productName: "",
  productSKU: "",
  productCategory: "",
  productTags: "",
  productDescription: "",
  productRegularPrice: "",
  productDiscount: "0",
  productStock: "",
  productUnit: "",
  productWeight: "",
  productFeatured: false,
  productStatus: "in-stock",
  productExpiryDate: "",
  productExpirable: false,
};

const statusStyles = {
  "In Stock": "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  "Out of Stock": "bg-red-50 text-red-700 ring-red-600/20",
  "Low Stock": "bg-amber-50 text-amber-700 ring-amber-600/20",
  Upcoming: "bg-amber-50 text-amber-700 ring-amber-600/20",
  "Pre Order": "bg-blue-50 text-blue-700 ring-blue-600/20",
};

const getProductImage = (product) => {
  const image = product?.images?.[0] || product?.image;
  if (typeof image === "string") return image;
  return image?.url || image?.secure_url || "";
};

const getProductStatus = (product) => {
  const status = String(product?.status || "")
    .toLowerCase()
    .replaceAll("-", " ")
    .trim();

  if (status === "upcoming") return "Upcoming";
  if (status === "pre order") return "Pre Order";
  if (status === "out of stock") return "Out of Stock";
  if (status === "in stock") {
    return Number(product?.stock) > 0 && Number(product?.stock) < 10
      ? "Low Stock"
      : "In Stock";
  }

  if (Number(product?.stock) === 0) return "Out of Stock";
  if (Number(product?.stock) < 10) return "Low Stock";
  return "In Stock";
};

const escapeCsv = (value) => {
  const str = String(value ?? "");
  return `"${str.replaceAll('"', '""')}"`;
};

const ManageProductPage = () => {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    limit: LIMIT,
    totalProducts: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all-categories");
  const [statusFilter, setStatusFilter] = useState("all-statuses");
  const [sortOrder, setSortOrder] = useState("newest");

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [saving, setSaving] = useState(false);

  const loadProducts = useCallback(async (currentPage, signal) => {
    try {
      setLoading(true);
      setError("");

      const res = await axios.get(`${API_BASE_URL}/product/get-all-products`, {
        params: { page: currentPage, limit: LIMIT },
        withCredentials: true,
        signal,
      });

      const result = res.data;
      if (result?.success) {
        setProducts(Array.isArray(result.data) ? result.data : []);
        setPagination(
          result.pagination || {
            currentPage,
            limit: LIMIT,
            totalProducts: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPrevPage: false,
          }
        );
      } else {
        setError(result?.message || "Failed to fetch products");
      }
    } catch (err) {
      if (err?.code === "ERR_CANCELED") return;
      console.error("Fetch products error:", err);
      setError(
        err?.response?.data?.message ||
          "Something went wrong while fetching products"
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadProducts(page, controller.signal);
    return () => controller.abort();
  }, [page, loadProducts]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/category/categories`, {
          withCredentials: true,
          signal: controller.signal,
        });

        if (res.data?.success) {
          const list = Array.isArray(res.data.data)
            ? res.data.data
            : res.data.data?.categories || [];

          setCategories(
            list.filter(
              (category) => (category.status || "ACTIVE").toUpperCase() === "ACTIVE"
            )
          );
        }
      } catch (err) {
        if (err?.code !== "ERR_CANCELED") {
          console.error("Category fetch error:", err);
        }
      }
    };

    fetchCategories();
    return () => controller.abort();
  }, []);

  const categoryOptions = useMemo(
    () => [
      ...new Set(products.map((p) => p.categoryName).filter(Boolean)),
    ],
    [products]
  );

  const sortedProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const productName = product.name?.toLowerCase() || "";
      const sku = product.sku?.toLowerCase() || "";

      const matchesSearch =
        !query || productName.includes(query) || sku.includes(query);

      const matchesCategory =
        categoryFilter === "all-categories" ||
        product.categoryName === categoryFilter;

      const matchesStatus =
        statusFilter === "all-statuses" ||
        getProductStatus(product) === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });

    return [...filtered].sort((a, b) => {
      if (sortOrder === "oldest") {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }
      if (sortOrder === "price-low") {
        return Number(a.price || 0) - Number(b.price || 0);
      }
      if (sortOrder === "price-high") {
        return Number(b.price || 0) - Number(a.price || 0);
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [products, search, categoryFilter, statusFilter, sortOrder]);

  const inStock = products.filter((p) => Number(p.stock) >= 10).length;
  const lowStock = products.filter(
    (p) => Number(p.stock) > 0 && Number(p.stock) < 10
  ).length;
  const outOfStock = products.filter((p) => Number(p.stock) === 0).length;

  const stats = [
    {
      label: "Total Products",
      value: pagination.totalProducts,
      note: "Across all categories",
      icon: Package,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "In Stock",
      value: inStock,
      note: "On current page",
      icon: Boxes,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Low Stock",
      value: lowStock,
      note: "Less than 10 units",
      icon: AlertTriangle,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Out of Stock",
      value: outOfStock,
      note: "On current page",
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  const handleExportCsv = () => {
    const headers = [
      "Name",
      "SKU",
      "Category",
      "Price",
      "Discount %",
      "Stock",
      "Unit",
      "Status",
      "Featured",
    ];
    const rows = sortedProducts.map((p) => [
      escapeCsv(p.name),
      escapeCsv(p.sku || "N/A"),
      escapeCsv(p.categoryName || "Uncategorized"),
      escapeCsv(p.price ?? 0),
      escapeCsv(p.discount ?? 0),
      escapeCsv(p.stock ?? 0),
      escapeCsv(p.unit || "unit"),
      escapeCsv(getProductStatus(p)),
      escapeCsv(p.featured ? "Yes" : "No"),
    ]);

    const csv = [headers.map(escapeCsv).join(","), ...rows.map((r) => r.join(","))].join(
      "\n"
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `freshora-products-page-${page}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getPageNumbers = () => {
    const total = pagination.totalPages || 0;
    const pages = [];

    if (total <= 5) {
      for (let i = 1; i <= total; i++) pages.push(i);
    } else if (page <= 3) {
      pages.push(1, 2, 3, 4, "...", total);
    } else if (page >= total - 2) {
      pages.push(1, "...", total - 3, total - 2, total - 1, total);
    } else {
      pages.push(1, "...", page - 1, page, page + 1, "...", total);
    }

    return pages;
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > pagination.totalPages || newPage === page) {
      return;
    }
    setPage(newPage);
  };

  const startProduct =
    pagination.totalProducts === 0 ? 0 : (page - 1) * LIMIT + 1;
  const endProduct = Math.min(page * LIMIT, pagination.totalProducts);

  const editForm = useForm({
    defaultValues: initialEditValues,
    onSubmit: async ({ value }) => {
      if (!selectedProduct?._id) {
        Swal.fire("Error", "Product not selected", "error");
        return;
      }

      const regularPrice = Number(value.productRegularPrice);
      const discount = Number(value.productDiscount);
      const stock = Number(value.productStock);
      const weight =
        value.productWeight === "" ? 0 : Number(value.productWeight);

      if (
        !value.productName.trim() ||
        !value.productCategory ||
        !value.productUnit ||
        value.productRegularPrice === "" ||
        value.productStock === ""
      ) {
        Swal.fire(
          "Missing information",
          "Please fill in all required fields.",
          "warning"
        );
        return;
      }

      if (
        !Number.isFinite(regularPrice) ||
        regularPrice < 0 ||
        !Number.isFinite(discount) ||
        discount < 0 ||
        discount > 100 ||
        !Number.isFinite(stock) ||
        stock < 0 ||
        !Number.isFinite(weight) ||
        weight < 0
      ) {
        Swal.fire(
          "Invalid information",
          "Please check price, discount, stock and weight values.",
          "warning"
        );
        return;
      }

      if (value.productExpirable && !value.productExpiryDate) {
        Swal.fire("Expiry date required", "Please select an expiry date.", "warning");
        return;
      }

      const price = Number((regularPrice * (1 - discount / 100)).toFixed(2));

      const payload = {
        name: value.productName.trim(),
        sku: value.productSKU.trim(),
        category: value.productCategory,
        description: value.productDescription.trim(),
        regularPrice,
        discount,
        price,
        stock,
        unit: value.productUnit,
        weight,
        featured: Boolean(value.productFeatured),
        status: value.productStatus,
        expirable: Boolean(value.productExpirable),
        expiryDate: value.productExpirable ? value.productExpiryDate : null,
        tags: value.productTags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      };

      try {
        setSaving(true);

        const res = await axios.patch(
          `${API_BASE_URL}/product/updatep/${selectedProduct._id}`,
          payload,
          { withCredentials: true }
        );

        if (res.data?.success) {
          await Swal.fire({
            title: "Updated!",
            text: "Product updated successfully",
            icon: "success",
          });

          await loadProducts(page);
          document.getElementById("productInfoDialog")?.close();
          setSelectedProduct(null);
        }
      } catch (err) {
        console.error("Update product error:", err);
        Swal.fire({
          title: "Update Failed!",
          text: err?.response?.data?.message || "Something went wrong",
          icon: "error",
        });
      } finally {
        setSaving(false);
      }
    },
  });

  const handleProductDelete = async (productID) => {
    if (!productID) return;

    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });

    if (!result.isConfirmed) return;

    try {
      const res = await axios.delete(
        `${API_BASE_URL}/product/delete-product/${productID}`,
        { withCredentials: true }
      );

      if (res.data?.success) {
        await Swal.fire({
          title: "Deleted!",
          text: "Product has been deleted.",
          icon: "success",
        });

        if (products.length === 1 && page > 1) {
          setPage((prev) => prev - 1);
        } else {
          await loadProducts(page);
        }
      }
    } catch (err) {
      console.error("Delete product error:", err);
      Swal.fire({
        title: "Error!",
        text: err?.response?.data?.message || "Failed to delete product",
        icon: "error",
      });
    }
  };

  const handleEditProductDetails = (product) => {
    setSelectedProduct(product);

    const categoryID =
      product.category?._id ||
      product.category ||
      product.categoryID ||
      product.productCategory ||
      "";

    const matchedCategory = categories.find(
      (item) => String(item._id || item.id) === String(categoryID)
    );

    const values = {
      productName: product.name || product.productName || "",
      productSKU: product.sku || product.productSKU || "",
      productCategory: matchedCategory
        ? String(matchedCategory._id || matchedCategory.id)
        : String(categoryID),
      productTags: Array.isArray(product.tags) ? product.tags.join(", ") : "",
      productDescription: product.description || "",
      productRegularPrice: String(product.regularPrice ?? product.price ?? ""),
      productDiscount: String(product.discount ?? 0),
      productStock: String(product.stock ?? ""),
      productUnit: product.unit || "",
      productWeight: String(product.weight ?? ""),
      productFeatured: Boolean(product.featured),
      productStatus: String(product.status || "in-stock")
        .toLowerCase()
        .replaceAll(" ", "-"),
      productExpiryDate: product.expiryDate
        ? new Date(product.expiryDate).toISOString().split("T")[0]
        : "",
      productExpirable: Boolean(product.expirable || product.expiryDate),
    };

    editForm.reset();
    Object.entries(values).forEach(([key, value]) => {
      editForm.setFieldValue(key, value);
    });

    document.getElementById("productInfoDialog")?.showModal();
  };

  const closeEditModal = () => {
    document.getElementById("productInfoDialog")?.close();
    setSelectedProduct(null);
  };

  return (
    <div className="mx-auto max-w-[93.75rem] space-y-6 pb-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 md:text-3xl">
            Manage Products
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage your product catalog, pricing, stock and availability.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50"
          >
            <Download size={17} aria-hidden="true" />
            Export
          </button>

          <Link
            to="/dashboard/upload"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Plus size={19} aria-hidden="true" />
            Add Product
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.label}
                  </p>
                  <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-800">
                    {stat.value}
                  </h2>
                  <p className="mt-2 text-xs text-slate-400">{stat.note}</p>
                </div>

                <div
                  className={`flex size-11 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon size={22} aria-hidden="true" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 md:p-6">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                All Products
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Browse and manage your store inventory.
              </p>
            </div>

            <span className="w-fit rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
              {pagination.totalProducts} products
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[minmax(220px,1fr)_180px_180px_180px]">
            <div className="relative">
              <Search
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search product name or SKU..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600 outline-none focus:border-emerald-500"
            >
              <option value="all-categories">All Categories</option>
              {categoryOptions.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600 outline-none focus:border-emerald-500"
            >
              <option value="all-statuses">All Statuses</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
              <option value="Upcoming">Upcoming</option>
              <option value="Pre Order">Pre Order</option>
            </select>

            <button
              type="button"
              onClick={() =>
                setSortOrder((prev) => (prev === "newest" ? "oldest" : "newest"))
              }
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              <ArrowUpDown size={17} aria-hidden="true" />
              {sortOrder === "newest" ? "Newest First" : "Oldest First"}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-3 md:px-6">
          <span className="text-sm text-slate-500">
            Showing {sortedProducts.length} products on this page
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[68.75rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-white">
                <th className="px-3 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Product
                </th>
                <th className="px-3 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Category
                </th>
                <th className="px-3 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Price
                </th>
                <th className="px-3 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Stock
                </th>
                <th className="px-3 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Status
                </th>
                <th className="px-3 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Featured
                </th>
                <th className="px-4 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="7"
                    className="py-16 text-center text-sm text-slate-500"
                  >
                    Loading products...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="7" className="py-16 text-center">
                    <p className="text-sm text-red-500">{error}</p>
                    <button
                      onClick={() => loadProducts(page)}
                      type="button"
                      className="mt-3 cursor-pointer text-sm font-semibold text-emerald-600"
                    >
                      Retry
                    </button>
                  </td>
                </tr>
              ) : sortedProducts.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="py-16 text-center text-sm text-slate-500"
                  >
                    No products found.
                  </td>
                </tr>
              ) : (
                sortedProducts.map((product) => {
                  const status = getProductStatus(product);
                  const image = getProductImage(product);

                  const regularPrice = Number(
                    product.regularPrice ?? product.price ?? 0
                  );
                  const discount = Number(
                    product.discount ??
                      (regularPrice > Number(product.price || 0)
                        ? Math.round(
                            ((regularPrice - Number(product.price)) /
                              regularPrice) *
                              100
                          )
                        : 0)
                  );
                  const sellingPrice =
                    product.price ?? regularPrice * (1 - discount / 100);

                  return (
                    <tr
                      key={product._id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-3 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                            {image ? (
                              <img
                                src={image}
                                alt={product.name}
                                className="size-full object-cover"
                              />
                            ) : (
                              <Package
                                className="text-slate-300"
                                aria-hidden="true"
                              />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="max-w-52 truncate text-sm font-semibold text-slate-800">
                              {product.name}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              SKU: {product.sku || "N/A"}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              Weight: {product.weight || "N/A"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        <span className="text-sm text-slate-600">
                          {product.categoryName || "Uncategorized"}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex flex-col gap-1">
                          <span className="text-sm font-semibold text-slate-800">
                            ৳{sellingPrice}
                          </span>
                          {discount > 0 && (
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs text-slate-400 line-through">
                                ৳{regularPrice}
                              </span>
                              <span className="text-[10px] font-semibold text-emerald-700">
                                -{discount}%
                              </span>
                            </div>
                          )}
                          <span className="text-xs text-slate-400">
                            per {product.unit || "unit"}
                          </span>
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex flex-col gap-1.5">
                          <span className="text-sm font-medium text-slate-700">
                            {product.stock ?? 0} {product.unit || "unit"}
                          </span>
                          {Number(product.stock) === 0 ? (
                            <span className="text-xs text-red-600">
                              No stock
                            </span>
                          ) : Number(product.stock) < 10 ? (
                            <span className="text-xs text-amber-600">
                              Low stock
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">
                              Available
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium ring-1 ring-inset ${
                            statusStyles[status] || statusStyles["In Stock"]
                          }`}
                        >
                          <span className="mr-1.5" aria-hidden="true">
                            ●
                          </span>
                          {status}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        {product.featured ? (
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-700">
                            <Star size={13} fill="currentColor" aria-hidden="true" />
                            Featured
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">No</span>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleEditProductDetails(product)}
                            type="button"
                            title="Edit product"
                            aria-label={`Edit ${product.name}`}
                            className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-600"
                          >
                            <Pencil size={16} aria-hidden="true" />
                          </button>

                          <button
                            onClick={() => handleProductDelete(product._id)}
                            type="button"
                            title="Delete product"
                            aria-label={`Delete ${product.name}`}
                            className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={16} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-4 border-t border-slate-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between md:px-6">
          <p className="text-sm text-slate-500">
            Showing{" "}
            <span className="font-medium text-slate-700">
              {startProduct}–{endProduct}
            </span>{" "}
            of{" "}
            <span className="font-medium text-slate-700">
              {pagination.totalProducts}
            </span>{" "}
            products
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!pagination.hasPrevPage || loading}
              onClick={() => handlePageChange(page - 1)}
              aria-label="Previous page"
              className="flex size-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={17} aria-hidden="true" />
            </button>

            {getPageNumbers().map((number, index) =>
              number === "..." ? (
                <span key={`dots-${index}`} className="px-1 text-slate-400">
                  ...
                </span>
              ) : (
                <button
                  key={number}
                  type="button"
                  disabled={loading}
                  onClick={() => handlePageChange(number)}
                  className={`flex size-9 cursor-pointer items-center justify-center rounded-lg text-sm font-medium transition ${
                    page === number
                      ? "bg-emerald-600 text-white"
                      : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {number}
                </button>
              )
            )}

            <button
              type="button"
              disabled={!pagination.hasNextPage || loading}
              onClick={() => handlePageChange(page + 1)}
              aria-label="Next page"
              className="flex size-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-slate-400">
        Freshora Admin Panel · Product Management
      </p>

      <dialog
        id="productInfoDialog"
        className="modal"
        onClose={() => setSelectedProduct(null)}
      >
        <div className="modal-box max-h-[90vh] max-w-4xl overflow-y-auto p-0">
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white p-5">
            <div>
              <h2 className="text-xl font-bold text-slate-800">Edit Product</h2>
              <p className="mt-1 text-sm text-slate-500">
                Update product information
              </p>
            </div>

            <button
              type="button"
              onClick={closeEditModal}
              aria-label="Close modal"
              className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <XCircle size={20} aria-hidden="true" />
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              editForm.handleSubmit();
            }}
            className="space-y-6 p-5"
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {[
                ["productName", "Product Name", "text"],
                ["productSKU", "SKU", "text"],
                ["productRegularPrice", "Regular Price", "number"],
                ["productDiscount", "Discount %", "number"],
                ["productStock", "Stock Quantity", "number"],
                ["productWeight", "Weight", "number"],
              ].map(([name, label, type]) => (
                <div key={name}>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    {label}
                  </label>

                  <editForm.Field name={name}>
                    {(field) => (
                      <input
                        type={type}
                        min={type === "number" ? 0 : undefined}
                        max={name === "productDiscount" ? 100 : undefined}
                        step={type === "number" ? "any" : undefined}
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        required={
                          name === "productName" ||
                          name === "productRegularPrice" ||
                          name === "productStock"
                        }
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                      />
                    )}
                  </editForm.Field>
                </div>
              ))}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Category
                </label>

                <editForm.Field name="productCategory">
                  {(field) => (
                    <select
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
                    >
                      <option value="">Select Category</option>
                      {categories.map((category) => (
                        <option
                          key={category._id || category.id}
                          value={String(category._id || category.id)}
                        >
                          {category.name}
                        </option>
                      ))}
                    </select>
                  )}
                </editForm.Field>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Unit
                </label>

                <editForm.Field name="productUnit">
                  {(field) => (
                    <select
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
                    >
                      {["", "Piece", "Kg", "Gram", "Liter", "Pack", "Dozen"].map(
                        (unit) => (
                          <option key={unit} value={unit}>
                            {unit || "Select Unit"}
                          </option>
                        )
                      )}
                    </select>
                  )}
                </editForm.Field>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Status
                </label>

                <editForm.Field name="productStatus">
                  {(field) => (
                    <select
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
                    >
                      <option value="in-stock">In Stock</option>
                      <option value="out-of-stock">Out of Stock</option>
                      <option value="upcoming">Upcoming</option>
                      <option value="pre-order">Pre Order</option>
                    </select>
                  )}
                </editForm.Field>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Tags (comma separated)
              </label>

              <editForm.Field name="productTags">
                {(field) => (
                  <input
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="fresh, organic, seasonal"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  />
                )}
              </editForm.Field>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Description
              </label>

              <editForm.Field name="productDescription">
                {(field) => (
                  <textarea
                    rows={4}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                  />
                )}
              </editForm.Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <editForm.Field name="productFeatured">
                {(field) => (
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 p-4">
                    <span className="text-sm font-medium text-slate-700">
                      Featured Product
                    </span>
                    <input
                      type="checkbox"
                      checked={field.state.value}
                      onChange={(e) => field.handleChange(e.target.checked)}
                      className="size-5 accent-emerald-600"
                    />
                  </label>
                )}
              </editForm.Field>

              <editForm.Field name="productExpirable">
                {(field) => (
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 p-4">
                    <span className="text-sm font-medium text-slate-700">
                      Expirable Product
                    </span>
                    <input
                      type="checkbox"
                      checked={field.state.value}
                      onChange={(e) => field.handleChange(e.target.checked)}
                      className="size-5 accent-emerald-600"
                    />
                  </label>
                )}
              </editForm.Field>
            </div>

            <editForm.Subscribe
              selector={(state) => state.values.productExpirable}
            >
              {(expirable) =>
                expirable && (
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Expiry Date
                    </label>

                    <editForm.Field name="productExpiryDate">
                      {(field) => (
                        <input
                          type="date"
                          value={field.state.value}
                          onChange={(e) => field.handleChange(e.target.value)}
                          required
                          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                        />
                      )}
                    </editForm.Field>
                  </div>
                )
              }
            </editForm.Subscribe>

            <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
              <button
                type="button"
                onClick={closeEditModal}
                disabled={saving}
                className="cursor-pointer rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Updating..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>

        <form method="dialog" className="modal-backdrop">
          <button type="submit">close</button>
        </form>
      </dialog>
    </div>
  );
};

export default ManageProductPage;