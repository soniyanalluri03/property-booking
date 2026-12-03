import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft, FaSave } from "react-icons/fa";

import {
  getApiError,
  getOwnerBookings,
  updateOwnerBookingStatus,
} from "../../../api";

const BOOKING_STATUSES = [
  "pending",
  "confirmed",
  "cancelled",
  "checked_in",
  "checked_out",
  "no_show",
];

const PAYMENT_STATUSES = [
  "pending",
  "paid",
  "failed",
  "refunded",
];

function formatLabel(value) {
  if (!value) return "—";

  return String(value)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function money(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

function ReadOnlyField({ label, value }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </label>

      <div className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2.5 text-sm text-gray-700">
        {value || "—"}
      </div>
    </div>
  );
}

export default function EditOwnerBooking() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);

  const [bookingStatus, setBookingStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadBooking() {
      try {
        setLoading(true);
        setError("");

        const result = await getOwnerBookings();

        const items = Array.isArray(result?.items)
          ? result.items
          : Array.isArray(result)
            ? result
            : [];

        const found = items.find(
          (item) => String(item.id) === String(id),
        );

        if (!found) {
          throw new Error("Booking not found");
        }

        if (!cancelled) {
          setBooking(found);
          setBookingStatus(found.booking_status || "");
          setPaymentStatus(found.payment_status || "");
        }
      } catch (err) {
        if (!cancelled) {
          setError(getApiError(err, "Unable to load booking"));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadBooking();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await updateOwnerBookingStatus(id, {
        booking_status: bookingStatus,
        payment_status: paymentStatus,
      });

      setBooking((current) =>
        current
          ? {
              ...current,
              booking_status: bookingStatus,
              payment_status: paymentStatus,
            }
          : current,
      );

      setSuccess("Booking updated successfully.");
    } catch (err) {
      setError(getApiError(err, "Unable to update booking"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-11 w-11 animate-spin rounded-full border-4 border-gray-200 border-t-[#20244c]" />
          <p className="mt-4 font-semibold text-[#0A1C4F]">
            Loading booking...
          </p>
        </div>
      </div>
    );
  }

  if (error && !booking) {
    return (
      <div className="space-y-5 px-3 pb-10 pt-3 lg:px-6 lg:pt-6">
        <button
          type="button"
          onClick={() => navigate("/owner/bookings")}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#20244c]"
        >
          <FaArrowLeft />
          Back to Bookings
        </button>

        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </div>
      </div>
    );
  }

  if (!booking) {
    return null;
  }

  return (
    <div className="space-y-6 px-3 pb-10 pt-3 lg:px-6 lg:pt-6">
      {/* Header */}
      <div>
        <button
          type="button"
          onClick={() => navigate("/owner/bookings")}
          className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-[#20244c]"
        >
          <FaArrowLeft />
          Back to Bookings
        </button>

        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B69300]">
          Property Owner
        </p>

        <h1 className="mt-1 text-2xl font-bold text-[#0A1C4F] md:text-3xl">
          Edit Booking
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Update booking and payment status.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Booking Information */}
        <section className="rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-5 py-4">
            <h2 className="font-semibold text-[#0A1C4F]">
              Booking Information
            </h2>
          </div>

          <div className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-4">
            <ReadOnlyField
              label="Booking Number"
              value={booking.booking_number}
            />

            <ReadOnlyField
              label="Property"
              value={booking.property_name}
            />

            <ReadOnlyField
              label="Check-In"
              value={formatDate(booking.check_in)}
            />

            <ReadOnlyField
              label="Check-Out"
              value={formatDate(booking.check_out)}
            />

            <ReadOnlyField
              label="Rooms"
              value={booking.rooms}
            />

            <ReadOnlyField
              label="Adults"
              value={booking.adults}
            />

            <ReadOnlyField
              label="Children"
              value={booking.children}
            />

            <ReadOnlyField
              label="Guests"
              value={booking.guest_count}
            />
          </div>
        </section>

        {/* Guest Information */}
        <section className="rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-5 py-4">
            <h2 className="font-semibold text-[#0A1C4F]">
              Guest Information
            </h2>
          </div>

          <div className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
            <ReadOnlyField
              label="Guest Name"
              value={booking.guest_name}
            />

            <ReadOnlyField
              label="Email"
              value={booking.guest_email}
            />

            <ReadOnlyField
              label="Phone"
              value={booking.guest_phone}
            />
          </div>
        </section>

        {/* Editable Status */}
        <section className="rounded-2xl border border-[#078BDA]/30 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-5 py-4">
            <h2 className="font-semibold text-[#0A1C4F]">
              Booking & Payment Status
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              These are the fields that can be updated by the owner.
            </p>
          </div>

          <div className="grid gap-5 p-5 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                Booking Status
              </label>

              <select
                value={bookingStatus}
                onChange={(event) =>
                  setBookingStatus(event.target.value)
                }
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-[#20244c] focus:ring-2 focus:ring-[#20244c]/10"
              >
                {BOOKING_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {formatLabel(status)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                Payment Status
              </label>

              <select
                value={paymentStatus}
                onChange={(event) =>
                  setPaymentStatus(event.target.value)
                }
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-[#20244c] focus:ring-2 focus:ring-[#20244c]/10"
              >
                {PAYMENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {formatLabel(status)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Amount */}
        <section className="rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-5 py-4">
            <h2 className="font-semibold text-[#0A1C4F]">
              Payment Details
            </h2>
          </div>

          <div className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-4">
            <ReadOnlyField
              label="Payment Method"
              value={formatLabel(booking.payment_method)}
            />

            <ReadOnlyField
              label="Subtotal"
              value={money(booking.subtotal)}
            />

            <ReadOnlyField
              label="Discount"
              value={money(booking.discount)}
            />

            <ReadOnlyField
              label="Taxes"
              value={money(booking.taxes)}
            />

            <ReadOnlyField
              label="Total Amount"
              value={money(booking.total_amount)}
            />

            <ReadOnlyField
              label="Coupon"
              value={booking.coupon_code}
            />
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() =>
              navigate(`/owner/bookings/view/${booking.id}`)
            }
            className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:border-gray-300"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#20244c] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0A1C4F] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FaSave />

            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}