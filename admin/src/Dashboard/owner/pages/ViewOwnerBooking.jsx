import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft, FaEdit, FaCalendarAlt, FaUser, FaPhone, FaEnvelope, FaHome } from "react-icons/fa";
import { getApiError, getOwnerBookings } from "../../../api";

function money(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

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

function formatDateTime(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatusBadge({ status }) {
  const value = String(status || "").toLowerCase();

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
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${classes}`}
    >
      {formatLabel(value)}
    </span>
  );
}

function PaymentBadge({ status }) {
  const value = String(status || "").toLowerCase();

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
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${classes}`}
    >
      {formatLabel(value)}
    </span>
  );
}

function InfoItem({ label, value }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-[#0A1C4F]">
        {value || "—"}
      </p>
    </div>
  );
}

function Section({ title, icon, children }) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#20244c]/10 text-[#20244c]">
          {icon}
        </div>

        <h2 className="font-semibold text-[#0A1C4F]">{title}</h2>
      </div>

      <div className="p-5">{children}</div>
    </section>
  );
}

export default function ViewOwnerBooking() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  if (error || !booking) {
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
          {error || "Booking not found."}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 px-3 pb-10 pt-3 lg:px-6 lg:pt-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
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
            Booking Details
          </p>

          <h1 className="mt-1 text-2xl font-bold text-[#0A1C4F] md:text-3xl">
            {booking.booking_number || "Booking"}
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Complete booking information
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            navigate(`/owner/bookings/edit/${booking.id}`)
          }
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#20244c] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0A1C4F]"
        >
          <FaEdit />
          Edit Booking
        </button>
      </div>

      {/* Status */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-400">
              Booking Status
            </p>

            <div className="mt-2">
              <StatusBadge status={booking.booking_status} />
            </div>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wide text-gray-400">
              Payment Status
            </p>

            <div className="mt-2">
              <PaymentBadge status={booking.payment_status} />
            </div>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wide text-gray-400">
              Total Amount
            </p>

            <p className="mt-1 text-2xl font-bold text-[#20244c]">
              {money(booking.total_amount)}
            </p>
          </div>
        </div>
      </section>

      {/* Property & Stay */}
      <Section title="Property & Stay" icon={<FaHome />}>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <InfoItem
            label="Property"
            value={booking.property_name}
          />

          <InfoItem
            label="Booking Number"
            value={booking.booking_number}
          />

          <InfoItem
            label="Check-In"
            value={formatDate(booking.check_in)}
          />

          <InfoItem
            label="Check-Out"
            value={formatDate(booking.check_out)}
          />

          <InfoItem
            label="Rooms"
            value={booking.rooms}
          />

          <InfoItem
            label="Adults"
            value={booking.adults}
          />

          <InfoItem
            label="Children"
            value={booking.children}
          />

          <InfoItem
            label="Total Guests"
            value={booking.guest_count}
          />
        </div>
      </Section>

      {/* Guest */}
      <Section title="Guest Information" icon={<FaUser />}>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <InfoItem
            label="Guest Name"
            value={booking.guest_name}
          />

          <InfoItem
            label="Email"
            value={booking.guest_email}
          />

          <InfoItem
            label="Phone"
            value={booking.guest_phone}
          />
        </div>
      </Section>

      {/* Payment */}
      <Section title="Payment Information" icon={<FaCalendarAlt />}>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <InfoItem
            label="Payment Method"
            value={formatLabel(booking.payment_method)}
          />

          <InfoItem
            label="Subtotal"
            value={money(booking.subtotal)}
          />

          <InfoItem
            label="Discount"
            value={money(booking.discount)}
          />

          <InfoItem
            label="Taxes"
            value={money(booking.taxes)}
          />

          <InfoItem
            label="Total Amount"
            value={money(booking.total_amount)}
          />

          <InfoItem
            label="Coupon"
            value={booking.coupon_code}
          />
        </div>
      </Section>

      {/* Additional */}
      <Section title="Additional Information" icon={<FaPhone />}>
        <div className="space-y-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
              Special Request
            </p>

            <p className="mt-2 text-sm leading-6 text-gray-700">
              {booking.special_request || "No special request"}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
              Address
            </p>

            <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-gray-50 p-4 text-sm text-gray-600">
              {booking.address &&
              Object.keys(booking.address).length
                ? JSON.stringify(booking.address, null, 2)
                : "No address information"}
            </pre>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
              GST Information
            </p>

            <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-gray-50 p-4 text-sm text-gray-600">
              {booking.gst_info &&
              Object.keys(booking.gst_info).length
                ? JSON.stringify(booking.gst_info, null, 2)
                : "No GST information"}
            </pre>
          </div>
        </div>
      </Section>

      {/* Created */}
      <div className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white px-5 py-4 shadow-sm">
        <div>
          <p className="text-xs text-gray-400">Created On</p>
          <p className="mt-1 text-sm font-semibold text-gray-700">
            {formatDateTime(booking.created_at)}
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-500">
          <FaEnvelope />
          Booking ID: {booking.id}
        </div>
      </div>
    </div>
  );
}