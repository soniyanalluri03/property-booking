import { useEffect, useState } from "react";
import {
  FaCalendarAlt,
  FaBed,
  FaStar,
  FaMapMarkerAlt,
  FaUsers,
  FaHashtag,
  FaWallet,
  FaArrowRight,
  FaCheckCircle,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import {
  cancelMyBooking,
  createReview,
  getApiError,
  getMyBookings,
  getMyReviews,
  getProperty,
} from "../api";

import { adaptProperty } from "../adapters/propertyAdapter";
import Loader from "../components/Loader";

const statusLabel = (value = "") =>
  String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

const normalizeStatus = (value = "") => String(value).toLowerCase();

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [properties, setProperties] = useState({});
  const [reviewsByBooking, setReviewsByBooking] = useState({});
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [currentBooking, setCurrentBooking] = useState(null);

  const [showCancelModal, setShowCancelModal] = useState(false);
  const [bookingToCancel, setBookingToCancel] = useState(null);
  const [showViewBookingModal, setShowViewBookingModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancellingBookingId, setCancellingBookingId] = useState(null);
  const [cancelError, setCancelError] = useState("");

  const [rating, setRating] = useState(0);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError("");

        const [bookingRows, reviewRows] = await Promise.all([
          getMyBookings(),
          getMyReviews(),
        ]);

        if (cancelled) return;

        const bookingsList = bookingRows || [];
        const reviewsList = reviewRows || [];

        setBookings(bookingsList);

        const reviewMap = {};

        reviewsList.forEach((review) => {
          reviewMap[String(review.booking_id)] = review;
        });

        setReviewsByBooking(reviewMap);

        const uniqueIds = [
          ...new Set(bookingsList.map((booking) => booking.property_id)),
        ];

        const pairs = await Promise.all(
          uniqueIds.map(async (id) => {
            try {
              const property = await getProperty(id);

              return [id, adaptProperty(property)];
            } catch {
              return [id, null];
            }
          }),
        );

        if (!cancelled) {
          setProperties(Object.fromEntries(pairs));
        }
      } catch (err) {
        if (!cancelled) {
          setError(getApiError(err, "Please log in to view your bookings"));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  const openReviewModal = (booking) => {
    setCurrentBooking(booking);
    setRating(0);
    setReviewTitle("");
    setReviewText("");
    setShowReviewModal(true);
  };

  const closeReviewModal = () => {
    setShowReviewModal(false);
    setCurrentBooking(null);
    setRating(0);
    setReviewTitle("");
    setReviewText("");
  };

  const submitReview = async () => {
    if (!currentBooking || !rating || !reviewText.trim()) {
      return;
    }

    try {
      setReviewSubmitting(true);

      const createdReview = await createReview({
        booking_id: currentBooking.id,
        rating,
        title: reviewTitle.trim() || null,
        comment: reviewText.trim(),
      });

      setReviewsByBooking((prev) => ({
        ...prev,
        [String(currentBooking.id)]: createdReview,
      }));

      closeReviewModal();
      alert("Review submitted. It will appear publicly after approval.");
    } catch (err) {
      alert(getApiError(err, "Unable to submit review"));
    } finally {
      setReviewSubmitting(false);
    }
  };

  const openCancelModal = (booking) => {
    setBookingToCancel(booking);
    setCancelError("");
    setShowCancelModal(true);
  };

  const closeCancelModal = () => {
    if (cancellingBookingId !== null) return;
    setShowCancelModal(false);
    setBookingToCancel(null);
    setCancelError("");
  };

  const confirmCancelBooking = async () => {
    if (!bookingToCancel || cancellingBookingId !== null) return;

    try {
      setCancellingBookingId(bookingToCancel.id);
      setCancelError("");

      const updatedBooking = await cancelMyBooking(bookingToCancel.id);

      setBookings((prev) =>
        prev.map((booking) =>
          String(booking.id) === String(updatedBooking.id)
            ? { ...booking, ...updatedBooking }
            : booking,
        ),
      );

      setShowCancelModal(false);
      setBookingToCancel(null);
      alert("Your booking has been cancelled successfully.");
    } catch (err) {
      setCancelError(
        getApiError(err, "Unable to cancel this booking. Please try again."),
      );
    } finally {
      setCancellingBookingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f9fc] pt-28 pb-14">
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#fc7303]">
            My Account
          </p>

          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-[#20244c] sm:text-4xl">
                My Bookings
              </h1>
              <p className="mt-2 text-sm leading-6 text-gray-500 sm:text-base">
                All your stays, reservations, and booking details in one place.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#20244c]/15 bg-white px-4 py-2.5 text-sm font-semibold text-[#20244c] transition hover:border-[#fc7303]/50 hover:bg-orange-50"
            >
              Explore Properties
              <FaArrowRight className="text-xs text-[#fc7303]" />
            </button>
          </div>
        </div>

        {loading && <Loader text="Loading bookings..." />}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-center text-red-700">
            {error}
          </div>
        )}
        {!loading && !error && bookings.length === 0 && (
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-10 text-center">
            <FaCalendarAlt className="mx-auto text-5xl text-gray-300 mb-4" />

            <h2 className="text-xl font-bold text-[#20244c]">
              No Bookings Yet
            </h2>

            <p className="mt-2 text-gray-500">
              You haven't booked any TripAlt properties yet.
            </p>

            <button
              type="button"
              onClick={() => {
                window.location.href = "/";
              }}
              className="mt-6 bg-[#20244c] text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-[#004b91] transition"
            >
              Explore Properties
            </button>
          </div>
        )}
        <div className="space-y-8">
          {bookings.map((booking) => {
            const property = properties[booking.property_id];

            const room = property?.roomTypes?.find(
              (item) => item.id === booking.room_type_id,
            );

            const image = property
              ? Object.values(property.imagesByCategory || {})
                  .flat()
                  .find((item) => item?.url)?.url || "/images/h1room.jpeg"
              : "/images/h1room.jpeg";

            const status = statusLabel(booking.booking_status);

            const isCheckedOut =
              normalizeStatus(booking.booking_status) === "checked_out";

            const bookingStatus = normalizeStatus(booking.booking_status);
            const now = new Date();
            const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
            const checkInDate = String(booking.check_in || "").slice(0, 10);

            const canCancel =
              ["pending", "confirmed"].includes(bookingStatus) &&
              /^\d{4}-\d{2}-\d{2}$/.test(checkInDate) &&
              checkInDate > today;

            const userReview = reviewsByBooking[String(booking.id)];

            return (
              <div
                key={booking.id}
                className="group overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#20244c]/20 hover:shadow-xl"
              >
                <div className="flex flex-col md:flex-row">
                  {/* Property image */}
                  <div className="relative h-56 shrink-0 overflow-hidden md:h-auto md:w-64 lg:w-72">
                    <img
                      src={image || "/images/h1room.jpeg"}
                      alt={property?.name || "TripAlt property"}
                      className="h-full min-h-56 w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <div className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#20244c] shadow-sm">
                      {property?.type || "TripAlt Stay"}
                    </div>
                  </div>

                  {/* Booking information */}
                  <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
                    {/* Header */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="text-xl font-bold text-[#20244c] sm:text-2xl">
                          {property?.name || `Property ${booking.property_id}`}
                        </h2>

                        <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                          <FaMapMarkerAlt className="shrink-0 text-[#fc7303]" />
                          {property
                            ? [property.area, property.city]
                                .filter(Boolean)
                                .join(", ")
                            : "Location unavailable"}
                        </p>

                        {booking.room_type_id && (
                          <p className="mt-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                            <FaBed className="text-[#fc7303]" />
                            {room?.name || "Room"}
                          </p>
                        )}
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#20244c]">
                        <FaCheckCircle className="text-xs" />
                        {status}
                      </span>
                    </div>

                    {/* Stay details */}
                    <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                      <div className="rounded-xl border border-gray-100 bg-[#f7f9fc] p-3">
                        <p className="flex items-center gap-2 text-xs text-gray-500">
                          <FaCalendarAlt className="text-[#fc7303]" />
                          Check-in
                        </p>
                        <p className="mt-2 text-sm font-bold text-[#20244c]">
                          {booking.check_in || "—"}
                        </p>
                      </div>

                      <div className="rounded-xl border border-gray-100 bg-[#f7f9fc] p-3">
                        <p className="flex items-center gap-2 text-xs text-gray-500">
                          <FaCalendarAlt className="text-[#fc7303]" />
                          Check-out
                        </p>
                        <p className="mt-2 text-sm font-bold text-[#20244c]">
                          {booking.check_out || "—"}
                        </p>
                      </div>

                      <div className="rounded-xl border border-gray-100 bg-[#f7f9fc] p-3">
                        <p className="flex items-center gap-2 text-xs text-gray-500">
                          <FaUsers className="text-[#fc7303]" />
                          Guests
                        </p>
                        <p className="mt-2 text-sm font-bold text-[#20244c]">
                          {Number(booking.adults || 0)} Adults
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {Number(booking.children || 0)} Children
                        </p>
                        {Array.isArray(booking.child_ages) &&
                          booking.child_ages.length > 0 && (
                            <p className="mt-2 text-xs leading-5 text-gray-500">
                              Ages: {booking.child_ages.join(", ")} years
                            </p>
                          )}
                      </div>

                      <div className="rounded-xl border border-gray-100 bg-[#f7f9fc] p-3">
                        <p className="flex items-center gap-2 text-xs text-gray-500">
                          <FaHashtag className="text-[#fc7303]" />
                          Booking No.
                        </p>
                        <p className="mt-2 break-words text-sm font-bold text-[#20244c]">
                          {booking.booking_number || "—"}
                        </p>
                      </div>
                    </div>

                    {/* Footer: amount, payment and actions */}
                    <div className="mt-5 flex flex-col gap-4 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
                        <div>
                          <p className="flex items-center gap-2 text-xs text-gray-500">
                            <FaWallet className="text-[#fc7303]" />
                            Total Amount
                          </p>
                          <p className="mt-1 text-2xl font-extrabold text-[#20244c]">
                            ₹
                            {Number(booking.total_amount || 0).toLocaleString(
                              "en-IN",
                            )}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-500">
                            Payment Status
                          </p>
                          <span
                            className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                              normalizeStatus(booking.payment_status) ===
                                "paid" ||
                              normalizeStatus(booking.payment_status) ===
                                "completed"
                                ? "bg-green-50 text-green-700"
                                : "bg-orange-50 text-orange-700"
                            }`}
                          >
                            {statusLabel(booking.payment_status || "pending")}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        {isCheckedOut && !userReview && (
                          <button
                            type="button"
                            onClick={() => openReviewModal(booking)}
                            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#fc7303] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-300"
                          >
                            <FaStar />
                            Write Review
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => navigate(`/my-bookings/${booking.id}`)}
                          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#20244c] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#30386b] focus:outline-none focus:ring-2 focus:ring-[#20244c]/30"
                        >
                          View Booking
                          <FaArrowRight className="text-xs" />
                        </button>
                      </div>
                    </div>

                    {/* Existing review summary */}
                    {isCheckedOut && userReview && (
                      <div className="mt-5 rounded-xl border border-orange-100 bg-orange-50/60 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-bold text-[#20244c]">
                              Your Review
                            </p>
                            <div className="mt-2 flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <FaStar
                                  key={star}
                                  className={`text-sm ${
                                    star <= Number(userReview.rating || 0)
                                      ? "text-[#fc7303]"
                                      : "text-gray-300"
                                  }`}
                                />
                              ))}
                              <span className="ml-1 text-xs text-gray-500">
                                {Number(userReview.rating || 0)}/5
                              </span>
                            </div>
                          </div>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              userReview.approved
                                ? "bg-green-50 text-green-700"
                                : "bg-orange-100 text-orange-700"
                            }`}
                          >
                            {userReview.approved
                              ? "Published"
                              : "Pending Approval"}
                          </span>
                        </div>

                        {userReview.title && (
                          <p className="mt-3 text-sm font-semibold text-[#20244c]">
                            {userReview.title}
                          </p>
                        )}

                        <p className="mt-1 text-sm leading-6 text-gray-600">
                          {userReview.comment}
                        </p>

                        {userReview.response && (
                          <div className="mt-3 border-t border-orange-100 pt-3">
                            <p className="text-xs font-semibold text-[#20244c]">
                              Property Response
                            </p>
                            <p className="mt-1 text-sm leading-6 text-gray-600">
                              {userReview.response}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {showViewBookingModal && selectedBooking && (
          <div
            className="fixed inset-0 z-[55] flex items-center justify-center bg-black/60 px-4 py-6 backdrop-blur-sm"
            onClick={() => setShowViewBookingModal(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="view-booking-title"
              className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              {(() => {
                const booking = selectedBooking;
                const property = properties[booking.property_id];
                const room = property?.roomTypes?.find(
                  (item) => String(item.id) === String(booking.room_type_id),
                );

                const details = [
                  ["Booking Number", booking.booking_number],
                  [
                    "Property",
                    property?.name || `Property ${booking.property_id}`,
                  ],
                  [
                    "Property Type",
                    statusLabel(property?.property_type || "") || "—",
                  ],
                  [
                    "Room Type",
                    room?.name ||
                      (booking.room_type_id ? "Room" : "Not applicable"),
                  ],
                  ["Check-In", booking.check_in || "—"],
                  ["Check-Out", booking.check_out || "—"],
                  ["Rooms", booking.rooms ?? "—"],
                  ["Adults", booking.adults ?? "—"],
                  ["Children", booking.children ?? "—"],
                  [
                    "Child Ages",
                    Array.isArray(booking.child_ages) &&
                    booking.child_ages.length > 0
                      ? booking.child_ages
                          .map((age) => `${age} years`)
                          .join(", ")
                      : "—",
                  ],
                  [
                    "Total Guests",
                    booking.guest_count ??
                      booking.total_guests ??
                      booking.guests ??
                      "—",
                  ],
                  ["Booking Status", statusLabel(booking.booking_status)],
                  ["Payment Status", statusLabel(booking.payment_status)],
                ];

                return (
                  <>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold uppercase tracking-wider text-[#fc7303]">
                          TripAlt Booking
                        </p>
                        <h2
                          id="view-booking-title"
                          className="mt-1 text-2xl font-bold text-[#20244c]"
                        >
                          Booking Details
                        </h2>
                        <p className="mt-2 text-sm text-gray-500">
                          {property?.area && `${property.area}, `}
                          {property?.city || ""}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowViewBookingModal(false)}
                        aria-label="Close booking details"
                        className="rounded-lg px-3 py-1 text-2xl text-gray-500 hover:bg-gray-100"
                      >
                        ×
                      </button>
                    </div>

                    <div className="mt-6 rounded-xl bg-[#f7f9fc] p-4">
                      <p className="text-sm text-gray-500">Total Amount</p>
                      <p className="mt-1 text-2xl font-bold text-[#20244c]">
                        ₹
                        {Number(booking.total_amount || 0).toLocaleString(
                          "en-IN",
                        )}
                      </p>
                    </div>

                    <div className="mt-6 grid gap-4 sm:grid-cols-2">
                      {details.map(([label, value]) => (
                        <div
                          key={label}
                          className="rounded-xl border border-gray-200 p-4"
                        >
                          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                            {label}
                          </p>
                          <p className="mt-1 break-words text-sm font-semibold text-[#20244c]">
                            {value || "—"}
                          </p>
                        </div>
                      ))}
                    </div>

                    {booking.add_ons && (
                      <div className="mt-5">
                        <h3 className="font-semibold text-[#20244c]">
                          Add-ons
                        </h3>
                        <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
                          {Array.isArray(booking.add_ons)
                            ? booking.add_ons
                                .map((item) =>
                                  typeof item === "string"
                                    ? item
                                    : item.name ||
                                      item.add_on_name ||
                                      JSON.stringify(item),
                                )
                                .join(", ")
                            : typeof booking.add_ons === "string"
                              ? booking.add_ons
                              : JSON.stringify(booking.add_ons, null, 2)}
                        </pre>
                      </div>
                    )}

                    {booking.special_requests && (
                      <div className="mt-5">
                        <h3 className="font-semibold text-[#20244c]">
                          Special Requests
                        </h3>
                        <p className="mt-2 rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
                          {booking.special_requests}
                        </p>
                      </div>
                    )}

                    <div className="mt-7 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setShowViewBookingModal(false)}
                        className="rounded-lg bg-[#20244c] px-6 py-2.5 font-semibold text-white transition hover:bg-[#30386b]"
                      >
                        Close
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        )}

        {showCancelModal && bookingToCancel && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                <span className="text-2xl">!</span>
              </div>

              <h2 className="text-xl font-bold text-[#20244c]">
                Cancel Booking?
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-600">
                Are you sure you want to cancel booking{" "}
                <span className="font-semibold text-[#20244c]">
                  {bookingToCancel.booking_number}
                </span>
                ?
              </p>

              <p className="mt-2 text-sm text-gray-500">
                This action cannot be undone. Any applicable refund will be
                handled according to the payment and refund policy.
              </p>

              {cancelError && (
                <div
                  role="alert"
                  className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  {cancelError}
                </div>
              )}

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeCancelModal}
                  disabled={cancellingBookingId !== null}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Keep Booking
                </button>

                <button
                  type="button"
                  onClick={confirmCancelBooking}
                  disabled={cancellingBookingId !== null}
                  className="rounded-lg bg-[#fc7303] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {cancellingBookingId !== null
                    ? "Cancelling..."
                    : "Confirm Cancellation"}
                </button>
              </div>
            </div>
          </div>
        )}

        {showReviewModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
            <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
              <h2 className="text-xl font-bold text-gray-800">
                Review{" "}
                {properties[currentBooking?.property_id]?.name || "your stay"}
              </h2>

              <div className="flex gap-2 mt-3">
                {[1, 2, 3, 4, 5].map((star) => (
                  <FaStar
                    key={star}
                    onClick={() => setRating(star)}
                    className={`text-2xl cursor-pointer ${
                      rating >= star ? "text-orange-500" : "text-gray-300"
                    }`}
                  />
                ))}
              </div>

              <input
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Review title (optional)"
                className="w-full mt-4 p-3 border rounded-lg outline-none focus:ring-2 focus:ring-orange-400"
              />

              <textarea
                placeholder="Write your experience..."
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                className="w-full mt-4 p-3 border rounded-lg outline-none focus:ring-2 focus:ring-orange-400"
                rows="4"
              />

              <p className="mt-2 text-xs text-gray-500">
                Your review will be visible publicly after approval.
              </p>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={closeReviewModal}
                  disabled={reviewSubmitting}
                  className="px-4 py-2 bg-gray-200 rounded-lg"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={reviewSubmitting || !rating || !reviewText.trim()}
                  onClick={submitReview}
                  className="px-5 py-2 bg-[#20244c] text-white rounded-lg disabled:opacity-50"
                >
                  {reviewSubmitting ? "Submitting..." : "Submit Review"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
