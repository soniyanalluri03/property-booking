import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getPublicBookingTicket } from "../api/bookings.api";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const formatDate = (date) => {
  if (!date) return "—";
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? date
    : parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const getStatusStyle = (status) => {
  const value = String(status || "").toLowerCase();

  if (["confirmed", "success", "paid", "completed"].includes(value)) {
    return "bg-green-100 text-green-800";
  }

  if (["cancelled", "canceled", "failed", "rejected"].includes(value)) {
    return "bg-red-100 text-red-700";
  }

  if (["pending", "processing", "created"].includes(value)) {
    return "bg-amber-100 text-amber-800";
  }

  return "bg-slate-100 text-slate-700";
};

const Detail = ({ label, value }) => (
  <div className="min-w-0">
    <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
      {label}
    </p>
    <p className="mt-1 break-words text-sm font-semibold text-[#20244C]">
      {value ?? "—"}
    </p>
  </div>
);

function PublicBookingTicket() {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchBooking = async () => {
      setLoading(true);
      setError("");
      setBooking(null);

      try {
        if (!bookingId) {
          throw new Error("Invalid booking reference.");
        }

        const result = await getPublicBookingTicket(
          bookingId,
          controller.signal,
        );

        const data = result?.booking ?? result?.data ?? result;

        if (!data || typeof data !== "object" || Array.isArray(data)) {
          throw new Error("The booking details could not be loaded.");
        }

        setBooking(data);
      } catch (err) {
        if (err.name === "AbortError" || err.code === "ERR_CANCELED") {
          return;
        }

        if (err.response?.status === 404) {
          setError("We couldn't find a booking with this reference.");
        } else if (
          err.response?.status === 401 ||
          err.response?.status === 403
        ) {
          setError(
            "This booking link could not be accessed. Please contact stayluxe support.",
          );
        } else {
          setError(
            err.message || "Unable to load your ticket. Please try again.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchBooking();

    return () => controller.abort();
  }, [bookingId]);

  const property = booking?.property || booking?.hotel || {};
  const reference =
    booking?.booking_reference ||
    booking?.booking_number ||
    booking?.booking_code ||
    booking?.booking_id ||
    bookingId;

  const propertyName =
    booking?.property_name ||
    booking?.hotel_name ||
    property?.name ||
    "Your stayluxe Stay";

  const location = [
    property?.area || booking?.area,
    property?.city || booking?.city,
    property?.state || booking?.state,
  ]
    .filter(Boolean)
    .join(", ");

  const status = booking?.booking_status || booking?.status || "Unknown";
  const paymentStatus =
    booking?.payment_status || booking?.payment?.status || "—";

  const checkIn = booking?.check_in || booking?.check_in_date;
  const checkOut = booking?.check_out || booking?.check_out_date;

  const guestCount =
    booking?.total_guests ??
    booking?.guest_count ??
    booking?.guests ??
    booking?.number_of_guests;

  const nights =
    booking?.nights ??
    (checkIn && checkOut
      ? Math.max(
          0,
          Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000),
        )
      : null);

  const total =
    booking?.total_amount ??
    booking?.grand_total ??
    booking?.total_price ??
    booking?.final_amount;

  const image =
    booking?.property_image ||
    booking?.image_url ||
    property?.image_url ||
    property?.cover_image;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <header className="mb-7 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#078BDA] text-xl font-black text-white">
              T
            </span>
            <span className="text-xl font-extrabold tracking-tight text-[#20244C]">
              Trip<span className="text-[#078BDA]">Alt</span>
            </span>
          </Link>
          <span className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600">
            Booking Ticket
          </span>
        </header>

        {loading ? (
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="h-2 animate-pulse bg-[#078BDA]" />
            <div className="space-y-5 p-6 sm:p-9">
              <div className="h-7 w-2/3 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" />
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((item) => (
                  <div
                    key={item}
                    className="h-16 animate-pulse rounded-xl bg-slate-100"
                  />
                ))}
              </div>
            </div>
          </div>
        ) : error ? (
          <section className="rounded-3xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm sm:px-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-orange-50 text-3xl">
              !
            </div>
            <h1 className="mt-5 text-2xl font-extrabold text-[#20244C]">
              Booking unavailable
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600">
              {error}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-xl bg-[#078BDA] px-6 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
            >
              Try again
            </button>
            <p className="mt-5 text-sm text-slate-500">
              Need help?{" "}
              <Link to="/contact" className="font-semibold text-[#078BDA]">
                Contact stayluxe
              </Link>
            </p>
          </section>
        ) : (
          <>
            <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <div className="h-2 bg-gradient-to-r from-[#078BDA] via-orange-400 to-[#20244C]" />

              <div className="p-5 sm:p-9">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <p className="text-sm font-semibold text-[#078BDA]">
                      YOUR BOOKING DETAILS
                    </p>
                    <h1 className="mt-2 text-2xl font-extrabold text-[#20244C] sm:text-3xl">
                      Your trip, all set!
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                      Keep this ticket handy for your stay.
                    </p>
                  </div>
                  <span
                    className={`w-fit rounded-full px-4 py-2 text-xs font-bold capitalize ${getStatusStyle(status)}`}
                  >
                    {String(status).replace(/_/g, " ")}
                  </span>
                </div>

                <div className="mt-7 rounded-2xl border border-dashed border-orange-200 bg-orange-50/70 p-4 sm:p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Booking reference
                  </p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                    <p className="break-all text-xl font-extrabold tracking-wide text-[#20244C]">
                      {reference}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        navigator.clipboard?.writeText(String(reference))
                      }
                      className="rounded-lg border border-orange-200 bg-white px-3 py-2 text-xs font-bold text-[#078BDA] hover:bg-orange-100"
                    >
                      Copy reference
                    </button>
                  </div>
                </div>
                <div className="mt-7 overflow-hidden rounded-2xl border border-slate-200">
                  {image && (
                    <img
                      src={image}
                      alt={propertyName}
                      className="h-48 w-full object-cover sm:h-60"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  )}
                  <div className="p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Your accommodation
                    </p>
                    <h2 className="mt-2 text-xl font-extrabold text-[#20244C]">
                      {propertyName}
                    </h2>
                    {location && (
                      <p className="mt-2 flex items-start gap-2 text-sm text-slate-600">
                        <span aria-hidden="true">📍</span>
                        <span>{location}</span>
                      </p>
                    )}
                    {property?.property_type && (
                      <span className="mt-3 inline-block rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold capitalize text-slate-700">
                        {String(property.property_type).replace(/_/g, " ")}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-7">
                  <h2 className="text-base font-extrabold text-[#20244C]">
                    Stay information
                  </h2>
                  <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 rounded-2xl border border-slate-200 p-4 sm:grid-cols-3 sm:p-5">
                    <Detail label="Check-in" value={formatDate(checkIn)} />
                    <Detail label="Check-out" value={formatDate(checkOut)} />
                    <Detail
                      label="Duration"
                      value={
                        nights != null
                          ? `${nights} night${nights === 1 ? "" : "s"}`
                          : "—"
                      }
                    />
                    <Detail label="Adults" value={booking?.adults ?? "—"} />
                    <Detail label="Children" value={booking?.children ?? "—"} />
                    <Detail
                      label="Child ages"
                      value={
                        Array.isArray(booking?.child_ages) &&
                        booking.child_ages.length > 0
                          ? booking.child_ages
                              .map((age) => `${age} years`)
                              .join(", ")
                          : "—"
                      }
                    />
                    <Detail label="Total guests" value={guestCount ?? "—"} />
                    <Detail
                      label="Room / booking type"
                      value={
                        booking?.room_type_name ||
                        booking?.room_type?.name ||
                        booking?.booking_type ||
                        property?.property_type ||
                        "—"
                      }
                    />
                    <Detail
                      label="Payment status"
                      value={String(paymentStatus).replace(/_/g, " ")}
                    />
                  </div>
                </div>

                {total != null && (
                  <div className="mt-7">
                    <h2 className="text-base font-extrabold text-[#20244C]">
                      Price summary
                    </h2>
                    <div className="mt-4 space-y-3 rounded-2xl border border-slate-200 p-4 sm:p-5">
                      {(booking?.base_amount != null ||
                        booking?.subtotal != null) && (
                        <div className="flex justify-between gap-4 text-sm text-slate-600">
                          <span>Subtotal</span>
                          <span className="font-semibold text-[#20244C]">
                            {formatCurrency(
                              booking?.base_amount ?? booking?.subtotal,
                            )}
                          </span>
                        </div>
                      )}
                      {booking?.tax_amount != null && (
                        <div className="flex justify-between gap-4 text-sm text-slate-600">
                          <span>Taxes</span>
                          <span className="font-semibold text-[#20244C]">
                            {formatCurrency(booking.tax_amount)}
                          </span>
                        </div>
                      )}
                      {booking?.discount_amount != null && (
                        <div className="flex justify-between gap-4 text-sm text-slate-600">
                          <span>Discount</span>
                          <span className="font-semibold text-green-700">
                            −{formatCurrency(booking.discount_amount)}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-4 border-t border-dashed border-slate-200 pt-4">
                        <span className="font-bold text-[#20244C]">
                          Total amount
                        </span>
                        <span className="text-xl font-extrabold text-[#078BDA]">
                          {formatCurrency(total)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-7 rounded-2xl bg-[#20244C] p-5 text-white sm:p-6">
                  <h2 className="font-bold">Before you travel</h2>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-200">
                    <li>• Keep your booking reference available.</li>
                    <li>
                      • Check your booking and payment status before arrival.
                    </li>
                    <li>
                      • Contact the property for check-in instructions if
                      needed.
                    </li>
                  </ul>
                </div>

                <div className="mt-6 text-center">
                  <p className="text-sm text-slate-500">
                    Thank you for choosing{" "}
                    <span className="font-bold text-[#20244C]">stayluxe</span>.
                  </p>
                  <Link
                    to="/"
                    className="mt-4 inline-flex items-center justify-center rounded-xl bg-[#078BDA] px-6 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
                  >
                    Explore more stays
                  </Link>
                </div>
              </div>
            </section>

            <p className="mt-5 text-center text-xs leading-5 text-slate-400">
              This page displays booking information provided by stayluxe. If any
              details appear incorrect, please contact our support team.
            </p>
          </>
        )}
      </div>
    </main>
  );
}

export default PublicBookingTicket;
