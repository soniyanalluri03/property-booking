import { FaSnowflake, FaTv, FaWifi, FaBed, FaUsers } from "react-icons/fa";
import HotelGallery from "./HotelGallery";
import { MdFamilyRestroom } from "react-icons/md";
import { useState } from "react";
import { CiCircleMinus, CiCirclePlus } from "react-icons/ci";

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

export default function HotelRoomSelector({
  roomTypes = [],
  selectedRoom,
  setSelectedRoom,
  mealOptions = [],
  guests = {
    adults: 2,
    children: 0,
    rooms: 1,
  },
  imagesByCategory = {},
  selectedExtraBeds = 0,
  setSelectedExtraBeds,
}) {
  const [roomGalleryOpen, setRoomGalleryOpen] = useState(false);

  if (!roomTypes.length) {
    return null;
  }

  return (
    <div className="mt-12">
      {/* SECTION HEADING */}
      <div className="mb-7">
        <div className="flex items-center gap-3">
          <span className="h-px w-8 bg-[#fc7303]" />

          <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#fc7303]">
            Accommodation
          </span>
        </div>

        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#062b4f] md:text-3xl">
          Choose Your Room
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Select the room that best matches your stay and enjoy a comfortable
          TripAlt experience.
        </p>
      </div>

      <div className="space-y-6">
        {roomTypes.map((room, idx) => {
          const roomId = room.id || room.name;

          const isSelected = selectedRoom?.id
            ? selectedRoom.id === room.id
            : selectedRoom?.name === room.name;

          const availableRooms = getRoomLimit(room);

          const requestedRooms = Math.max(1, Number(guests.rooms) || 1);

          const maxAdults = Number(room.maxAdults ?? room.max_adults ?? 0);

          const maxChildren = Number(
            room.maxChildren ?? room.max_children ?? 0,
          );

          const maxExtraBeds = Number(
            room.maxExtraBeds ?? room.max_extra_beds ?? 0,
          );

          const extraBedAvailable = Boolean(
            room.extraBedAvailable ?? room.extra_bed_available,
          );

          const adultExcess = Math.max(
            0,
            Number(guests.adults || 0) - maxAdults * requestedRooms,
          );

          const childExcess = Math.max(
            0,
            Number(guests.children || 0) - maxChildren * requestedRooms,
          );

          const requiredExtraBeds = adultExcess + childExcess;

          const allowedExtraBeds = extraBedAvailable
            ? maxExtraBeds * requestedRooms
            : 0;

          const exceedsCapacity = requiredExtraBeds > allowedExtraBeds;

          const unavailable = availableRooms <= 0;

          const amenities = Array.isArray(room.amenities) ? room.amenities : [];

          return (
            <div
              key={roomId || idx}
              onClick={() => {
                if (!unavailable) {
                  setSelectedRoom(room);
                }
              }}
              className={`
                group overflow-hidden rounded-2xl border bg-white
                transition-all duration-300
                ${
                  unavailable
                    ? "cursor-not-allowed border-slate-200 opacity-60"
                    : isSelected
                      ? "cursor-pointer border-[#fc7303] shadow-[0_10px_35px_rgba(6,43,79,0.12)]"
                      : "cursor-pointer border-slate-200 shadow-[0_6px_24px_rgba(6,43,79,0.06)] hover:-translate-y-0.5 hover:border-[#c7d4df] hover:shadow-[0_12px_32px_rgba(6,43,79,0.10)]"
                }
              `}
            >
              {/* TOP BAR */}
              <div
                className={`
                  relative flex items-center justify-between gap-4
                  overflow-hidden border-b px-5 py-3.5
                  ${
                    isSelected
                      ? "border-[#173f61] bg-gradient-to-r from-[#062b4f] to-[#0b426d]"
                      : "border-slate-100 bg-[#f8fafc]"
                  }
                `}
              >
                {/* SUBTLE GLASS SHINE */}
                <div
                  className={`
                    pointer-events-none absolute -top-12 left-[42%]
                    h-24 w-48 rotate-[-15deg] rounded-full blur-2xl
                    ${isSelected ? "bg-white/[0.06]" : "bg-white/80"}
                  `}
                />

                {/* SUBTLE CURVE */}
                <div
                  className={`
                    pointer-events-none absolute -right-10 -top-16
                    h-32 w-32 rounded-full border
                    ${
                      isSelected
                        ? "border-white/[0.05]"
                        : "border-[#062b4f]/[0.035]"
                    }
                  `}
                />

                {/* LEFT CONTENT */}
                <div className="relative z-10 flex min-w-0 items-center gap-3">
                  <div
                    className={`
                      flex h-10 w-10 shrink-0 items-center justify-center
                      rounded-xl
                      ${
                        isSelected
                          ? "bg-[#fc7303] text-white shadow-md shadow-black/10"
                          : "bg-white text-[#062b4f] shadow-sm ring-1 ring-slate-200"
                      }
                    `}
                  >
                    <FaBed className="text-sm" />
                  </div>

                  <div className="min-w-0">
                    <p
                      className={`
                        text-[9px] font-bold uppercase tracking-[0.2em]
                        ${isSelected ? "text-white/50" : "text-slate-400"}
                      `}
                    >
                      Room option
                    </p>

                    <p
                      className={`
                        mt-0.5 truncate text-sm font-bold
                        ${isSelected ? "text-white" : "text-[#062b4f]"}
                      `}
                    >
                      {isSelected ? "Your selected room" : "Available category"}
                    </p>
                  </div>
                </div>

                {/* AVAILABILITY */}
                <div className="relative z-10 flex shrink-0 items-center gap-2">
                  {!unavailable && (
                    <span
                      className={`
                        inline-flex items-center gap-1.5 rounded-full
                        px-3 py-1.5 text-[11px] font-semibold
                        ${
                          isSelected
                            ? "border border-white/15 bg-white/10 text-white"
                            : "border border-slate-200 bg-white text-[#062b4f]"
                        }
                      `}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#fc7303]" />
                      {availableRooms} room
                      {availableRooms !== 1 ? "s" : ""} available
                    </span>
                  )}

                  {exceedsCapacity && (
                    <span className="hidden rounded-full bg-red-50 px-3 py-1.5 text-[11px] font-semibold text-red-600 sm:inline-flex">
                      ⚠ Capacity exceeded
                    </span>
                  )}
                </div>
              </div>

              {/* MAIN CONTENT */}
              <div className="flex flex-col gap-6 bg-white p-5 md:flex-row md:p-6">
                {/* IMAGE */}
                <div className="relative w-full shrink-0 md:w-[34%]">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      setRoomGalleryOpen(true);
                    }}
                    className="relative block w-full cursor-pointer overflow-hidden rounded-2xl text-left"
                  >
                    <img
                      src={room.image}
                      alt={room.name}
                      className="
                        h-56 w-full object-cover
                        transition-transform duration-500
                        group-hover:scale-[1.035]
                        md:h-52
                      "
                    />

                    {/* IMAGE OVERLAY */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#041e37]/70 via-transparent to-transparent" />

                    {/* PHOTO BUTTON */}
                    {Object.values(imagesByCategory || {}).some(
                      (images) => Array.isArray(images) && images.length > 0,
                    ) &&
                      !unavailable && (
                        <div className="absolute bottom-3 left-3">
                          <div className="flex items-center gap-2 rounded-lg bg-[#062b4f]/90 px-3.5 py-2 text-xs font-bold text-white shadow-lg backdrop-blur-sm">
                            <span className="text-[#fc7303]">◉</span>
                            View Photos
                          </div>
                        </div>
                      )}

                    {/* ROOM LABEL */}
                    <div className="absolute right-3 top-3 rounded-lg bg-black/35 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                      Room
                    </div>
                  </button>

                  {/* FULLY BOOKED */}
                  {unavailable && (
                    <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-[#062b4f]/60">
                      <div className="rounded-xl bg-white px-5 py-3 text-center shadow-xl">
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                          Availability
                        </p>

                        <p className="mt-1 text-sm font-extrabold text-[#062b4f]">
                          Fully Booked
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* ROOM INFORMATION */}
                <div className="flex flex-1 flex-col justify-center">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#fc7303]">
                        Room Type
                      </p>

                      <h3 className="text-xl font-extrabold tracking-tight text-[#062b4f] md:text-2xl">
                        {room.name}
                      </h3>
                    </div>

                    {isSelected && (
                      <span className="flex items-center gap-1.5 rounded-full bg-[#fff3e9] px-3 py-1.5 text-xs font-bold text-[#d95e00]">
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#fc7303] text-[9px] text-white">
                          ✓
                        </span>
                        Selected
                      </span>
                    )}
                  </div>

                  {/* ROOM BASICS */}
                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <span className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm">
                      <FaBed className="text-[#fc7303]" />
                      {room.bedType || room.bed_type || "King Bed"}
                    </span>

                    <span className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm">
                      <FaUsers className="text-[#0b5b91]" />
                      {room.bedCount ?? room.bed_count ?? 1} Bed(s)
                    </span>

                    {room.size && (
                      <span className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm">
                        <span className="text-[#fc7303]">▣</span>
                        {room.size}
                      </span>
                    )}
                  </div>

                  {/* CAPACITY */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="flex items-center gap-2 rounded-xl border border-[#d9e5ee] bg-[#f5f9fc] px-3 py-2 text-xs font-semibold text-[#062b4f]">
                      <FaUsers className="text-[#fc7303]" />
                      {maxAdults} Adults / room
                    </span>

                    <span className="flex items-center gap-2 rounded-xl border border-[#f5ddcd] bg-[#fff8f3] px-3 py-2 text-xs font-semibold text-[#9c470c]">
                      <MdFamilyRestroom className="text-[#fc7303]" />
                      {maxChildren} Children / room
                    </span>
                  </div>

                  {isSelected &&
                    Boolean(
                      room.extraBedAvailable ?? room.extra_bed_available,
                    ) &&
                    maxExtraBeds > 0 && (
                      <div className="mt-5 rounded-xl border border-[#f5ddcd] bg-[#fff8f3] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-bold text-[#062b4f]">
                              Extra Beds
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              ₹
                              {Number(
                                room.extraBedPrice ?? room.extra_bed_price ?? 0,
                              ).toLocaleString("en-IN")}{" "}
                              / bed / night
                            </p>
                          </div>

                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                setSelectedExtraBeds(
                                  Math.max(0, Number(selectedExtraBeds) - 1),
                                );
                              }}
                              disabled={Number(selectedExtraBeds) <= 0}
                              className="flex h-9 w-9 items-center justify-center  text-lg font-bold text-[#fc7303] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <CiCircleMinus className="text-3xl" />
                            </button>

                            <span className="min-w-8 text-center text-base font-bold text-[#062b4f]">
                              {selectedExtraBeds}
                            </span>

                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                setSelectedExtraBeds(
                                  Math.min(
                                    maxExtraBeds * requestedRooms,
                                    Number(selectedExtraBeds) + 1,
                                  ),
                                );
                              }}
                              disabled={
                                Number(selectedExtraBeds) >=
                                maxExtraBeds * requestedRooms
                              }
                              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#fc7303] text-lg font-bold  disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <CiCirclePlus className="text-3xl" />
                            </button>
                          </div>
                        </div>

                        <p className="mt-3 text-xs text-slate-500">
                          Maximum {maxExtraBeds * requestedRooms} extra bed
                          {maxExtraBeds * requestedRooms === 1
                            ? ""
                            : "s"} for {requestedRooms} room
                          {requestedRooms === 1 ? "" : "s"}.
                        </p>
                      </div>
                    )}

                  {/* MEALS */}
                  {(mealOptions.includes("Breakfast included") ||
                    mealOptions.includes("Lunch included") ||
                    mealOptions.includes("Dinner included")) && (
                    <div className="mt-5">
                      <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                        Included with stay
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {mealOptions.includes("Breakfast included") && (
                          <span className="rounded-lg bg-[#f5f8fb] px-3 py-1.5 text-xs font-semibold text-[#062b4f]">
                            🍳 Breakfast
                          </span>
                        )}

                        {mealOptions.includes("Lunch included") && (
                          <span className="rounded-lg bg-[#f5f8fb] px-3 py-1.5 text-xs font-semibold text-[#062b4f]">
                            🍱 Lunch
                          </span>
                        )}

                        {mealOptions.includes("Dinner included") && (
                          <span className="rounded-lg bg-[#fff5ec] px-3 py-1.5 text-xs font-semibold text-[#a34c0a]">
                            🍽 Dinner
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* AMENITIES */}
                  {amenities.length > 0 && (
                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <div className="flex flex-wrap gap-x-5 gap-y-3 text-xs font-medium text-slate-500">
                        {amenities.includes("AC") && (
                          <span className="flex items-center gap-2">
                            <FaSnowflake className="text-[#0b5b91]" />
                            Air Conditioning
                          </span>
                        )}

                        {amenities.includes("TV") && (
                          <span className="flex items-center gap-2">
                            <FaTv className="text-[#fc7303]" />
                            TV
                          </span>
                        )}

                        {amenities.includes("WiFi") && (
                          <span className="flex items-center gap-2">
                            <FaWifi className="text-[#0b5b91]" />
                            WiFi
                          </span>
                        )}

                        {amenities.includes("Balcony") && (
                          <span className="flex items-center gap-2">
                            <span className="text-[#fc7303]">🌅</span>
                            Balcony
                          </span>
                        )}

                        {amenities.includes("Mini Bar") && (
                          <span className="flex items-center gap-2">
                            <span className="text-[#fc7303]">🍷</span>
                            Mini Bar
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* FOOTER */}
              <div
                className={`
                  border-t px-5 py-4 md:px-6
                  ${
                    isSelected
                      ? "border-[#e8edf2] bg-[#f8fafc]"
                      : "border-slate-100 bg-[#fafbfd]"
                  }
                `}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  {/* PRICE */}
                  <div className="min-w-0">
                    <div className="flex items-end gap-2">
                      <span className="mb-1 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-400">
                        From
                      </span>

                      <p className="text-2xl font-extrabold leading-none tracking-tight text-[#062b4f]">
                        ₹{Number(room.price || 0).toLocaleString("en-IN")}
                      </p>

                      {Number(room.originalPrice ?? room.original_price ?? 0) >
                        0 && (
                        <span className="mb-0.5 text-sm text-slate-400 line-through">
                          ₹
                          {Number(
                            room.originalPrice ?? room.original_price,
                          ).toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 text-[11px] text-slate-500">
                      + ₹{Number(room.taxes || 0).toLocaleString("en-IN")} taxes
                      & fees / night
                    </p>

                    {!unavailable && (
                      <p className="mt-1 text-[10px] font-semibold text-[#0b5b91]">
                        {availableRooms} room
                        {availableRooms !== 1 ? "s" : ""} currently available
                      </p>
                    )}
                  </div>

                  {/* ACTION */}
                  <button
                    type="button"
                    disabled={unavailable}
                    className={`
                      group relative flex min-w-[150px] items-center
                      justify-center gap-2 overflow-hidden rounded-xl
                      px-6 py-3 text-xs font-bold uppercase
                      tracking-[0.1em] transition-all duration-300
                      ${
                        unavailable
                          ? "cursor-not-allowed bg-slate-200 text-slate-400"
                          : isSelected
                            ? "border border-[#062b4f] bg-[#062b4f] text-white shadow-md hover:bg-[#041f39]"
                            : "bg-[#fc7303] text-white shadow-md shadow-[#fc7303]/20 hover:-translate-y-0.5 hover:bg-[#e96800] hover:shadow-lg"
                      }
                    `}
                  >
                    {!unavailable && !isSelected && (
                      <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                    )}

                    <span className="relative">
                      {unavailable
                        ? "Fully Booked"
                        : isSelected
                          ? "✓ Selected"
                          : "Select Room"}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {roomGalleryOpen && (
        <HotelGallery
          imagesByCategory={imagesByCategory}
          hidePreview
          initialOpen
          onClose={() => setRoomGalleryOpen(false)}
        />
      )}
    </div>
  );
}
