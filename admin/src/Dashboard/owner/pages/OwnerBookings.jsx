import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

import { BiExport } from "react-icons/bi";
import CustomSelect from "../../../components/CustomSelect";
import { FaArrowLeft, FaArrowRight, FaCalendarAlt, FaSearch, FaEye, FaEdit } from "react-icons/fa";

import { getApiError, getOwnerBookings } from "../../../api";
import Loader from "../../../components/Loader";

const PER_PAGE = 10;

const BOOKING_STATUSES = [
  "",
  "pending",
  "confirmed",
  "cancelled",
  "checked_in",
  "checked_out",
  "no_show",
];

const PAYMENT_STATUSES = ["", "pending", "paid", "failed", "refunded"];
const DATE_FILTER_OPTIONS = [
  {
    label: "Booking Date",
    value: "",
  },
  {
    label: "Today",
    value: "today",
  },
  {
    label: "This Week",
    value: "week",
  },
  {
    label: "This Month",
    value: "month",
  },
  {
    label: "Custom",
    value: "custom",
  },
];

const SORT_OPTIONS = [
  {
    label: "Most Recent",
    value: "recent",
  },
  {
    label: "Oldest",
    value: "oldest",
  },
  {
    label: "Price High → Low",
    value: "priceHigh",
  },
  {
    label: "Price Low → High",
    value: "priceLow",
  },
];
function money(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

function normalizeStatus(value) {
  return String(value || "").toLowerCase();
}

function formatLabel(value) {
  if (!value) {
    return "—";
  }

  return String(value)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDate(value) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function OwnerBookings() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [bookingStatus, setBookingStatus] = useState("");

  const [paymentStatus, setPaymentStatus] = useState("");

  const [propertyFilter, setPropertyFilter] = useState("");

  const [dateFilter, setDateFilter] = useState("");

  const [fromDate, setFromDate] = useState("");

  const [toDate, setToDate] = useState("");

  const [sort, setSort] = useState("recent");

  const [page, setPage] = useState(1);
  useEffect(() => {
    let cancelled = false;

    async function loadBookings() {
      try {
        setLoading(true);
        setError("");

        const result = await getOwnerBookings();

        if (cancelled) {
          return;
        }

        setBookings(
          Array.isArray(result?.items)
            ? result.items
            : Array.isArray(result)
              ? result
              : [],
        );
      } catch (err) {
        if (!cancelled) {
          setError(getApiError(err, "Unable to load your bookings"));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadBookings();

    return () => {
      cancelled = true;
    };
  }, []);

  const propertyOptions = useMemo(() => {
    return [
      ...new Set(
        bookings.map((booking) => booking.property_name).filter(Boolean),
      ),
    ].sort();
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    let rows = [...bookings];

    const query = search.trim().toLowerCase();

    if (query) {
      rows = rows.filter((booking) => {
        const values = [
          booking.booking_number,
          booking.property_name,
          booking.guest_name,
          booking.guest_email,
          booking.guest_phone,
        ];

        return values.some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(query),
        );
      });
    }

    if (bookingStatus) {
      rows = rows.filter(
        (booking) => normalizeStatus(booking.booking_status) === bookingStatus,
      );
    }

    if (paymentStatus) {
      rows = rows.filter(
        (booking) => normalizeStatus(booking.payment_status) === paymentStatus,
      );
    }

    if (propertyFilter) {
      rows = rows.filter((booking) => booking.property_name === propertyFilter);
    }

    const now = new Date();

    if (dateFilter) {
      rows = rows.filter((booking) => {
        if (!booking.created_at) {
          return false;
        }

        const date = new Date(booking.created_at);

        if (dateFilter === "today") {
          return date.toDateString() === now.toDateString();
        }

        if (dateFilter === "week") {
          const start = new Date(now);

          start.setDate(now.getDate() - now.getDay());

          start.setHours(0, 0, 0, 0);

          return date >= start && date <= now;
        }

        if (dateFilter === "month") {
          const start = new Date(now.getFullYear(), now.getMonth(), 1);

          return date >= start && date <= now;
        }

        if (dateFilter === "custom" && fromDate && toDate) {
          const from = new Date(fromDate);

          const to = new Date(toDate);

          to.setHours(23, 59, 59, 999);

          return date >= from && date <= to;
        }

        return true;
      });
    }

    if (sort === "recent") {
      rows.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }

    if (sort === "oldest") {
      rows.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    }

    if (sort === "priceHigh") {
      rows.sort(
        (a, b) => Number(b.total_amount || 0) - Number(a.total_amount || 0),
      );
    }

    if (sort === "priceLow") {
      rows.sort(
        (a, b) => Number(a.total_amount || 0) - Number(b.total_amount || 0),
      );
    }

    return rows;
  }, [
    bookings,
    search,
    bookingStatus,
    paymentStatus,
    propertyFilter,
    dateFilter,
    fromDate,
    toDate,
    sort,
  ]);

  useEffect(() => {
    setPage(1);
  }, [
    search,
    bookingStatus,
    paymentStatus,
    propertyFilter,
    dateFilter,
    fromDate,
    toDate,
    sort,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / PER_PAGE));

  const paginated = filteredBookings.slice(
    (page - 1) * PER_PAGE,
    page * PER_PAGE,
  );

  const confirmedBookings = bookings.filter(
    (booking) => normalizeStatus(booking.booking_status) === "confirmed",
  ).length;

  const upcomingBookings = bookings.filter((booking) => {
    if (!booking.check_in) {
      return false;
    }

    const status = normalizeStatus(booking.booking_status);

    return (
      new Date(booking.check_in) >= new Date() &&
      ["pending", "confirmed"].includes(status)
    );
  }).length;

  const paidRevenue = bookings.reduce((total, booking) => {
    if (normalizeStatus(booking.payment_status) !== "paid") {
      return total;
    }

    return total + Number(booking.total_amount || 0);
  }, 0);

  const exportExcel = () => {
    if (!filteredBookings.length) {
      return;
    }

    const rows = filteredBookings.map((booking) => ({
      BookingNumber: booking.booking_number,

      Property: booking.property_name,

      Guest: booking.guest_name,

      Email: booking.guest_email,

      Phone: booking.guest_phone,

      BookedOn: booking.created_at,

      CheckIn: booking.check_in,

      CheckOut: booking.check_out,

      BookingStatus: booking.booking_status,

      PaymentStatus: booking.payment_status,

      Amount: Number(booking.total_amount || 0),
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Owner Bookings");

    const data = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    saveAs(
      new Blob([data], {
        type: "application/octet-stream",
      }),
      `stayluxe_Owner_Bookings_${Date.now()}.xlsx`,
    );
  };

  return (
    <div className="min-h-screen bg-slate-50/70 px-3 py-4 text-[#20244c] sm:px-6 sm:py-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-[#078BDA]">
            Booking management
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#20244c] sm:text-4xl">
            My Bookings
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            View and manage bookings received across your properties.
          </p>
        </div>

        <div className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition hover:border-[#078BDA]/40 hover:bg-orange-50/60 hover:shadow-sm focus-within:border-[#078BDA] focus-within:ring-4 focus-within:ring-[#078BDA]/10 lg:max-w-sm">
          <input
            className="w-full bg-transparent text-sm text-[#20244c] outline-none placeholder:text-slate-400"
            placeholder="Search booking, guest or property"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <FaSearch className="shrink-0 text-[#078BDA]" />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Filters */}
      <section className="space-y-3">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3 xl:flex-nowrap">
          <CustomSelect
            value={propertyFilter}
            onChange={(value) => {
              setPropertyFilter(value);
              setPage(1);
            }}
            options={[
              { label: "All Properties", value: "" },
              ...propertyOptions.map((property) => ({
                label: property,
                value: property,
              })),
            ]}
            placeholder="Property"
          />

          <CustomSelect
            value={bookingStatus}
            onChange={(value) => {
              setBookingStatus(value);
              setPage(1);
            }}
            options={[
              { label: "All Booking Status", value: "" },
              ...BOOKING_STATUSES.filter(Boolean).map((status) => ({
                label: formatLabel(status),
                value: status,
              })),
            ]}
            placeholder="Booking Status"
          />

          <CustomSelect
            value={paymentStatus}
            onChange={(value) => {
              setPaymentStatus(value);
              setPage(1);
            }}
            options={PAYMENT_STATUSES.map((status) => ({
              label: status ? formatLabel(status) : "All Payments",
              value: status,
            }))}
            placeholder="Payment"
          />

          <CustomSelect
            value={dateFilter}
            onChange={(value) => {
              setDateFilter(value);
              setFromDate("");
              setToDate("");
              setPage(1);
            }}
            options={DATE_FILTER_OPTIONS}
            placeholder="Booking Date"
          />

          <CustomSelect
            value={sort}
            onChange={(value) => {
              setSort(value);
              setPage(1);
            }}
            options={SORT_OPTIONS}
            placeholder="Sort"
          />

          </div>
          <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={exportExcel}
            disabled={!filteredBookings.length}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#20244c] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#078BDA] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <BiExport className="text-base" />
            Export
          </button>

          {(search ||
            bookingStatus ||
            paymentStatus ||
            propertyFilter ||
            dateFilter ||
            fromDate ||
            toDate ||
            sort !== "recent") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setBookingStatus("");
                setPaymentStatus("");
                setPropertyFilter("");
                setDateFilter("");
                setFromDate("");
                setToDate("");
                setSort("recent");
                setPage(1);
              }}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-[#20244c] transition hover:border-orange-200 hover:bg-orange-50"
            >
              Clear
            </button>
          )}
          </div>
        </div>

        {dateFilter === "custom" && (
          <div className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-500">
                From Date
              </label>

              <input
                type="date"
                value={fromDate}
                onChange={(event) => setFromDate(event.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#20244c] outline-none transition focus:border-[#078BDA] focus:ring-4 focus:ring-[#078BDA]/10"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-500">
                To Date
              </label>

              <input
                type="date"
                value={toDate}
                onChange={(event) => setToDate(event.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#20244c] outline-none transition focus:border-[#078BDA] focus:ring-4 focus:ring-[#078BDA]/10"
              />
            </div>
          </div>
        )}

        {(search ||
          bookingStatus ||
          paymentStatus ||
          propertyFilter ||
          dateFilter ||
          fromDate ||
          toDate ||
          sort !== "recent") && (
          <p className="text-xs text-gray-500">
            Showing{" "}
            <span className="font-semibold text-[#20244c]">
              {filteredBookings.length}
            </span>{" "}
            booking{filteredBookings.length === 1 ? "" : "s"}
          </p>
        )}
      </section>

      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-600">
          Total bookings{" "}
          <span className="ml-1 rounded-full bg-orange-50 px-2.5 py-1 text-xs font-bold text-[#078BDA]">
            {filteredBookings.length}
          </span>
        </p>
      </div>

      {/* Empty */}
      {paginated.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
          <FaCalendarAlt className="mx-auto text-3xl text-slate-300" />

          <h2 className="mt-4 text-lg font-semibold text-[#20244c]">
            No bookings found
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {bookings.length === 0
              ? "No bookings have been made for your properties yet."
              : "Try changing your search or filters."}
          </p>
        </section>
      ) : (
        <>
          {/* Desktop */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:block">
  <div className="overflow-x-auto">
    <table className="w-full min-w-[1100px]">
      <thead className="bg-[#20244c] text-left text-xs uppercase tracking-wide text-white">
        <tr>
          <th className="px-4 py-4 text-left font-semibold">Booking</th>
          <th className="px-4 py-4 text-left font-semibold">Property</th>
          <th className="px-4 py-4 text-left font-semibold">Guest</th>
          <th className="px-4 py-4 text-left font-semibold">Booked On</th>
          <th className="px-4 py-4 text-left font-semibold">Stay</th>
          <th className="px-4 py-4 text-left font-semibold">
            Booking Status
          </th>
          <th className="px-4 py-4 text-left font-semibold">Payment</th>
          <th className="px-4 py-4 text-left font-semibold">Amount</th>
          <th className="px-4 py-4 text-center font-semibold">Actions</th>
        </tr>
      </thead>

      <tbody>
        {paginated.map((booking, index) => (
          <tr
            key={booking.id}
            className={`border-b border-[#f7eeb2] text-sm transition hover:bg-[#FFF7C2] ${
              index % 2 === 0 ? "bg-white" : "bg-[#fffce8]"
            }`}
          >
            <td className="px-4 py-4 align-middle">
              <p className="font-semibold text-[#20244c]">
                {booking.booking_number || "—"}
              </p>

              <p className="mt-1 text-xs text-gray-400">
                {formatDateTime(booking.created_at)}
              </p>
            </td>

            <td className="px-4 py-4 align-middle">
              <p className="max-w-[180px] truncate font-semibold text-[#20244c]">
                {booking.property_name || "Property"}
              </p>
            </td>

            <td className="px-4 py-4 align-middle">
              <p className="font-semibold text-[#20244c]">
                {booking.guest_name || "Guest"}
              </p>

              <p className="mt-1 max-w-[180px] truncate text-xs text-gray-500">
                {booking.guest_email || "—"}
              </p>

              {booking.guest_phone && (
                <p className="mt-0.5 text-xs text-gray-500">
                  {booking.guest_phone}
                </p>
              )}
            </td>

            <td className="px-4 py-4 align-middle text-sm text-gray-600">
              {formatDateTime(booking.created_at)}
            </td>

            <td className="px-4 py-4 align-middle">
              <p className="whitespace-nowrap font-medium text-[#20244c]">
                {formatDate(booking.check_in)}
              </p>

              <p className="mt-1 whitespace-nowrap text-xs text-gray-500">
                to {formatDate(booking.check_out)}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                {booking.guest_count || 0} guests
                {booking.rooms ? ` • ${booking.rooms} room(s)` : ""}
              </p>
            </td>

            <td className="px-4 py-4 align-middle">
              <StatusBadge status={booking.booking_status} />
            </td>

            <td className="px-4 py-4 align-middle">
              <PaymentBadge status={booking.payment_status} />
            </td>

            <td className="px-4 py-4 align-middle">
              <p className="font-bold text-[#20244c]">
                {money(booking.total_amount)}
              </p>
            </td>

            <td className="px-4 py-4 align-middle">
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/owner/bookings/view/${booking.id}`)
                  }
                  title="View Booking"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-sky-100 bg-sky-50 text-sky-700 transition-all duration-200 hover:border-blue-200 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-200"
                >
                  <FaEye className="text-sm" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigate(`/owner/bookings/edit/${booking.id}`)
                  }
                  title="Edit Booking"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-orange-100 bg-orange-50 text-[#078BDA] transition-all duration-200 hover:border-purple-200 hover:bg-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-200"
                >
                  <FaEdit className="text-sm" />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>

  {filteredBookings.length > 0 && (
    <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3">
      <p className="text-xs text-gray-500">
        Showing{" "}
        <span className="font-semibold text-[#20244c]">
          {filteredBookings.length}
        </span>{" "}
        booking{filteredBookings.length === 1 ? "" : "s"}
      </p>
    </div>
  )}
</div>

          {/* Mobile / tablet */}
          <div className="grid gap-4 xl:hidden">
            {paginated.map((booking) => (
              <article
                key={booking.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="h-1.5 bg-gradient-to-r from-[#20244c] via-[#078BDA] to-orange-200" />

                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-gray-400">
                        Booking
                      </p>

                      <p className="mt-1 font-semibold text-[#20244c]">
                        {booking.booking_number || "—"}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/owner/bookings/view/${booking.id}`)
                        }
                        title="View Booking"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-sky-100 bg-sky-50 text-sky-700 transition-all duration-200 hover:border-blue-200 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-200"
                      >
                        <FaEye />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/owner/bookings/edit/${booking.id}`)
                        }
                        title="Edit Booking"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-orange-100 bg-orange-50 text-[#078BDA] transition-all duration-200 hover:border-purple-200 hover:bg-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-200"
                      >
                        <FaEdit />
                      </button>
                    </div>
                  </div>
                  <div className="mt-4">
                    <p className="text-xs text-gray-400">Property</p>
                    <p className="mt-1 font-semibold text-[#20244c]">
                      {booking.property_name || "Property"}
                    </p>
                  </div>

                  <div className="mt-4 border-y border-gray-100 py-4">
                    <p className="text-xs text-gray-400">Guest</p>

                    <p className="mt-1 font-medium text-[#20244c]">
                      {booking.guest_name || "Guest"}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {booking.guest_email || ""}
                    </p>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-400">Check-In</p>

                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {formatDate(booking.check_in)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">Check-Out</p>

                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {formatDate(booking.check_out)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                    <PaymentBadge status={booking.payment_status} />

                    <p className="text-lg font-bold text-[#20244c]">
                      {money(booking.total_amount)}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
  <div className="mt-4 flex items-center justify-center gap-2">
    <button
      type="button"
      onClick={() => setPage((current) => Math.max(1, current - 1))}
      disabled={page === 1}
      className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#20244c] shadow-sm transition hover:border-[#078BDA]/40 hover:bg-orange-50/60 hover:text-[#078BDA] disabled:cursor-not-allowed disabled:opacity-40"
      title="Previous page"
      aria-label="Previous page"
    >
      <FaArrowLeft className="text-sm" />
    </button>

    <button
      type="button"
      className="flex h-9 min-w-9 items-center justify-center rounded-md bg-[#0A1C4F] px-3 text-sm font-medium text-white shadow"
    >
      {page}
    </button>

    <button
      type="button"
      onClick={() =>
        setPage((current) => Math.min(totalPages, current + 1))
      }
      disabled={page === totalPages}
      className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#20244c] shadow-sm transition hover:border-[#078BDA]/40 hover:bg-orange-50/60 hover:text-[#078BDA] disabled:cursor-not-allowed disabled:opacity-40"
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

function StatusBadge({ status }) {
  const value = normalizeStatus(status);

  const classes =
    value === "confirmed"
      ? "bg-green-50 text-green-700"
      : value === "pending"
        ? "bg-amber-50 text-amber-700"
        : value === "checked_in"
          ? "bg-blue-50 text-blue-700"
          : value === "checked_out"
            ? "bg-purple-50 text-purple-700"
            : value === "cancelled"
              ? "bg-red-50 text-red-600"
              : value === "no_show"
                ? "bg-gray-200 text-gray-700"
                : "bg-gray-100 text-gray-600";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${classes}`}
    >
      {formatLabel(value)}
    </span>
  );
}

function PaymentBadge({ status }) {
  const value = normalizeStatus(status);

  const classes =
    value === "paid"
      ? "bg-green-50 text-green-700"
      : value === "pending"
        ? "bg-amber-50 text-amber-700"
        : value === "refunded"
          ? "bg-blue-50 text-blue-700"
          : value === "failed"
            ? "bg-red-50 text-red-600"
            : "bg-gray-100 text-gray-600";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${classes}`}
    >
      {formatLabel(value)}
    </span>
  );
}
