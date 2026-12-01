import {
  FaBuilding,
  FaCheckCircle,
  FaMapMarkerAlt,
  FaStar,
  FaUsers,
  FaUtensils,
} from "react-icons/fa";
import {
  IoBedSharp,
  IoInformationCircleOutline,
} from "react-icons/io5";

import HotelGallery from "../components/HotelGallery";


const money = (value) => {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "—";
  }

  return `₹${Number(value).toLocaleString(
    "en-IN"
  )}`;
};


const formatValue = (value) => {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "—";
  }

  return value;
};


const formatPropertyType = (value) => {
  if (!value) {
    return "—";
  }

  return String(value)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );
};


export default function HotelDetails({
  property,
  imagesByCategory,
}) {
  if (!property) {
    return null;
  }

  const isResort =
    property.propertyType === "resort";

  const isFunctionHall =
    property.propertyType
    === "function_hall";

  const roomTypes =
    property.roomTypes || [];

  const amenities =
    property.amenities || [];

  const mealOptions =
    property.mealOptions || [];

  const areaInfo =
    property.areaInfo || {};

  const houseRules =
    property.houseRules || {};

  const fullAddress = [
    property.address,
    property.area,
    property.city,
    property.state,
    property.pincode,
  ]
    .filter(Boolean)
    .join(", ");


  return (
    <div className="space-y-6">
      {/* Gallery */}
      <HotelGallery
        imagesByCategory={
          imagesByCategory
        }
        propertyName={property.name}
      />


      {/* Overview */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 bg-gradient-to-r from-[#0A1C4F] to-[#20244c] px-5 py-4 md:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#fc7303]">
              <FaBuilding />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white md:text-xl">
                Property Overview
              </h2>

              <p className="text-xs text-white/70">
                General information and
                booking configuration
              </p>
            </div>
          </div>
        </div>


        <div className="p-5 md:p-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <DetailCard
              label="Property Name"
              value={property.name}
              icon={<FaBuilding />}
            />

            <DetailCard
              label="Property Type"
              value={formatPropertyType(
                property.type
                || property.propertyType
              )}
              icon={
                <IoInformationCircleOutline />
              }
            />

            <DetailCard
              label="Status"
              value={formatPropertyType(
                property.status
              )}
              icon={<FaCheckCircle />}
            />

            <DetailCard
              label="Rating"
              value={
                property.rating
                  ? `${property.rating} / 5`
                  : "—"
              }
              icon={<FaStar />}
            />
          </div>


          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <DetailCard
              label="City"
              value={property.city}
            />

            <DetailCard
              label="Area"
              value={property.area}
            />

            <DetailCard
              label="Featured"
              value={
                property.isFeatured
                  ? "Yes"
                  : "No"
              }
            />

            <DetailCard
              label="Base Price"
              value={
                property.basePrice
                  ? money(
                      property.basePrice
                    )
                  : isResort
                  ? "Room based"
                  : "—"
              }
            />
          </div>


          <div className="mt-4 rounded-xl border border-gray-100 bg-gray-50 p-4">
            <div className="flex gap-3">
              <FaMapMarkerAlt className="mt-1 shrink-0 text-[#fc7303]" />

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                  Address
                </p>

                <p className="mt-1 text-sm font-medium leading-6 text-gray-700">
                  {fullAddress || "—"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* Guest / Capacity */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#20244c]/10 text-[#20244c]">
            <FaUsers />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-[#0A1C4F]">
              Capacity & Pricing
            </h2>

            <p className="text-xs text-gray-500">
              Guest limits and pricing
              configuration
            </p>
          </div>
        </div>


        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {isFunctionHall ? (
            <>
              <Detail
                label="Maximum Capacity"
                value={
                  property.maxCapacity
                    ? `${property.maxCapacity} guests`
                    : "—"
                }
              />

              <Detail
                label="Base Price"
                value={money(
                  property.basePrice
                )}
              />
            </>
          ) : (
            <>
              <Detail
                label="Minimum Guests"
                value={
                  property.minGuests
                    ?? "—"
                }
              />

              <Detail
                label="Included Guests"
                value={
                  property.includedGuests
                    ?? "—"
                }
              />

              <Detail
                label="Maximum Guests"
                value={
                  property.maxGuests
                    ?? "—"
                }
              />

              <Detail
                label="Extra Guest Limit"
                value={
                  property.extraGuestLimit
                    ?? "—"
                }
              />

              <Detail
                label="Extra Guest Price"
                value={
                  property.extraGuestPrice
                    ? money(
                        property.extraGuestPrice
                      )
                    : "—"
                }
              />
            </>
          )}
        </div>
      </section>


      {/* Description */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
        <h2 className="text-lg font-semibold text-[#0A1C4F]">
          About This Property
        </h2>

        <p className="mt-1 text-xs text-gray-500">
          Property description shown to
          customers
        </p>

        <div className="mt-4 rounded-xl bg-gray-50 p-4">
          <p className="whitespace-pre-wrap text-sm leading-7 text-gray-700">
            {property.description
              || "No description available."}
          </p>
        </div>
      </section>


      {/* Room Summary */}
      {isResort && (
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#20244c]/10 text-[#20244c]">
                <IoBedSharp />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-[#0A1C4F]">
                  Room Types
                </h2>

                <p className="text-xs text-gray-500">
                  {roomTypes.length} room
                  type
                  {roomTypes.length === 1
                    ? ""
                    : "s"}{" "}
                  configured
                </p>
              </div>
            </div>
          </div>


          {roomTypes.length === 0 ? (
            <EmptyState
              text="No room types configured."
            />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {roomTypes.map(
                (room, index) => (
                  <div
                    key={
                      room.id
                      || index
                    }
                    className="overflow-hidden rounded-2xl border border-gray-100 bg-white transition hover:border-[#fc7303]/70 hover:shadow-md"
                  >
                    <div className="flex min-h-[150px]">
                      {room.image ? (
                        <img
                          src={room.image}
                          alt={
                            room.name
                            || "Room"
                          }
                          className="hidden w-40 shrink-0 object-cover sm:block"
                        />
                      ) : (
                        <div className="hidden w-40 shrink-0 items-center justify-center bg-gray-100 text-3xl text-gray-300 sm:flex">
                          <IoBedSharp />
                        </div>
                      )}

                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-semibold text-[#0A1C4F]">
                                {room.name
                                  || `Room ${index + 1}`}
                              </h3>

                              <p className="mt-1 text-xs text-gray-500">
                                Adults{" "}
                                {room.maxAdults
                                  ?? "—"}{" "}
                                · Children{" "}
                                {room.maxChildren
                                  ?? "—"}
                              </p>
                            </div>

                            <div className="text-right">
                              <p className="text-lg font-bold text-[#20244c]">
                                {money(
                                  room.price
                                )}
                              </p>

                              <p className="text-[11px] text-gray-400">
                                per night
                              </p>
                            </div>
                          </div>


                          {room.description && (
                            <p className="mt-3 line-clamp-2 text-sm leading-6 text-gray-600">
                              {
                                room.description
                              }
                            </p>
                          )}
                        </div>


                        <div className="mt-4 flex flex-wrap gap-2 border-t border-gray-100 pt-3 text-xs text-gray-500">
                          <span>
                            Total rooms:{" "}
                            <strong className="text-gray-700">
                              {room.totalRooms
                                ?? "—"}
                            </strong>
                          </span>

                          <span>•</span>

                          <span>
                            Taxes:{" "}
                            <strong className="text-gray-700">
                              {money(
                                room.taxes
                              )}
                            </strong>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </section>
      )}


      {/* Amenities */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-[#0A1C4F]">
            Property Amenities
          </h2>

          <p className="text-xs text-gray-500">
            Facilities available at this
            property
          </p>
        </div>

        {amenities.length === 0 ? (
          <EmptyState
            text="No amenities configured."
          />
        ) : (
          <div className="flex flex-wrap gap-2">
            {amenities.map(
              (amenity, index) => (
                <span
                  key={`${amenity}-${index}`}
                  className="rounded-full border border-[#20244c]/10 bg-[#20244c]/5 px-3 py-1.5 text-sm font-medium text-[#20244c]"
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
        )}
      </section>


      {/* Meal Options */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fc7303]/15 text-[#B58900]">
            <FaUtensils />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-[#0A1C4F]">
              Meal Options
            </h2>

            <p className="text-xs text-gray-500">
              Available meal preferences
            </p>
          </div>
        </div>

        {mealOptions.length === 0 ? (
          <EmptyState
            text="No meal options configured."
          />
        ) : (
          <div className="flex flex-wrap gap-2">
            {mealOptions.map(
              (meal, index) => (
                <span
                  key={`${meal}-${index}`}
                  className="rounded-full border border-[#fc7303]/40 bg-[#fc7303]/10 px-3 py-1.5 text-sm font-medium text-[#725d00]"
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
        )}
      </section>


      {/* Nearby Areas */}
      {Object.keys(areaInfo).length > 0 && (
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-[#0A1C4F]">
              Nearby Areas
            </h2>

            <p className="text-xs text-gray-500">
              Nearby landmarks and points
              of interest
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Object.entries(
              areaInfo
            ).map(
              ([category, list]) => (
                <div
                  key={category}
                  className="rounded-xl border border-gray-100 bg-gray-50 p-4"
                >
                  <h3 className="font-semibold capitalize text-[#20244c]">
                    {category.replaceAll(
                      "_",
                      " "
                    )}
                  </h3>

                  {!Array.isArray(list)
                  || list.length === 0 ? (
                    <p className="mt-2 text-sm text-gray-400">
                      No data
                    </p>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {list.map(
                        (
                          item,
                          index
                        ) => (
                          <div
                            key={
                              index
                            }
                            className="flex items-center justify-between gap-3 text-sm"
                          >
                            <span className="text-gray-700">
                              {typeof item
                                === "string"
                                ? item
                                : item?.name
                                || "—"}
                            </span>

                            {typeof item
                              === "object"
                              && item?.distance && (
                                <span className="shrink-0 text-xs text-gray-400">
                                  {
                                    item.distance
                                  }
                                </span>
                              )}
                          </div>
                        )
                      )}
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        </section>
      )}


      {/* House Rules */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-[#0A1C4F]">
            House Rules
          </h2>

          <p className="text-xs text-gray-500">
            Policies and stay information
          </p>
        </div>

        {Object.keys(
          houseRules
        ).length === 0 ? (
          <EmptyState
            text="No house rules configured."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Object.entries(
              houseRules
            ).map(
              ([key, value]) => (
                <Detail
                  key={key}
                  label={key
                    .replaceAll(
                      "_",
                      " "
                    )
                    .replace(
                      /\b\w/g,
                      (char) =>
                        char.toUpperCase()
                    )}
                  value={
                    Array.isArray(value)
                      ? value.join(", ")
                      : typeof value
                        === "object"
                        && value !== null
                      ? JSON.stringify(
                          value
                        )
                      : formatValue(
                          value
                        )
                  }
                />
              )
            )}
          </div>
        )}
      </section>
    </div>
  );
}



function DetailCard({ label, value, icon }) {
  return (
    <div className="rounded-xl border border-[#E5ECF5] bg-[#F5F8FC] p-4 transition-all duration-200 hover:border-[#078BDA]/30 hover:bg-white hover:shadow-sm">
      <div className="flex items-start gap-3">
        {icon && (
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF5FD] text-[#078BDA]">
            {icon}
          </div>
        )}

        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-wide text-[#8995A7]">
            {label}
          </p>

          <p className="mt-1 break-words font-semibold text-[#20244c]">
            {formatValue(value)}
          </p>
        </div>
      </div>
    </div>
  );
}


function Detail({ label, value }) {
  return (
    <div className="rounded-xl border border-[#E5ECF5] bg-[#F5F8FC] px-4 py-3 transition-colors hover:border-[#078BDA]/30">
      <p className="text-xs font-medium text-[#8995A7]">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-semibold text-[#20244c]">
        {formatValue(value)}
      </p>
    </div>
  );
}

function EmptyState({ text }) {
  return (
    <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-8 text-center text-sm text-gray-400">
      {text}
    </div>
  );
}