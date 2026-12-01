
import { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  IoLocationOutline,
  IoChevronBack,
  IoChevronForward,
} from "react-icons/io5";
import AmenityIcon from "./AmenityIcon";

export default function HotelCardSearch({ hotel }) {
  const navigate = useNavigate();
  const location = useLocation();

  const { fromDate, toDate, adults, children, childAges, rooms } =
    location.state || {};

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const touchStartX = useRef(0);

  // Collect all property images from every category
  const galleryImages = Object.values(hotel.imagesByCategory || {})
    .flatMap((images) => images || [])
    .map((image) =>
      typeof image === "string" ? image : image?.url
    )
    .filter(Boolean)
    .filter((url, index, array) => array.indexOf(url) === index);

  const previewImage =
    galleryImages[0] || "/images/h1room.jpeg";

  const hasMultipleImages = galleryImages.length > 1;

  // Reset image when property changes
  useEffect(() => {
    setActiveImageIndex(0);
  }, [hotel.id]);

  const nextImage = (event) => {
    event.stopPropagation();

    setActiveImageIndex((current) =>
      (current + 1) % galleryImages.length
    );
  };

  const previousImage = (event) => {
    event.stopPropagation();

    setActiveImageIndex((current) =>
      (current - 1 + galleryImages.length) % galleryImages.length
    );
  };

  // Mobile swipe support
  const handleTouchStart = (event) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event) => {
    if (!hasMultipleImages) return;

    const touchEndX = event.changedTouches[0].clientX;
    const difference = touchStartX.current - touchEndX;

    if (Math.abs(difference) < 40) return;

    if (difference > 0) {
      setActiveImageIndex((current) =>
        (current + 1) % galleryImages.length
      );
    } else {
      setActiveImageIndex((current) =>
        (current - 1 + galleryImages.length) % galleryImages.length
      );
    }
  };

  const amenities = hotel.amenities || [];
  const visibleAmenities = amenities.slice(0, 3);

  const remainingCount = Math.max(
    0,
    amenities.length - visibleAmenities.length
  );

  const price = Number(
    hotel.price ?? hotel.basePrice ?? hotel.base_price ?? 0
  );

  const originalPrice = Number(hotel.originalPrice ?? price);

  const discount =
    originalPrice > price && originalPrice > 0
      ? Math.round((1 - price / originalPrice) * 100)
      : 0;

  const propertyType = String(
    hotel.propertyType || hotel.property_type || hotel.type || ""
  )
    .replace(/_/g, " ")
    .toLowerCase();

  const isResort = propertyType === "resort";
  const isFunctionHall = propertyType === "function hall";

  const capacityText = isFunctionHall
    ? hotel.maxCapacity || hotel.max_capacity
      ? `Capacity: ${hotel.maxCapacity ?? hotel.max_capacity}`
      : "Capacity details unavailable"
    : hotel.minGuests ||
        hotel.min_guests ||
        hotel.maxGuests ||
        hotel.max_guests
      ? `Guests: ${hotel.minGuests ?? hotel.min_guests ?? 0}–${hotel.maxGuests ?? hotel.max_guests ?? "—"}`
      : "Guest details available on request";

  const navigateToProperty = () => {
    const cityArea = `${hotel.city || ""}-${hotel.area || ""}`
      .toLowerCase()
      .replace(/\s+/g, "-");

    const propertySlug =
      hotel.slug ||
      String(hotel.name || "")
        .toLowerCase()
        .replace(/\s+/g, "-");

    navigate(`/${cityArea}/${propertySlug}`, {
      state: {
        hotel,
        fromDate,
        toDate,
        adults,
        children,
        childAges,
        rooms,
      },
    });
  };

  
