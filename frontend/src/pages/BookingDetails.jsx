import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft, FaCalendarAlt, FaBed } from "react-icons/fa";
import {
  cancelMyBooking,
  getApiError,
  getMyBookings,
  getProperty,
} from "../api";
import { adaptProperty } from "../adapters/propertyAdapter";
import Loader from "../components/Loader";
import { IoArrowBack } from "react-icons/io5";

const statusLabel = (value = "") =>
  String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

export default function BookingDetails() {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadBooking() {
      try {
        setLoading(true);
        setError("");

        const rows = await getMyBookings();
        const selected = (rows || []).find(
          (item) => String(item.id) === String(bookingId),
        );

        if (!selected) {
          throw new Error("Booking not found or you do not have access to it.");
        }

        if (active) setBooking(selected);

        try {
          const propertyData = await getProperty(selected.property_id);
          if (active) setProperty(adaptProperty(propertyData));
        } catch {
          if (active) setProperty(null);
        }
      } catch (err) {
        if (active)
          setError(getApiError(err, "Unable to load booking details."));
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBooking();
    return () => {
      active = false;
    };
  }, [bookingId]);

  const today = (() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  })();

  const checkIn = String(booking?.check_in || "").slice(0, 10);
  const status = String(booking?.booking_status || "").toLowerCase();

  const canCancel =
    ["pending", "confirmed"].includes(status) &&
    /^\d{4}-\d{2}-\d{2}$/.test(checkIn) &&
    checkIn > today;

  const confirmCancel = async () => {
    if (!booking || cancelling) return;

    try {
      setCancelling(true);
      setCancelError("");

      const updated = await cancelMyBooking(booking.id);
      setBooking((previous) => ({ ...previous, ...updated }));
      setShowCancelModal(false);
    } catch (err) {
      setCancelError(getApiError(err, "Unable to cancel this booking."));
    } finally {
      setCancelling(false);
    }
  };

  const image = property
    ? Object.values(property.imagesByCategory || {}).flat()?.[0]?.url
    : "/images/h1room.jpeg";

  const room = property?.roomTypes?.find(
    (item) => String(item.id) === String(booking?.room_type_id),
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f9fc] pt-28">
        <Loader text="Loading booking details..." />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen bg-[#f7f9fc] px-4 pt-28">
        <div className="mx-auto max-w-3xl rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
          {error || "Booking not found."}
          <button
            onClick={() => navigate("/my-bookings")}
            className="ml-3 font-semibold underline"
          >
            Back to My Bookings
          </button>
        </div>
      </div>
    );
  }

  const details = [
    ["Booking Number", booking.booking_number],
    ["Property", property?.name || `Property ${booking.property_id}`],
    [
      "Location",
      [property?.area, property?.city, property?.state]
        .filter(Boolean)
        .join(", "),
    ],
    [
      "Room Type",
      room?.name || (booking.room_type_id ? "Room" : "Not applicable"),
    ],
    ["Check-In", booking.check_in],
    ["Check-Out", booking.check_out],

    ["Rooms", booking.rooms ?? "—"],
    ["Adults", booking.adults ?? "—"],
    ["Children", booking.children ?? "—"],
    [
      "Child Ages",
      Array.isArray(booking.child_ages) && booking.child_ages.length > 0
        ? booking.child_ages.map((age) => `${age} years`).join(", ")
        : "—",
    ],
    [
      "Total Guests",
      booking.guest_count ?? booking.total_guests ?? booking.guests ?? "—",
    ],

    ["Booking Status", statusLabel(booking.booking_status)],
    ["Payment Status", statusLabel(booking.payment_status)],
  ];

  return (
    <div className="min-h-screen py-12 flex justify-center">
      <div className="w-full xl:w-3/4 2xl:w-2/3 bg-white sm:p-10 p-0">
        <div className="my-3 flex flex-row items-center justify-between">
          <button
            type="button"
            onClick={() => navigate("/my-bookings")}
            className="flex cursor-pointer items-center gap-2 text-[#0A1C4F] duration-300 hover:text-orange-500"
          >
            <IoArrowBack size={20} />
            Back
          </button>
        </div>
        <div className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm">
          <div className="relative">
            <img
              src={image || "/images/h1room.jpeg"}
              alt={property?.name || "stayluxe property"}
              className="h-52 w-full object-cover sm:h-72"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-200">
                Your stayluxe Stay
              </p>
              <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
                {property?.name || `Property ${booking.property_id}`}
              </h1>
              <p className="mt-2 text-sm text-white/90">
                {[property?.area, property?.city, property?.state]
                  .filter(Boolean)
                  .join(", ") || "Property location"}
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-8">
            <div className="flex flex-col gap-4 border-b border-gray-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Booking reference
                </p>
                <p className="mt-1 break-all text-base font-bold text-[#20244c]">
                  {booking.booking_number}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#20244c]">
                  {statusLabel(booking.booking_status)}
                </span>
                <span className="inline-flex items-center rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700">
                  Payment: {statusLabel(booking.payment_status)}
                </span>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-gray-100 bg-[#f8f9fc] p-5">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
                  <FaCalendarAlt className="text-[#078BDA]" />
                  Check-in
                </div>
                <p className="mt-3 text-lg font-bold text-[#20244c]">
                  {booking.check_in || "—"}
                </p>
              </div>

              <div className="rounded-xl border border-gray-100 bg-[#f8f9fc] p-5">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
                  <FaCalendarAlt className="text-[#078BDA]" />
                  Check-out
                </div>
                <p className="mt-3 text-lg font-bold text-[#20244c]">
                  {booking.check_out || "—"}
                </p>
              </div>
            </div>

            <section className="mt-8">
              <h2 className="text-lg font-bold text-[#20244c]">
                Booking information
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Review the details associated with your reservation.
              </p>

              <div className="mt-4 divide-y divide-gray-100 rounded-xl border border-gray-100 px-4 sm:px-5">
                {details
                  .filter(
                    ([label]) =>
                      ![
                        "Booking Number",
                        "Check-In",
                        "Check-Out",
                        "Booking Status",
                        "Payment Status",
                      ].includes(label),
                  )
                  .map(([label, value]) => (
                    <div
                      key={label}
                      className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                    >
                      <span className="text-sm text-gray-500">{label}</span>
                      <span className="break-words text-sm font-semibold text-[#20244c] sm:text-right">
                        {value || "—"}
                      </span>
                    </div>
                  ))}
              </div>
            </section>

            {(booking.add_ons || booking.special_requests) && (
              <section className="mt-8">
                <h2 className="text-lg font-bold text-[#20244c]">
                  Additional details
                </h2>

                {booking.add_ons && (
                  <div className="mt-4 rounded-xl border border-gray-100 p-4">
                    <p className="text-sm font-semibold text-[#20244c]">
                      Add-ons
                    </p>
                    <p className="mt-2 break-words text-sm leading-6 text-gray-600">
                      {typeof booking.add_ons === "string"
                        ? booking.add_ons
                        : Array.isArray(booking.add_ons)
                          ? booking.add_ons
                              .map((item) =>
                                typeof item === "string"
                                  ? item
                                  : item.name ||
                                    item.add_on_name ||
                                    JSON.stringify(item),
                              )
                              .join(", ")
                          : JSON.stringify(booking.add_ons)}
                    </p>
                  </div>
                )}

                {booking.special_requests && (
                  <div className="mt-3 rounded-xl border border-gray-100 p-4">
                    <p className="text-sm font-semibold text-[#20244c]">
                      Special requests
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                      {booking.special_requests}
                    </p>
                  </div>
                )}
              </section>
            )}

            <div className="mt-8 rounded-2xl bg-[#20244c] p-5 text-white sm:flex sm:items-center sm:justify-between sm:p-6">
              <div>
                <p className="text-sm text-white/70">Total booking amount</p>
                <p className="mt-1 text-3xl font-bold">
                  ₹{Number(booking.total_amount || 0).toLocaleString("en-IN")}
                </p>
                <p className="mt-2 text-xs text-white/60">
                  Payment status: {statusLabel(booking.payment_status)}
                </p>
              </div>

              {canCancel && (
                <button
                  type="button"
                  onClick={() => {
                    setCancelError("");
                    setShowCancelModal(true);
                  }}
                  className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50 sm:mt-0"
                >
                  Cancel Booking
                </button>
              )}
            </div>

            {!canCancel && (
              <p className="mt-4 text-center text-xs leading-5 text-gray-400">
                Cancellation may not be available for this booking based on its
                current status or check-in date.
              </p>
            )}
          </div>
        </div>
      </div>

      {showCancelModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#101426]/60 px-4 py-6 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-booking-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-7"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-xl font-bold text-red-600">
              !
            </div>

            <h2
              id="cancel-booking-title"
              className="mt-4 text-xl font-bold text-[#20244c]"
            >
              Cancel this booking?
            </h2>
            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to cancel booking{" "}
              <span className="font-semibold text-[#20244c]">
                {booking.booking_number}
              </span>
              ? Please review the applicable cancellation and refund policy.
            </p>

            {cancelError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700"
              >
                {cancelError}
              </div>
            )}

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={cancelling}
                onClick={() => setShowCancelModal(false)}
                className="rounded-lg border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Keep Booking
              </button>

              <button
                type="button"
                disabled={cancelling}
                onClick={confirmCancel}
                className="rounded-lg bg-[#078BDA] px-4 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cancelling ? "Cancelling..." : "Confirm Cancellation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
