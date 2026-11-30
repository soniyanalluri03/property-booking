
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
      className="flex h-[240px] w-full flex-col overflow-hidden rounded-xl bg-white shadow-md transition hover:shadow-lg cursor-pointer sm:flex-row"
    >
      {/* IMAGE CAROUSEL */}
      <div
        className="relative h-[140px] w-full shrink-0 overflow-hidden sm:h-full sm:w-[34%]"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <img
          src={galleryImages[activeImageIndex] || previewImage}
          alt={`${hotel.name} - Image ${activeImageIndex + 1}`}
          draggable="false"
          className="block h-full w-full select-none object-cover"
        />

        {/* Carousel arrows and counter only for multiple images */}
        {hasMultipleImages && (
          <>
            <button
              type="button"
              aria-label="Previous image"
              onClick={previousImage}
              className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-[#20244c]/75 text-white shadow-md transition hover:bg-[#fc7303]"
            >
              <IoChevronBack size={20} />
            </button>

            <button
              type="button"
              aria-label="Next image"
              onClick={nextImage}
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-[#20244c]/75 text-white shadow-md transition hover:bg-[#fc7303]"
            >
              <IoChevronForward size={20} />
            </button>

            <div className="absolute bottom-2 right-2 rounded-full bg-[#20244c]/85 px-3 py-1 text-xs font-semibold text-white">
              {activeImageIndex + 1}/{galleryImages.length}
            </div>
          </>
        )}
      </div>

      {/* PROPERTY DETAILS */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden p-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-semibold text-[#20244c]">
              {hotel.name}
            </h3>

            <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
              <IoLocationOutline size={16} className="shrink-0" />
              <span className="truncate">
                {hotel.area}, {hotel.city}
              </span>
            </p>
          </div>

          <span className="shrink-0 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-[#20244c]">
            {propertyType || "Property"}
          </span>
        </div>

        {/* AMENITIES */}
        <div className="mt-3 flex min-h-[28px] flex-wrap items-center gap-2">
          {visibleAmenities.map((amenity) => (
            <span
              key={amenity}
              className="flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs text-gray-700"
            >
              <AmenityIcon amenity={amenity} size={14} />
              {amenity}
            </span>
          ))}

          {remainingCount > 0 && (
            <span className="text-xs text-gray-500">
              +{remainingCount} more
            </span>
          )}

          {amenities.length === 0 && (
            <span className="text-xs text-gray-400">
              No amenities listed
            </span>
          )}
        </div>

        {/* CANCELLATION, PAYMENT AND RATING */}
        <div className="mt-3 flex flex-row items-center justify-between gap-x-2">
          <div className="flex min-h-[24px] flex-wrap items-center gap-2">
            {hotel.freeCancellation && (
              <span className="rounded-full border border-secondary/30 bg-orange-50 px-2.5 py-1 text-xs font-medium text-secondary">
                Free Cancellation
              </span>
            )}

            {hotel.payAtProperty && (
              <span className="rounded-full border border-primary/50 bg-[#eef3f8] px-2.5 py-1 text-xs font-medium text-primary">
                Pay at Property
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-600">
            <span className="rounded bg-[#20244c] px-1.5 py-0.5 font-semibold text-white">
              {Number(hotel.guestRating || 0).toFixed(1)} ★
            </span>

            <span>({hotel.reviewsCount || 0} reviews)</span>
          </div>
        </div>

        {/* PRICE AND VIEW DETAILS */}
        <div className="mt-auto flex shrink-0 flex-col gap-3 pt-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xl font-bold text-black">
                ₹{price.toLocaleString("en-IN")}
              </span>

              {discount > 0 && (
                <>
                  <span className="text-sm text-gray-500 line-through">
                    ₹{originalPrice.toLocaleString("en-IN")}
                  </span>

                  <span className="text-sm font-semibold text-[#fc7303]">
                    {discount}% off
                  </span>
                </>
              )}
            </div>

            <p className="mt-1 text-xs text-gray-600">
              {isResort
                ? `+ ₹${Number(
                    hotel.taxes ?? hotel.tax_amount ?? 0
                  ).toLocaleString("en-IN")} taxes · per room/night`
                : isFunctionHall
                  ? "Base price · per event"
                  : "Base price · per night"}
            </p>

            <p className="mt-1 text-xs text-gray-500">
              {capacityText}
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                navigateToProperty();
              }}
              className="cursor-pointer rounded-lg bg-[#20244c] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#fc7303]"
            >
              View Details
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
