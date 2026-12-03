import { useEffect, useMemo, useRef, useState } from "react";

import { IoIosArrowDown } from "react-icons/io";
import { RxCalendar } from "react-icons/rx";
import { FaBed } from "react-icons/fa";

import {
  MdOutlineArrowForwardIos,
  MdOutlineArrowBackIos,
} from "react-icons/md";

import { CiCirclePlus, CiCircleMinus } from "react-icons/ci";

import { format } from "date-fns";

import Popup from "../Popup";
import CustomSelect from "../CustomSelect";
import PropertyAddOns from "./PropertyAddOns";
import { getApiError, validateCoupon } from "../../api";

/* =========================================================
   ROOM LIMIT
========================================================= */

const getRoomLimit = (room) => {
  const values = [
    room?.effective_available_rooms,
    room?.effectiveAvailableRooms,
    room?.available_rooms,
    room?.availableRooms,
    room?.total_rooms,
    room?.totalRooms,
  ];

  for (const value of values) {
    if (
      value !== undefined &&
      value !== null &&
      Number.isFinite(Number(value))
    ) {
      return Math.max(0, Math.floor(Number(value)));
    }
  }

  // Older frontend format support
  if (Array.isArray(room?.rooms)) {
    return room.rooms.filter((item) => !item.isBooked).length;
  }

  return 0;
};

const money = (value) => Number(value || 0).toLocaleString("en-IN");

