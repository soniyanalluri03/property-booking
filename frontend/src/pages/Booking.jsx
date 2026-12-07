import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { IoArrowBack } from "react-icons/io5";
import { FaRegCreditCard, FaRegBuilding } from "react-icons/fa";
import {
  createBooking,
  createRazorpayOrder,
  getApiError,
  getMyProfile,
  validateCoupon,
  verifyRazorpayPayment,
} from "../api";
const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");

    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });

export default function Booking() {
  const location = useLocation();
  const navigate = useNavigate();
  const bookingData = location.state;

  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (!token) {
      navigate("/login", {
        replace: true,
        state: {
          from: location.pathname,
          bookingState: bookingData || null,
        },
      });
      return;
    }

    const loadProfile = async () => {
      try {
        const profile = await getMyProfile();

        setGuestDetails((prev) => ({
          ...prev,
          fullName: profile.full_name || profile.name || "",
          email: profile.email || "",
          phone: profile.phone || profile.phone_number || "",
        }));
      } catch (err) {
        console.error("Unable to load profile:", err);
      }
    };

    loadProfile();
  }, [navigate, location.pathname]);
  const [guestDetails, setGuestDetails] = useState({
    fullName: "",
    email: "",
    phone: "",
    specialRequest: "",
  });
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const profile = await getMyProfile();

        setGuestDetails((prev) => ({
          ...prev,
          fullName: profile.full_name || profile.name || "",
          email: profile.email || "",
          phone: profile.phone || profile.phone_number || "",
        }));
      } catch (err) {
        console.error("Unable to load profile:", err);
      }
    };

    loadProfile();
  }, []);
  const [address, setAddress] = useState({
    street: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [gstEnabled, setGstEnabled] = useState(false);
  const [gstInfo, setGstInfo] = useState({ gst_number: "", company_name: "" });
  const [agree, setAgree] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("pay_at_property");
  const [couponCode, setCouponCode] = useState("");
  const [couponResult, setCouponResult] = useState(
    bookingData?.couponResult || null,
  );
  const [couponError, setCouponError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!bookingData) {
    return (
      <div className="flex justify-center items-center h-screen text-gray-600">
        <p>No booking data found.</p>
      </div>
    );
  }

  const {
    hotel,
    selectedRoom,
    checkIn,
    checkOut,
    guests,
    childAges = [],
    selectedAddons = [],
    extraBeds = 0,
  } = bookingData;
  const isResort = hotel.propertyType === "resort";
  const isFarmhouse = hotel.propertyType === "farmhouse";
  const nights = Math.max(
    1,
    Math.ceil((new Date(checkOut) - new Date(checkIn)) / 86400000),
  );
  const roomMultiplier = isResort ? Number(guests.rooms || 1) : 1;
  const guestCount = Number(guests.adults || 0) + Number(guests.children || 0);
  const baseStayPrice =
    Number(selectedRoom?.price || hotel.basePrice || 0) *
    nights *
    roomMultiplier;
  const minGuests = Number(hotel.minGuests || 0);
  const extraGuests =
    minGuests > 0 && guestCount > minGuests ? guestCount - minGuests : 0;
  const extraGuestCharge = isFarmhouse
    ? extraGuests * Number(hotel.extraGuestPrice || 0)
    : 0;
  const extraBedPrice = Number(
    selectedRoom?.extraBedPrice ?? selectedRoom?.extra_bed_price ?? 0,
  );
  const extraBedTotal = isResort
    ? Number(extraBeds || 0) * extraBedPrice * nights
    : 0;
  const taxTotal = Number(selectedRoom?.taxes || 0) * nights * roomMultiplier;
  // The backend charges per-person farmhouse add-ons using guest_count, regardless of the submitted quantity.
  const addOnTotal = selectedAddons.reduce((sum, item) => {
    const quantity = item.addon?.per_person
      ? guestCount
      : Number(item.quantity || 1);
    return sum + Number(item.addon?.price || 0) * quantity;
  }, 0);
  const discountableAmount =
    baseStayPrice + extraGuestCharge + extraBedTotal + addOnTotal;
  const displayedTotal = couponResult
    ? Number(couponResult.payable) + taxTotal
    : discountableAmount + taxTotal;

  let guestLimitError = "";
  if (
    hotel.propertyType === "function_hall" &&
    hotel.maxCapacity &&
    guestCount > hotel.maxCapacity
  ) {
    guestLimitError = `Maximum capacity is ${hotel.maxCapacity} guests.`;
  } else if (isFarmhouse) {
    if (hotel.minGuests && guestCount < hotel.minGuests)
      guestLimitError = `Minimum ${hotel.minGuests} guests are required.`;
    else if (hotel.maxGuests && guestCount > hotel.maxGuests)
      guestLimitError = `Maximum ${hotel.maxGuests} guests are allowed.`;
  }

  const applyCoupon = async () => {
    setCouponError("");
    setCouponResult(null);
    if (!couponCode.trim()) return;
    try {
      const result = await validateCoupon(
        couponCode.trim(),
        discountableAmount,
      );
      setCouponResult(result);
    } catch (err) {
      setCouponError(getApiError(err, "Coupon is invalid or not applicable"));
    }
  };

  const handleConfirm = async () => {
    setError("");
    if (!agree) return;
    const missingFields = [];

if (!guestDetails.fullName.trim()) {
  missingFields.push("name");
}

if (!guestDetails.email.trim()) {
  missingFields.push("email");
}

if (!guestDetails.phone.trim()) {
  missingFields.push("phone number");
}

if (missingFields.length > 0) {
  const missingText =
    missingFields.length === 1
      ? missingFields[0]
      : `${missingFields.slice(0, -1).join(", ")} and ${missingFields[missingFields.length - 1]}`;

  setError(`Please enter guest ${missingText}.`);
  return;
}
    if (!checkIn || !checkOut) {
      setError("Please select check-in and check-out dates.");
      return;
    }
    if (
      Number(guests.children || 0) !== childAges.length ||
      childAges.some(
        (age) => age === "" || age == null || !Number.isFinite(Number(age)),
      )
    ) {
      setError("Please select an age for every child.");
      return;
    }

    if (guestLimitError) {
      setError(guestLimitError);
      return;
    }
    if (isResort && !selectedRoom?.id) {
      setError("Please select a room type for this resort.");
      return;
    }

    const payload = {
      property_id: hotel.id,
      room_type_id: isResort ? selectedRoom.id : null,
      check_in: checkIn,
      check_out: checkOut,
      rooms: isResort ? Number(guests.rooms || 1) : null,
      adults: Number(guests.adults || 1),
      children: Number(guests.children || 0),
      child_ages: childAges.map(Number),
      extra_beds: isResort ? Number(extraBeds || 0) : 0,
      guest_count: guestCount,
      guest_name: guestDetails.fullName.trim(),
      guest_email: guestDetails.email.trim(),
      guest_phone: guestDetails.phone.trim(),
      special_request: guestDetails.specialRequest.trim() || null,
      address,
      gst_info: gstEnabled ? gstInfo : {},
      addons: isFarmhouse
        ? selectedAddons.map((item) => ({
            addon_id: item.addon.id,
            quantity: Number(item.quantity || 1),
          }))
        : [],
      coupon_code: couponResult?.valid ? couponResult.code : null,
      payment_method: paymentMethod,
    };

    try {
      setSubmitting(true);
      const created = await createBooking(payload);

      const confirmationState = {
        hotel,
        selectedRoom,
        checkIn,
        checkOut,
        guests,
        booking: created,
        finalPrice: Number(created.total_amount || displayedTotal),
      };

      if (paymentMethod === "pay_at_property") {
        navigate("/booking-confirmation", {
          state: confirmationState,
        });

        return;
      }

      const loaded = await loadRazorpay();

      if (!loaded) {
        throw new Error("Unable to load Razorpay Checkout");
      }

      const order = await createRazorpayOrder(created.id);

      const options = {
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        name: "stayluxe",
        description: `Booking ${created.booking_number}`,
        order_id: order.order_id,

        prefill: {
          name: guestDetails.fullName,
          email: guestDetails.email,
          contact: guestDetails.phone,
        },

        theme: {
          color: "#20244c",
        },

        handler: async (response) => {
          try {
            await verifyRazorpayPayment({
              booking_id: created.id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            setSubmitting(false);

            navigate("/booking-confirmation", {
              state: {
                ...confirmationState,

                booking: {
                  ...created,
                  booking_status: "confirmed",
                  payment_status: "paid",
                },
              },
            });
          } catch (paymentError) {
            setSubmitting(false);
            setError(getApiError(paymentError, "Payment verification failed"));
          }
        },

        modal: {
          ondismiss: () => {
            setSubmitting(false);
            setError("Payment was not completed.");
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response) => {
        setSubmitting(false);
        setError(
          response.error?.description || "Payment failed. Please try again.",
        );
      });

      razorpay.open();
    } catch (err) {
      setError(getApiError(err, "Unable to create booking"));
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen py-12 flex justify-center">
      <div className="w-full xl:w-3/4 2xl:w-2/3 bg-white shadow-lg rounded-2xl p-6 sm:p-10">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-[#20244c] hover:text-blue-800 mb-5"
        >
          <IoArrowBack size={20} />
          <span>Back to Property</span>
        </button>
        <h2 className="text-2xl font-bold text-[#20244c]">
          Review Your Booking
        </h2>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 mt-4 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#20244c]">{hotel.name}</h1>
            <p className="text-gray-600 text-sm mt-1">
              {hotel.city}, {hotel.area}
            </p>
            <p className="text-gray-500 text-sm">
              {isResort ? "Room" : "Booking"}:{" "}
              <span className="font-medium">{selectedRoom?.name}</span>
            </p>
          </div>
          <img
            src={
              selectedRoom?.image ||
              Object.values(hotel.imagesByCategory || {}).flat()?.[0]?.url ||
              "/images/h1room.jpeg"
            }
            alt={hotel.name}
            className="w-full sm:w-48 h-36 rounded-lg object-cover"
          />
        </div>

        <div className="grid sm:grid-cols-3 gap-6 border-t border-b border-gray-200 py-6 text-sm text-gray-700">
          <div>
            <p className="font-semibold text-[#20244c] mb-1">Check-In</p>
            <p>{checkIn}</p>
          </div>
          <div>
            <p className="font-semibold text-[#20244c] mb-1">Check-Out</p>
            <p>{checkOut}</p>
          </div>
          <div>
            <p className="font-semibold text-[#20244c] mb-1">
              Guests{isResort ? " & Rooms" : ""}
            </p>
            <p>
              {guests.adults} Adults, {guests.children} Children
              {childAges.length > 0 && (
                <span className="block mt-1 text-gray-500">
                  Child ages:{" "}
                  {childAges.map((age) => `${age} years`).join(", ")}
                </span>
              )}
              {isResort
                ? `, ${guests.rooms} Room${guests.rooms > 1 ? "s" : ""}`
                : ""}
            </p>
          </div>
        </div>

        {guestLimitError && (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {guestLimitError}
          </div>
        )}

        <div className="mt-8">
          <h2 className="text-lg font-semibold text-[#20244c] mb-3">
            Guest Details
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Full Name"
              value={guestDetails.fullName}
              className="border border-gray-200 rounded-md p-2 text-sm outline-none focus:ring-2 focus:ring-orange-400"
              onChange={(e) =>
                setGuestDetails((p) => ({ ...p, fullName: e.target.value }))
              }
            />
            <input
              type="email"
              placeholder="Email"
              value={guestDetails.email}
              className="border border-gray-200 rounded-md p-2 text-sm outline-none focus:ring-2 focus:ring-orange-400"
              onChange={(e) =>
                setGuestDetails((p) => ({ ...p, email: e.target.value }))
              }
            />
            <input
              type="tel"
              placeholder="Phone Number"
              value={guestDetails.phone}
              className="booking-input"
              onChange={(e) =>
                setGuestDetails((p) => ({ ...p, phone: e.target.value }))
              }
            />
            <textarea
              placeholder="Special Requests (Optional)"
              value={guestDetails.specialRequest}
              className="booking-input"
              onChange={(e) =>
                setGuestDetails((p) => ({
                  ...p,
                  specialRequest: e.target.value,
                }))
              }
            />
          </div>
        </div>

        <div className="mt-8">
          <h2 className="text-lg font-semibold text-[#20244c] mb-3">Address</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              ["street", "Street Address"],
              ["area", "Area"],
              ["city", "City"],
              ["state", "State"],
              ["pincode", "Pincode"],
            ].map(([key, placeholder]) => (
              <input
                key={key}
                type="text"
                placeholder={placeholder}
                value={address[key]}
                className="booking-input"
                onChange={(e) =>
                  setAddress((p) => ({ ...p, [key]: e.target.value }))
                }
              />
            ))}
          </div>
        </div>

        <div className="mt-8">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={gstEnabled}
              onChange={() => setGstEnabled((v) => !v)}
            />
            Need GST Invoice?
          </label>
          {gstEnabled && (
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              <input
                type="text"
                placeholder="GST Number"
                className="booking-input"
                onChange={(e) =>
                  setGstInfo((p) => ({ ...p, gst_number: e.target.value }))
                }
              />
              <input
                type="text"
                placeholder="Company Name"
                className="booking-input"
                onChange={(e) =>
                  setGstInfo((p) => ({ ...p, company_name: e.target.value }))
                }
              />
            </div>
          )}
        </div>

        {selectedAddons.length > 0 && (
          <div className="mt-8">
            <h2 className="text-lg font-semibold text-[#20244c] mb-3">
              Selected Add-ons
            </h2>
            <div className="rounded-lg border p-4 space-y-2 text-sm">
              {selectedAddons.map((item) => {
                const quantity = item.addon.per_person
                  ? guestCount
                  : Number(item.quantity || 1);
                return (
                  <div key={item.addon.id} className="flex justify-between">
                    <span>
                      {item.addon.name} × {quantity}
                      {item.addon.per_person ? " guests" : ""}
                    </span>
                    <span>
                      ₹
                      {(Number(item.addon.price) * quantity).toLocaleString(
                        "en-IN",
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            Price Breakdown
          </h2>
          <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-3 text-sm shadow-sm">
            <div className="flex justify-between">
              <span>
                Stay ({nights} night{nights > 1 ? "s" : ""})
              </span>
              <span>₹{baseStayPrice.toLocaleString("en-IN")}</span>
            </div>
            {addOnTotal > 0 && (
              <div className="flex justify-between">
                <span>Add-ons</span>
                <span>₹{addOnTotal.toLocaleString("en-IN")}</span>
              </div>
            )}
            {couponResult && (
              <div className="flex justify-between text-green-600">
                <span>Coupon discount</span>
                <span>
                  -₹{Number(couponResult.discount).toLocaleString("en-IN")}
                </span>
              </div>
            )}
            <hr />
            <div className="flex justify-between font-semibold text-gray-900 text-lg">
              <span>Estimated Payable</span>
              <span className="text-blue-600">
                ₹{displayedTotal.toLocaleString("en-IN")}
              </span>
            </div>
            <p className="text-xs text-gray-500">
              The backend calculates and returns the final booking amount.
            </p>
          </div>
        </div>

        <div className="mt-10">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            Payment Method
          </h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => setPaymentMethod("pay_at_property")}
              className={`flex items-center gap-2 border rounded-md px-4 py-2 text-sm font-medium ${
                paymentMethod === "pay_at_property"
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-gray-200 text-gray-600"
              }`}
            >
              <FaRegBuilding />
              Pay at Property
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod("pay_online")}
              className={`flex items-center gap-2 border rounded-md px-4 py-2 text-sm font-medium ${
                paymentMethod === "pay_online"
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-gray-200 text-gray-600"
              }`}
            >
              <FaRegCreditCard />
              Pay Online
            </button>
          </div>
          {paymentMethod === "pay_online" && (
            <p className="mt-2 text-xs text-gray-500">
              Razorpay secure checkout will open to complete your payment.
            </p>
          )}
        </div>

        <div className="mt-6">
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={agree}
              onChange={() => setAgree((v) => !v)}
            />
            I agree to the booking terms, cancellation policy & privacy policy.
          </label>
        </div>
        {error && (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}
        <div className="mt-10 flex justify-end">
          <button
            disabled={!agree || submitting}
            onClick={handleConfirm}
            className={`px-6 py-3 rounded-lg shadow-md font-semibold transition ${agree && !submitting ? "bg-primary hover:bg-[#078BDA] text-white" : "bg-gray-300 text-gray-500 cursor-not-allowed"}`}
          >
            {submitting
              ? paymentMethod === "pay_online"
                ? "Opening Payment..."
                : "Creating Booking..."
              : paymentMethod === "pay_online"
                ? "Pay & Confirm Booking"
                : "Confirm Booking"}
          </button>
        </div>
      </div>
    </div>
  );
}
