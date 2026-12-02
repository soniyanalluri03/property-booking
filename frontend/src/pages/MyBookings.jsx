import { useEffect, useMemo, useState } from "react";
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
  FaClock,
  FaTimesCircle,
  FaCalendarCheck,
  FaChevronRight,
  FaTimes,
  FaShieldAlt,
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

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

const getStatusStyle = (status) => {
  const value = normalizeStatus(status);
  if (["confirmed", "checked_in", "checked_out", "completed"].includes(value)) {
    return {
      label: statusLabel(value),
      className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
      dot: "bg-emerald-500",
      icon: <FaCheckCircle />,
    };
  }
  if (["cancelled", "rejected", "failed"].includes(value)) {
    return {
      label: statusLabel(value),
      className: "bg-rose-50 text-rose-700 ring-rose-200",
      dot: "bg-rose-500",
      icon: <FaTimesCircle />,
    };
  }
  return {
    label: statusLabel(value || "pending"),
    className: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
    icon: <FaClock />,
  };
};

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [properties, setProperties] = useState({});
  const [reviewsByBooking, setReviewsByBooking] = useState({});
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [currentBooking, setCurrentBooking] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [bookingToCancel, setBookingToCancel] = useState(null);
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

        if (!cancelled) setProperties(Object.fromEntries(pairs));
      } catch (err) {
        if (!cancelled) {
          setError(getApiError(err, "Please log in to view your bookings"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const stats = useMemo(() => {
    const upcoming = bookings.filter((booking) => {
      const status = normalizeStatus(booking.booking_status);
      const date = String(booking.check_in || "").slice(0, 10);
      return (
        ["pending", "confirmed"].includes(status) &&
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        date >= todayKey
      );
    }).length;

    const completed = bookings.filter((booking) =>
      ["checked_out", "completed"].includes(
        normalizeStatus(booking.booking_status),
      ),
    ).length;

    const totalSpent = bookings
      .filter((booking) =>
        ["paid", "completed"].includes(
          normalizeStatus(booking.payment_status),
        ),
      )
      .reduce((sum, booking) => sum + Number(booking.total_amount || 0), 0);

    return { total: bookings.length, upcoming, completed, totalSpent };
  }, [bookings, todayKey]);

  const filteredBookings = useMemo(() => {
    if (activeFilter === "all") return bookings;

    return bookings.filter((booking) => {
      const status = normalizeStatus(booking.booking_status);
      if (activeFilter === "upcoming") {
        const date = String(booking.check_in || "").slice(0, 10);
        return (
          ["pending", "confirmed"].includes(status) &&
          /^\d{4}-\d{2}-\d{2}$/.test(date) &&
          date >= todayKey
        );
      }
      if (activeFilter === "completed") {
        return ["checked_out", "completed"].includes(status);
      }
      if (activeFilter === "cancelled") return status === "cancelled";
      return true;
    });
  }, [bookings, activeFilter, todayKey]);

  const openReviewModal = (booking) => {
    setCurrentBooking(booking);
    setRating(0);
    setReviewTitle("");
    setReviewText("");
    setShowReviewModal(true);
  };

  const closeReviewModal = () => {
    if (reviewSubmitting) return;
    setShowReviewModal(false);
    setCurrentBooking(null);
    setRating(0);
    setReviewTitle("");
    setReviewText("");
  };

  const submitReview = async () => {
    if (!currentBooking || !rating || !reviewText.trim()) return;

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

      setShowReviewModal(false);
      setCurrentBooking(null);
      setRating(0);
      setReviewTitle("");
      setReviewText("");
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
    <main className="min-h-screen bg-[#F5F7FB] pb-20 pt-24 sm:pt-28">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* SIMPLE PAGE HEADING */}
        <section className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#078BDA]">
              StayLuxe account
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#20244c] sm:text-4xl">
              My bookings
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Your reservations, all in one place.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="inline-flex w-fit items-center gap-2 rounded-lg bg-[#20244c] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#078BDA]"
          >
            Explore properties <FaArrowRight className="text-xs" />
          </button>
        </section>

        {/* FILTERS */}
        {!loading && !error && bookings.length > 0 && (
          <section className="mb-5 flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium text-slate-600">
              {filteredBookings.length} {filteredBookings.length === 1 ? "reservation" : "reservations"}
            </p>
            <div className="flex max-w-full gap-1 overflow-x-auto rounded-lg border border-slate-200 bg-white p-1">
              {[
                ["all", "All"],
                ["upcoming", "Upcoming"],
                ["completed", "Completed"],
                ["cancelled", "Cancelled"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setActiveFilter(value)}
                  className={`shrink-0 rounded-md px-3.5 py-2 text-xs font-semibold transition ${
                    activeFilter === value
                      ? "bg-[#20244c] text-white"
                      : "text-slate-500 hover:bg-slate-50 hover:text-[#20244c]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* LOADING / ERROR / EMPTY */}
        {loading && <Loader text="Preparing your reservations..." />}

        {!loading && error && (
          <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
            <p className="font-semibold text-rose-700">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-full bg-[#20244c] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#203D68]"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && bookings.length === 0 && (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm sm:py-20">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF5FD] text-2xl text-[#078BDA]">
              <FaCalendarAlt />
            </div>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-[#078BDA]">
              A little room for a new story
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-[#20244c]">
              Your next stay starts here.
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500">
              You haven't made a reservation yet. Explore our properties
              and find a place worth looking forward to.
            </p>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="mt-7 inline-flex items-center gap-3 rounded-full bg-[#078BDA] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-600"
            >
              Discover properties
              <FaArrowRight />
            </button>
          </div>
        )}

        {!loading && !error && bookings.length > 0 && filteredBookings.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
            <FaCalendarAlt className="mx-auto text-3xl text-slate-300" />
            <h3 className="mt-4 font-serif text-2xl font-semibold text-[#20244c]">
              Nothing in this category
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Try another filter to see your reservations.
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter("all")}
              className="mt-5 text-sm font-semibold text-[#078BDA] hover:underline"
            >
              View all bookings
            </button>
          </div>
        )}

        {/* BOOKING CARDS */}
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const property = properties[booking.property_id];
            const room = property?.roomTypes?.find(
              (item) => String(item.id) === String(booking.room_type_id),
            );

            const image = property
              ? Object.values(property.imagesByCategory || {})
                  .flat()
                  .find((item) => item?.url)?.url || "/images/h1room.jpeg"
              : "/images/h1room.jpeg";

            const bookingStatus = normalizeStatus(booking.booking_status);
            const status = getStatusStyle(booking.booking_status);
            const checkInDate = String(booking.check_in || "").slice(0, 10);

            const canCancel =
              ["pending", "confirmed"].includes(bookingStatus) &&
              /^\d{4}-\d{2}-\d{2}$/.test(checkInDate) &&
              checkInDate > todayKey;

            const isCheckedOut = ["checked_out", "completed"].includes(bookingStatus);
            const userReview = reviewsByBooking[String(booking.id)];
            const isPaid = ["paid", "completed"].includes(
              normalizeStatus(booking.payment_status),
            );

            return (
              <article
                key={booking.id}
                className="group overflow-hidden rounded-xl border border-slate-200/90 bg-white transition duration-200 hover:border-[#C8DDF0] hover:shadow-[0_8px_24px_rgba(32,36,76,0.07)]"
              >
                <div className="grid sm:grid-cols-[230px_minmax(0,1fr)] lg:grid-cols-[250px_minmax(0,1fr)]">
                  {/* PROPERTY IMAGE */}
                  <div className="relative h-[190px] overflow-hidden bg-slate-100 sm:h-full sm:min-h-[250px]">
                    <img
                      src={image}
                      alt={property?.name || "StayLuxe property"}
                      className="absolute inset-0 h-full w-full object-cover object-center transition duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101B32]/65 via-[#101B32]/5 to-[#101B32]/10" />

                    <span className="absolute left-3 top-3 rounded-md border border-white/30 bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#20244c] backdrop-blur">
                      {property?.type || property?.property_type || "Your stay"}
                    </span>

                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-white/75">
                        Reservation
                      </p>
                      <p className="mt-0.5 text-xs font-semibold">
                        {booking.booking_number || `#${booking.id}`}
                      </p>
                    </div>
                  </div>

                  {/* BOOKING CONTENT */}
                  <div className="min-w-0 p-4 sm:p-5 lg:p-5">
                    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#078BDA]">
                          {property?.type || property?.property_type || "Property reservation"}
                        </p>
                        <h3 className="mt-1 text-xl font-semibold leading-tight tracking-tight text-[#20244c] sm:text-[22px]">
                          {property?.name || `Property ${booking.property_id}`}
                        </h3>
                        <p className="mt-1.5 flex items-center gap-2 text-xs text-slate-500">
                          <FaMapMarkerAlt className="shrink-0 text-[#078BDA]" />
                          <span>
                            {property
                              ? [property.area, property.city].filter(Boolean).join(", ") || "Location unavailable"
                              : "Location unavailable"}
                          </span>
                        </p>
                        {booking.room_type_id && (
                          <p className="mt-1 flex items-center gap-2 text-xs font-medium text-slate-600">
                            <FaBed className="text-[#078BDA]" />
                            {room?.name || "Room"}
                          </p>
                        )}
                      </div>

                      <span className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold ring-1 ring-inset ${status.className}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                        {status.label}
                      </span>
                    </div>

                    {/* STAY DETAILS */}
                    <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-slate-100 py-3.5 sm:grid-cols-4">
                      <div>
                        <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                          Check-in
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[#20244c]">
                          {formatDate(booking.check_in)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                          Check-out
                        </p>
                        <p className="mt-1 text-xs font-semibold text-[#20244c]">
                          {formatDate(booking.check_out)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                          Guests
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#20244c]">
                          <FaUsers className="text-[#078BDA]" />
                          {Number(booking.adults || 0) + Number(booking.children || 0)}
                          <span className="font-normal text-slate-400">guests</span>
                        </p>
                        <p className="mt-0.5 text-[10px] text-slate-400">
                          {Number(booking.adults || 0)} adults · {Number(booking.children || 0)} children
                        </p>
                      </div>
                      <div>
                        <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                          Booking ID
                        </p>
                        <p className="mt-2 break-all text-sm font-semibold text-[#20244c]">
                          {booking.booking_number || `#${booking.id}`}
                        </p>
                      </div>
                    </div>

                    {/* PRICE AND ACTIONS */}
                    <div className="flex flex-col gap-3 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-end gap-x-7 gap-y-3">
                        <div>
                          <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                            Total amount
                          </p>
                          <p className="mt-0.5 text-xl font-bold tracking-tight text-[#20244c]">
                            {formatCurrency(booking.total_amount)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                            Payment
                          </p>
                          <span className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${isPaid ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${isPaid ? "bg-emerald-500" : "bg-amber-500"}`} />
                            {statusLabel(booking.payment_status || "pending")}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {canCancel && (
                          <button
                            type="button"
                            onClick={() => openCancelModal(booking)}
                            className="min-h-9 rounded-lg border border-rose-200 px-3 py-2 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-50"
                          >
                            Cancel
                          </button>
                        )}

                        {isCheckedOut && !userReview && (
                          <button
                            type="button"
                            onClick={() => openReviewModal(booking)}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#C8DDF0] px-3 py-2 text-[11px] font-semibold text-[#078BDA] transition hover:bg-[#F2F8FD]"
                          >
                            <FaStar />
                            Write review
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => navigate(`/my-bookings/${booking.id}`)}
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#20244c] px-3.5 py-2 text-[11px] font-semibold text-white transition hover:bg-[#078BDA]"
                        >
                          View details
                          <FaChevronRight className="text-[10px]" />
                        </button>
                      </div>
                    </div>

                    {/* REVIEW SUMMARY */}
                    {isCheckedOut && userReview && (
                      <div className="mt-5 rounded-2xl border border-blue-100 bg-[#F6FAFF] p-4 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-[#20244c]">
                              Your experience
                            </p>
                            <div className="mt-2 flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <FaStar
                                  key={star}
                                  className={`text-sm ${star <= Number(userReview.rating || 0) ? "text-amber-400" : "text-slate-200"}`}
                                />
                              ))}
                              <span className="ml-1 text-xs text-slate-500">
                                {Number(userReview.rating || 0)}/5
                              </span>
                            </div>
                          </div>
                          <span className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ${userReview.approved ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                            {userReview.approved ? "Published" : "Pending approval"}
                          </span>
                        </div>
                        {userReview.title && (
                          <p className="mt-3 text-sm font-semibold text-[#20244c]">
                            {userReview.title}
                          </p>
                        )}
                        <p className="mt-1 text-sm leading-6 text-slate-600">
                          {userReview.comment}
                        </p>
                        {userReview.response && (
                          <div className="mt-4 border-t border-blue-100 pt-3">
                            <p className="text-xs font-bold text-[#20244c]">
                              Property response
                            </p>
                            <p className="mt-1 text-sm leading-6 text-slate-600">
                              {userReview.response}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

      </div>

      {/* CANCEL DIALOG */}
      {showCancelModal && bookingToCancel && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#07182D]/60 px-4 py-6 backdrop-blur-sm"
          onClick={closeCancelModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-booking-title"
            className="w-full max-w-md rounded-[26px] border border-white/60 bg-white p-6 shadow-2xl sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-xl text-rose-600">
              <FaTimesCircle />
            </div>
            <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.2em] text-rose-500">
              Reservation change
            </p>
            <h2 id="cancel-booking-title" className="mt-2 font-serif text-3xl font-semibold text-[#20244c]">
              Cancel this booking?
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-500">
              You're about to cancel reservation{" "}
              <span className="font-semibold text-[#20244c]">
                {bookingToCancel.booking_number || `#${bookingToCancel.id}`}
              </span>
              . Any applicable refund will be handled according to the payment and refund policy.
            </p>

            {cancelError && (
              <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                {cancelError}
              </div>
            )}

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeCancelModal}
                disabled={cancellingBookingId !== null}
                className="min-h-11 rounded-full border border-slate-200 px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Keep booking
              </button>
              <button
                type="button"
                onClick={confirmCancelBooking}
                disabled={cancellingBookingId !== null}
                className="min-h-11 rounded-full bg-rose-600 px-5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cancellingBookingId !== null ? "Cancelling..." : "Confirm cancellation"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REVIEW DIALOG */}
      {showReviewModal && currentBooking && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#07182D]/60 px-4 py-6 backdrop-blur-sm"
          onClick={closeReviewModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-booking-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[26px] bg-white p-6 shadow-2xl sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#078BDA]">
                  Share your experience
                </p>
                <h2 id="review-booking-title" className="mt-2 font-serif text-3xl font-semibold text-[#20244c]">
                  How was your stay?
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  {properties[currentBooking.property_id]?.name || "Your StayLuxe stay"}
                </p>
              </div>
              <button
                type="button"
                onClick={closeReviewModal}
                disabled={reviewSubmitting}
                aria-label="Close review dialog"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 disabled:opacity-50"
              >
                <FaTimes />
              </button>
            </div>

            <div className="mt-7 rounded-2xl bg-[#F6FAFF] p-5">
              <p className="text-center text-xs font-semibold text-slate-500">
                Tap a star to rate your experience
              </p>
              <div className="mt-4 flex justify-center gap-3">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} out of 5`}
                    className="text-3xl transition hover:scale-110"
                  >
                    <FaStar className={rating >= star ? "text-amber-400" : "text-slate-200"} />
                  </button>
                ))}
              </div>
              <p className="mt-3 text-center text-sm font-semibold text-[#20244c]">
                {rating === 0
                  ? "Your rating"
                  : ["", "Needs improvement", "Fair", "Good", "Very good", "Excellent"][rating]}
              </p>
            </div>

            <label className="mt-6 block text-xs font-bold text-[#20244c]">
              Review title <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              value={reviewTitle}
              onChange={(event) => setReviewTitle(event.target.value)}
              placeholder="Give your review a title"
              className="mt-2 min-h-12 w-full rounded-xl border border-slate-200 px-4 text-sm text-[#20244c] outline-none transition placeholder:text-slate-400 focus:border-[#078BDA] focus:ring-4 focus:ring-blue-50"
            />

            <label className="mt-5 block text-xs font-bold text-[#20244c]">
              Your review
            </label>
            <textarea
              placeholder="Tell us what made your stay memorable..."
              value={reviewText}
              onChange={(event) => setReviewText(event.target.value)}
              rows={4}
              className="mt-2 w-full resize-y rounded-xl border border-slate-200 p-4 text-sm leading-6 text-[#20244c] outline-none transition placeholder:text-slate-400 focus:border-[#078BDA] focus:ring-4 focus:ring-blue-50"
            />

            <p className="mt-3 text-xs leading-5 text-slate-400">
              Your review will be visible publicly after approval.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeReviewModal}
                disabled={reviewSubmitting}
                className="min-h-11 rounded-full border border-slate-200 px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Not now
              </button>
              <button
                type="button"
                disabled={reviewSubmitting || !rating || !reviewText.trim()}
                onClick={submitReview}
                className="min-h-11 rounded-full bg-[#20244c] px-6 text-sm font-semibold text-white transition hover:bg-[#203D68] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {reviewSubmitting ? "Submitting..." : "Submit review"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default MyBookings;
