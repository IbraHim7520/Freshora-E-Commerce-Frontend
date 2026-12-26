import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import envConfig from "../../utils/env.config";

const API_BASE_URL = envConfig.BACKEND_URL || import.meta.env.VITE_API_BASE_URL;
const LIMIT = 10;

const formatDate = (date) => {
  if (!date) return "N/A";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "N/A";
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const ManageCustomersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  const fetchUsers = useCallback(async (page, searchQuery, signal) => {
    try {
      setLoading(true);
      setError("");

      const { data } = await axios.get(`${API_BASE_URL}/users/all`, {
        params: {
          page,
          limit: LIMIT,
          search: searchQuery,
        },
        withCredentials: true,
        signal,
      });

      const pagination = data?.pagination || {};
      setUsers(Array.isArray(data?.data) ? data.data : []);
      setTotalPages(Math.max(1, Number(pagination.totalPages) || 1));
      setTotalUsers(Number(pagination.totalUsers) || 0);
    } catch (err) {
      if (err?.code === "ERR_CANCELED") return;
      setError(err?.response?.data?.message || "Failed to fetch users");
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetchUsers(currentPage, search.trim(), controller.signal);
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [currentPage, search, fetchUsers]);

  const handleRoleUpdate = async (userId, role) => {
    if (!userId || updatingId === userId) return;

    const previousUsers = users;
    setUpdatingId(userId);
    setUsers((prev) =>
      prev.map((user) => (user._id === userId ? { ...user, role } : user))
    );

    try {
      const { data } = await axios.patch(
        `${API_BASE_URL}/users/${userId}/role`,
        { role },
        { withCredentials: true }
      );

      if (data?.success === false) {
        throw new Error(data?.message || "Role update failed");
      }

      toast.success(`Role updated to ${role}`);
    } catch (err) {
      setUsers(previousUsers);
      toast.error(
        err?.response?.data?.message || err?.message || "Role update failed"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (userId) => {
    if (!userId || deletingId === userId) return;

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this user?"
    );
    if (!confirmDelete) return;

    try {
      setDeletingId(userId);

      const { data } = await axios.delete(`${API_BASE_URL}/users/${userId}`, {
        withCredentials: true,
      });

      if (data?.success === false) {
        throw new Error(data?.message || "User deletion failed");
      }

      toast.success("User deleted.");

      if (users.length === 1 && currentPage > 1) {
        setCurrentPage((prev) => prev - 1);
      } else {
        await fetchUsers(currentPage, search.trim());
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message || err?.message || "User deletion failed"
      );
    } finally {
      setDeletingId(null);
    }
  };

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (page) =>
      page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1
  );

  const customerCount = users.filter((user) => user.role === "Customer").length;
  const adminCount = users.filter((user) => user.role === "Admin").length;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-full space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 md:text-3xl">
              Manage Customers
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage your customers, permissions and accounts.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchUsers(currentPage, search.trim())}
            disabled={loading}
            className="cursor-pointer rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Loading..." : "Refresh Users"}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Users</p>
            <h2 className="mt-2 text-3xl font-bold text-slate-800">
              {totalUsers}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Customers (Current Page)</p>
            <h2 className="mt-2 text-3xl font-bold text-emerald-600">
              {customerCount}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Admins (Current Page)</p>
            <h2 className="mt-2 text-3xl font-bold text-indigo-600">
              {adminCount}
            </h2>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-6">
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                All Users
              </h2>
              <p className="text-sm text-slate-500">{totalUsers} users found</p>
            </div>

            <input
              type="text"
              aria-label="Search users"
              placeholder="Search username, email or ID..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 sm:max-w-xs"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-600"
            >
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" />
            </div>
          ) : users.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-medium text-slate-700">No users found</p>
              <p className="mt-1 text-sm text-slate-400">
                Try searching with another keyword.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-4">User</th>
                    <th className="px-4 py-4">User ID</th>
                    <th className="px-4 py-4">Role</th>
                    <th className="px-4 py-4">Join Date</th>
                    <th className="px-4 py-4 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {users.map((user) => {
                    const isUpdating = updatingId === user._id;
                    const isDeleting = deletingId === user._id;

                    return (
                      <tr
                        key={user._id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-bold uppercase text-emerald-700">
                              {user.username?.charAt(0) || "U"}
                            </div>

                            <div>
                              <p className="font-semibold text-slate-800">
                                {user.username}
                              </p>
                              <p className="text-sm text-slate-500">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <span className="text-xs text-slate-500">
                            {user._id}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              user.role === "Admin"
                                ? "bg-indigo-100 text-indigo-700"
                                : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {user.role === "Admin" ? "Admin" : "Customer"}
                          </span>
                        </td>

                        <td className="px-4 py-4 text-sm text-slate-600">
                          {formatDate(user.createdAt)}
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center justify-center gap-3">
                            <select
                              aria-label={`Role for ${user.username || user.email}`}
                              value={user.role}
                              disabled={isUpdating || isDeleting}
                              onChange={(e) =>
                                handleRoleUpdate(user._id, e.target.value)
                              }
                              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 disabled:opacity-50"
                            >
                              <option value="Customer">Customer</option>
                              <option value="Admin">Admin</option>
                            </select>

                            <button
                              type="button"
                              onClick={() => handleDelete(user._id)}
                              disabled={isDeleting || isUpdating}
                              className="cursor-pointer rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isDeleting ? "Deleting..." : "Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {!loading && totalUsers > 0 && (
            <div className="mt-6 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-800">
                  {(currentPage - 1) * LIMIT + 1}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-slate-800">
                  {Math.min(currentPage * LIMIT, totalUsers)}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-800">
                  {totalUsers}
                </span>{" "}
                users
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentPage((prev) => prev - 1)}
                  disabled={currentPage === 1 || loading}
                  className="cursor-pointer rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                {pageNumbers.map((page, index) => (
                  <div key={page} className="flex items-center gap-2">
                    {index > 0 && pageNumbers[index - 1] !== page - 1 && (
                      <span className="px-1 text-slate-400">...</span>
                    )}

                    <button
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      disabled={loading}
                      className={`h-9 min-w-9 cursor-pointer rounded-lg px-3 text-sm font-semibold transition ${
                        currentPage === page
                          ? "bg-emerald-600 text-white"
                          : "border border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {page}
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                  disabled={currentPage === totalPages || loading}
                  className="cursor-pointer rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManageCustomersPage;