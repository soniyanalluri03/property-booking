import { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { BiEdit, BiExport } from "react-icons/bi";
import {
  FaArrowLeft,
  FaArrowRight,
  FaEye,
  FaSearch,
  FaFilter,
  FaTrash,
} from "react-icons/fa";

import CustomSelect from "../../../components/CustomSelect";
import CustomSelectTwo from "../../../components/CustomSelectTwo";
import {
  getApiError,
  getBookings,
  getProperties,
  updateBookingStatus,
  deleteBooking,
} from "../../../api";
import useAdminAuth from "../../auth/AdminAuthContext";

const BOOKING_STATUSES = [
  "pending",
  "confirmed",
  "cancelled",
  "checked_in",
  "checked_out",
  "no_show",
];

const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];

const DATE_FILTER_OPTIONS = [
  { label: "Booking Date", value: "" },
  { label: "Today", value: "today" },
  { label: "This Week", value: "week" },
  { label: "This Month", value: "month" },
  { label: "Custom Date", value: "custom" },
];

export default function AdminBookings() {
  const { hasPermission } = useAdminAuth();
  const canUpdateBookings = hasPermission("bookings.update");

  const [bookings, setBookings] = useState([]);
  const [propertyNames, setPropertyNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);
  const itemsPerPage = 5;

  const [savingId, setSavingId] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [bookingModal, setBookingModal] = useState("");

  const [editBookingStatus, setEditBookingStatus] = useState("");
  const [editPaymentStatus, setEditPaymentStatus] = useState("");
  const canDeleteBookings = hasPermission("bookings.delete");
  const [deletingId, setDeletingId] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      setError("");

      const [bookingResult, propertyResult] = await Promise.all([
        getBookings({ size: 100 }),
        getProperties({ status: "", size: 100 }),
      ]);

      setBookings(bookingResult?.items || []);

      setPropertyNames(
        Object.fromEntries(
          (propertyResult?.items || []).map((property) => [
            property.id,
            property.name,
          ]),
        ),
      );
    } catch (err) {
      setError(getApiError(err, "Unable to load bookings"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    let rows = [...bookings];
    const query = search.trim().toLowerCase();

    // Search across booking, guest and property information.
    if (query) {
      rows = rows.filter((booking) => {
        const values = [
          booking.booking_number,
          booking.guest_name,
          booking.guest_email,
          booking.guest_phone,
          propertyNames[booking.property_id],
        ];

        return values.some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(query),
        );
      });
    }

    if (status) {
      rows = rows.filter(
        (booking) =>
          String(booking.booking_status || "").toLowerCase() === status,
      );
    }

    if (paymentStatus) {
      rows = rows.filter(
        (booking) =>
          String(booking.payment_status || "").toLowerCase() === paymentStatus,
      );
    }

    if (propertyId) {
      rows = rows.filter((booking) => booking.property_id === propertyId);
    }

    const now = new Date();

    if (dateFilter) {
      rows = rows.filter((booking) => {
        if (!booking.created_at) return false;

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

        if (dateFilter === "custom") {
          if (!fromDate || !toDate) return true;

          const from = new Date(`${fromDate}T00:00:00`);
          const to = new Date(`${toDate}T23:59:59`);

          return date >= from && date <= to;
        }

        return true;
      });
    }

    return rows;
  }, [
    bookings,
    propertyNames,
    search,
    status,
    paymentStatus,
    propertyId,
    dateFilter,
    fromDate,
    toDate,
  ]);

  const clearFilters = () => {
    // Reset every booking filter together.
    setSearch("");
    setPropertyId("");
    setStatus("");
    setPaymentStatus("");
    setDateFilter("");
    setFromDate("");
    setToDate("");
  };
  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));

  const paginated = filtered.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage,
  );
  const hasFilters =
    search ||
    propertyId ||
    status ||
    paymentStatus ||
    dateFilter ||
    fromDate ||
    toDate;

  const openViewBooking = (booking) => {
    // Open the selected booking in read-only mode.
    setSelectedBooking(booking);
    setBookingModal("view");
  };

  const openEditBooking = (booking) => {
    // Load current values before opening the edit form.
    setSelectedBooking(booking);
    setEditBookingStatus(booking.booking_status || "");
    setEditPaymentStatus(booking.payment_status || "");
    setBookingModal("edit");
  };

  const closeBookingModal = () => {
    setSelectedBooking(null);
    setBookingModal("");
    setEditBookingStatus("");
    setEditPaymentStatus("");
  };

  const handleDeleteBooking = async (booking) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete booking ${booking.booking_number}?`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(booking.id);
      setError("");

      await deleteBooking(booking.id);

      setBookings((previous) =>
        previous.filter((item) => item.id !== booking.id),
      );

      if (selectedBooking?.id === booking.id) {
        closeBookingModal();
      }
    } catch (err) {
      setError(getApiError(err, "Unable to delete booking"));
    } finally {
      setDeletingId("");
    }
  };

  const saveBookingEdit = async () => {
    if (!selectedBooking || !canUpdateBookings) return;

    try {
      setSavingId(selectedBooking.id);
      setError("");

      const updated = await updateBookingStatus(selectedBooking.id, {
        booking_status: editBookingStatus,
        payment_status: editPaymentStatus,
      });

      setBookings((previous) =>
        previous.map((item) =>
          item.id === selectedBooking.id ? updated : item,
        ),
      );

      closeBookingModal();
    } catch (err) {
      setError(getApiError(err, "Unable to update booking"));
    } finally {
      setSavingId("");
    }
  };

  const exportExcel = () => {
    if (!filtered.length) return;

    const rows = filtered.map((booking) => ({
      BookingNumber: booking.booking_number,
      Property: propertyNames[booking.property_id] || booking.property_id,
      Guest: booking.guest_name,
      Email: booking.guest_email,
      Phone: booking.guest_phone,
      CheckIn: booking.check_in,
      CheckOut: booking.check_out,
      Guests: booking.guest_count,
      Rooms: booking.rooms || "",
      Subtotal: Number(booking.subtotal || 0),
      Discount: Number(booking.discount || 0),
      Taxes: Number(booking.taxes || 0),
      Total: Number(booking.total_amount || 0),
      BookingStatus: booking.booking_status,
      PaymentStatus: booking.payment_status,
      PaymentMethod: booking.payment_method,
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Bookings");

    const data = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    saveAs(
      new Blob([data], {
        type: "application/octet-stream",
      }),
      `stayluxe_Bookings_${Date.now()}.xlsx`,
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
              Bookings
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Manage reservations, guest details, and payment status.
            </p>
          </div>

          {/* Booking search */}
          <div className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition hover:border-[#078BDA]/40 hover:bg-orange-50/60 hover:shadow-sm focus-within:border-[#078BDA] focus-within:ring-4 focus-within:ring-[#078BDA]/10 lg:max-w-sm">
            <input
              className="w-full bg-transparent text-sm text-[#20244c] outline-none placeholder:text-slate-400"
              placeholder="Search name, email or phone"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <FaSearch className="text-[#078BDA]" />
          </div>
        </div>

        {/* Filters and Export */}
        {/* Booking filters and export */}
        <section className="space-y-3">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <CustomSelect
                value={propertyId}
                onChange={(value) => {
                  setPropertyId(value);
                }}
                options={[
                  { label: "All Properties", value: "" },
                  ...Object.entries(propertyNames).map(([id, name]) => ({
                    label: name,
                    value: id,
                  })),
                ]}
                placeholder="Property"
              />

              <CustomSelect
                value={status}
                onChange={(value) => {
                  setStatus(value);
                }}
                options={[
                  { label: "All Booking Status", value: "" },
                  ...BOOKING_STATUSES.map((item) => ({
                    label: item.replaceAll("_", " "),
                    value: item,
                  })),
                ]}
                placeholder="Booking Status"
              />

              <CustomSelect
                value={paymentStatus}
                onChange={(value) => {
                  setPaymentStatus(value);
                }}
                options={[
                  { label: "All Payments", value: "" },
                  ...PAYMENT_STATUSES.map((item) => ({
                    label: item.replaceAll("_", " "),
                    value: item,
                  })),
                ]}
                placeholder="Payment"
              />

              <CustomSelect
                value={dateFilter}
                onChange={(value) => {
                  setDateFilter(value);
                  setFromDate("");
                  setToDate("");
                }}
                options={DATE_FILTER_OPTIONS}
                placeholder="Booking Date"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 xl:justify-end">
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-[#20244c] transition hover:border-orange-200 hover:bg-orange-50"
                >
                  <FaFilter className="text-xs" />
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={exportExcel}
                disabled={!filtered.length}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#20244c] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#078BDA] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <BiExport className="text-base" />
                Export Excel
              </button>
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

          {hasFilters && (
            <p className="text-xs text-gray-500">
              Showing{" "}
              <span className="font-semibold text-[#20244c]">
                {filtered.length}
              </span>{" "}
              booking{filtered.length === 1 ? "" : "s"}
            </p>
          )}
        </section>
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-600">
            Total bookings{" "}
            <span className="ml-1 rounded-full bg-orange-50 px-2.5 py-1 text-xs font-bold text-[#078BDA]">
              {filtered.length}
            </span>
          </p>
        </div>

        {error && (
          <div
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            role="alert"
          >
            {error}
          </div>
        )}

        {/* Booking table */}
        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <div className="text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#20244c]" />
              <p className="mt-4 text-sm font-medium text-[#0A1C4F]">
                Loading bookings...
              </p>
            </div>
          </div>
        ) : (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              {/* Keep the booking table compact so all columns fit beside the sidebar. */}
              <table className="w-full min-w-[1100px]">
                <thead className="bg-[#20244c] text-left text-xs uppercase tracking-wide text-white">
                  <tr>
                    <th className="px-4 py-4 text-left font-semibold">
                      Booking
                    </th>
                    <th className="px-4 py-4 text-left font-semibold">
                      Property
                    </th>
                    <th className="px-4 py-4 text-left font-semibold">Guest</th>
                    <th className="px-4 py-4 text-left font-semibold">Stay</th>
                    <th className="px-4 py-4 text-left font-semibold">Total</th>
                    <th className="px-4 py-4 text-left font-semibold">
                      Booking Status
                    </th>
                    <th className="px-4 py-4 text-left font-semibold">
                      Payment
                    </th>
                    <th className="px-4 py-4 text-center font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="px-6 py-14 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-50 text-gray-400">
                          <FaSearch />
                        </div>

                        <p className="mt-3 font-semibold text-[#0A1C4F]">
                          No bookings found
                        </p>

                        <p className="mt-1 text-sm text-gray-400">
                          Try changing your search or filters.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    paginated.map((booking, index) => (
                      <tr
                        key={booking.id}
                        className={`border-b border-slate-100 transition-colors hover:bg-orange-50/50 ${
                          index % 2 === 0 ? "bg-white" : "bg-slate-50/40"
                        }`}
                      >
                        {/* Booking */}
                        <td className="px-4 py-4 align-middle">
                          <p className="font-semibold text-[#20244c]">
                            {booking.booking_number}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            {booking.created_at
                              ? new Date(booking.created_at).toLocaleString()
                              : "N/A"}
                          </p>
                        </td>

                        {/* Property */}
                        <td className="px-4 py-4 align-middle">
                          <p className="font-semibold text-[#0A1C4F]">
                            {propertyNames[booking.property_id] || "Property"}
                          </p>

                          {/* <p className="mt-1 max-w-[180px] truncate text-xs text-gray-400">
                          {booking.property_id}
                        </p> */}
                        </td>

                        {/* Guest */}
                        <td className="px-4 py-4 align-middle">
                          <p className="font-semibold text-[#0A1C4F]">
                            {booking.guest_name || "N/A"}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {booking.guest_email || "N/A"}
                          </p>

                          <p className="mt-0.5 text-xs text-gray-500">
                            {booking.guest_phone || "N/A"}
                          </p>
                        </td>

                        {/* Stay */}
                        <td className="px-4 py-4 align-middle">
                          <p className="whitespace-nowrap font-medium text-[#0A1C4F]">
                            {booking.check_in || "N/A"}
                            <br />
                            {" → "}
                            {booking.check_out || "N/A"}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {booking.guest_count || 0} guests
                            {booking.rooms ? ` • ${booking.rooms} room(s)` : ""}
                          </p>
                        </td>

                        {/* Total */}
                        <td className="px-4 py-4 align-middle">
                          <p className="font-bold text-[#0A1C4F]">
                            ₹
                            {Number(booking.total_amount || 0).toLocaleString(
                              "en-IN",
                            )}
                          </p>
                        </td>

                        {/* Booking status */}
                        <td className="px-4 py-4 align-middle">
                          <StatusBadge status={booking.booking_status} />
                        </td>

                        {/* Payment */}
                        <td className="px-4 py-4 align-middle">
                          <StatusBadge status={booking.payment_status} />
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-4 align-middle">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => openViewBooking(booking)}
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-sky-100 bg-sky-50 text-sky-700 transition-all duration-200 hover:border-blue-200 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-200"
                              title="View booking"
                            >
                              <FaEye size={18} />
                            </button>

                            {canUpdateBookings && (
                              <button
                                type="button"
                                onClick={() => openEditBooking(booking)}
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-orange-100 bg-orange-50 text-[#078BDA] transition-all duration-200 hover:border-purple-200 hover:bg-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-200"
                                title="Edit booking"
                              >
                                <BiEdit size={18} />
                              </button>
                            )}

                            {canDeleteBookings && (
                              <button
                                type="button"
                                onClick={() => handleDeleteBooking(booking)}
                                disabled={deletingId === booking.id}
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-red-100 bg-red-50 text-red-600 transition-all hover:border-red-300 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                                title="Delete booking"
                                aria-label={`Delete booking ${booking.booking_number}`}
                              >
                                {deletingId === booking.id ? (
                                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-red-200 border-t-red-600" />
                                ) : (
                                  <FaTrash size={16} />
                                )}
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

            {filtered.length > 0 && (
              <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3">
                <p className="text-xs text-gray-500">
                  Showing{" "}
                  <span className="font-semibold text-[#20244c]">
                    {filtered.length}
                  </span>{" "}
                  booking{filtered.length === 1 ? "" : "s"}
                </p>
              </div>
            )}
          </section>
        )}

        {!loading && filtered.length > 0 && (
          <div className="mt-4 flex items-center justify-center gap-2">
            {/* Use the same arrow pagination style across admin lists. */}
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

        {/* View Booking Modal */}
        {selectedBooking && bookingModal === "view" && (
          <BookingModal title="Booking Details" onClose={closeBookingModal}>
            <div className="space-y-6">
              <section>
                <h4 className="mb-3 border-b border-slate-100 pb-3 text-sm font-extrabold uppercase tracking-wide text-[#20244c]">
                  Customer Information
                </h4>

                <div className="grid gap-4 md:grid-cols-2">
                  <BookingInfo
                    label="Customer / User ID"
                    value={
                      selectedBooking.user_id ||
                      selectedBooking.customer_id ||
                      selectedBooking.user?.id
                    }
                  />

                  <BookingInfo
                    label="Guest Name"
                    value={
                      selectedBooking.user?.name ||
                      selectedBooking.customer?.name ||
                      selectedBooking.guest_name
                    }
                  />

                  <BookingInfo
                    label="Email"
                    value={
                      selectedBooking.user?.email ||
                      selectedBooking.customer?.email ||
                      selectedBooking.guest_email
                    }
                  />

                  <BookingInfo
                    label="Phone"
                    value={
                      selectedBooking.user?.phone ||
                      selectedBooking.customer?.phone ||
                      selectedBooking.guest_phone
                    }
                  />

                  <BookingInfo label="Adults" value={selectedBooking.adults} />

                  <BookingInfo
                    label="Children"
                    value={selectedBooking.children}
                  />

                  <BookingInfo
                    label="Total Guests"
                    value={selectedBooking.guest_count}
                  />
                </div>
              </section>

              <section>
                <h4 className="mb-3 border-b border-slate-100 pb-3 text-sm font-extrabold uppercase tracking-wide text-[#20244c]">
                  Booking Information
                </h4>

                <div className="grid gap-4 md:grid-cols-2">
                  <BookingInfo
                    label="Booking Number"
                    value={selectedBooking.booking_number}
                  />

                  <BookingInfo
                    label="Property"
                    value={
                      propertyNames[selectedBooking.property_id] ||
                      selectedBooking.property_id
                    }
                  />

                  <BookingInfo
                    label="Property ID"
                    value={selectedBooking.property_id}
                  />

                  <BookingInfo
                    label="Room Type ID"
                    value={selectedBooking.room_type_id}
                  />

                  <BookingInfo
                    label="Check-in"
                    value={selectedBooking.check_in}
                  />

                  <BookingInfo
                    label="Check-out"
                    value={selectedBooking.check_out}
                  />

                  <BookingInfo label="Rooms" value={selectedBooking.rooms} />

                  <BookingInfo
                    label="Payment Method"
                    value={selectedBooking.payment_method}
                  />

                  <BookingInfo
                    label="Created At"
                    value={
                      selectedBooking.created_at
                        ? new Date(selectedBooking.created_at).toLocaleString()
                        : undefined
                    }
                  />

                  <BookingInfo
                    label="Updated At"
                    value={
                      selectedBooking.updated_at
                        ? new Date(selectedBooking.updated_at).toLocaleString()
                        : undefined
                    }
                  />
                </div>
              </section>

              <section>
                <h4 className="mb-3 border-b border-slate-100 pb-3 text-sm font-extrabold uppercase tracking-wide text-[#20244c]">
                  Pricing & Payment
                </h4>

                <div className="grid gap-4 md:grid-cols-2">
                  <BookingInfo
                    label="Subtotal"
                    value={`₹${Number(
                      selectedBooking.subtotal || 0,
                    ).toLocaleString("en-IN")}`}
                  />

                  <BookingInfo
                    label="Discount"
                    value={`₹${Number(
                      selectedBooking.discount || 0,
                    ).toLocaleString("en-IN")}`}
                  />

                  <BookingInfo
                    label="Taxes"
                    value={`₹${Number(
                      selectedBooking.taxes || 0,
                    ).toLocaleString("en-IN")}`}
                  />

                  <BookingInfo
                    label="Total Amount"
                    value={`₹${Number(
                      selectedBooking.total_amount || 0,
                    ).toLocaleString("en-IN")}`}
                  />
                </div>
              </section>

              {selectedBooking.special_request && (
                <InfoBlock
                  title="Special Request"
                  value={selectedBooking.special_request}
                />
              )}

              <InfoBlock
                title="Address"
                value={formatAddress(selectedBooking.address)}
              />

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  GST Information
                </p>

                {selectedBooking.gst_info &&
                typeof selectedBooking.gst_info === "object" &&
                Object.keys(selectedBooking.gst_info).length > 0 ? (
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {Object.entries(selectedBooking.gst_info).map(
                      ([key, value]) => (
                        <div key={key}>
                          <p className="text-xs capitalize text-gray-400">
                            {key.replaceAll("_", " ")}
                          </p>

                          <p className="mt-1 text-sm font-medium text-gray-700">
                            {String(value || "N/A")}
                          </p>
                        </div>
                      ),
                    )}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-gray-500">
                    GST information not provided.
                  </p>
                )}
              </div>
            </div>
          </BookingModal>
        )}

        {/* Edit Booking Modal */}
        {selectedBooking && bookingModal === "edit" && (
          <BookingModal title="Edit Booking" onClose={closeBookingModal}>
            <div className="space-y-5">
              <div className="rounded-xl border border-orange-100 bg-orange-50/60 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#078BDA]">
                  Booking reference
                </p>

                <p className="mt-1 text-lg font-extrabold text-[#20244c]">
                  {selectedBooking.booking_number}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-[#20244c]">
                  Booking Status
                </label>

                <CustomSelectTwo
                  value={editBookingStatus}
                  onChange={setEditBookingStatus}
                  options={BOOKING_STATUSES.map((item) => ({
                    label: item.replaceAll("_", " "),
                    value: item,
                  }))}
                  placeholder="Select booking status"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-[#20244c]">
                  Payment Status
                </label>

                <CustomSelectTwo
                  value={editPaymentStatus}
                  onChange={setEditPaymentStatus}
                  options={PAYMENT_STATUSES.map((item) => ({
                    label: item.replaceAll("_", " "),
                    value: item,
                  }))}
                  placeholder="Select payment status"
                />
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={closeBookingModal}
                  disabled={savingId === selectedBooking.id}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={saveBookingEdit}
                  disabled={savingId === selectedBooking.id}
                  className="rounded-xl bg-[#20244c] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#078BDA] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingId === selectedBooking.id
                    ? "Saving..."
                    : "Save Changes"}
                </button>
              </div>
            </div>
          </BookingModal>
        )}
      </div>
    </div>
  );
}

function BookingModal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111735]/55 p-3 backdrop-blur-sm sm:p-5">
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-7">
          <div>
            <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#078BDA]">
              Booking management
            </p>
            <h3 className="text-xl font-extrabold text-[#20244c] sm:text-2xl">
              {title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-2xl text-slate-500 transition hover:border-orange-200 hover:bg-orange-50 hover:text-[#078BDA]"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="p-5 sm:p-7">{children}</div>
      </div>
    </div>
  );
}

function BookingInfo({ label, value }) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-orange-200 hover:bg-orange-50/30">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
        {label}
      </p>

      <p className="mt-2 break-words text-sm font-semibold capitalize text-[#20244c]">
        {value === undefined || value === null || value === ""
          ? "N/A"
          : String(value)}
      </p>
    </div>
  );
}

function InfoBlock({ title, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
        {title}
      </p>

      <p className="mt-2 text-sm leading-6 text-[#20244c]">{value || "N/A"}</p>
    </div>
  );
}

function formatAddress(address) {
  if (!address) return "N/A";

  if (typeof address === "string") {
    return address;
  }

  const parts = [
    address.street,
    address.area,
    address.city,
    address.state,
    address.pincode,
  ].filter(Boolean);

  return parts.length ? parts.join(", ") : "N/A";
}

function StatusBadge({ status }) {
  const value = String(status || "").toLowerCase();

  const className =
    value === "confirmed"
      ? "bg-green-100 text-green-700"
      : value === "pending"
        ? "bg-yellow-100 text-yellow-700"
        : value === "cancelled"
          ? "bg-red-100 text-red-700"
          : value === "checked_in"
            ? "bg-blue-100 text-blue-700"
            : value === "checked_out"
              ? "bg-purple-100 text-purple-700"
              : value === "no_show"
                ? "bg-gray-100 text-gray-700"
                : value === "paid"
                  ? "bg-green-100 text-green-700"
                  : value === "failed"
                    ? "bg-red-100 text-red-700"
                    : value === "refunded"
                      ? "bg-purple-100 text-purple-700"
                      : "bg-gray-100 text-gray-700";

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${className}`}
    >
      {value ? value.replaceAll("_", " ") : "N/A"}
    </span>
  );
}
