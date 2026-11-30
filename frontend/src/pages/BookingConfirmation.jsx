import { useLocation, useNavigate } from "react-router-dom";
import {
  FaCheckCircle,
  FaHotel,
  FaCalendarAlt,
  FaUser,
} from "react-icons/fa";

export default function BookingConfirmation() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) {
    return (
      <div className="flex h-screen items-center justify-center">
        Invalid Booking Confirmation
      </div>
    );
  }

  const {
    hotel,
    selectedRoom,
    finalPrice,
    checkIn,
    checkOut,
    guests,
    booking,
  } = state;

  const confirmed =
    booking?.booking_status === "confirmed";

  const previewImage =
    selectedRoom?.image ||
    Object.values(
      hotel.imagesByCategory || {},
    ).flat()?.[0]?.url ||
    "/images/h1room.jpeg";

  return (
    <div className="min-h-screen pt-20 pb-4 px-4 flex items-center justify-center">
      <div className="w-full max-w-2xl rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-lg">

        {/* SUCCESS */}
        <div className="text-center">
          <div className="relative mx-auto flex h-14 w-14 items-center justify-center">
            <div className="absolute h-11 w-11 rounded-full bg-secondary/30 opacity-60 animate-ping" />

            <FaCheckCircle className="relative z-10 text-4xl text-secondary" />
          </div>

          <h1 className="mt-2 text-xl sm:text-2xl font-bold text-[#20244c]">
            {confirmed
              ? "Booking Confirmed!"
              : "Booking Created!"}
          </h1>

          <p className="mt-1 text-sm text-gray-600">
            Your booking at{" "}
            <strong>{hotel.name}</strong>{" "}
            was created successfully.
          </p>

          <div className="mt-2">
            <span className="text-[11px] text-gray-500">
              Booking Number
            </span>

            <p className="text-base font-semibold tracking-wide text-[#20244c]">
              {booking?.booking_number || "—"}
            </p>
          </div>
        </div>

        {/* PROPERTY */}
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3">
          <img
            src={previewImage}
            alt={hotel.name}
            className="h-20 w-20 shrink-0 rounded-lg object-cover"
          />

          <div className="min-w-0">
            <p className="flex items-center gap-1 text-sm font-semibold text-gray-900">
              <FaHotel className="text-secondary" />
              {hotel.name}
            </p>

            <p className="mt-1 text-xs text-gray-600">
              {hotel.city}, {hotel.area}
            </p>

            <span className="mt-2 inline-block rounded-md bg-primary/10 px-2 py-1 text-xs text-primary">
              {selectedRoom?.name ||
                hotel.type}
            </span>
          </div>
        </div>

        {/* DETAILS */}
        <div className="mt-4 grid gap-4 md:grid-cols-2">

          {/* STAY DETAILS */}
          <div className="rounded-xl border border-gray-200 p-4">
            <h3 className="mb-3 text-sm font-semibold text-gray-800">
              Stay Details
            </h3>

            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-2">
                  <FaCalendarAlt className="text-secondary" />
                  Check-In
                </span>

                <span>{checkIn}</span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-2">
                  <FaCalendarAlt className="text-secondary" />
                  Check-Out
                </span>

                <span>{checkOut}</span>
              </div>

              {guests && (
                <div className="flex items-center justify-between gap-4">
                  <span className="flex items-center gap-2">
                    <FaUser className="text-secondary" />
                    Guests
                  </span>

                  <span className="text-right">
                    {guests.adults} Adults,{" "}
                    {guests.children} Children
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* PAYMENT */}
          <div className="rounded-xl border border-gray-200 p-4">
            <h3 className="mb-3 text-sm font-semibold text-gray-800">
              Payment Summary
            </h3>

            <div className="flex justify-between text-sm">
              <span>Total Amount</span>

              <span className="font-bold text-[#20244c]">
                ₹
                {Number(
                  finalPrice ||
                    booking?.total_amount ||
                    0,
                ).toLocaleString("en-IN")}
              </span>
            </div>

            <div className="mt-3 border-t border-gray-100 pt-3">
              <p className="text-xs text-gray-500 capitalize">
                Booking:{" "}
                <span className="font-medium text-gray-700">
                  {booking?.booking_status ||
                    "created"}
                </span>
              </p>

              <p className="mt-1 text-xs text-gray-500 capitalize">
                Payment:{" "}
                <span className="font-medium text-gray-700">
                  {booking?.payment_status ||
                    "pending"}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* ACTIONS */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() =>
              navigate("/my-bookings")
            }
            className="clickButton"
          >
            Go to My Bookings
          </button>

          <button
            type="button"
            onClick={() => navigate("/")}
            className="button-secondary"
          >
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}