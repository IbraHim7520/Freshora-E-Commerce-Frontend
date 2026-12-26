import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import { useMutation } from "@tanstack/react-query";
import { FaInfoCircle } from "react-icons/fa";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Eye,
  FolderOpen,
  Layers,
  LayoutGrid,
  Package,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import envConfig from "../../utils/env.config";

const API_URL = envConfig.BACKEND_URL || import.meta.env.VITE_API_BASE_URL;

const initialForm = {
  name: "",
  slug: "",
  description: "",
  status: "ACTIVE",
};

const getStatusStyle = (status) => {
  const normalized = (status || "").toUpperCase();
  if (normalized === "ACTIVE") {
    return "bg-emerald-50 text-emerald-700 ring-emerald-600/15";
  }
  if (normalized === "INACTIVE") {
    return "bg-red-50 text-red-600 ring-red-600/10";
  }
  return "bg-slate-100 text-slate-500 ring-slate-500/10";
};

const formatStatus = (status) => {
  if (!status) return "Not Set";
  const normalized = status.toUpperCase();
  if (normalized === "ACTIVE") return "Active";
  if (normalized === "INACTIVE") return "Inactive";
  return status;
};

const formatDate = (date) => {
  if (!date) return "—";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const ManageCategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState(initialForm);
  const [modalOpen, setModalOpen] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchCategories = useCallback(async (signal) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/category/categories`, {
        method: "GET",
        credentials: "include",
        signal,
      });

      const result = await response.json();
      if (result?.success) {
        setCategories(Array.isArray(result.data) ? result.data : []);
      } else {
        toast.error(result?.message || "Failed to fetch categories");
      }
    } catch (err) {
      if (err?.name === "AbortError") return;
      console.error("Fetch categories error:", err);
      toast.error("Failed to fetch categories");
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchCategories(controller.signal);
    return () => controller.abort();
  }, [fetchCategories]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !createCategoryMutation.isPending) {
        setModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const createCategoryMutation = useMutation({
    mutationKey: ["create-category"],
    mutationFn: async (categoryData) => {
      const response = await fetch(`${API_URL}/category/create`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(categoryData),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.success) {
        throw new Error(data?.message || "Failed to create category");
      }
      return data;
    },
    onSuccess: async (data) => {
      toast.success(
        data?.message || data?.data?.message || "Category created successfully"
      );

      if (data?.data && typeof data.data === "object" && data.data._id) {
        setCategories((prev) => [data.data, ...prev]);
      } else {
        await fetchCategories();
      }

      setFormData(initialForm);
      setModalOpen(false);
    },
    onError: (err) => {
      toast.error(err?.message || "Something went wrong.");
    },
  });

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    return categories.filter((category) => {
      const matchesSearch =
        !query ||
        (category.name || "").toLowerCase().includes(query) ||
        (category.slug || "").toLowerCase().includes(query) ||
        (category.description || "").toLowerCase().includes(query);

      const status = (category.status || "NOT SET").toUpperCase();
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "not set"
          ? status === "NOT SET"
          : status === statusFilter.toUpperCase());

      return matchesSearch && matchesStatus;
    });
  }, [categories, search, statusFilter]);

  const activeCount = categories.filter(
    (c) => c.status?.toUpperCase() === "ACTIVE"
  ).length;
  const inactiveCount = categories.filter(
    (c) => c.status?.toUpperCase() === "INACTIVE"
  ).length;

  const stats = [
    {
      title: "Total Categories",
      value: categories.length,
      subtitle: "Categories in your store",
      icon: LayoutGrid,
      iconStyle: "bg-emerald-50 text-emerald-700",
    },
    {
      title: "Active Categories",
      value: activeCount,
      subtitle: "Marked as active",
      icon: Layers,
      iconStyle: "bg-blue-50 text-blue-600",
    },
    {
      title: "Inactive Categories",
      value: inactiveCount,
      subtitle: "Currently inactive",
      icon: FolderOpen,
      iconStyle: "bg-amber-50 text-amber-600",
    },
  ];

  const updateField = (field, value) => {
    setFormData((previous) => ({ ...previous, [field]: value }));
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();

    const payload = {
      ...formData,
      name: formData.name.trim(),
      slug: formData.slug.trim().toLowerCase(),
      description: formData.description.trim(),
      status: formData.status.toUpperCase(),
    };

    if (!payload.name || !payload.slug || !payload.description) {
      toast.error("Please fill in all required fields.");
      return;
    }

    createCategoryMutation.mutate(payload);
  };

  const handleStatusChange = async (categoryId, status) => {
    if (!categoryId || updatingId === categoryId) return;

    const previousCategories = categories;
    setUpdatingId(categoryId);
    setCategories((prev) =>
      prev.map((category) =>
        category._id === categoryId ? { ...category, status } : category
      )
    );

    try {
      const res = await axios.patch(
        `${API_URL}/category/update/${categoryId}`,
        { status },
        { withCredentials: true }
      );

      if (res.data?.success) {
        toast.success(res.data.message || "Status updated.");
      } else {
        throw new Error(res.data?.message || "Status update failed!");
      }
    } catch (err) {
      setCategories(previousCategories);
      toast.error(
        err?.response?.data?.message || err?.message || "Status update failed!"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCategoryDelete = (categoryId) => {
    if (!categoryId || deletingId === categoryId) return;

    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        setDeletingId(categoryId);
        const res = await axios.delete(`${API_URL}/category/${categoryId}`, {
          withCredentials: true,
        });

        if (res.data?.success) {
          setCategories((prev) =>
            prev.filter((category) => category._id !== categoryId)
          );
          Swal.fire({
            title: "Deleted!",
            text: res.data.message || "Category deleted.",
            icon: "success",
          });
        }
      } catch (err) {
        Swal.fire({
          title: "Failed!",
          text: err?.response?.data?.message || "Category deletion failed!",
          icon: "error",
        });
      } finally {
        setDeletingId(null);
      }
    });
  };

  return (
    <div className="mx-auto max-w-[1600px] space-y-7 pb-8">
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !createCategoryMutation.isPending
            ) {
              setModalOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-category-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-100 bg-white shadow-2xl"
          >
            <div className="border-b border-slate-100 bg-gradient-to-r from-emerald-50 via-white to-teal-50 px-5 py-5 sm:px-7">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                    <Plus size={22} aria-hidden="true" />
                  </div>

                  <div>
                    <h2
                      id="create-category-title"
                      className="text-xl font-bold tracking-tight text-slate-800"
                    >
                      Create New Category
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Add a new category to organize your products.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setModalOpen(false)}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <X size={19} aria-hidden="true" />
                </button>
              </div>
            </div>

            <form
              onSubmit={handleFormSubmit}
              className="space-y-5 px-5 py-6 sm:px-7"
            >
              <div>
                <label
                  htmlFor="categoryName"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Category Name <span className="text-rose-500">*</span>
                </label>

                <input
                  id="categoryName"
                  type="text"
                  value={formData.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  placeholder="e.g. Fruits & Vegetables"
                  required
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                />
              </div>

              <div>
                <label
                  htmlFor="categorySlug"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Category Slug <span className="text-rose-500">*</span>
                </label>

                <div className="flex h-11 items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-500/10">
                  <span className="border-r border-slate-200 px-3 text-sm text-slate-400">
                    /
                  </span>

                  <input
                    id="categorySlug"
                    type="text"
                    value={formData.slug}
                    onChange={(event) =>
                      updateField(
                        "slug",
                        event.target.value
                          .toLowerCase()
                          .replace(/\s+/g, "-")
                          .replace(/[^a-z0-9-]/g, "")
                      )
                    }
                    placeholder="fruits-vegetables"
                    pattern="[a-z0-9]+(-[a-z0-9]+)*"
                    title="Use lowercase letters, numbers, and hyphens only."
                    required
                    className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-slate-700 outline-none placeholder:text-slate-400"
                  />
                </div>

                <p className="mt-1.5 text-xs text-slate-400">
                  Use lowercase letters and hyphens, without spaces.
                </p>
              </div>

              <div>
                <label
                  htmlFor="categoryDescription"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Description <span className="text-rose-500">*</span>
                </label>

                <textarea
                  id="categoryDescription"
                  value={formData.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                  rows={3}
                  placeholder="Write a short description about this category..."
                  required
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                />
              </div>

              <div>
                <label
                  htmlFor="categoryStatus"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Initial Status
                </label>

                <select
                  id="categoryStatus"
                  value={formData.status}
                  onChange={(event) =>
                    updateField("status", event.target.value)
                  }
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>

              <div className="flex gap-3 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3.5">
                <FaInfoCircle
                  className="mt-0.5 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <p className="text-xs leading-5 text-emerald-800">
                  Categories help customers find products easily. Make sure the
                  name and slug are unique.
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-11 cursor-pointer rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={createCategoryMutation.isPending}
                  className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Plus size={15} aria-hidden="true" />
                  {createCategoryMutation.isPending
                    ? "Creating..."
                    : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <span>Catalog</span>
            <span>/</span>
            <span className="font-medium text-emerald-700">Categories</span>
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-800 md:text-3xl">
            Manage Categories
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
            Organize your grocery products and keep your Freshora catalog
            structured and easy to navigate.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormData(initialForm);
            setModalOpen(true);
          }}
          className="inline-flex cursor-pointer items-center justify-center gap-2 self-start rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700"
        >
          <Plus size={18} aria-hidden="true" />
          Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>
                  <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-800">
                    {String(stat.value).padStart(2, "0")}
                  </h2>
                  <p className="mt-2 text-xs text-slate-400">{stat.subtitle}</p>
                </div>

                <div
                  className={`flex size-11 items-center justify-center rounded-xl ${stat.iconStyle}`}
                >
                  <Icon size={21} aria-hidden="true" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 md:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                All Categories
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Browse and manage your product categories.
              </p>
            </div>

            <span className="inline-flex w-fit items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
              <Layers size={15} aria-hidden="true" />
              {filteredCategories.length} categories
            </span>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                aria-label="Search categories"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by category name, slug or description..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-3 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>

            <div className="relative sm:w-48">
              <SlidersHorizontal
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                aria-label="Filter categories by status"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-600 outline-none focus:border-emerald-500"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="not set">Not Set</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[56.25rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80">
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Category
                </th>
                <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Description
                </th>
                <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Products
                </th>
                <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Status
                </th>
                <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Created At
                </th>
                <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {!loading &&
                filteredCategories.map((category) => {
                  const status = formatStatus(category.status);
                  const isUpdating = updatingId === category._id;
                  const isDeleting = deletingId === category._id;

                  return (
                    <tr
                      key={category._id || category.id || category.slug}
                      className="group transition hover:bg-emerald-50/30"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-lg font-bold uppercase text-emerald-700 transition group-hover:bg-emerald-100">
                            {(category.name || "?").charAt(0)}
                          </div>

                          <div>
                            <p className="whitespace-nowrap text-sm font-semibold text-slate-800">
                              {category.name || "Unnamed category"}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              /{category.slug || "—"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <p className="max-w-65 text-sm leading-5 text-slate-500">
                          {category.description || "—"}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        {category.products != null ? (
                          <span className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700">
                            <Package
                              size={15}
                              className="text-slate-400"
                              aria-hidden="true"
                            />
                            {category.products}
                          </span>
                        ) : (
                          <span className="text-sm text-slate-400">—</span>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <select
                          aria-label={`Status for ${category.name || "category"}`}
                          value={category.status || "ACTIVE"}
                          disabled={isUpdating || isDeleting}
                          onChange={(e) =>
                            handleStatusChange(category._id, e.target.value)
                          }
                          className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset outline-none disabled:opacity-50 ${getStatusStyle(
                            category.status
                          )}`}
                        >
                          <option value="ACTIVE">ACTIVE</option>
                          <option value="INACTIVE">INACTIVE</option>
                        </select>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2 whitespace-nowrap text-sm text-slate-500">
                          <CalendarDays
                            size={15}
                            className="text-slate-400"
                            aria-hidden="true"
                          />
                          {formatDate(category.createdAt)}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            title="View category"
                            aria-label={`View ${category.name || "category"}`}
                            onClick={() =>
                              toast(
                                `Category: ${category.name}\nSlug: ${category.slug}\nStatus: ${status}`
                              )
                            }
                            className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Eye size={17} aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            title="Delete category"
                            aria-label={`Delete ${category.name || "category"}`}
                            disabled={isDeleting || isUpdating}
                            onClick={() => handleCategoryDelete(category._id)}
                            className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 size={16} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>

          {loading ? (
            <div className="flex flex-col items-center px-5 py-16 text-center">
              <span className="mb-3 size-8 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />
              <p className="text-sm text-slate-500">Loading categories...</p>
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-16 text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <Search size={24} aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-semibold text-slate-700">
                No categories found
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Try changing your search or status filter.
              </p>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between md:px-6">
          <p className="text-sm text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-700">
              {filteredCategories.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-700">
              {categories.length}
            </span>{" "}
            categories
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled
              aria-label="Previous page"
              className="flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-300"
            >
              <ChevronLeft size={17} aria-hidden="true" />
            </button>

            <span className="flex size-9 items-center justify-center rounded-lg bg-emerald-600 text-sm font-semibold text-white">
              1
            </span>

            <button
              type="button"
              disabled
              aria-label="Next page"
              className="flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-300"
            >
              <ChevronRight size={17} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-slate-400">
        Freshora Admin Panel · Category Management
      </p>
    </div>
  );
};

export default ManageCategoriesPage;