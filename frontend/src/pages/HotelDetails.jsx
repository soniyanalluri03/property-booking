import { useEffect, useMemo, useState } from "react";

import { useLocation, useNavigate, useParams } from "react-router-dom";

import { addDays, format, parseISO } from "date-fns";

import { IoArrowBack } from "react-icons/io5";
import { RiShareForwardFill } from "react-icons/ri";

import HotelGallery from "../components/hotelDetails/HotelGallery";
import HotelAbout from "../components/hotelDetails/HotelAbout";
import HotelAmenities from "../components/hotelDetails/HotelAmenities";
import HotelAreaInfo from "../components/hotelDetails/HotelAreaInfo";
import HotelHouseRules from "../components/hotelDetails/HotelHouseRules";
import HotelRoomSelector from "../components/hotelDetails/HotelRoomSelector";
import HotelRatings from "../components/hotelDetails/HotelRatings";
import HotelReviews from "../components/hotelDetails/HotelReviews";
import BookingSidebar from "../components/hotelDetails/BookingSidebar";
import SimilarHotels from "../components/hotelDetails/SimilarHotels";
import HotelLocation from "../components/hotelDetails/HotelLocation";

import {
  getApiError,
  getProperties,
  getPropertyAddOns,
  getPropertyBySlug,
  getPropertyReviews,
} from "../api";

import { getInventory } from "../api/inventory.api";

import {
  adaptProperties,
  adaptProperty,
  adaptReview,
} from "../adapters/propertyAdapter";
import Loader from "../components/Loader";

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

  if (Array.isArray(room?.rooms)) {
    return room.rooms.filter((item) => !item.isBooked).length;
  }

  return 0;
};

/* =========================================================
   ADD-ON LIMIT
========================================================= */

const getAddonLimit = (addon) => {
  const value =
    addon?.max_quantity ??
    addon?.maxQuantity ??
    addon?.quantity_limit ??
    addon?.quantityLimit ??
    addon?.limit;

  if (value === undefined || value === null) {
    return 1;
  }

  const number = Number(value);

  if (!Number.isFinite(number)) {
    return 1;
  }

  return Math.max(0, Math.floor(number));
};

