import {
  FaBed,
  FaChild,
  FaDoorOpen,
  FaImage,
  FaMoneyBillWave,
  FaUsers,
} from "react-icons/fa";
import { MdOutlineBedroomParent } from "react-icons/md";


const money = (value) => {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "—";
  }

  return `₹${Number(value).toLocaleString("en-IN")}`;
};


export default function HotelRooms({
  property,
}) {
  if (!property) {
    return null;
  }

  const rooms =
    property.roomTypes || [];


  return (
    <div className="space-y-6">
      {/* Header */}

      {/* Room statistics */}
      {rooms.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Room Types"
            value={rooms.length}
            icon={<FaBed />}
          />

          <StatCard
            label="Total Rooms"
            value={rooms.reduce(
              (sum, room) =>
                sum
                + Number(
                    room.totalRooms
                    || 0
                  ),
              0
            )}
            icon={<FaDoorOpen />}
          />

          <StatCard
            label="Adult Capacity"
            value={rooms.reduce(
              (sum, room) =>
                sum
                + (
                  Number(
                    room.maxAdults
                    || 0
                  )
                  * Number(
                    room.totalRooms
                    || 0
                  )
                ),
              0
            )}
            icon={<FaUsers />}
          />

          <StatCard
            label="Starting Price"
            value={
              getLowestPrice(rooms)
                ? money(
                    getLowestPrice(
                      rooms
                    )
                  )
                : "—"
            }
            icon={
              <FaMoneyBillWave />
            }
          />
        </div>
      )}


      {/* Empty state */}
      {rooms.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-2xl text-gray-400">
            <FaBed />
          </div>

          <h3 className="mt-4 text-lg font-semibold text-[#0A1C4F]">
            No room types configured
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
            This property currently does
            not have any room types
            configured.
          </p>
        </section>
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {rooms.map(
            (room, index) => (
              <RoomCard
                key={
                  room.id || index
                }
                room={room}
                index={index}
              />
            )
          )}
        </div>
      )}
    </div>
  );
}


function RoomCard({
  room,
  index,
}) {
  const amenities =
    room.amenities || [];

  const mealOptions =
    room.mealOptions || [];

  const image =
    room.image
    || room.images?.[0]?.url
    || room.images?.[0]
    || null;


  return (
    <article className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-[#078BDA]/60 hover:shadow-lg">
      {/* Image */}
      <div className="relative h-52 overflow-hidden bg-gray-100">
        {image ? (
          <img
            src={image}
            alt={
              room.name
              || `Room ${index + 1}`
            }
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <div className="text-center text-gray-400">
              <FaImage className="mx-auto text-3xl" />

              <p className="mt-2 text-sm">
                No room image
              </p>
            </div>
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-5 pb-4 pt-12">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-white/60">
                Room Type
              </p>

              <h3 className="mt-1 text-xl font-semibold text-white">
                {room.name
                  || `Room ${index + 1}`}
              </h3>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-xl font-bold text-[#078BDA]">
                {money(
                  room.price
                )}
              </p>

              <p className="text-[11px] text-white/70">
                per night
              </p>
            </div>
          </div>
        </div>
      </div>


      <div className="space-y-5 p-5">
        {/* Basic stats */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MiniStat
            icon={<FaDoorOpen />}
            label="Rooms"
            value={
              room.totalRooms
              ?? "—"
            }
          />

          <MiniStat
            icon={<FaUsers />}
            label="Adults"
            value={
              room.maxAdults
              ?? "—"
            }
          />

          <MiniStat
            icon={<FaChild />}
            label="Children"
            value={
              room.maxChildren
              ?? "—"
            }
          />

          <MiniStat
            icon={
              <FaMoneyBillWave />
            }
            label="Taxes"
            value={money(
              room.taxes
            )}
          />
        </div>


        {/* Extra room info */}
        {(room.bedType
          || room.size) && (
          <div className="flex flex-wrap gap-2">
            {room.bedType && (
              <span className="rounded-full bg-[#20244c]/5 px-3 py-1.5 text-xs font-medium text-[#20244c]">
                {room.bedType}
              </span>
            )}

            {room.size && (
              <span className="rounded-full bg-[#20244c]/5 px-3 py-1.5 text-xs font-medium text-[#20244c]">
                {room.size}
              </span>
            )}
          </div>
        )}


        {/* Description */}
        {room.description && (
          <div className="border-t border-gray-100 pt-4">
            <p className="text-sm leading-6 text-gray-600">
              {room.description}
            </p>
          </div>
        )}


        {/* Amenities */}
        {amenities.length > 0 && (
          <div className="border-t border-gray-100 pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
              Room Amenities
            </p>

            <div className="flex flex-wrap gap-2">
              {amenities.map(
                (
                  amenity,
                  amenityIndex
                ) => (
                  <span
                    key={
                      amenity?.id
                      || `${amenityIndex}-${String(
                        amenity
                      )}`
                    }
                    className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-medium text-[#20244c]"
                  >
                    {typeof amenity
                      === "string"
                      ? amenity
                      : amenity?.name
                      || "Amenity"}
                  </span>
                )
              )}
            </div>
          </div>
        )}


        {/* Meal options */}
        {mealOptions.length > 0 && (
          <div className="border-t border-gray-100 pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
              Meal Options
            </p>

            <div className="flex flex-wrap gap-2">
              {mealOptions.map(
                (
                  meal,
                  mealIndex
                ) => (
                  <span
                    key={`${mealIndex}-${String(
                      meal
                    )}`}
                    className="rounded-full border border-[#078BDA]/30 bg-[#078BDA]/10 px-3 py-1 text-xs font-medium text-[#725d00]"
                  >
                    {typeof meal
                      === "string"
                      ? meal
                      : meal?.name
                      || "Meal"}
                  </span>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}


function StatCard({
  label,
  value,
  icon,
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
            {label}
          </p>

          <p className="mt-2 text-2xl font-bold text-[#0A1C4F]">
            {value}
          </p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#20244c]/10 text-lg text-[#20244c]">
          {icon}
        </div>
      </div>
    </div>
  );
}


function MiniStat({
  icon,
  label,
  value,
}) {
  return (
    <div className="rounded-xl bg-gray-50 px-3 py-3">
      <div className="flex items-center gap-2 text-[#20244c]">
        <span className="text-xs">
          {icon}
        </span>

        <span className="text-[11px] font-medium text-gray-400">
          {label}
        </span>
      </div>

      <p className="mt-1 font-semibold text-[#0A1C4F]">
        {value}
      </p>
    </div>
  );
}


function getLowestPrice(
  rooms
) {
  const prices = rooms
    .map((room) =>
      Number(room.price)
    )
    .filter(
      (price) =>
        Number.isFinite(price)
        && price > 0
    );

  if (!prices.length) {
    return null;
  }

  return Math.min(...prices);
}