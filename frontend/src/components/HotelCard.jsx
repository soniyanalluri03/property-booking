
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  IoLocationOutline,
  IoChevronBack,
  IoChevronForward,
} from "react-icons/io5";
import AmenityIcon from "./AmenityIcon";

export default function HotelCard({ hotel }) {
  const navigate = useNavigate();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const touchStartX = useRef(0);

  // Collect images from all categories
  const galleryImages = Object.values(hotel.imagesByCategory || {})
    .flatMap((images) => images || [])
    .map((image) =>
      typeof image === "string" ? image : image?.url
    )
    .filter(Boolean)
    .filter((url, index, array) => array.indexOf(url) === index);

  const previewImage =
    galleryImages.length > 0
      ? galleryImages[0]
      : "/images/h1room.jpeg";

  const hasMultipleImages = galleryImages.length > 1;

  // Reset carousel when the displayed property changes
  useEffect(() => {
    setActiveImageIndex(0);
  }, [hotel.id]);

  const nextImage = (e) => {
    e.stopPropagation();

    setActiveImageIndex((current) =>
      (current + 1) % galleryImages.length
    );
  };

  const previousImage = (e) => {
    e.stopPropagation();

    setActiveImageIndex((current) =>
      (current - 1 + galleryImages.length) % galleryImages.length
    );
  };

  // Mobile swipe handling
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (!hasMultipleImages) return;

    const touchEndX = e.changedTouches[0].clientX;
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

  const propertyType = String(
    hotel.propertyType || hotel.property_type || hotel.type || ""
  )
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");

  const activeRooms = (
    hotel.roomTypes || hotel.room_types || []
  ).filter(
    (room) => room.isActive !== false && room.is_active !== false
  );

  const cheapestRoom =
    activeRooms.length > 0
      ? [...activeRooms].sort(
          (a, b) => Number(a.price || 0) - Number(b.price || 0)
        )[0]
      : null;

  const price =
    propertyType === "resort"
      ? Number(cheapestRoom?.price || 0)
      : Number(
          hotel.price || hotel.basePrice || hotel.base_price || 0
        );

  const originalPrice =
    propertyType === "resort"
      ? Number(
          cheapestRoom?.originalPrice ||
            cheapestRoom?.original_price ||
            cheapestRoom?.price ||
            0
        )
      : Number(
          hotel.originalPrice ||
            hotel.price ||
            hotel.basePrice ||
            hotel.base_price ||
            0
        );

  const discount =
    originalPrice > price && originalPrice > 0
      ? Math.round((1 - price / originalPrice) * 100)
      : 0;

  const navigateToProperty = () => {
    const cityArea = `${hotel.city}-${hotel.area}`
      .toLowerCase()
      .replace(/\s+/g, "-");

    const propertySlug =
      hotel.slug || hotel.name.toLowerCase().replace(/\s+/g, "-");

    navigate(`/${cityArea}/${propertySlug}`, {
      state: { hotel },
    });
  };

  return (
    <div
      onClick={navigateToProperty}
      className="bg-white shadow-md rounded-xl overflow-hidden hover:shadow-lg hover:scale-[1.02] transition duration-300 cursor-pointer"
    >
      {/* IMAGE CAROUSEL */}
      <div
        className="relative w-full h-56 sm:h-64 overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <img
          src={
            galleryImages[activeImageIndex] || previewImage
          }
          alt={`${hotel.name} - Image ${activeImageIndex + 1}`}
          draggable="false"
          className="w-full h-full object-cover select-none transition-opacity duration-300"
        />

        {/* Previous Image */}
        {hasMultipleImages && (
          <>
            <button
              type="button"
              onClick={previousImage}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#20244c]/70 hover:bg-[#20244c] text-white flex items-center justify-center shadow-md transition"
            >
              <IoChevronBack size={22} />
            </button>

            {/* Next Image */}
            <button
              type="button"
              onClick={nextImage}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#20244c]/70 hover:bg-[#20244c] text-white flex items-center justify-center shadow-md transition"
            >
              <IoChevronForward size={22} />
            </button>

            {/* Image Counter */}
            <div className="absolute bottom-3 right-3 bg-[#20244c]/85 text-white text-xs font-semibold px-3 py-1.5 rounded-full">
              {activeImageIndex + 1}/{galleryImages.length}
            </div>
          </>
        )}
      </div>

      {/* PROPERTY DETAILS */}
      <div className="p-4 flex flex-col gap-3">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-lg sm:text-xl font-semibold text-gray-800">
              {hotel.name}
            </h3>

            <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-[#20244c]">
              {hotel.type}
            </span>
          </div>

          <div className="text-sm text-gray-500 flex items-center gap-1 mt-1">
            <IoLocationOutline size={16} />
            <p>
              {hotel.area}, {hotel.city}
            </p>
          </div>
        </div>

        {/* AMENITIES */}
        <div className="flex flex-wrap gap-2">
          {visibleAmenities.map((a) => (
            <span
              key={a}
              className="text-xs px-3 py-1 bg-blue-100 text-gray-700 rounded-full border border-blue-200 flex items-center gap-2"
            >
              <AmenityIcon amenity={a} size={16} />
              <span>{a}</span>
            </span>
          ))}

          {remainingCount > 0 && (
            <span className="text-xs px-1 py-1 text-gray-700">
              +{remainingCount} more
            </span>
          )}
        </div>

        {/* PRICE */}
        <div>
          <p className="font-bold text-base sm:text-xl text-black">
            ₹{price.toLocaleString("en-IN")}

            {originalPrice > price && (
              <span className="text-sm text-gray-500 ml-2 line-through">
                ₹{originalPrice.toLocaleString("en-IN")}
              </span>
            )}

            {discount > 0 && (
              <span className="text-sm ml-2 text-secondary">
                {discount}% off
              </span>
            )}
          </p>

          <p className="text-xs text-gray-600">
            {propertyType === "resort"
              ? `From ${cheapestRoom?.name || "room"} · per room per night`
              : "Base price · per night"}
          </p>

          {propertyType !== "function_hall" &&
            hotel.minGuests &&
            hotel.maxGuests && (
              <p className="text-xs text-gray-500 mt-1">
                Guest limit: {hotel.minGuests}–{hotel.maxGuests}
              </p>
            )}

          {propertyType === "function_hall" &&
            hotel.maxCapacity && (
              <p className="text-xs text-gray-500 mt-1">
                Capacity: up to {hotel.maxCapacity} guests
              </p>
            )}
        </div>

        {/* RATINGS */}
        <div className="w-full flex items-center gap-2 text-gray-600 text-xs mt-1">
          <p className="text-white text-center px-1 rounded-md text-sm bg-primary">
            {Number(hotel.guestRating || 0).toFixed(1)} ★
          </p>

          <p>({hotel.reviewsCount || 0} reviews)</p>
        </div>
      </div>
    </div>
  );
}