export default function BookingSidebar(props) {
  const {
    hotel,
    selectedRoom,
    setSelectedRoom,
    checkIn,
    setCheckIn,
    checkOut,
    setCheckOut,
    guests,
    setGuests,
    childAges = [],
    setChildAges,
    navigate,
    addons = [],
    selectedAddons = [],
    setSelectedAddons,
    selectedExtraBeds = 0,
    setSelectedExtraBeds,
  } = props;

  const propertyType = String(
    hotel?.propertyType || hotel?.property_type || hotel?.type || "",
  )
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");

  const isResort = propertyType === "resort";

  const isFarmhouse = propertyType === "farmhouse";

  const isFunctionHall = propertyType === "function_hall";

  const guestCount =
    Number(guests?.adults || 0) + Number(guests?.children || 0);

  const minGuests = isFarmhouse
    ? Math.max(1, Number(hotel?.minGuests ?? hotel?.min_guests ?? 1) || 1)
    : 1;

  const configuredMaxGuests = isFarmhouse
    ? Number(hotel?.maxGuests ?? hotel?.max_guests ?? 0)
    : 0;

  const maxGuests =
    isFarmhouse && configuredMaxGuests > 0 ? configuredMaxGuests : null;

  const extraGuestPrice = isFarmhouse
    ? Math.max(
        0,
        Number(hotel?.extraGuestPrice ?? hotel?.extra_guest_price ?? 500) ||
          500,
      )
    : 0;
  const extraGuestCount = Math.max(0, guestCount - minGuests);

  const extraGuestTotal = extraGuestCount * extraGuestPrice;

  /* =========================================================
     ADD-ON TOTAL
  ========================================================= */

  const addOnTotal = useMemo(() => {
    return selectedAddons.reduce((sum, item) => {
      const quantity = item.addon?.per_person
        ? Math.max(1, guestCount)
        : Math.max(1, Number(item.quantity) || 1);

      return sum + Number(item.addon?.price || 0) * quantity;
    }, 0);
  }, [selectedAddons, guestCount]);

  /* =========================================================
     UI STATE
  ========================================================= */

  const [showCalendar, setShowCalendar] = useState(false);

  const [calendarError, setCalendarError] = useState("");

  const [couponCode, setCouponCode] = useState("");

  const [couponResult, setCouponResult] = useState(null);

  const [couponError, setCouponError] = useState("");

  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);

  const calendarButtonRef = useRef(null);
  const calendarRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  /* =========================================================
     ROOM
  ========================================================= */

  const fallbackRoom =
    selectedRoom ||
    hotel?.roomTypes
      ?.slice()
      .sort((a, b) => Number(a.price || 0) - Number(b.price || 0))[0] ||
    (hotel
      ? {
          id: null,

          name: isFarmhouse ? "Entire Farmhouse" : "Function Hall",

          price: Number(hotel.basePrice || hotel.price || 0),

          originalPrice: Number(hotel.basePrice || hotel.price || 0),

          taxes: 0,
        }
      : null);

  const safeRoom = fallbackRoom || {
    price: 0,
    taxes: 0,
    name: "Select Room",
  };

  const roomLimit = isResort ? getRoomLimit(safeRoom) : 1;

  const currentRooms = Math.max(1, Number(guests?.rooms) || 1);

  const canIncreaseRooms =
    isResort && roomLimit > 0 && currentRooms < roomLimit;

  const canDecreaseRooms = isResort && currentRooms > 1;

  const changeGuestCount = (change) => {
    setGuests((prev) => {
      const adults = Number(prev.adults || 0);
      const children = Number(prev.children || 0);
      const currentGuests = adults + children;
      const nextGuests = currentGuests + change;
      if (nextGuests < minGuests) return prev;
      if (maxGuests !== null && nextGuests > maxGuests) return prev;
      const nextAdults = Math.max(1, adults + change);
      if (nextAdults + children < minGuests) return prev;
      return { ...prev, adults: nextAdults };
    });
  };

  useEffect(() => {
    if (!hotel) return;

    setGuests((prev) => {
      const adults = Number(prev.adults || 0);
      const children = Number(prev.children || 0);
      const currentGuests = adults + children;

      if (currentGuests < minGuests) {
        return {
          ...prev,
          adults: adults + (minGuests - currentGuests),
        };
      }

      if (maxGuests !== null && currentGuests > maxGuests) {
        const allowedAdults = Math.max(1, maxGuests - children);

        return {
          ...prev,
          adults: allowedAdults,
        };
      }

      return prev;
    });
  }, [hotel, minGuests, maxGuests, setGuests]);

  /* =========================================================
     ROOM OPTIONS
  ========================================================= */

  const roomOptions =
    hotel?.roomTypes
      ?.filter((room) => getRoomLimit(room) > 0)
      .map((room) => ({
        value: room.name,

        label: `${room.name} — ₹${money(room.price)} — ${getRoomLimit(
          room,
        )} available`,

        roomData: room,
      })) || [];

  /* =========================================================
     KEEP ROOM COUNT INSIDE LIMIT
  ========================================================= */

  useEffect(() => {
    if (!isResort || !selectedRoom) {
      return;
    }

    const maxRooms = getRoomLimit(selectedRoom);

    if (maxRooms <= 0) {
      return;
    }

    setGuests((prev) => {
      const current = Math.max(1, Number(prev.rooms) || 1);

      const next = Math.min(current, maxRooms);

      if (current === next) {
        return prev;
      }

      return {
        ...prev,
        rooms: next,
      };
    });
  }, [isResort, selectedRoom, setGuests]);

  /* =========================================================
     CALENDAR
  ========================================================= */

  const [valueDates, setValueDates] = useState([null, null]);

  const [calStart, setCalStart] = useState(null);

  const [calEnd, setCalEnd] = useState(null);

  const today = new Date();

  today.setHours(0, 0, 0, 0);

  const startOfMonth = (date) =>
    new Date(date.getFullYear(), date.getMonth(), 1);

  const daysInMonth = (date) =>
    new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();

  const [visibleMonth, setVisibleMonth] = useState(startOfMonth(new Date()));

  const monthPlus = (month, add = 0) =>
    new Date(month.getFullYear(), month.getMonth() + add, 1);

  const month2 = monthPlus(visibleMonth, 1);

  const generateMonthGrid = (month) => {
    const first = startOfMonth(month);

    const startIndex = first.getDay();

    const total = daysInMonth(month);

    const cells = [];

    for (let i = 0; i < startIndex; i++) {
      cells.push(null);
    }

    for (let day = 1; day <= total; day++) {
      cells.push(new Date(month.getFullYear(), month.getMonth(), day));
    }

    while (cells.length % 7 !== 0) {
      cells.push(null);
    }

    const rows = [];

    for (let i = 0; i < cells.length; i += 7) {
      rows.push(cells.slice(i, i + 7));
    }

    return rows;
  };

  const weeks1 = generateMonthGrid(visibleMonth);

  const weeks2 = generateMonthGrid(month2);

  const isPast = (date) => {
    if (!date) {
      return false;
    }

    const check = new Date(date);

    check.setHours(0, 0, 0, 0);

    return check < today;
  };

  const inRange = (date) => {
    if (!calStart || !calEnd || !date) {
      return false;
    }

    const current = new Date(date);

    current.setHours(0, 0, 0, 0);

    const start = new Date(calStart);

    const end = new Date(calEnd);

    start.setHours(0, 0, 0, 0);

    end.setHours(0, 0, 0, 0);

    return current >= start && current <= end;
  };

  const onDayClick = (day) => {
    if (!day || isPast(day)) {
      return;
    }

    if (!calStart || (calStart && calEnd)) {
      setCalStart(new Date(day));

      setCalEnd(null);

      return;
    }

    const start = new Date(calStart);

    const selected = new Date(day);

    if (selected > start) {
      setCalEnd(selected);
    } else {
      setCalStart(selected);
      setCalEnd(start);
    }
  };

  const nice = (date) =>
    new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });

  const confirmCalendar = () => {
    if (!calStart && !calEnd) {
      setCalendarError("Please select check-in and check-out dates.");

      return;
    }

    if (calStart && !calEnd) {
      setCalendarError("Please select a check-out date.");

      return;
    }

    setValueDates([calStart, calEnd]);

    setCheckIn(format(calStart, "yyyy-MM-dd"));

    setCheckOut(format(calEnd, "yyyy-MM-dd"));

    setShowCalendar(false);
  };

  const dayClasses = (day) => {
    if (!day) {
      return "h-10 w-10";
    }

    if (isPast(day)) {
      return "h-10 w-10 flex items-center justify-center text-gray-300 cursor-not-allowed";
    }

    const iso = day.toDateString();

    const startIso = calStart?.toDateString();

    const endIso = calEnd?.toDateString();

    const isStart = iso === startIso;

    const isEnd = iso === endIso;

    const range = inRange(day);

    const base =
      "h-10 w-10 flex items-center justify-center rounded-full text-sm cursor-pointer transition-all ";

    if (isStart || isEnd) {
      return base + "bg-[#20244c] text-white font-semibold shadow";
    }

    if (range) {
      return base + "bg-[#DDEAF8] text-[#20244c]";
    }

    return base + "hover:bg-gray-100";
  };

  /* =========================================================
     INITIAL DATES
  ========================================================= */

  useEffect(() => {
    if (checkIn && checkOut && !valueDates[0] && !valueDates[1]) {
      const start = new Date(checkIn);

      const end = new Date(checkOut);

      setValueDates([start, end]);

      setCalStart(start);
      setCalEnd(end);
    }
  }, [checkIn, checkOut, valueDates]);

  /* =========================================================
     CLOSE CALENDAR OUTSIDE
  ========================================================= */

  useEffect(() => {
    if (!showCalendar) {
      return;
    }

    const handler = (event) => {
      if (calendarRef.current?.contains(event.target)) {
        return;
      }

      if (calendarButtonRef.current?.contains(event.target)) {
        return;
      }

      setShowCalendar(false);
    };

    document.addEventListener("mousedown", handler);

    return () => document.removeEventListener("mousedown", handler);
  }, [showCalendar]);

  /* =========================================================
     PRICE CALCULATION
  ========================================================= */

  const nights =
    checkIn && checkOut
      ? (new Date(checkOut) - new Date(checkIn)) / 86400000
      : 1;

  const validNights = nights > 0 ? nights : 1;

  const roomPrice = isResort
    ? (safeRoom.stayPrice !== undefined
        ? Number(safeRoom.stayPrice || 0)
        : Number(safeRoom.price || 0) * validNights) * currentRooms
    : Number(safeRoom.price || 0) * validNights;

  const taxes =
    Number(safeRoom.taxes || 0) * validNights * (isResort ? currentRooms : 1);
  const maxAdults = Number(safeRoom.maxAdults ?? safeRoom.max_adults ?? 0);
  const maxChildren = Number(
    safeRoom.maxChildren ?? safeRoom.max_children ?? 0,
  );
  const maxExtraBeds = Number(
    safeRoom.maxExtraBeds ?? safeRoom.max_extra_beds ?? 0,
  );
  const extraBedPrice = Number(
    safeRoom.extraBedPrice ?? safeRoom.extra_bed_price ?? 0,
  );
  const extraBedAvailable = Boolean(
    safeRoom.extraBedAvailable ?? safeRoom.extra_bed_available,
  );
  const allowedExtraBeds = extraBedAvailable
    ? Math.max(0, maxExtraBeds) * currentRooms
    : 0;
  const selectedBedCount = Math.max(0, Number(selectedExtraBeds) || 0);
  const extraBedTotal = isResort
    ? selectedBedCount * extraBedPrice * validNights
    : 0;

  useEffect(() => {
    if (typeof setSelectedExtraBeds !== "function") return;

    if (!isResort || !extraBedAvailable || allowedExtraBeds <= 0) {
      if (selectedBedCount !== 0) setSelectedExtraBeds(0);
      return;
    }

    if (selectedBedCount > allowedExtraBeds) {
      setSelectedExtraBeds(allowedExtraBeds);
    }
  }, [
    isResort,
    extraBedAvailable,
    allowedExtraBeds,
    selectedBedCount,
    setSelectedExtraBeds,
  ]);

  const calculateTotal = useMemo(() => {
    return Math.max(
      roomPrice + taxes + extraGuestTotal + extraBedTotal + addOnTotal,
      0,
    );
  }, [
    roomPrice,
    taxes,
    extraGuestTotal,
    extraBedTotal,
    addOnTotal,
    selectedExtraBeds,
  ]);

  const discountableAmount = Math.max(0, calculateTotal - taxes);

  const displayedTotal = couponResult
    ? Number(couponResult.payable || 0) + taxes
    : calculateTotal;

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

  /* =========================================================
     BOOK NOW
  ========================================================= */

  const handleBookNow = () => {
    if (!valueDates[0] || !valueDates[1]) {
      setCalendarError(
        "Please select check-in and check-out dates before booking.",
      );

      return;
    }

    if (isResort && roomLimit <= 0) {
      setCalendarError("The selected room category is currently unavailable.");

      return;
    }

    if (isResort && currentRooms > roomLimit) {
      setCalendarError(
        `Only ${roomLimit} room${
          roomLimit === 1 ? "" : "s"
        } are currently available.`,
      );

      return;
    }

    if (isFarmhouse && guestCount < minGuests) {
      setCalendarError(`Minimum ${minGuests} guests are required.`);
      return;
    }

    if (isFarmhouse && maxGuests !== null && guestCount > maxGuests) {
      setCalendarError(`Maximum ${maxGuests} guests are allowed.`);
      return;
    }

    /* ROOM CAPACITY */

    if (isResort) {
      const maxAdults = Number(safeRoom.maxAdults ?? safeRoom.max_adults ?? 0);
      const maxChildren = Number(
        safeRoom.maxChildren ?? safeRoom.max_children ?? 0,
      );
      const maxExtraBeds = Number(
        safeRoom.maxExtraBeds ?? safeRoom.max_extra_beds ?? 0,
      );
      const extraBedAvailableForRoom = Boolean(
        safeRoom.extraBedAvailable ?? safeRoom.extra_bed_available,
      );
      const selectedBeds = Math.max(0, Number(selectedExtraBeds) || 0);
      const allowedExtraBedsForBooking = extraBedAvailableForRoom
        ? maxExtraBeds * currentRooms
        : 0;
      const adultExcess =
        maxAdults > 0
          ? Math.max(0, Number(guests.adults || 0) - maxAdults * currentRooms)
          : 0;
      const childExcess =
        maxChildren > 0
          ? Math.max(
              0,
              Number(guests.children || 0) - maxChildren * currentRooms,
            )
          : 0;
      const requiredExtraBeds = adultExcess + childExcess;

      if (selectedBeds > allowedExtraBedsForBooking) {
        setCalendarError(
          `Maximum ${allowedExtraBedsForBooking} extra bed${allowedExtraBedsForBooking === 1 ? "" : "s"} allowed for ${currentRooms} room${currentRooms === 1 ? "" : "s"}.`,
        );
        return;
      }

      if (requiredExtraBeds > selectedBeds) {
        if (!extraBedAvailableForRoom || allowedExtraBedsForBooking <= 0) {
          setCalendarError("Extra beds are not available for this room.");
        } else {
          setCalendarError(
            `Please select at least ${requiredExtraBeds} extra bed${requiredExtraBeds === 1 ? "" : "s"} for ${guestCount} guests.`,
          );
        }
        return;
      }
    }

    if (!safeRoom) {
      return;
    }
    if (
      Number(guests.children || 0) !== childAges.length ||
      childAges.some((age) => age === "" || age === null || age === undefined)
    ) {
      setCalendarError("Please select an age for every child.");
      return;
    }

    const citySlug = String(hotel.city || "")
      .toLowerCase()
      .replace(/\s+/g, "-");

    const areaSlug = String(hotel.area || "")
      .toLowerCase()
      .replace(/\s+/g, "-");

    const nameSlug =
      hotel.slug ||
      String(hotel.name || "")
        .toLowerCase()
        .replace(/\s+/g, "-");

    navigate(`/${citySlug}-${areaSlug}/${nameSlug}/booking`, {
      state: {
        hotel,
        selectedRoom: safeRoom,
        checkIn,
        checkOut,
        guests: {
          ...guests,
          rooms: isResort ? currentRooms : 1,
        },
        totalBeforeBankDiscount: calculateTotal,
        selectedAddons,
        extraBeds: Number(selectedExtraBeds || 0),
        childAges: (childAges || []).map(Number),
        couponResult,
      },
    });
  };

  /* =========================================================
     UI
  ========================================================= */

  return (
    <div className="relative z-50 mt-6 h-fit self-start lg:sticky lg:top-24 lg:mt-0">
      <div className="space-y-5 rounded-lg border border-gray-200 bg-white p-5 shadow-md">
        {/* ===================================================
            DATE PICKER
        =================================================== */}

        <div className="relative mb-4 flex flex-col text-gray-700">
          <div className="mb-1 flex items-center gap-x-2">
            <RxCalendar />

            <label className="text-xs font-medium">Check-in & Check-out</label>
          </div>

          <button
            type="button"
            ref={calendarButtonRef}
            onClick={(event) => {
              event.stopPropagation();

              setShowCalendar((prev) => !prev);
            }}
            className="
              flex
              w-full
              cursor-pointer
              items-center
              justify-between
              rounded-lg
              border
              border-gray-200
              bg-white
              px-4
              py-2.5
              text-sm
              font-medium
              text-[#20244c]
              shadow-sm
              transition
              hover:border-[#20244c]
            "
          >
            {valueDates[0] && valueDates[1]
              ? `${nice(valueDates[0])} — ${nice(valueDates[1])}`
              : "Select dates"}

            <IoIosArrowDown className={showCalendar ? "rotate-180" : ""} />
          </button>

          {showCalendar && (
            <>
              {isMobile && (
                <div
                  className="fixed inset-0 z-1500 bg-black/40"
                  onClick={() => setShowCalendar(false)}
                />
              )}

              <div
                ref={calendarRef}
                className={
                  isMobile
                    ? "fixed inset-0 z-1600 overflow-auto bg-white p-4 pt-20"
                    : "absolute right-0 top-[105%] z-1600 w-[650px] max-w-[90vw] rounded-2xl border border-gray-200 bg-white p-5 shadow-xl"
                }
              >
                <div className="flex flex-col justify-center gap-8 md:flex-row">
                  {(isMobile ? [weeks1] : [weeks1, weeks2]).map(
                    (weeks, index) => {
                      const month = index === 0 ? visibleMonth : month2;

                      const label = month.toLocaleString("en-US", {
                        month: "long",
                        year: "numeric",
                      });

                      return (
                        <div key={index} className="w-full sm:w-[320px]">
                          {/* MONTH HEADER */}
                          <div className="mb-3 flex items-center justify-between">
                            {index === 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setVisibleMonth(
                                    (current) =>
                                      new Date(
                                        current.getFullYear(),
                                        current.getMonth() - 1,
                                        1,
                                      ),
                                  )
                                }
                                className="rounded-full p-2 hover:bg-gray-100"
                              >
                                <MdOutlineArrowBackIos />
                              </button>
                            )}

                            <p className="flex-1 text-center text-md font-semibold text-gray-700">
                              {label}
                            </p>

                            {(isMobile || index === 1) && (
                              <button
                                type="button"
                                onClick={() =>
                                  setVisibleMonth(
                                    (current) =>
                                      new Date(
                                        current.getFullYear(),
                                        current.getMonth() + 1,
                                        1,
                                      ),
                                  )
                                }
                                className="rounded-full p-2 hover:bg-gray-100"
                              >
                                <MdOutlineArrowForwardIos />
                              </button>
                            )}
                          </div>

                          {/* DAYS HEADER */}

                          <div className="mb-2 grid grid-cols-7 text-[11px] text-gray-500">
                            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(
                              (day) => (
                                <div key={day} className="text-center">
                                  {day}
                                </div>
                              ),
                            )}
                          </div>

                          {/* DAYS */}

                          <div className="grid grid-cols-7 gap-1">
                            {weeks.map((week, weekIndex) =>
                              week.map((day, dayIndex) => (
                                <div
                                  key={`${index}-${weekIndex}-${dayIndex}`}
                                  className={dayClasses(day)}
                                  onClick={() => onDayClick(day)}
                                >
                                  {day?.getDate()}
                                </div>
                              )),
                            )}
                          </div>
                        </div>
                      );
                    },
                  )}
                </div>

                {/* CALENDAR FOOTER */}

                <div className="mt-4 flex items-center justify-between gap-4">
                  <div className="text-sm text-gray-600">
                    {calStart && calEnd
                      ? `Selected: ${nice(calStart)} → ${nice(calEnd)}`
                      : calStart
                        ? `Start: ${nice(calStart)}`
                        : "Pick start date"}
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCalStart(null);
                        setCalEnd(null);

                        setValueDates([null, null]);

                        setCheckIn("");
                        setCheckOut("");
                      }}
                      className="rounded-lg bg-gray-200 px-4 py-2 text-sm hover:bg-gray-300"
                    >
                      Reset
                    </button>

                    <button
                      type="button"
                      onClick={confirmCalendar}
                      className="rounded-lg bg-[#20244c] px-4 py-2 text-sm text-white"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* ===================================================
            RESORT ROOM
        =================================================== */}

        {isResort && (
          <>
            {/* ROOM CATEGORY */}

            <div className="relative z-100">
              <label className="mb-1 flex items-center gap-2 text-xs font-medium text-gray-600">
                <FaBed />
                Room Category
              </label>

              <CustomSelect
                value={selectedRoom?.name || ""}
                placeholder="Select room"
                options={roomOptions}
                onChange={(value) => {
                  const selected = roomOptions.find(
                    (option) => option.value === value,
                  );

                  if (selected) {
                    setSelectedRoom(selected.roomData);
                  }
                }}
                variant="fluid"
              />
            </div>

            {/* ROOM COUNT */}

            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-medium text-gray-600">
                  Number of Rooms
                </label>

                <span className="text-[11px] font-semibold text-[#20244c]">
                  {roomLimit > 0
                    ? `${roomLimit} available`
                    : "No rooms available"}
                </span>
              </div>

              <div
                className="
                  flex
                  w-full
                  items-center
                  justify-between
                  rounded-lg
                  border
                  border-gray-200
                  bg-white
                  px-4
                  py-1.5
                  text-sm
                  font-medium
                  text-[#20244c]
                  shadow-sm
                "
              >
                <span>
                  {currentRooms} Room
                  {currentRooms > 1 ? "s" : ""}
                </span>

                <div className="flex items-center gap-3">
                  {/* MINUS */}

                  <button
                    type="button"
                    disabled={!canDecreaseRooms}
                    onClick={() => {
                      if (!canDecreaseRooms) {
                        return;
                      }

                      setGuests((prev) => ({
                        ...prev,

                        rooms: Math.max(1, Number(prev.rooms || 1) - 1),
                      }));
                    }}
                    className={
                      canDecreaseRooms
                        ? "cursor-pointer text-[#20244c] hover:text-gray-500"
                        : "cursor-not-allowed text-gray-300"
                    }
                  >
                    <CiCircleMinus className="text-3xl" />
                  </button>

                  <span className="min-w-5 text-center font-semibold">
                    {currentRooms}
                  </span>

                  {/* PLUS */}

                  <button
                    type="button"
                    disabled={!canIncreaseRooms}
                    onClick={() => {
                      if (!canIncreaseRooms) {
                        return;
                      }

                      setGuests((prev) => ({
                        ...prev,

                        rooms: Math.min(
                          roomLimit,

                          Number(prev.rooms || 1) + 1,
                        ),
                      }));
                    }}
                    className={
                      canIncreaseRooms
                        ? "cursor-pointer text-[#20244c] hover:text-gray-500"
                        : "cursor-not-allowed text-gray-300"
                    }
                  >
                    <CiCirclePlus className="text-3xl" />
                  </button>
                </div>
              </div>

              {roomLimit > 0 && currentRooms >= roomLimit && (
                <p className="mt-1 text-[11px] font-medium text-orange-600">
                  Maximum available room limit reached.
                </p>
              )}
            </div>

            {/* EXTRA BED SELECTION */}
            {extraBedAvailable && allowedExtraBeds > 0 && (
              <div className="mt-4 rounded-xl border border-[#078BDA]/20 bg-[#EAF5FD]/50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#20244c]">
                      Extra Bed
                    </p>
                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      ₹{money(extraBedPrice)} per bed / night
                    </p>
                    <p className="mt-1 text-[11px] text-gray-500">
                      Up to {allowedExtraBeds} bed{allowedExtraBeds === 1 ? "" : "s"} for {currentRooms} room{currentRooms === 1 ? "" : "s"}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3 rounded-lg border border-gray-200 bg-white px-3 py-1.5">
                    <button
                      type="button"
                      aria-label="Remove one extra bed"
                      disabled={selectedBedCount <= 0}
                      onClick={() =>
                        typeof setSelectedExtraBeds === "function" &&
                        setSelectedExtraBeds(Math.max(0, selectedBedCount - 1))
                      }
                      className="text-[#20244c] disabled:cursor-not-allowed disabled:text-gray-300"
                    >
                      <CiCircleMinus className="text-2xl" />
                    </button>
                    <span className="min-w-5 text-center text-sm font-semibold text-[#20244c]">
                      {selectedBedCount}
                    </span>
                    <button
                      type="button"
                      aria-label="Add one extra bed"
                      disabled={selectedBedCount >= allowedExtraBeds}
                      onClick={() =>
                        typeof setSelectedExtraBeds === "function" &&
                        setSelectedExtraBeds(Math.min(allowedExtraBeds, selectedBedCount + 1))
                      }
                      className="text-[#20244c] disabled:cursor-not-allowed disabled:text-gray-300"
                    >
                      <CiCirclePlus className="text-2xl" />
                    </button>
                  </div>
                </div>
                {extraBedPrice <= 0 && (
                  <p className="mt-2 text-xs text-amber-700">
                    The room price for an extra bed has not been configured.
                  </p>
                )}
              </div>
            )}
          </>
        )}

        {/* ===================================================
    GUEST DETAILS
=================================================== */}

        {propertyType !== "function_hall" ? (
          <div className="rounded-xl border border-gray-100 shadow-md p-2">
            <div className="mb-2">
              <p className="font-semibold text-[#003566]">Guest Details</p>

              {/* <p className="mt-1 text-[11px] text-gray-500">
                Select total number of guests
              </p> */}
            </div>
            <div className="space-y-4 px-2 text-sm text-[#003566]">
              <div className="flex items-center justify-between">
                <span>Adults</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={Number(guests.adults || 1) <= 1}
                    onClick={() => {
                      if (isFarmhouse && guestCount <= minGuests) return;
                      setGuests((prev) => ({
                        ...prev,
                        adults: Math.max(1, Number(prev.adults || 1) - 1),
                      }));
                    }}
                    className="disabled:text-gray-300"
                  >
                    <CiCircleMinus className="text-3xl" />
                  </button>

                  <span className="min-w-5 text-center font-semibold">
                    {Number(guests.adults || 1)}
                  </span>

                  <button
                    type="button"
                    disabled={maxGuests !== null && guestCount >= maxGuests}
                    onClick={() =>
                      setGuests((prev) => ({
                        ...prev,
                        adults: Number(prev.adults || 1) + 1,
                      }))
                    }
                    className="disabled:text-gray-300"
                  >
                    <CiCirclePlus className="text-3xl" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span>Children</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={Number(guests.children || 0) <= 0}
                    onClick={() => {
                      setGuests((prev) => ({
                        ...prev,
                        children: Math.max(0, Number(prev.children || 0) - 1),
                      }));
                      setChildAges((prev) =>
                        Array.isArray(prev) ? prev.slice(0, -1) : [],
                      );
                    }}
                    className="disabled:text-gray-300"
                  >
                    <CiCircleMinus className="text-3xl" />
                  </button>

                  <span className="min-w-5 text-center font-semibold">
                    {Number(guests.children || 0)}
                  </span>

                  <button
                    type="button"
                    disabled={maxGuests !== null && guestCount >= maxGuests}
                    onClick={() => {
                      setGuests((prev) => ({
                        ...prev,
                        children: Number(prev.children || 0) + 1,
                      }));
                      setChildAges((prev) => [
                        ...(Array.isArray(prev) ? prev : []),
                        "",
                      ]);
                    }}
                    className="disabled:text-gray-300"
                  >
                    <CiCirclePlus className="text-3xl" />
                  </button>
                </div>
              </div>

              {Array.from(
                { length: Number(guests.children || 0) },
                (_, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between gap-3"
                  >
                    <label>Child {index + 1} age</label>
                    <select
                      value={childAges[index] ?? ""}
                      onChange={(event) => {
                        const age = event.target.value;
                        setChildAges((prev) => {
                          const ages = Array.isArray(prev) ? [...prev] : [];
                          ages[index] = age;
                          return ages;
                        });
                      }}
                      className="rounded-lg border border-gray-200 bg-white px-3 py-2"
                    >
                      <option value="">Select age</option>
                      {Array.from({ length: 18 }, (_, age) => (
                        <option key={age} value={age}>
                          {age} years
                        </option>
                      ))}
                    </select>
                  </div>
                ),
              )}
            </div>
            {/* GUEST INFORMATION */}
            {isFarmhouse && (
              <div className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-500">Minimum guests</span>
                  <span className="font-semibold text-[#20244c]">
                    {minGuests}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">Maximum guests</span>
                  <span className="font-semibold text-[#20244c]">
                    {maxGuests ?? "-"}
                  </span>
                </div>

                {extraGuestPrice > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Extra guest price</span>
                    <span className="font-semibold text-[#20244c]">
                      ₹{money(extraGuestPrice)} / extra guest
                    </span>
                  </div>
                )}

                {extraGuestCount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Extra guests selected</span>
                    <span className="font-semibold text-orange-600">
                      {extraGuestCount}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-lg border border-blue-100 bg-blue-50 p-3 text-xs text-[#20244c]">
            Maximum capacity: {hotel.maxCapacity || "Not configured"} guests
          </div>
        )}
        {propertyType !== "function_hall" && addons.length > 0 && (
          <PropertyAddOns
            addons={addons}
            selectedAddons={selectedAddons}
            setSelectedAddons={setSelectedAddons}
            guestCount={guestCount}
          />
        )}
        <div className="mt-3 rounded-lg border border-gray-200 p-4">
          <h3 className="mb-3  font-semibold text-[#003566]">Coupon</h3>
          <div className="flex gap-2">
            <input
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="Enter coupon code"
              className="min-w-0 flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[#003566]"
            />
            <button
              type="button"
              onClick={applyCoupon}
              className="rounded-lg bg-[#003566] px-4 py-2 text-sm font-semibold text-white"
            >
              Apply
            </button>
          </div>

          {couponResult && (
            <p className="mt-2 text-sm text-green-600">
              Coupon {couponResult.code} applied. Discount ₹
              {Number(couponResult.discount || 0).toLocaleString("en-IN")}
            </p>
          )}

          {couponError && (
            <p className="mt-2 text-sm text-red-600">{couponError}</p>
          )}
        </div>

        {/* ===================================================
            PRICE SUMMARY
        =================================================== */}

        <div className="mt-3 space-y-2 text-sm font-semibold text-gray-900">
          <div className="flex justify-between">
            <span>{isResort ? "Room Price" : "Stay Price"}</span>

            <span>₹{money(roomPrice)}</span>
          </div>

          {taxes > 0 && (
            <div className="flex justify-between">
              <span>Taxes</span>

              <span>₹{money(taxes)}</span>
            </div>
          )}
          {extraGuestTotal > 0 && (
            <div className="flex justify-between gap-3">
              <span>
                Extra Guests
                <span className="ml-1 text-xs font-normal text-gray-400">
                  ({extraGuestCount} × ₹{money(extraGuestPrice)})
                </span>
              </span>

              <span>₹{money(extraGuestTotal)}</span>
            </div>
          )}

          {isResort && Number(selectedExtraBeds) > 0 && (
            <div className="flex justify-between gap-3">
              <span>
                Extra Beds
                <span className="ml-1 text-xs font-normal text-gray-400">
                  ({selectedExtraBeds} × ₹{money(extraBedPrice)} × {validNights}{" "}
                  night{validNights === 1 ? "" : "s"})
                </span>
              </span>
              <span>₹{money(extraBedTotal)}</span>
            </div>
          )}

          {/* ADD-ONS */}
          {selectedAddons.length > 0 && (
            <div className="space-y-2 border-t border-gray-100 pt-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Add-ons
              </p>

              {selectedAddons.map((item) => {
                const quantity = item.addon?.per_person
                  ? Math.max(1, guestCount)
                  : Math.max(1, Number(item.quantity) || 1);

                const itemTotal = Number(item.addon?.price || 0) * quantity;

                return (
                  <div
                    key={item.addon.id}
                    className="flex justify-between gap-3 text-sm font-normal"
                  >
                    <span className="text-gray-600">
                      {item.addon.name}

                      <span className="ml-1 text-xs text-gray-400">
                        × {quantity}
                      </span>
                    </span>

                    <span className="font-medium text-gray-800">
                      ₹{money(itemTotal)}
                    </span>
                  </div>
                );
              })}

              <div className="flex justify-between font-semibold">
                <span>Add-ons Total</span>

                <span className="text-[#20244c]">₹{money(addOnTotal)}</span>
              </div>
            </div>
          )}

          <hr />

          {couponResult && (
            <div className="flex justify-between text-sm font-medium text-green-600">
              <span>Coupon Discount</span>
              <span>-₹{money(couponResult.discount)}</span>
            </div>
          )}

          <div className="flex justify-between text-lg font-bold text-[#20244c]">
            <span>Estimated Total</span>
            <span>₹{money(displayedTotal)}</span>
          </div>
        </div>

        {/* ===================================================
            BOOK NOW
        =================================================== */}

        <button
          type="button"
          onClick={handleBookNow}
          className="mt-3 w-full rounded-lg bg-[#20244c] py-3 font-semibold text-white hover:bg-[#078BDA]"
        >
          Book Now
        </button>
      </div>

      {/* =====================================================
          ERROR POPUP
      ===================================================== */}

      <Popup isOpen={!!calendarError} onClose={() => setCalendarError("")}>
        <div className="px-2 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
            <span className="text-3xl text-red-500">⚠️</span>
          </div>

          <h2 className="mb-1 text-xl font-semibold text-gray-800">
            Booking Update Required
          </h2>

          <p className="mb-5 text-sm text-gray-600">{calendarError}</p>

          <button
            type="button"
            onClick={() => setCalendarError("")}
            className="w-full rounded-xl bg-[#20244c] px-6 py-2.5 font-medium text-white duration-300 hover:bg-blue-900"
          >
            OK
          </button>
        </div>
      </Popup>
    </div>
  );
}
