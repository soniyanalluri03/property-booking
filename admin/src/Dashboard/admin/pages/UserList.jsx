import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaArrowLeft,
  FaArrowRight,
  FaEdit,
  FaEye,
  FaRegEye,
  FaSearch,
  FaTrashAlt, 
  FaUserPlus,
  FaUsers,
  FaRegEdit,
} from "react-icons/fa";
import { FaRegTrashAlt } from "react-icons/fa";
import { BiEdit } from "react-icons/bi";

import { deleteUser, getApiError, getUsers } from "../../../api";
import Loader from "../../../components/Loader";
import CustomSelect from "../../../components/CustomSelect";


const STATUS_OPTIONS = [
  { value: "", label: "All Users" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "rejected", label: "Rejected" },
];

function formatDate(value) {
  if (!value) return "-";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function statusStyle(status) {
  switch (status) {
    case "approved":
      return "bg-green-100 text-green-700";
    case "confirmed":
      return "bg-blue-100 text-blue-700";
    case "rejected":
      return "bg-red-100 text-red-700";
    default:
      return "bg-yellow-100 text-yellow-700";
  }
}

export default function UserList() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [size] = useState(20);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // const [savingId, setSavingId] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const navigate = useNavigate();

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const params = { page, size };

      if (search.trim()) params.search = search.trim();
      if (status) params.status = status;

      const result = await getUsers(params);

      setUsers(result?.items || []);
      setTotal(result?.total || 0);
    } catch (err) {
      setError(getApiError(err, "Unable to load users"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(loadUsers, 300);
    return () => clearTimeout(timer);
  }, [search, status, page]);

  useEffect(() => {
    setPage(1);
  }, [search, status]);

  const changeStatus = async (user, newStatus) => {
    try {
      setSavingId(user.id);
      setError("");

      const updated = await updateUserStatus(user.id, newStatus);

      setUsers((current) =>
        current.map((item) => (item.id === user.id ? updated : item)),
      );
    } catch (err) {
      setError(getApiError(err, "Unable to update user status"));
    } finally {
      setSavingId("");
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete ${user.name}?`)) return;

    try {
      setDeletingId(user.id);
      setError("");

      await deleteUser(user.id);

      if (users.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await loadUsers();
      }
    } catch (err) {
      setError(getApiError(err, "Unable to delete user"));
    } finally {
      setDeletingId("");
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / size));

  return (
    <div className="min-h-screen bg-slate-50/70 px-3 py-4 text-[#20244c] sm:px-6 sm:py-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* PAGE HEADER */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#078BDA]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#078BDA]" />
              User management
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#20244c] sm:text-4xl">
              Users
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Manage stayluxe customer accounts, review verification status, and maintain user records.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition hover:border-[#078BDA]/40 hover:bg-orange-50/60 hover:shadow-sm focus-within:border-[#078BDA] focus-within:ring-4 focus-within:ring-[#078BDA]/10 md:w-80">
          <input
            className="w-full bg-transparent text-sm text-[#20244c] outline-none placeholder:text-slate-400"
            placeholder="Search name, email or phone"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <FaSearch className="text-[#078BDA]" />
        </div>
        </div>
          
        </div>

        
        <div className="flex flex-row justify-between">
          <CustomSelect
            value={status}
            onChange={setStatus}
            options={STATUS_OPTIONS}
            placeholder="All Users"
          />

          <Link
            to="/users/add"
            className="inline-flex w-fit items-center justify-center gap-2 rounded-xl bg-[#20244c] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#078BDA] focus:outline-none focus:ring-2 focus:ring-[#078BDA]/40 focus:ring-offset-2"
          >
            <FaUserPlus />
            Add User
          </Link>
        </div>

      {error && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 shadow-sm">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 font-bold">!</span>
          <p>{error}</p>
        </div>
      )}

      {/* TOTAL USERS */}
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-600">
          Total users <span className="ml-1 rounded-full bg-orange-50 px-2.5 py-1 text-xs font-bold text-[#078BDA]">{total}</span>
        </p>
      </div>
 
      {/* Table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-12 text-slate-500 shadow-sm">         
          <Loader text="Loading users..." />
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:block">
            <table className="w-full min-w-[1050px]">
              <thead className="bg-[#20244c] text-left text-xs uppercase tracking-wide text-white">
                <tr>
                  <th className="p-4 text-left">Name</th>
                  <th className="p-4 text-left">Email</th>
                  <th className="p-4 text-left">Phone</th>
                  <th className="p-4 text-left">Status</th>
                  <th className="p-4 text-left">Email Verified</th>
                  <th className="p-4 text-left">Created</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-12 text-center text-gray-500">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  users.map((user, index) => (
                    <tr
                      key={user.id}
                      className={`border-b border-slate-100 text-sm transition hover:bg-orange-50/60 ${
                        index % 2 === 0 ? "bg-white" : "bg-slate-50/50"
                      }`}
                    >
                      <td className="p-4 font-semibold text-[#20244c]">
                        {user.name}
                      </td>

                      <td className="p-4 text-slate-600">{user.email || "-"}</td>

                      <td className="p-4 text-slate-600">{user.phone || "-"}</td>

                      <td className="p-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyle(
                            user.status || "pending",
                          )}`}
                        >
                          {String(user.status || "pending")
                            .replaceAll("_", " ")
                            .replace(/\b\w/g, (char) => char.toUpperCase())}
                        </span>
                      </td>

                      <td className="p-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            user.email_verified
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {user.email_verified ? "Verified" : "Not Verified"}
                        </span>
                      </td>

                      <td className="p-4 text-slate-600">
                        {formatDate(user.created_at)}
                      </td>

                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            title="View user"
                            onClick={() => {
                              // Use React Router so authentication state is preserved.
                              navigate(`/users/view/${user.id}`);
                            }}
                            className="rounded-lg border border-sky-100 bg-sky-50 p-2.5 text-sky-700 transition hover:border-sky-200 hover:bg-sky-100"
                          >
                            <FaRegEye size={18} />
                          </button>
                          <Link
                            to={`/users/edit/${user.id}`}
                            title="Edit user"
                            className="rounded-lg border border-orange-100 bg-orange-50 p-2.5 text-[#078BDA] transition hover:border-orange-200 hover:bg-orange-100"
                          >
                            <BiEdit size={18} />

                          </Link>
                          <button
                            type="button"
                            title="Delete user"
                            disabled={deletingId === user.id}
                            onClick={() => handleDelete(user)}
                            className="rounded-lg border border-red-100 bg-red-50 p-2.5 text-red-600 transition hover:border-red-200 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <FaRegTrashAlt size={18}/>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* MOBILE USER CARDS */}
          <div className="grid gap-3 lg:hidden">
            {users.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
                <FaUsers className="mx-auto mb-3 text-3xl text-slate-300" />
                <p className="font-semibold text-[#20244c]">No users found</p>
                <p className="mt-1 text-sm text-slate-500">Try changing your search or status filter.</p>
              </div>
            ) : (
              users.map((user) => (
                <article key={user.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#078BDA]">
                        <FaUsers />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate font-bold text-[#20244c]">{user.name || "Unnamed user"}</h3>
                        <p className="mt-1 break-all text-xs text-slate-500">{user.email || "-"}</p>
                      </div>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${statusStyle(user.status || "pending")}`}>
                      {String(user.status || "pending").replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase())}
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-sm">
                    <div>
                      <p className="text-xs font-medium text-slate-400">Phone</p>
                      <p className="mt-1 break-words text-slate-700">{user.phone || "-"}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-400">Email verification</p>
                      <p className={`mt-1 font-semibold ${user.email_verified ? "text-emerald-700" : "text-slate-500"}`}>
                        {user.email_verified ? "Verified" : "Not verified"}
                      </p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs font-medium text-slate-400">Created</p>
                      <p className="mt-1 text-slate-700">{formatDate(user.created_at)}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                    <button type="button" title="View user" aria-label={`View ${user.name || "user"}`} onClick={() => navigate(`/users/view/${user.id}`)} className="rounded-lg border border-sky-100 bg-sky-50 p-2.5 text-sky-700 transition hover:bg-sky-100">
                      <FaRegEye size={16} />
                    </button>
                    <Link to={`/users/edit/${user.id}`} title="Edit user" aria-label={`Edit ${user.name || "user"}`} className="rounded-lg border border-orange-100 bg-orange-50 p-2.5 text-[#078BDA] transition hover:bg-orange-100">
                      <BiEdit size={16} />
                    </Link>
                    <button type="button" title="Delete user" aria-label={`Delete ${user.name || "user"}`} disabled={deletingId === user.id} onClick={() => handleDelete(user)} className="rounded-lg border border-red-100 bg-red-50 p-2.5 text-red-600 transition hover:bg-red-100 disabled:opacity-50">
                      <FaRegTrashAlt size={16} />
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>

          {/* Pagination */}
          {/* Use arrow pagination instead of showing every page number. */}
          <div className="mt-5 flex items-center justify-center gap-2  px-4 py-3 ">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page === 1}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#20244c] transition hover:border-[#078BDA]/40 hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-40"
              title="Previous page"
              aria-label="Previous page"
            >
              <FaArrowLeft className="text-sm" />
            </button>

            <button
              type="button"
              className="flex h-10 min-w-10 items-center justify-center rounded-xl bg-[#20244c] px-3 text-sm font-bold text-white shadow-sm"
            >
              {page}
            </button>

            <button
              type="button"
              onClick={() =>
                setPage((current) => Math.min(totalPages, current + 1))
              }
              disabled={page === totalPages}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#20244c] transition hover:border-[#078BDA]/40 hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-40"
              title="Next page"
              aria-label="Next page"
            >
              <FaArrowRight className="text-sm" />
            </button>
          </div>
        </>
      )}
      </div>
    </div>
  );
}