return (
  <article
    onClick={navigateToProperty}
    className="group flex h-[240px] w-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#E5ECF5] bg-white shadow-[0_2px_12px_rgba(32,36,76,0.05)] transition-all duration-300 hover:border-[#C8DDF3] hover:shadow-[0_8px_24px_rgba(32,36,76,0.10)] sm:flex-row"
  >
    {/* IMAGE */}
    <div
      className="relative h-[140px] w-full shrink-0 overflow-hidden bg-[#EDF3FA] sm:h-full sm:w-[34%]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <img
        src={galleryImages[activeImageIndex] || previewImage}
        alt={`${hotel.name} - Image ${activeImageIndex + 1}`}
        draggable="false"
        className="h-full w-full select-none object-cover transition-transform duration-500 group-hover:scale-[1.025]"
      />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#20244c]/30 via-transparent to-[#20244c]/5" />

      {/* PROPERTY TYPE */}
      <span className="absolute left-3 top-3 rounded-lg bg-white/95 px-3 py-1.5 text-[10px] font-bold capitalize text-[#20244c] shadow-sm backdrop-blur">
        {propertyType || "Property"}
      </span>

      {/* DISCOUNT */}
      {discount > 0 && (
        <span className="absolute bottom-3 left-3 rounded-lg bg-[#F5CC00] px-2.5 py-1.5 text-[10px] font-bold text-[#20244c] shadow-sm">
          {discount}% OFF
        </span>
      )}

      {/* IMAGE NAVIGATION */}
      {hasMultipleImages && (
        <>
          <button
            type="button"
            aria-label="Previous image"
            onClick={previousImage}
            className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#20244c] shadow-sm transition hover:bg-[#20244c] hover:text-white"
          >
            <IoChevronBack size={18} />
          </button>

          <button
            type="button"
            aria-label="Next image"
            onClick={nextImage}
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#20244c] shadow-sm transition hover:bg-[#20244c] hover:text-white"
          >
            <IoChevronForward size={18} />
          </button>

          <div className="absolute bottom-3 right-3 rounded-md bg-[#20244c]/80 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
            {activeImageIndex + 1}/{galleryImages.length}
          </div>
        </>
      )}
    </div>

    {/* PROPERTY DETAILS */}
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden p-3 sm:p-4">

      {/* NAME AND LOCATION */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-base font-bold text-[#20244c] transition-colors group-hover:text-[#078BDA] sm:text-lg">
            {hotel.name}
          </h3>

          <p className="mt-1 flex items-center gap-1.5 text-xs text-[#8290A5]">
            <IoLocationOutline size={15} className="shrink-0 text-[#078BDA]" />
            <span className="truncate">
              {hotel.area}, {hotel.city}
            </span>
          </p>
        </div>
      </div>

      {/* AMENITIES */}
      <div className="mt-3 flex min-h-[27px] flex-wrap items-center gap-1.5">
        {visibleAmenities.length > 0 ? (
          visibleAmenities.map((amenity) => (
            <span
              key={amenity}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F2F7FD] px-2.5 py-1.5 text-[10px] font-medium text-[#53647D]"
            >
              <span className="text-[#078BDA]">
                <AmenityIcon amenity={amenity} size={13} />
              </span>
              {amenity}
            </span>
          ))
        ) : (
          <span className="text-[10px] text-[#A0AABC]">
            No amenities listed
          </span>
        )}

        {remainingCount > 0 && (
          <span className="text-[10px] font-semibold text-[#078BDA]">
            +{remainingCount} more
          </span>
        )}
      </div>

      {/* BOOKING BENEFITS AND RATING */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">

        <div className="flex flex-wrap items-center gap-2">
          {hotel.freeCancellation && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-[#ECF8F1] px-2.5 py-1.5 text-[10px] font-semibold text-[#278451]">
              <span>✓</span>
              Free Cancellation
            </span>
          )}

          {hotel.payAtProperty && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-[#EFF6FC] px-2.5 py-1.5 text-[10px] font-semibold text-[#2475A8]">
              <span>✓</span>
              Pay at Property
            </span>
          )}
        </div>

        {/* RATING */}
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-lg bg-[#20244c] px-2.5 py-1.5 text-[11px] font-bold text-white">
            <span className="text-[#F5CC00]">★</span>
            {Number(hotel.guestRating || 0).toFixed(1)}
          </span>

          <span className="text-[10px] text-[#8995A7]">
            {hotel.reviewsCount || 0} reviews
          </span>
        </div>
      </div>

      {/* PRICE AND VIEW DETAILS */}
      <div className="mt-auto flex shrink-0 items-end justify-between gap-2 pt-2.5">

        {/* PRICE */}
        <div className="min-w-0">
          <p className="mb-0.5 text-[10px] font-medium text-[#8995A7]">
            Starting price
          </p>

          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="text-xl font-extrabold tracking-tight text-[#20244c]">
              ₹{price.toLocaleString("en-IN")}
            </span>

            {discount > 0 && (
              <>
                <span className="text-[11px] text-[#A2ACB9] line-through">
                  ₹{originalPrice.toLocaleString("en-IN")}
                </span>

                <span className="text-[10px] font-bold text-[#278451]">
                  {discount}% off
                </span>
              </>
            )}
          </div>

          <p className="mt-0.5 text-[10px] text-[#8995A7]">
            {isResort
              ? `+ ₹${Number(
                  hotel.taxes ?? hotel.tax_amount ?? 0
                ).toLocaleString("en-IN")} taxes · per room/night`
              : isFunctionHall
                ? "Base price · per event"
                : "Base price · per night"}
          </p>

          <p className="mt-0.5 truncate text-[10px] text-[#65758B]">
            {capacityText}
          </p>
        </div>

        {/* VIEW DETAILS */}
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            navigateToProperty();
          }}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-primary px-3.5 py-2.5 text-[11px] font-semibold text-white shadow-sm transition hover:bg-secondary sm:px-4"
        >
          View Details
          <span>→</span>
        </button>
      </div>
    </div>
  </article>
);
}