export default function HotelDetails() {
  const location = useLocation();
  const navigate = useNavigate();

  const { name } = useParams();

  /* =========================================================
     PROPERTY STATE
  ========================================================= */

  const [hotel, setHotel] = useState(location.state?.hotel || null);

  const [loading, setLoading] = useState(!location.state?.hotel);

  const [error, setError] = useState("");

  /* =========================================================
     OTHER DATA
  ========================================================= */

  const [reviews, setReviews] = useState([]);

  const [similarHotels, setSimilarHotels] = useState([]);

  const [addons, setAddons] = useState([]);

  const [selectedAddons, setSelectedAddons] = useState([]);

  /* =========================================================
     BOOKING STATE
  ========================================================= */

  const [checkIn, setCheckIn] = useState(location.state?.fromDate || "");

  const [checkOut, setCheckOut] = useState(location.state?.toDate || "");

  const [selectedRoom, setSelectedRoom] = useState(null);
  const [selectedExtraBeds, setSelectedExtraBeds] = useState(0);

  const [guests, setGuests] = useState({
    adults: location.state?.adults || 2,

    children: location.state?.children || 0,

    rooms: location.state?.rooms || 1,
  });

  const [childAges, setChildAges] = useState(location.state?.childAges || []);

  /* =========================================================
     INVENTORY STATE
  ========================================================= */

  const [roomAvailability, setRoomAvailability] = useState({});
  const [roomStayPrices, setRoomStayPrices] = useState({});

  const [inventoryLoading, setInventoryLoading] = useState(false);

  const [inventoryError, setInventoryError] = useState("");

  /* =========================================================
     LOAD PROPERTY
  ========================================================= */

  useEffect(() => {
    let cancelled = false;

    async function loadProperty() {
      try {
        setLoading(true);
        setError("");

        const raw = adaptProperty(await getPropertyBySlug(name));

        if (cancelled) {
          return;
        }

        setHotel(raw);

        console.log("PROPERTY EXTRA GUEST DATA:", {
          minGuests: raw.minGuests,
          maxGuests: raw.maxGuests,
          extraGuestPrice: raw.extraGuestPrice,
          backendExtraGuestPrice: raw.extra_guest_price,
        });

        const [reviewData, addonData, similarData] = await Promise.all([
          getPropertyReviews(raw.id).catch(() => []),

          raw.propertyType === "function_hall"
            ? Promise.resolve([])
            : getPropertyAddOns(raw.id).catch(() => []),

          getProperties({
            city: raw.city,
            status: "active",
            size: 10,
          }).catch(() => ({
            items: [],
          })),
        ]);

        if (cancelled) {
          return;
        }

        setReviews((reviewData || []).map(adaptReview));

        setAddons((addonData || []).filter((item) => item.is_active !== false));

        setSimilarHotels(
          adaptProperties(similarData?.items || []).filter(
            (item) => item.id !== raw.id,
          ),
        );
      } catch (err) {
        if (!cancelled) {
          setError(getApiError(err, "Property not found"));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProperty();

    return () => {
      cancelled = true;
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name]);

  /* =========================================================
     DEFAULT ROOM
  ========================================================= */

  useEffect(() => {
    if (!hotel) {
      return;
    }

    setSelectedAddons([]);

    if (hotel.propertyType === "resort" && hotel.roomTypes?.length) {
      const availableRooms = hotel.roomTypes.filter(
        (room) => getRoomLimit(room) > 0,
      );

      const source =
        availableRooms.length > 0 ? availableRooms : hotel.roomTypes;

      const cheapest = [...source].sort(
        (a, b) => Number(a.price || 0) - Number(b.price || 0),
      )[0];

      setSelectedRoom(cheapest);

      const roomLimit = getRoomLimit(cheapest);

      setGuests((prev) => ({
        ...prev,

        rooms:
          roomLimit > 0
            ? Math.min(Math.max(1, Number(prev.rooms) || 1), roomLimit)
            : 1,
      }));
    } else {
      setSelectedRoom({
        id: null,

        name:
          hotel.propertyType === "farmhouse"
            ? "Entire Farmhouse"
            : "Function Hall",

        price: Number(hotel.basePrice || hotel.price || 0),

        originalPrice: Number(hotel.basePrice || hotel.price || 0),

        taxes: 0,

        image:
          Object.values(hotel.imagesByCategory || {}).flat()?.[0]?.url ||
          "/images/h1room.jpeg",
      });

      setGuests((prev) => ({
        ...prev,
        rooms: 1,
      }));
    }
  }, [hotel]);

  /* =========================================================
     DATE-SPECIFIC ROOM AVAILABILITY
  ========================================================= */

  useEffect(() => {
    let cancelled = false;

    async function loadRoomAvailability() {
      if (
        hotel?.propertyType !== "resort" ||
        !checkIn ||
        !checkOut ||
        !hotel?.roomTypes?.length
      ) {
        setRoomAvailability({});
        setInventoryLoading(false);
        setInventoryError("");

        return;
      }

      const startDate = parseISO(checkIn);

      const checkoutDate = parseISO(checkOut);

      if (
        Number.isNaN(startDate.getTime()) ||
        Number.isNaN(checkoutDate.getTime()) ||
        checkoutDate <= startDate
      ) {
        setRoomAvailability({});
        setInventoryLoading(false);

        return;
      }

      /*
        Booking dates:

        Check-in  = included
        Check-out = excluded
      */

      const stayDates = [];

      for (
        let current = startDate;
        current < checkoutDate;
        current = addDays(current, 1)
      ) {
        stayDates.push(format(current, "yyyy-MM-dd"));
      }

      if (!stayDates.length) {
        setRoomAvailability({});
        setInventoryLoading(false);

        return;
      }

      const lastStayDate = stayDates[stayDates.length - 1];

      try {
        setInventoryLoading(true);
        setInventoryError("");

        const results = await Promise.all(
          hotel.roomTypes.map(async (room) => {
            const inventory = await getInventory(room.id, {
              start: checkIn,

              end: lastStayDate,
            });

            const inventoryByDate = new Map(
              (inventory || []).map((item) => [item.date, item]),
            );

            const totalRooms = Math.max(
              0,
              Number(room.totalRooms ?? room.total_rooms ?? 0) || 0,
            );

            const dailyAvailability = stayDates.map((dateValue) => {
              const row = inventoryByDate.get(dateValue);

              /*
                        No inventory row:
                        no booking or block
                        exists for this date.

                        Therefore all rooms
                        are available.
                      */

              if (!row) {
                return totalRooms;
              }

              if (row.closed) {
                return 0;
              }

              const effective =
                row.effective_available_rooms ?? row.effectiveAvailableRooms;

              if (effective !== undefined && effective !== null) {
                return Math.max(0, Number(effective) || 0);
              }

              const available = Number(row.available_rooms ?? totalRooms) || 0;

              const blocked = Number(row.blocked_rooms ?? 0) || 0;

              return Math.max(available - blocked, 0);
            });

            const minimumAvailable = dailyAvailability.length
              ? Math.min(...dailyAvailability)
              : totalRooms;

            const stayPrice = stayDates.reduce((sum, dateValue) => {
              const row = inventoryByDate.get(dateValue);
              const dailyPrice =
                row?.price !== undefined && row?.price !== null
                  ? Number(row.price)
                  : Number(room.price || 0);
              return sum + dailyPrice;
            }, 0);

            return {
              roomId: room.id,
              minimumAvailable,
              stayPrice,
            };
          }),
        );

        if (cancelled) {
          return;
        }

        setRoomAvailability(
          Object.fromEntries(
            results.map((item) => [item.roomId, item.minimumAvailable]),
          ),
        );
        setRoomStayPrices(
          Object.fromEntries(
            results.map((item) => [item.roomId, item.stayPrice]),
          ),
        );
      } catch (err) {
        console.error("Room inventory loading failed:", err);

        if (!cancelled) {
          setRoomAvailability({});

          setInventoryError(
            "Unable to check room availability for the selected dates.",
          );
        }
      } finally {
        if (!cancelled) {
          setInventoryLoading(false);
        }
      }
    }

    loadRoomAvailability();

    return () => {
      cancelled = true;
    };
  }, [hotel?.propertyType, hotel?.roomTypes, checkIn, checkOut]);

  /* =========================================================
     ROOM TYPES WITH DATE AVAILABILITY
  ========================================================= */

  const roomTypesWithAvailability = useMemo(() => {
    if (hotel?.propertyType !== "resort") {
      return hotel?.roomTypes || [];
    }

    return (hotel?.roomTypes || []).map((room) => {
      const availability = roomAvailability[room.id];

      if (availability === undefined) {
        return room;
      }

      return {
        ...room,
        effective_available_rooms: availability,
        effectiveAvailableRooms: availability,
        stayPrice: roomStayPrices[room.id],
      };
    });
  }, [hotel?.propertyType, hotel?.roomTypes, roomAvailability, roomStayPrices]);

  /* =========================================================
     SELECTED ROOM WITH AVAILABILITY
  ========================================================= */

  const selectedRoomWithAvailability = useMemo(() => {
    if (!selectedRoom) {
      return null;
    }

    if (hotel?.propertyType !== "resort") {
      return selectedRoom;
    }

    const matchedRoom = roomTypesWithAvailability.find(
      (room) => room.id === selectedRoom.id,
    );

    return matchedRoom || selectedRoom;
  }, [selectedRoom, hotel?.propertyType, roomTypesWithAvailability]);

  /* =========================================================
     HOTEL WITH DATE AVAILABILITY
  ========================================================= */

  const hotelWithAvailability = useMemo(() => {
    if (!hotel) {
      return null;
    }

    if (hotel.propertyType !== "resort") {
      return hotel;
    }

    return {
      ...hotel,

      roomTypes: roomTypesWithAvailability,
    };
  }, [hotel, roomTypesWithAvailability]);

  /* =========================================================
     KEEP ROOM COUNT INSIDE AVAILABLE LIMIT
  ========================================================= */

  useEffect(() => {
    if (hotel?.propertyType !== "resort" || !selectedRoomWithAvailability) {
      return;
    }

    const roomLimit = getRoomLimit(selectedRoomWithAvailability);

    if (roomLimit <= 0) {
      setGuests((prev) => ({
        ...prev,
        rooms: 1,
      }));
      return;
    }

    setGuests((prev) => {
      const currentRooms = Math.max(1, Number(prev.rooms) || 1);
      const nextRooms = Math.min(currentRooms, roomLimit);

      if (currentRooms === nextRooms) {
        return prev;
      }

      return {
        ...prev,
        rooms: nextRooms,
      };
    });
  }, [hotel?.propertyType, selectedRoomWithAvailability]);
  useEffect(() => {
    const maxExtraBeds = Number(
      selectedRoomWithAvailability?.maxExtraBeds ??
        selectedRoomWithAvailability?.max_extra_beds ??
        0,
    );
    const extraBedAvailable = Boolean(
      selectedRoomWithAvailability?.extraBedAvailable ??
      selectedRoomWithAvailability?.extra_bed_available,
    );
    const maxAllowed =
      hotel?.propertyType === "resort" && extraBedAvailable
        ? maxExtraBeds * Math.max(1, Number(guests.rooms) || 1)
        : 0;
    setSelectedExtraBeds((prev) =>
      Math.min(Math.max(0, Number(prev) || 0), maxAllowed),
    );
  }, [hotel?.propertyType, selectedRoomWithAvailability, guests.rooms]);

  /* =========================================================
     AUTO CHANGE ROOM IF SELECTED ROOM IS UNAVAILABLE
  ========================================================= */

  useEffect(() => {
    if (
      hotel?.propertyType !== "resort" ||
      !checkIn ||
      !checkOut ||
      inventoryLoading ||
      !selectedRoomWithAvailability
    ) {
      return;
    }

    const selectedLimit = getRoomLimit(selectedRoomWithAvailability);

    if (selectedLimit > 0) {
      return;
    }

    const nextRoom = roomTypesWithAvailability
      .filter((room) => getRoomLimit(room) > 0)
      .sort((a, b) => Number(a.price || 0) - Number(b.price || 0))[0];

    if (nextRoom && nextRoom.id !== selectedRoom?.id) {
      setSelectedRoom(nextRoom);
    }
  }, [
    hotel?.propertyType,
    checkIn,
    checkOut,
    inventoryLoading,
    selectedRoom,
    selectedRoomWithAvailability,
    roomTypesWithAvailability,
  ]);

  /* =========================================================
     KEEP ADD-ON QUANTITY INSIDE LIMIT
  ========================================================= */

  useEffect(() => {
    setSelectedAddons((prev) =>
      prev.map((item) => {
        if (item.addon?.per_person) {
          return item;
        }

        const maxQuantity = getAddonLimit(item.addon);

        const currentQuantity = Math.max(1, Number(item.quantity) || 1);

        const quantity = Math.min(currentQuantity, Math.max(1, maxQuantity));

        if (quantity === currentQuantity) {
          return item;
        }

        return {
          ...item,
          quantity,
        };
      }),
    );
  }, [addons]);

  /* =========================================================
     TOTAL
  ========================================================= */

  const calculateTotal = useMemo(() => {
    if (!hotel || !selectedRoomWithAvailability) {
      return 0;
    }

    const nights =
      checkIn && checkOut
        ? (new Date(checkOut) - new Date(checkIn)) / 86400000
        : 1;

    const validNights = nights > 0 ? nights : 1;

    const roomMultiplier =
      hotel.propertyType === "resort"
        ? Math.max(1, Number(guests.rooms) || 1)
        : 1;

    const stay =
      (Number(selectedRoomWithAvailability.price || 0) +
        Number(selectedRoomWithAvailability.taxes || 0)) *
      validNights *
      roomMultiplier;

    const guestCount =
      Number(guests.adults || 0) + Number(guests.children || 0);

    const minGuests =
      hotel.propertyType === "farmhouse"
        ? Math.max(1, Number(hotel.minGuests ?? hotel.min_guests ?? 1) || 1)
        : 1;

    const extraGuestPrice =
      hotel.propertyType === "farmhouse"
        ? Math.max(
            0,
            Number(hotel.extraGuestPrice ?? hotel.extra_guest_price ?? 0) || 0,
          )
        : 0;

    const extraGuestCount =
      hotel.propertyType === "farmhouse"
        ? Math.max(0, guestCount - minGuests)
        : 0;

    const extraGuestTotal = extraGuestCount * extraGuestPrice;

    const maxAdults = Number(
      selectedRoomWithAvailability.maxAdults ??
        selectedRoomWithAvailability.max_adults ??
        0,
    );

    const maxChildren = Number(
      selectedRoomWithAvailability.maxChildren ??
        selectedRoomWithAvailability.max_children ??
        0,
    );

    const maxExtraBeds = Number(
      selectedRoomWithAvailability.maxExtraBeds ??
        selectedRoomWithAvailability.max_extra_beds ??
        0,
    );

    const currentRooms =
      hotel.propertyType === "resort"
        ? Math.max(1, Number(guests.rooms) || 1)
        : 1;

    const adultExcess =
      hotel.propertyType === "resort"
        ? Math.max(0, Number(guests.adults || 0) - maxAdults * currentRooms)
        : 0;

    const childExcess =
      hotel.propertyType === "resort"
        ? Math.max(0, Number(guests.children || 0) - maxChildren * currentRooms)
        : 0;

    const requiredExtraBeds = adultExcess + childExcess;

    const extraBedPrice = Number(
      selectedRoomWithAvailability.extraBedPrice ??
        selectedRoomWithAvailability.extra_bed_price ??
        0,
    );

    const extraBedTotal =
      hotel.propertyType === "resort"
        ? Number(selectedExtraBeds || 0) * extraBedPrice * validNights
        : 0;

    const addOnTotal = selectedAddons.reduce((sum, item) => {
      const quantity = item.addon?.per_person
        ? Math.max(1, guestCount)
        : Math.min(
            Math.max(1, Number(item.quantity) || 1),

            Math.max(1, getAddonLimit(item.addon)),
          );

      return sum + Number(item.addon?.price || 0) * quantity;
    }, 0);

    return stay + extraGuestTotal + extraBedTotal + addOnTotal;
  }, [
    hotel,
    selectedRoomWithAvailability,
    checkIn,
    checkOut,
    guests.rooms,
    guests.adults,
    guests.children,
    selectedAddons,
    selectedExtraBeds,
  ]);

  /* =========================================================
     LOADING
  ========================================================= */

  if (loading) {
    return <Loader text="Loading Hotel details..." />;
  }

  /* =========================================================
     ERROR
  ========================================================= */

  if (!hotel || error) {
    return (
      <div className="flex h-screen items-center justify-center text-lg text-red-600">
        {error || "Property not found"}
      </div>
    );
  }

  /* =========================================================
     SHARE
  ========================================================= */

  const handleShare = async () => {
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({
          title: hotel.name,

          text: `Check out ${hotel.name} on stayluxe`,

          url,
        });
      } else {
        await navigator.clipboard.writeText(url);

        alert("Link copied to clipboard!");
      }
    } catch (err) {
      console.error("Share cancelled", err);
    }
  };

  /* =========================================================
     TOTAL GUESTS
  ========================================================= */

  const guestCount = Number(guests.adults || 0) + Number(guests.children || 0);

  /* =========================================================
     UI
  ========================================================= */

  return (
    <div className="flex justify-center">
      <div className="mt-20 w-full px-4 xl:w-3/4 xl:px-0 2xl:w-2/3">
        {/* HEADER */}

        <div className="my-3 flex flex-row items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex cursor-pointer items-center gap-2 text-[#0A1C4F] duration-300 hover:text-orange-500"
          >
            <IoArrowBack size={20} />
            Back
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="flex cursor-pointer items-center gap-1 text-[#0A1C4F] duration-300 hover:text-orange-500"
          >
            <RiShareForwardFill className="text-lg" />

            <span className="text-md">Share</span>
          </button>
        </div>

        {/* GALLERY */}

        <HotelGallery imagesByCategory={hotel.imagesByCategory || {}} />

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* =================================================
              LEFT SIDE
          ================================================= */}

          <div className="space-y-6 lg:col-span-2">
            <HotelAbout hotel={hotel} />

            {/* PROPERTY INFORMATION */}

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-gray-200 bg-white p-4 shadow">
                <p className="text-xs uppercase text-gray-500">Property type</p>

                <p className="font-semibold text-[#20244c]">{hotel.type}</p>
              </div>

              {hotel.propertyType !== "function_hall" && (
                <div className="rounded-xl border border-gray-200 bg-white p-4 shadow">
                  <p className="text-xs uppercase text-gray-500">
                    Guest limits
                  </p>

                  <p className="font-semibold text-[#20244c]">
                    {hotel.minGuests || "-"} to {hotel.maxGuests || "-"}
                  </p>
                </div>
              )}

              {hotel.propertyType === "function_hall" && (
                <div className="rounded-xl border bg-white p-4">
                  <p className="text-xs uppercase text-gray-500">
                    Maximum capacity
                  </p>

                  <p className="font-semibold text-[#20244c]">
                    {hotel.maxCapacity || "-"} guests
                  </p>
                </div>
              )}
            </div>

            <HotelAmenities amenities={hotel.amenities || []} />
            <HotelAreaInfo areaInfo={hotel.areaInfo || {}} />
            <HotelHouseRules houseRules={hotel.houseRules || {}} />

            {/* PROPERTY FEATURES FROM ADMIN SETTINGS */}
            {(hotel.freeCancellation ||
              hotel.payAtProperty ||
              hotel.petsAllowed) && (
              <div className="flex flex-wrap gap-3">
                {/* {hotel.isFeatured && (
                  <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-700">
                    Featured Property
                  </span>
                )} */}

                {hotel.freeCancellation && (
                  <span className="inline-flex items-center rounded-full border border-orange-300 bg-orange-50 px-4 py-2 text-sm font-medium text-orange-600">
                    Free Cancellation
                  </span>
                )}

                {hotel.payAtProperty && (
                  <span className="inline-flex items-center rounded-full border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-[#20244c]">
                    Pay at Property
                  </span>
                )}

                {hotel.petsAllowed && (
                  <span className="inline-flex items-center rounded-full border border-green-300 bg-green-50 px-4 py-2 text-sm font-medium text-green-700">
                    Pets Allowed
                  </span>
                )}
              </div>
            )}

            {/* =================================================
                RESORT ROOMS
            ================================================= */}
            {hotel.propertyType === "resort" && (
              <>
                {inventoryLoading && (
                  <p className="text-sm font-medium text-[#20244c]">
                    Checking room availability for selected dates...
                  </p>
                )}

                {inventoryError && (
                  <p className="text-sm font-medium text-red-600">
                    {inventoryError}
                  </p>
                )}

                <HotelRoomSelector
                  roomTypes={roomTypesWithAvailability}
                  selectedRoom={selectedRoomWithAvailability}
                  setSelectedRoom={setSelectedRoom}
                  mealOptions={hotel.mealOptions || []}
                  guests={guests}
                  imagesByCategory={hotel.imagesByCategory}
                  selectedExtraBeds={selectedExtraBeds}
                  setSelectedExtraBeds={setSelectedExtraBeds}
                />
              </>
            )}
            {/* =================================================
                ADD-ONS
            ================================================= */}

            <HotelLocation embedUrl={hotel.location?.locationEmbedUrl} />

            <HotelRatings reviews={reviews} />

            <HotelReviews reviews={reviews} />
          </div>

          {/* =================================================
              RIGHT SIDEBAR
          ================================================= */}

          <BookingSidebar
            hotel={hotelWithAvailability}
            selectedRoom={selectedRoomWithAvailability}
            setSelectedRoom={setSelectedRoom}
            checkIn={checkIn}
            setCheckIn={setCheckIn}
            checkOut={checkOut}
            setCheckOut={setCheckOut}
            guests={guests}
            setGuests={setGuests}
            childAges={childAges}
            setChildAges={setChildAges}
            calculateTotal={calculateTotal}
            navigate={navigate}
            addons={addons}
            selectedAddons={selectedAddons}
            setSelectedAddons={setSelectedAddons}
            selectedExtraBeds={selectedExtraBeds}
            setSelectedExtraBeds={setSelectedExtraBeds}
          />
        </div>

        {/* SIMILAR HOTELS */}

        <SimilarHotels
          displayedHotels={similarHotels.slice(0, 6)}
          city={hotel.city}
        />
      </div>
    </div>
  );
}
