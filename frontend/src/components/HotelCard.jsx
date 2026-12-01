
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  IoLocationOutline,
  IoChevronBack,
  IoChevronForward,
} from "react-icons/io5";
import { FiUsers, FiArrowUpRight } from "react-icons/fi";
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

  const currentImage =
    galleryImages[activeImageIndex] || previewImage;

  useEffect(() => {
    setActiveImageIndex(0);
  }, [hotel.id]);

  const nextImage = (e) => {
    e.stopPropagation();

    setActiveImageIndex(
      (current) => (current + 1) % galleryImages.length
    );
  };

  const previousImage = (e) => {
    e.stopPropagation();

    setActiveImageIndex(
      (current) =>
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

    setActiveImageIndex((current) =>
      difference > 0
        ? (current + 1) % galleryImages.length
        : (current - 1 + galleryImages.length) % galleryImages.length
    );
  };

  const amenities = hotel.amenities || [];
  const visibleAmenities = amenities.slice(0, 3);

  const remainingCount = Math.max(
    0,
    amenities.length - visibleAmenities.length
  );

  const propertyType = String(
    hotel.propertyType ||
      hotel.property_type ||
      hotel.type ||
      ""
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

  const rating = Number(hotel.guestRating || 0);

 
return (
  <article
    onClick={navigateToProperty}
    className="group w-full bg-white rounded-2xl
      overflow-hidden cursor-pointer
      border border-[#E5ECF5]
      shadow-[0_2px_12px_rgba(32,36,76,0.04)]
      hover:shadow-[0_8px_24px_rgba(32,36,76,0.10)]
      hover:border-[#C8DDF3]
      transition-all duration-300"
  >

    {/* PROPERTY IMAGE */}
    <div
      className="relative w-full h-52 sm:h-56
        overflow-hidden bg-[#EDF3FA]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <img
        src={currentImage}
        alt={hotel.name || "StayLuxe property"}
        draggable="false"
        className="w-full h-full object-cover
          select-none transition-transform duration-500
          group-hover:scale-[1.025]"
      />

      {/* Subtle image overlay */}
      <div className="absolute inset-0
        bg-gradient-to-t from-[#20244c]/25
        via-transparent to-[#20244c]/5
        pointer-events-none"
      />

      {/* PROPERTY TYPE */}
      <div className="absolute top-3 left-3">
        <span className="inline-flex items-center gap-1.5
          bg-white/95 backdrop-blur-md
          px-3 py-1.5 rounded-lg
          text-[#20244c] text-[11px]
          font-semibold shadow-sm capitalize">

          <span className="w-1.5 h-1.5 rounded-full bg-[#078BDA]" />

          {String(hotel.type || propertyType).replace(/_/g, " ")}
        </span>
      </div>

      {/* DISCOUNT */}
      {discount > 0 && (
        <div className="absolute top-3 right-3">
          <span className="bg-[#F5CC00] text-[#20244c]
            text-[11px] font-bold
            px-3 py-1.5 rounded-lg shadow-sm">
            {discount}% OFF
          </span>
        </div>
      )}

      {/* IMAGE NAVIGATION */}
      {hasMultipleImages && (
        <>
          <button
            type="button"
            onClick={previousImage}
            aria-label="Previous image"
            className="absolute left-3 top-1/2
              -translate-y-1/2 w-8 h-8
              rounded-full bg-white/90
              text-[#20244c] flex items-center
              justify-center shadow-sm
              hover:bg-[#20244c] hover:text-white
              transition-all"
          >
            <IoChevronBack size={18} />
          </button>

          <button
            type="button"
            onClick={nextImage}
            aria-label="Next image"
            className="absolute right-3 top-1/2
              -translate-y-1/2 w-8 h-8
              rounded-full bg-white/90
              text-[#20244c] flex items-center
              justify-center shadow-sm
              hover:bg-[#20244c] hover:text-white
              transition-all"
          >
            <IoChevronForward size={18} />
          </button>

          {/* IMAGE COUNTER */}
          <div className="absolute bottom-3 right-3
            bg-[#20244c]/75 backdrop-blur-md
            text-white text-[10px] font-medium
            px-2.5 py-1 rounded-md">
            {activeImageIndex + 1}/{galleryImages.length}
          </div>
        </>
      )}
    </div>

    {/* PROPERTY DETAILS */}
    <div className="p-4 flex flex-col gap-3">

      {/* NAME AND LOCATION */}
      <div>
        <div className="flex items-center justify-between gap-2">

          <h3 className="text-[16px] sm:text-[17px]
            font-bold text-[#20244c]
            leading-snug truncate
            group-hover:text-[#078BDA]
            transition-colors">
            {hotel.name}
          </h3>

          <FiArrowUpRight
            className="shrink-0 text-[#A4B0C0]
              group-hover:text-[#078BDA]
              transition-colors"
          />

        </div>

        <div className="flex items-center gap-1.5 mt-1.5
          text-[12px] text-[#8290A5]">

          <IoLocationOutline
            size={15}
            className="text-[#078BDA] shrink-0"
          />

          <span className="truncate">
            {hotel.area}, {hotel.city}
          </span>

        </div>
      </div>

      {/* AMENITIES */}
   
{amenities.length > 0 && (
  <div className="flex items-center gap-2 overflow-hidden">
    {visibleAmenities.map((a) => (
      <span
        key={a}
        className="inline-flex shrink-0 items-center gap-1.5
          px-2.5 py-1.5 rounded-full
          bg-[#F4F7FB]
          text-[#53647D] text-[10px]
          font-medium"
      >
        <span className="text-[#078BDA]">
          <AmenityIcon amenity={a} size={13} />
        </span>
        {a}
      </span>
    ))}

    {remainingCount > 0 && (
      <span className="shrink-0 text-[10px]
        font-semibold text-[#078BDA]">
        +{remainingCount} more
      </span>
    )}
  </div>
)}
      {/* SOFT DIVIDER */}
      <div className="border-t border-[#EDF1F7]" />

      {/* PRICE AND RATING */}

<div className="flex items-end justify-between gap-2 pt-3
  border-t border-[#EAEFF5]">

  {/* PRICE */}
  <div className="min-w-0">
    <p className="text-[10px] font-medium text-[#8995A7] mb-1">
      Starting price
    </p>

    <div className="flex items-baseline gap-1.5 flex-wrap">
      <span className="text-[21px] font-extrabold
        tracking-tight text-[#20244c]">
        ₹{price.toLocaleString("en-IN")}
      </span>

      {originalPrice > price && (
        <span className="text-[11px] text-[#A2ACB9] line-through">
          ₹{originalPrice.toLocaleString("en-IN")}
        </span>
      )}
    </div>

    <p className="text-[10px] text-[#8995A7] mt-0.5">
      {propertyType === "resort"
        ? "Per room / night"
        : "Base price"}
    </p>
  </div>

  {/* RATING */}
  <div className="flex flex-col items-end gap-1 shrink-0">
    <div className="flex items-center gap-1.5
      bg-[#20244c] px-3 py-2 rounded-xl">

      <span className="text-[#F5CC00] text-sm">★</span>

      <span className="text-white text-xs font-bold">
        {rating.toFixed(1)}
      </span>
    </div>

    <span className="text-[10px] text-[#8995A7]">
      {hotel.reviewsCount || 0} reviews
    </span>
  </div>
</div>

{/* GUEST INFORMATION */}
{propertyType !== "function_hall" &&
  hotel.minGuests &&
  hotel.maxGuests && (
    <div className="flex items-center gap-2
      bg-[#F5F8FC] rounded-lg px-3 py-2
      text-[11px] text-[#65758B]">

      <FiUsers className="text-[#078BDA]" size={14} />

      <span>
        Accommodates{" "}
        <strong className="text-[#20244c] font-semibold">
          {hotel.minGuests}–{hotel.maxGuests} guests
        </strong>
      </span>
    </div>
  )}

{propertyType === "function_hall" &&
  hotel.maxCapacity && (
    <div className="flex items-center gap-2
      bg-[#F5F8FC] rounded-lg px-3 py-2
      text-[11px] text-[#65758B]">

      <FiUsers className="text-[#078BDA]" size={14} />

      <span>
        Capacity:{" "}
        <strong className="text-[#20244c] font-semibold">
          Up to {hotel.maxCapacity} guests
        </strong>
      </span>
    </div>
  )}

    </div>
  </article>
);

}
