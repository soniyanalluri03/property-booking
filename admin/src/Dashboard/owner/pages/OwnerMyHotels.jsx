import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaRegEye,
  FaSearch,
  FaBuilding,
  FaArrowLeft,
  FaArrowRight,
  FaRegEdit,
  FaFilter,
} from "react-icons/fa";
import { BiExport } from "react-icons/bi";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import CustomSelect from "../../../components/CustomSelect";
import { getApiError, getOwnerProperties } from "../../../api";
import Loader from "../../../components/Loader";

function formatValue(value) {
  if (!value) return "—";

  return String(value)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function OwnerMyHotels() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [areaFilter, setAreaFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [page, setPage] = useState(1);

  const itemsPerPage = 8;

  useEffect(() => {
    let cancelled = false;

    async function loadProperties() {
      try {
        setLoading(true);
        setError("");

        const result = await getOwnerProperties();

        if (!cancelled) {
          setProperties(Array.isArray(result?.items) ? result.items : []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(getApiError(err, "Unable to load your properties"));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProperties();

    return () => {
      cancelled = true;
    };
  }, []);

  const cities = useMemo(
    () => [
      ...new Set(properties.map((property) => property.city).filter(Boolean)),
    ],
    [properties],
  );

  const availableAreas = useMemo(
    () => [
      ...new Set(
        properties
          .filter((property) => !cityFilter || property.city === cityFilter)
          .map((property) => property.area)
          .filter(Boolean),
      ),
    ],
    [properties, cityFilter],
  );

  const filteredProperties = useMemo(() => {
    const query = search.trim().toLowerCase();

    return properties.filter((property) => {
      const searchMatch =
        !query ||
        String(property.name || "")
          .toLowerCase()
          .includes(query) ||
        String(property.city || "")
          .toLowerCase()
          .includes(query) ||
        String(property.area || "")
          .toLowerCase()
          .includes(query) ||
        String(property.state || "")
          .toLowerCase()
          .includes(query) ||
        String(property.property_type || "")
          .toLowerCase()
          .includes(query);

      const cityMatch = !cityFilter || property.city === cityFilter;

      const areaMatch = !areaFilter || property.area === areaFilter;

      const typeMatch = !typeFilter || property.property_type === typeFilter;

      const statusMatch =
        !statusFilter ||
        String(property.status || "").toLowerCase() === statusFilter;

      return searchMatch && cityMatch && areaMatch && typeMatch && statusMatch;
    });
  }, [properties, search, cityFilter, areaFilter, typeFilter, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProperties.length / itemsPerPage),
  );

  const paginatedProperties = filteredProperties.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage,
  );

  const activeProperties = properties.filter(
    (property) => String(property.status || "").toLowerCase() === "active",
  ).length;

  const totalBookings = properties.reduce(
    (total, property) => total + Number(property.booking_count || 0),
    0,
  );

  const exportExcel = () => {
    const rows = filteredProperties.map((property) => ({
      ID: property.id,
      Name: property.name,
      Type: formatValue(property.property_type),
      City: property.city,
      Area: property.area,
      State: property.state,
      Rating:
        property.rating !== null && property.rating !== undefined
          ? Number(property.rating).toFixed(1)
          : "",
      Status: formatValue(property.status),
      Bookings: property.booking_count || 0,
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "My Properties");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    saveAs(
      new Blob([excelBuffer], {
        type: "application/octet-stream",
      }),
      `stayluxe_my_properties_${Date.now()}.xlsx`,
    );
  };

  const resetFilters = () => {
    setSearch("");
    setCityFilter("");
    setAreaFilter("");
    setTypeFilter("");
    setStatusFilter("");
    setPage(1);
  };

return (
  <div className="min-h-screen bg-slate-50/70 px-3 py-4 text-[#20244c] sm:px-6 sm:py-6 lg:px-8">
     <div className="mx-auto max-w-7xl space-y-6">
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-[#078BDA]">
          Property management
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#20244c] sm:text-4xl">
          My Properties
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          View and manage properties assigned to your owner account.
        </p>
      </div>

      <div className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition hover:border-[#078BDA]/40 hover:bg-orange-50/60 focus-within:border-[#078BDA] focus-within:ring-4 focus-within:ring-[#078BDA]/10 lg:max-w-sm">
        <input
          className="w-full bg-transparent text-sm text-[#20244c] outline-none placeholder:text-slate-400"
          placeholder="Search property, city, area, type"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
        <FaSearch className="shrink-0 text-[#078BDA]" />
      </div>
    </div>
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-600">
          Total properties
          <span className="ml-2 rounded-full bg-orange-50 px-2.5 py-1 text-xs font-bold text-[#078BDA]">
            {filteredProperties.length}
          </span>
        </p>
      </div>

      {/* Filters and actions */}
      <section className="space-y-3">
        <div className="space-y-3">
          <div className="flex w-full flex-wrap items-center gap-3">
        <CustomSelect
          value={cityFilter}
          onChange={(value) => {
            setCityFilter(value);
            setAreaFilter("");
            setPage(1);
          }}
          options={[
            { label: "All Cities", value: "" },
            ...cities.map((city) => ({
              label: city,
              value: city,
            })),
          ]}
          placeholder="City"
        />

        <CustomSelect
          value={areaFilter}
          onChange={(value) => {
            setAreaFilter(value);
            setPage(1);
          }}
          options={[
            { label: "All Areas", value: "" },
            ...availableAreas.map((area) => ({
              label: area,
              value: area,
            })),
          ]}
          placeholder="Area"
        />

        <CustomSelect
          value={typeFilter}
          onChange={(value) => {
            setTypeFilter(value);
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

        <CustomSelect
          value={statusFilter}
          onChange={(value) => {
            setStatusFilter(value);
            setPage(1);
          }}
          options={[
            { label: "All Status", value: "" },
            { label: "Active", value: "active" },
            { label: "Pending", value: "pending" },
            { label: "Draft", value: "draft" },
            { label: "Inactive", value: "inactive" },
          ]}
          placeholder="Status"
        />

          </div>
          <div className="flex w-full flex-wrap items-center justify-end gap-3">
        {(search || cityFilter || areaFilter || typeFilter || statusFilter) && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-[#20244c] transition hover:border-orange-200 hover:bg-orange-50"
          >
            <FaFilter className="text-xs" />
            Clear
          </button>
        )}

        <button
          type="button"
          onClick={exportExcel}
          disabled={!filteredProperties.length}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#20244c] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#078BDA] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <BiExport className="text-base" />
          Export
        </button>

        <Link
          to="/owner/properties/add"
          className="inline-flex h-10 items-center justify-center rounded-xl bg-[#20244c] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#078BDA] focus:outline-none focus:ring-2 focus:ring-[#078BDA]/40 focus:ring-offset-2"
        >
          + Add Property
        </Link>
          </div>
        </div>

      {(search || cityFilter || areaFilter || typeFilter || statusFilter) && (
        <p className="text-xs text-gray-500">
          Showing{" "}
          <span className="font-semibold text-[#0A1C4F]">
            {filteredProperties.length}
          </span>{" "}
          propert{filteredProperties.length === 1 ? "y" : "ies"}
        </p>
      )}
    </section>

      {/* Status */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {loading && (
       
        <Loader text="Loading properties..." />
      )}

      {!loading && !error && (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:block">
  <div className="overflow-x-auto">
    <table className="w-full min-w-[1000px]">
      <thead className="bg-[#20244c] text-left text-xs uppercase tracking-wide text-white">
        <tr>
          <th className="px-4 py-4 text-left font-semibold">Property</th>
          <th className="px-4 py-4 text-left font-semibold">Type</th>
          <th className="px-4 py-4 text-left font-semibold">City</th>
          <th className="px-4 py-4 text-left font-semibold">Area</th>
          <th className="px-4 py-4 text-left font-semibold">Rating</th>
          <th className="px-4 py-4 text-left font-semibold">Status</th>
          <th className="px-4 py-4 text-left font-semibold">Bookings</th>
          <th className="px-5 py-4 text-center font-semibold">Actions</th>
        </tr>
      </thead>

      <tbody className="text-sm text-[#20244c]">
        {paginatedProperties.length === 0 ? (
          <tr>
            <td colSpan="8" className="px-6 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-50 text-gray-400">
                <FaBuilding />
              </div>
              <p className="mt-3 font-semibold text-[#0A1C4F]">
                No properties found
              </p>
              <p className="mt-1 text-sm text-gray-400">
                Try changing your search or filters.
              </p>
            </td>
          </tr>
        ) : (
          paginatedProperties.map((property, index) => {
            const propertyStatus = String(property.status || "").toLowerCase();

            return (
              <tr
                key={property.id}
                className={`border-b border-[#f7eeb2] transition hover:bg-[#FFF7C2] ${
                  index % 2 === 0 ? "bg-white" : "bg-[#fffce8]"
                }`}
              >
                <td className="px-5 py-4 align-middle">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                      {property.image_url ? (
                        <img
                          src={property.image_url}
                          alt={property.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-gray-300">
                          <FaBuilding />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="max-w-[220px] truncate font-semibold text-[#20244c]">
                        {property.name || "Unnamed Property"}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4 align-middle">
                  <span className="inline-flex whitespace-nowrap rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                    {formatValue(property.property_type)}
                  </span>
                </td>

                <td className="px-5 py-4 align-middle">
                  <span className="font-medium">
                    {property.city || "—"}
                  </span>
                </td>

                <td className="px-5 py-4 align-middle">
                  {property.area || "—"}
                </td>

                <td className="px-5 py-4 align-middle">
                  {property.rating !== null && property.rating !== undefined ? (
                    <span className="font-semibold text-orange-600">
                      ⭐ {Number(property.rating).toFixed(1)}
                    </span>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>

                <td className="px-5 py-4 align-middle">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      propertyStatus === "active"
                        ? "bg-green-100 text-green-700"
                        : propertyStatus === "pending"
                          ? "bg-amber-100 text-amber-700"
                          : propertyStatus === "inactive"
                            ? "bg-red-100 text-red-700"
                            : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {formatValue(property.status)}
                  </span>
                </td>

                <td className="px-5 py-4 align-middle">
                  <span className="font-semibold text-[#20244c]">
                    {property.booking_count ?? 0}
                  </span>
                </td>

                <td className="px-5 py-4 align-middle">
                  <div className="flex items-center justify-center gap-2">
                    <Link
                      to={`/owner/properties/view/${property.id}`}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-sky-100 bg-sky-50 text-sky-700 transition-all duration-200 hover:border-blue-200 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-200"
                      title="View Property"
                    >
                      <FaRegEye className="text-sm" />
                    </Link>

                    <Link
                      to={`/owner/properties/edit/${property.id}`}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-orange-100 bg-orange-50 text-[#078BDA] transition-all duration-200 hover:border-orange-200 hover:bg-orange-200 focus:outline-none focus:ring-2 focus:ring-orange-200"
                      title="Edit Property"
                    >
                      <FaRegEdit className="text-sm" />
                    </Link>
                  </div>
                </td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  </div>
</div>

          {/* Mobile Cards */}
          <div className="grid gap-4 lg:hidden">
            {paginatedProperties.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center">
                <FaBuilding className="mx-auto mb-3 text-3xl text-gray-300" />

                <p className="font-medium text-[#0A1C4F]">
                  No properties found
                </p>

                <p className="mt-1 text-sm text-gray-400">
                  Try changing your search or filters.
                </p>
              </div>
            )}

            {paginatedProperties.map((property) => {
              const propertyStatus = String(
                property.status || "",
              ).toLowerCase();

              return (
                <div
                  key={property.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 gap-3">
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                        {property.image_url ? (
                          <img
                            src={property.image_url}
                            alt={property.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-gray-300">
                            <FaBuilding />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-[#0A1C4F]">
                          {property.name || "Unnamed Property"}
                        </h3>

                        <p className="text-xs text-gray-600">
                          {property.city || "—"} • {property.area || "—"}
                        </p>
                      </div>
                    </div>

                    <span className="h-fit shrink-0 rounded-full bg-blue-50 px-3 py-1 text-xs text-[#20244c]">
                      {formatValue(property.property_type)}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 border-y border-gray-100 py-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-wide text-gray-400">
                        Rating
                      </p>

                      <p className="mt-1 text-sm font-semibold text-orange-600">
                        {property.rating !== null &&
                        property.rating !== undefined
                          ? `⭐ ${Number(property.rating).toFixed(1)}`
                          : "—"}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-wide text-gray-400">
                        Bookings
                      </p>

                      <p className="mt-1 text-sm font-semibold text-[#20244c]">
                        {property.booking_count ?? 0}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-wide text-gray-400">
                        Status
                      </p>

                      <span
                        className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          propertyStatus === "active"
                            ? "bg-green-100 text-green-700"
                            : propertyStatus === "pending"
                              ? "bg-amber-100 text-amber-700"
                              : propertyStatus === "inactive"
                                ? "bg-red-100 text-red-700"
                                : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {formatValue(property.status)}
                      </span>
                    </div>
                  </div>

                  <Link
                    to={`/owner/properties/view/${property.id}`}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#20244c] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0A1C4F]"
                  >
                    <FaRegEye />
                    View Property
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {filteredProperties.length > 0 && (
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
      onClick={() =>
        setPage((current) => Math.min(totalPages, current + 1))
      }
      disabled={page === totalPages}
      className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#20244c] transition hover:border-orange-200 hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-40"
      title="Next page"
      aria-label="Next page"
    >
      <FaArrowRight className="text-sm" />
    </button>
  </div>
)}
        </>
      )}
    </div>
    </div>
  );
}

function SummaryCard({ label, value }) {
  return (
    <article className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
            {label}
          </p>

          <p className="mt-2 text-2xl font-bold text-[#0A1C4F]">{value}</p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#20244c]/10 text-lg font-bold text-[#20244c]">
          {label === "Total Properties"
            ? "P"
            : label === "Active Properties"
              ? "✓"
              : "B"}
        </div>
      </div>
    </article>
  );
}
