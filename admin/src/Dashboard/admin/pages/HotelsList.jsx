import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowLeft, FaArrowRight, FaEdit, FaEye, FaRegEye, FaSearch, FaTrashAlt, } from "react-icons/fa";
import { FaRegEdit } from "react-icons/fa";
import { FaRegTrashAlt } from "react-icons/fa";
import { PiNotePencilDuotone } from "react-icons/pi";
import { BiExport } from "react-icons/bi";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import CustomSelect from "../../../components/CustomSelect";
import { adaptProperties } from "../../../adapters/propertyAdapter";
import { deleteProperty, getApiError, getProperties } from "../../../api";
import useAdminAuth from "../../auth/AdminAuthContext";
// import { ROLES } from "../../auth/roles";

function formatRole(role) {
  return String(role || "")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function HotelsList() {
  const { user, hasPermission } = useAdminAuth();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [areaFilter, setAreaFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        setError("");
        const result = await getProperties({ status: "", size: 100 });

        if (!cancelled) {
          const rawItems = result?.items || [];
          const adaptedItems = adaptProperties(rawItems);

          const rawById = new Map(
            rawItems.map((item) => [String(item.id), item]),
          );

          setProperties(
            adaptedItems.map((property) => {
              const raw = rawById.get(String(property.id));

              return {
                ...property,
                createdBy: raw?.created_by || null,
                createdAt: raw?.created_at || null,
              };
            }),
          );
        }
      } catch (err) {
        if (!cancelled) setError(getApiError(err, "Unable to load properties"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const cities = useMemo(
    () => [...new Set(properties.map((p) => p.city).filter(Boolean))],
    [properties],
  );
  const availableAreas = useMemo(
    () => [
      ...new Set(
        properties
          .filter((p) => !cityFilter || p.city === cityFilter)
          .map((p) => p.area)
          .filter(Boolean),
      ),
    ],
    [properties, cityFilter],
  );

  const filtered = useMemo(
    () =>
      properties.filter((p) => {
        const q = search.toLowerCase().trim();
        const searchMatch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.area.toLowerCase().includes(q) ||
          p.type.toLowerCase().includes(q);
        return (
          searchMatch &&
          (!cityFilter || p.city === cityFilter) &&
          (!areaFilter || p.area === areaFilter) &&
          (!typeFilter || p.propertyType === typeFilter)
        );
      }),
    [properties, search, cityFilter, areaFilter, typeFilter],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const paginated = filtered.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage,
  );

  const exportExcel = () => {
    const rows = filtered.map((p) => ({
      ID: p.id,
      Name: p.name,
      Type: p.type,
      City: p.city,
      Area: p.area,
      Rating: p.rating,
      Status: p.status,
      BasePrice: p.basePrice || p.price,
      MinGuests: p.minGuests,
      MaxGuests: p.maxGuests,
      MaxCapacity: p.maxCapacity,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Properties");
    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(
      new Blob([excelBuffer], { type: "application/octet-stream" }),
      `tripalt_properties_${Date.now()}.xlsx`,
    );
  };

  // Property actions are controlled by assigned permissions.
  const canCreate = hasPermission("properties.create");
  const canUpdate = hasPermission("properties.update");
  const canDelete = hasPermission("properties.delete");
  const handleDelete = async (property) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${property.name}"?\n\nThis action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(property.id);
      setError("");

      await deleteProperty(property.id);

      setProperties((prev) => prev.filter((item) => item.id !== property.id));

      // If deleting the last property on the current page,
      // move back one page where appropriate.
      const remaining = filtered.length - 1;
      const newTotalPages = Math.max(1, Math.ceil(remaining / itemsPerPage));

      if (page > newTotalPages) {
        setPage(newTotalPages);
      }
    } catch (err) {
      setError(getApiError(err, "Unable to delete property"));
    } finally {
      setDeletingId(null);
    }
  };
  return (
    <div className="min-h-screen bg-slate-50/70 px-3 py-4 text-[#20244c] sm:px-6 sm:py-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* PAGE HEADER */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#fc7303]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#fc7303]" />
              Property management
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#20244c] sm:text-4xl">
              Properties
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Manage property listings, locations, status, and owner information.
            </p>
          </div>
          <div className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition hover:border-[#fc7303]/40 hover:bg-orange-50/60 focus-within:border-[#fc7303] focus-within:ring-4 focus-within:ring-[#fc7303]/10 lg:max-w-sm">
            <input
              className="w-full bg-transparent text-sm text-[#20244c] outline-none placeholder:text-slate-400"
              placeholder="Search property, city or area"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
            <FaSearch className="shrink-0 text-[#fc7303]" />
          </div>
        </div>

        {/* FILTERS AND ACTIONS */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-600">
              Total properties <span className="ml-1 rounded-full bg-orange-50 px-2.5 py-1 text-xs font-bold text-[#fc7303]">{filtered.length}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
        <CustomSelect
          value={cityFilter}
          onChange={(v) => {
            setCityFilter(v);
            setAreaFilter("");
            setPage(1);
          }}
          options={[
            { label: "All Cities", value: "" },
            ...cities.map((c) => ({ label: c, value: c })),
          ]}
          placeholder="City"
        />
        <CustomSelect
          value={areaFilter}
          onChange={(v) => {
            setAreaFilter(v);
            setPage(1);
          }}
          options={[
            { label: "All Areas", value: "" },
            ...availableAreas.map((a) => ({ label: a, value: a })),
          ]}
          placeholder="Area"
        />
        <CustomSelect
          value={typeFilter}
          onChange={(v) => {
            setTypeFilter(v);
            setPage(1);
          }}
          options={[
            { label: "All Types", value: "" },
            { label: "Resort", value: "resort" },
            { label: "Farmhouse", value: "farmhouse" },
            { label: "Function Hall", value: "function_hall" },
          ]}
          placeholder="Type"
        />
        {canCreate && (
          <Link
            to="/hotel/add"
            className="ml-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#20244c] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#fc7303] focus:outline-none focus:ring-2 focus:ring-[#fc7303]/40 focus:ring-offset-2"
          >
            + Add Property
          </Link>
        )}
        <button
          type="button"
          onClick={exportExcel}
          disabled={!filtered.length}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#20244c] shadow-sm transition hover:border-orange-200 hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <BiExport className="text-lg text-[#fc7303]" />
          <span>Export Data</span>
        </button>
          </div>
        </div>

      {loading && (
        <div className="p-10 text-center text-gray-500">
          Loading properties...
        </div>
      )}
      
      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm lg:block">
            <table className="w-full min-w-[1100px] table-fixed">
              <colgroup>
                <col className="w-[140px]" />
                <col className="w-[135px]" />
                <col className="w-[140px]" />
                <col className="w-[130px]" />
                <col className="w-[100px]" />
                <col className="w-[125px]" />
                <col className="w-[180px]" />
                <col className="w-[145px]" />
              </colgroup>
              <thead className="bg-[#20244c] text-left text-xs uppercase tracking-wide text-white">
                <tr>
                  <th className="px-4 py-4 font-semibold tracking-wide">Property</th>
                  <th className="px-3 py-4 font-semibold tracking-wide">Type</th>
                  <th className="px-3 py-4 font-semibold tracking-wide">City</th>
                  <th className="px-3 py-4 font-semibold tracking-wide">Area</th>
                  <th className="px-2 py-4 text-center font-semibold tracking-wide">Rating</th>
                  <th className="px-2 py-4 text-center font-semibold tracking-wide">Status</th>
                  <th className="px-3 py-4 font-semibold tracking-wide">Created By</th>
                  <th className="px-3 py-4 text-center font-semibold tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="p-12 text-center text-sm text-slate-500">
                      No properties found.
                    </td>
                  </tr>
                ) : (
                  paginated.map((p, index) => (
                    <tr
                      key={p.id}
                      className={`border-b border-slate-100 transition-colors duration-150 hover:border-[#fc7303]/30 hover:bg-orange-50/60 ${
                        index % 2 === 0 ? "bg-white" : "bg-slate-50/50"
                      }`}
                    >
                      <td className="px-4 py-4 align-middle">
                        <div className="truncate font-semibold text-[#20244c]" title={p.name || "-"}>
                          {p.name || "-"}
                        </div>
                      </td>
                      <td className="px-3 py-4 align-middle text-sm capitalize text-slate-600">
                        {p.type || "-"}
                      </td>
                      <td className="px-3 py-4 align-middle text-sm text-slate-600">
                        <span className="block truncate" title={p.city || "-"}>
                          {p.city || "-"}
                        </span>
                      </td>
                      <td className="px-3 py-4 align-middle text-sm text-slate-600">
                        <span className="block truncate" title={p.area || "-"}>
                          {p.area || "-"}
                        </span>
                      </td>
                      <td className="px-2 py-4 text-center align-middle text-sm font-semibold text-orange-600 whitespace-nowrap">
                        ★ {Number(p.rating || 0).toFixed(1)}
                      </td>
                      <td className="px-2 py-4 text-center align-middle">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-2 text-xs font-medium capitalize leading-none ${
                            String(p.status || "").toLowerCase() === "active"
                              ? "bg-green-100 text-green-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {p.status || "-"}
                        </span>
                      </td>
                      <td className="px-3 py-4 align-middle">
                        {p.createdBy ? (
                          <div className="flex flex-col items-start gap-1">
                            <span
                              className="max-w-full truncate rounded-full border border-violet-100 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700"
                              title={p.createdBy.name || formatRole(p.createdBy.role)}
                            >
                              {p.createdBy.name || formatRole(p.createdBy.role)}
                            </span>
                          </div>
                        ) : (
                          <span className="text-sm text-slate-400">-</span>
                        )}
                      </td>
                      <td className="px-3 py-4 align-middle">
                        <div className="flex items-center justify-center gap-2">
                          <Link
                            to={`/hotels/view/${p.id}`}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-sky-100 bg-sky-50 text-sky-700 transition-all duration-200 hover:border-blue-200 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-200"
                            title="View property"
                          >
                            <FaRegEye size={18} />
                          </Link>
                          {canUpdate && (
                            <Link
                              to={`/hotels/edit/${p.id}`}
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-orange-100 bg-orange-50 text-[#fc7303] transition-all duration-200 hover:border-purple-200 hover:bg-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-200"
                              title="Edit property"
                            >
                              <FaRegEdit size={18} />
                            </Link>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDelete(p)}
                              disabled={deletingId === p.id}
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-red-100 bg-red-50 text-red-600 transition-all duration-200 hover:border-rose-200 hover:bg-rose-200 hover:text-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-200 disabled:cursor-not-allowed disabled:opacity-50"
                              title="Delete property"
                            >
                              <FaRegTrashAlt />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="lg:hidden space-y-3">
            {paginated.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-lg shadow-md p-4 border"
              >
                <div className="flex justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-[#0A1C4F]">{p.name}</h3>
                    <p className="text-xs text-gray-600">
                      {p.city} • {p.area}
                    </p>
                  </div>
                  <span className="text-xs rounded-full bg-blue-50 px-3 py-1 h-fit">
                    {p.type}
                  </span>
                </div>
                <p className="text-orange-600 text-sm mt-2">
                  ⭐ {Number(p.rating || 0).toFixed(1)}
                </p>
                <p className="text-xs mt-1 capitalize">Status: {p.status}</p>
                <p className="mt-1 text-xs text-gray-600">
                  Created By:{" "}
                  <span className="font-medium text-[#0A1C4F]">
                    {p.createdBy?.name || "-"}
                  </span>
                  {p.createdBy?.role && (
                    <span className="ml-1 text-gray-500">
                      ({formatRole(p.createdBy.role)})
                    </span>
                  )}
                </p>
                <div className="flex gap-3 justify-center mt-3">
                  <Link
                    to={`/hotels/view/${p.id}`}
                    className="text-blue-700 text-sm underline"
                  >
                    View
                  </Link>
                  {canUpdate && (
                    <Link
                      to={`/hotels/edit/${p.id}`}
                      className="text-green-600 text-sm underline"
                    >
                      Edit
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
          {/* Simple previous/current/next pagination. */}
        {/* Simple previous/current/next pagination with arrow controls. */}
<div className="mt-4 flex items-center justify-center gap-2">
  <button
    type="button"
    onClick={() => setPage((current) => Math.max(1, current - 1))}
    disabled={page === 1}
    className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#20244c] transition hover:border-orange-200 hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-40"
    title="Previous page"
    aria-label="Previous page"
  >
    <FaArrowLeft className="text-sm" />
  </button>

  <button
    type="button"
    className="flex h-9 min-w-9 items-center justify-center rounded-xl bg-[#20244c] px-3 text-sm font-semibold text-white"
  >
    {page}
  </button>

  <button
    type="button"
    onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
    disabled={page === totalPages}
    className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#20244c] transition hover:border-orange-200 hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-40"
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
