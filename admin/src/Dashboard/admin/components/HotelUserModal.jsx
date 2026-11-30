import { useEffect } from "react";
import {
  FaCalendarAlt,
  FaEnvelope,
  FaPhone,
  FaTimes,
  FaUser,
} from "react-icons/fa";
import { RiMoneyRupeeCircleFill } from "react-icons/ri";


const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;


function formatDate(value) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
}


function formatText(value) {
  if (!value) {
    return "—";
  }

  return String(value)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );
}


export default function HotelUserModal({
  booking,
  onClose,
}) {
  useEffect(() => {
    if (!booking) {
      return undefined;
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow =
      "hidden";


    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };


    window.addEventListener(
      "keydown",
      handleKeyDown
    );


    return () => {
      document.body.style.overflow =
        previousOverflow;

      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [booking, onClose]);


  if (!booking) {
    return null;
  }


  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onMouseDown={(event) =>
          event.stopPropagation()
        }
      >
        {/* Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-[#0A1C4F] to-[#20244c] px-5 py-5">
          <div className="absolute -right-10 -top-16 h-36 w-36 rounded-full bg-[#fc7303]/10 blur-2xl" />

          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#fc7303]">
                Booking Guest
              </p>

              <h3 className="mt-1 text-xl font-semibold text-white">
                {booking.guest_name ||
                  "Guest Details"}
              </h3>

              <p className="mt-1 text-xs text-white/60">
                Booking{" "}
                {booking.booking_number ||
                  String(
                    booking.id || ""
                  ).slice(0, 8)}
              </p>
            </div>


            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 hover:text-[#fc7303]"
              aria-label="Close"
            >
              <FaTimes />
            </button>
          </div>
        </div>


        <div className="space-y-6 p-5 md:p-6">
          {/* Guest Info */}
          <section>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
              Guest Information
            </h4>

            <div className="grid gap-3 sm:grid-cols-2">
              <InfoCard
                icon={<FaUser />}
                label="Name"
                value={
                  booking.guest_name
                }
              />

              <InfoCard
                icon={<FaEnvelope />}
                label="Email"
                value={
                  booking.guest_email
                }
              />

              <InfoCard
                icon={<FaPhone />}
                label="Phone"
                value={
                  booking.guest_phone
                }
              />

              <InfoCard
                icon={<FaCalendarAlt />}
                label="Booking Number"
                value={
                  booking.booking_number
                    || booking.id
                }
              />
            </div>
          </section>


          {/* Stay */}
          <section className="border-t border-gray-100 pt-5">
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
              Stay Details
            </h4>

            <div className="grid gap-3 sm:grid-cols-2">
              <Detail
                label="Check-in"
                value={formatDate(
                  booking.check_in
                )}
              />

              <Detail
                label="Check-out"
                value={formatDate(
                  booking.check_out
                )}
              />

              <Detail
                label="Guests"
                value={
                  booking.guest_count
                    ?? booking.adults
                    ?? "—"
                }
              />

              <Detail
                label="Rooms"
                value={
                  booking.rooms
                    ?? booking.room_count
                    ?? "—"
                }
              />
            </div>
          </section>


          {/* Status */}
          <section className="border-t border-gray-100 pt-5">
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
              Booking Status
            </h4>

            <div className="flex flex-wrap gap-3">
              <StatusBadge
                label="Booking"
                value={
                  booking.booking_status
                }
              />

              <StatusBadge
                label="Payment"
                value={
                  booking.payment_status
                }
              />
            </div>
          </section>


          {/* Amount */}
          <section className="rounded-xl border border-[#fc7303]/30 bg-[#FFFBE5] p-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#fc7303]/20 text-[#8A7000]">
                  <RiMoneyRupeeCircleFill className="text-xl" />
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Booking Total
                  </p>

                  <p className="mt-0.5 text-xl font-bold text-[#0A1C4F]">
                    {money(
                      booking.total_amount
                    )}
                  </p>
                </div>
              </div>
            </div>
          </section>


          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-lg bg-[#20244c] py-2.5 text-sm font-semibold text-white transition hover:bg-[#00284d]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}


function InfoCard({
  icon,
  label,
  value,
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#20244c]/10 text-xs text-[#20244c]">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs text-gray-400">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-semibold text-[#0A1C4F]">
          {value || "—"}
        </p>
      </div>
    </div>
  );
}


function Detail({
  label,
  value,
}) {
  return (
    <div className="rounded-xl bg-gray-50 px-4 py-3">
      <p className="text-xs text-gray-400">
        {label}
      </p>

      <p className="mt-1 text-sm font-semibold text-[#20244c]">
        {value ?? "—"}
      </p>
    </div>
  );
}


function StatusBadge({
  label,
  value,
}) {
  const status =
    String(value || "")
      .toLowerCase();


  const styles = {
    confirmed:
      "bg-green-50 border-green-200 text-green-700",

    paid:
      "bg-green-50 border-green-200 text-green-700",

    pending:
      "bg-amber-50 border-amber-200 text-amber-700",

    cancelled:
      "bg-red-50 border-red-200 text-red-700",

    failed:
      "bg-red-50 border-red-200 text-red-700",

    refunded:
      "bg-blue-50 border-blue-200 text-blue-700",

    completed:
      "bg-blue-50 border-blue-200 text-blue-700",
  };


  return (
    <div>
      <p className="mb-1 text-xs text-gray-400">
        {label}
      </p>

      <span
        className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
          styles[status]
          || "border-gray-200 bg-gray-50 text-gray-600"
        }`}
      >
        {formatText(value)}
      </span>
    </div>
  );
}