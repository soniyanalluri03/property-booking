import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaEye,
  FaArrowRight,
  FaSearch,
  FaRegTrashAlt,
  FaArrowLeft,
} from "react-icons/fa";
import { BiEdit } from "react-icons/bi";
import CustomSelect from "../../../components/CustomSelect";

import { deleteAdmin, getAdmins, getApiError, updateAdmin } from "../../../api";

import useAdminAuth from "../../auth/AdminAuthContext";

const ROLE_OPTIONS = [
  {
    value: "",
    label: "All Roles",
  },
  {
    value: "super_admin",
    label: "Super Admin",
  },
  {
    value: "admin",
    label: "Admin",
  },
  {
    value: "property_owner",
    label: "Property Owner",
  },
  {
    value: "property_manager",
    label: "Property Manager",
  },
  {
    value: "accountant",
    label: "Accountant",
  },
];

const STATUS_OPTIONS = [
  {
    value: "",
    label: "All Status",
  },
  {
    value: "true",
    label: "Active",
  },
  {
    value: "false",
    label: "Inactive",
  },
];

function formatRole(role) {
  return String(role || "")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function roleBadgeClass(role) {
  const styles = {
    super_admin: "border-violet-200 bg-violet-50 text-violet-700",
    admin: "border-blue-200 bg-blue-50 text-blue-700",
    property_owner: "border-orange-200 bg-orange-50 text-orange-700",
    property_manager: "border-emerald-200 bg-emerald-50 text-emerald-700",
    accountant: "border-purple-200 bg-purple-50 text-purple-700",
  };
  return styles[role] || "border-slate-200 bg-slate-50 text-slate-700";
}

function formatDate(value) {
  if (!value) {
    return "-";
  }

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function AdminList() {
  const navigate = useNavigate();
  const { user, hasPermission } = useAdminAuth();
  const canView = hasPermission("admins.view");
  const canCreate = hasPermission("admins.create");
  const canUpdate = hasPermission("admins.update");
  const canDelete = hasPermission("admins.delete");
  const [admins, setAdmins] = useState([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const itemsPerPage = 5;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [savingId, setSavingId] = useState("");
  const [deletingId, setDeletingId] = useState("");


  const loadAdmins = async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page: 1,
        size: 100,
      };

      if (search.trim()) {
        params.search = search.trim();
      }

      if (role) {
        params.role = role;
      }

      if (status !== "") {
        params.is_active = status === "true";
      }

      const result = await getAdmins(params);

      setAdmins(result?.items || []);
    } catch (err) {
      setError(getApiError(err, "Unable to load admins"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Return to the first page whenever admin filters change.
    setPage(1);
  }, [search, role, status]);

  useEffect(() => {
    if (!canView) {
      setLoading(false);
      return undefined;
    }

    const timer = setTimeout(() => {
      loadAdmins();
    }, 300);

    return () => clearTimeout(timer);
  }, [search, role, status, canView]);

  const totalPages = Math.max(1, Math.ceil(admins.length / itemsPerPage));

  const paginatedAdmins = admins.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage,
  );

  const toggleActive = async (admin) => {
    if (!canUpdate) return;

    try {
      setSavingId(admin.id);
      setError("");

      const updated = await updateAdmin(admin.id, {
        is_active: !admin.is_active,
      });

      setAdmins((current) =>
        current.map((item) => (item.id === admin.id ? updated : item)),
      );
    } catch (err) {
      setError(getApiError(err, "Unable to update admin status"));
    } finally {
      setSavingId("");
    }
  };

  const handleDelete = async (admin) => {
    if (!canDelete || user?.id === admin.id) return;

    // Prevent deleting the logged-in account and confirm destructive actions.
    const confirmed = window.confirm(
      `Are you sure you want to delete ${admin.name || "this admin"}? This action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(admin.id);
      setError("");

      await deleteAdmin(admin.id);

      setAdmins((current) => current.filter((item) => item.id !== admin.id));
    } catch (err) {
      setError(getApiError(err, "Unable to delete admin"));
    } finally {
      setDeletingId("");
    }
  };
  if (!canView) {
    return (
      <div className="p-10 text-center">
        <h2 className="text-xl font-bold tracking-tight text-[#20244c]">
          Access Denied
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          You do not have permission to view Admin Management.
        </p>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-slate-50/70 px-3 py-4 text-[#20244c] sm:px-6 sm:py-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#fc7303]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#fc7303]" />
              Admin management
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#20244c] sm:text-4xl">Admins</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Manage admins, property owners, managers and accountants.
            </p>
          </div>
        </div>
        <div className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition hover:border-[#fc7303]/40 hover:bg-orange-50/60 hover:shadow-sm focus-within:border-[#fc7303] focus-within:ring-4 focus-within:ring-[#fc7303]/10 lg:w-80">
          <input
            className="w-full bg-transparent text-sm text-[#20244c] outline-none placeholder:text-slate-400"
            placeholder="Search name, email or phone"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <FaSearch className="text-[#fc7303]" />
        </div>
      </div>

      {/* Admin filters and add action */}
      <div className="flex flex-wrap items-center gap-3">
        <CustomSelect
          value={role}
          onChange={setRole}
          options={ROLE_OPTIONS}
          placeholder="All Roles"
        />
        <CustomSelect
          value={status}
          onChange={setStatus}
          options={STATUS_OPTIONS}
          placeholder="All Status"
        />
        {canCreate && (
          <Link
            to="/admins/add"
            className="ml-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#20244c] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#fc7303] focus:outline-none focus:ring-2 focus:ring-[#fc7303]/40 focus:ring-offset-2"
          >
            + Add Admin
          </Link>
        )}
      </div>
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-12 text-sm font-medium text-slate-500 shadow-sm">
          Loading admins...
        </div>
      ) : (
        <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm lg:block">
          <table className=" table-fixed">
            <colgroup>
              <col className="w-[130px]" />
              <col className="w-[175px]" />
              <col className="w-[125px]" />
              <col className="w-[155px]" />
              <col className="w-[85px]" />
              <col className="w-[115px]" />
              <col className="w-[130px]" />
              <col className="w-[125px]" />
              <col className="w-[140px]" />
            </colgroup>
            <thead className="bg-[#20244c] text-left text-xs uppercase tracking-wide text-white">
              <tr>
                <th className="px-3 py-4 text-left font-semibold tracking-wide">
                  Name
                </th>

                <th className="px-3 py-4 text-left font-semibold tracking-wide">
                  Email
                </th>

                <th className="px-3 py-4 text-left font-semibold tracking-wide">
                  Phone
                </th>

                <th className="px-3 py-4 text-left font-semibold tracking-wide">
                  Role
                </th>

                <th className="px-2 py-4 text-center font-semibold tracking-wide">
                  Properties
                </th>

                <th className="px-2 py-4 text-center font-semibold tracking-wide">
                  Status
                </th>

                <th className="px-2 py-4 text-center font-semibold tracking-wide">
                  Email Verified
                </th>

                <th className="px-2 py-4 text-center font-semibold tracking-wide">
                  Created
                </th>

                <th className="w-[150px] px-2 py-4 text-center font-semibold tracking-wide">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {admins.length === 0 ? (
                <tr>
                  <td colSpan="9" className="p-12 text-center text-gray-500">
                    No admins found.
                  </td>
                </tr>
              ) : (
                paginatedAdmins.map((admin, index) => (
                  <tr
                    key={admin.id}
                    className={`border-b border-slate-100 transition-colors duration-150 hover:border-[#fc7303]/30 hover:bg-orange-50/60 ${
                      index % 2 === 0 ? "bg-white" : "bg-slate-50/50"
                    }`}
                  >
                    <td className="px-4 py-4 align-middle">
                      <div className="font-semibold text-[#20244c]">
                        {admin.name}
                      </div>
                    </td>

                    <td className="px-1 py-4 align-middle text-sm text-slate-600">
                      <span
                        className="block truncate"
                        title={admin.email || "-"}
                      >
                        {admin.email || "-"}
                      </span>
                    </td>

                    <td className="px-1 py-4 align-middle whitespace-nowrap text-sm text-slate-600">
                      {admin.phone || "-"}
                    </td>

                    <td className="px-1 py-4 align-middle">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold ${roleBadgeClass(admin.role)}`}
                      >
                        {formatRole(admin.role)}
                      </span>
                    </td>

                    <td className="px-1 py-1 text-center align-middle text-sm text-slate-600">
                      {admin.property_ids?.length || 0}
                    </td>

                    <td className="px-5 py-4 align-middle">
                      {canUpdate ? (
                        <button
                          type="button"
                          disabled={savingId === admin.id}
                          onClick={() => toggleActive(admin)}
                          className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-xs font-medium leading-none transition ${
                            admin.is_active
                              ? "bg-green-100 text-green-700 hover:bg-green-200"
                              : "bg-red-100 text-red-700 hover:bg-red-200"
                          } ${
                            savingId === admin.id
                              ? "cursor-not-allowed opacity-50"
                              : ""
                          }`}
                        >
                          <span
                            className={`mr-1.5 inline-block h-1.5 w-1.5 rounded-full ${admin.is_active ? "bg-green-600" : "bg-red-600"}`}
                          />
                          {savingId === admin.id
                            ? "Saving..."
                            : admin.is_active
                              ? "Active"
                              : "Inactive"}
                        </button>
                      ) : (
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            admin.is_active
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          <span
                            className={`mr-1.5 inline-block h-1.5 w-1.5 rounded-full ${admin.is_active ? "bg-green-600" : "bg-red-600"}`}
                          />
                          {admin.is_active ? "Active" : "Inactive"}
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4 align-middle">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          admin.email_verified
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {admin.email_verified ? "Verified" : "Not Verified"}
                      </span>
                    </td>

                    <td className="px-2 py-4 text-center align-middle text-sm text-slate-600">
                      {formatDate(admin.created_at)}
                    </td>

                    <td className="px-4 py-4 align-middle">
                      <div className="flex items-center justify-end gap-2">
                        {canView && (
                          <button
                            type="button"
                            onClick={() => navigate(`/admins/view/${admin.id}`, { state: { admin } })}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-sky-100 bg-sky-50 text-sky-700 transition-all duration-200 hover:border-blue-200 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-200"
                            title="View admin"
                          >
                            <FaEye size={18} />
                          </button>
                        )}

                        {canUpdate && (
                          <Link
                            to={`/admins/edit/${admin.id}`}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-orange-100 bg-orange-50 text-[#fc7303] transition-all duration-200 hover:border-purple-200 hover:bg-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-200"
                            title="Edit admin"
                          >
                            <BiEdit size={18} />
                          </Link>
                        )}

                        {canDelete ? (
                          user?.id !== admin.id ? (
                            <button
                              type="button"
                              disabled={deletingId === admin.id}
                              onClick={() => handleDelete(admin)}
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-red-100 bg-red-50 text-red-600 transition-all duration-200 hover:border-rose-200 hover:bg-rose-200 hover:text-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-200 disabled:cursor-not-allowed disabled:opacity-50"
                              title="Delete admin"
                            >
                              <FaRegTrashAlt />
                            </button>
                          ) : (
                            // Keep the third action slot aligned when self-delete is hidden.
                            <div
                              className="h-10 w-10 shrink-0"
                              aria-hidden="true"
                            />
                          )
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {!loading && admins.length > 0 && (
        <div className="mt-4 flex items-center justify-center gap-2">
          {/* Use the same arrow pagination style across admin lists. */}
          <button
            type="button"
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={page === 1}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#20244c] shadow-sm transition hover:border-[#fc7303]/40 hover:bg-orange-50/60 hover:text-[#fc7303] disabled:cursor-not-allowed disabled:opacity-40"
            title="Previous page"
            aria-label="Previous page"
          >
            <FaArrowLeft className="text-sm" />
          </button>

          <button
            type="button"
            className="flex h-10 min-w-10 items-center justify-center rounded-xl bg-[#20244c] px-3 text-sm font-semibold text-white shadow-sm"
          >
            {page}
          </button>

          <button
            type="button"
            onClick={() =>
              setPage((current) => Math.min(totalPages, current + 1))
            }
            disabled={page === totalPages}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#20244c] shadow-sm transition hover:border-[#fc7303]/40 hover:bg-orange-50/60 hover:text-[#fc7303] disabled:cursor-not-allowed disabled:opacity-40"
            title="Next page"
            aria-label="Next page"
          >
            <FaArrowRight className="text-sm" />
          </button>
        </div>
      )}

      </div>
    </div>
  );
}
