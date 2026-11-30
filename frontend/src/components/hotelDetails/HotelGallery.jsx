import { useEffect, useState } from "react";
// import { createPortal } from "react-dom";
import {
  MdOutlineArrowForwardIos,
  MdOutlineArrowBackIos,
} from "react-icons/md";
import { RxCross2 } from "react-icons/rx";

const CATEGORIES = [
  "rooms",
  "lobby",
  "reception",
  "facade",
  "entrance",
  "washroom",
  "other",
];

export default function HotelGallery({
  imagesByCategory,
  hidePreview = false,
  initialOpen = false,
  onClose,
}) {
  const [activeCategory, setActiveCategory] = useState("rooms");
  const [currentIndex, setCurrentIndex] = useState(0);
const [galleryOpen, setGalleryOpen] = useState(initialOpen);
  const safeImages = imagesByCategory || {};

  const availableCategories = [
    ...new Set([...CATEGORIES, ...Object.keys(safeImages)]),
  ].filter((cat) => (safeImages[cat] || []).length > 0);

  const primaryCategory = availableCategories[0] || "other";
  const primaryImages = safeImages[primaryCategory] || [];
  const allImages = safeImages[activeCategory] || [];
const closeGallery = () => {
  if (onClose) {
    onClose();
  } else {
    setGalleryOpen(false);
  }
};
  useEffect(() => {
    if (
      !(safeImages[activeCategory] || []).length &&
      availableCategories.length
    ) {
      setActiveCategory(availableCategories[0]);
      setCurrentIndex(0);
    }
  }, [activeCategory, imagesByCategory]);

  const openGallery = (category, index = 0) => {
    const categoryImages = safeImages[category] || [];

    if (!categoryImages.length) {
      return;
    }

    setActiveCategory(category);
    setCurrentIndex(Math.min(index, categoryImages.length - 1));
    setGalleryOpen(true);
  };

  useEffect(() => {
    document.body.style.overflow = galleryOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [galleryOpen]);

  useEffect(() => {
    if (!galleryOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "ArrowRight") {
        nextImage();
      }

      if (e.key === "ArrowLeft") {
        prevImage();
      }

      if (e.key === "Escape") {
  closeGallery();
}
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [galleryOpen, currentIndex, activeCategory]);

  const nextImage = () => {
    const currentCategoryImages = safeImages[activeCategory] || [];
    const total = currentCategoryImages.length;

    if (currentIndex < total - 1) {
      setCurrentIndex((prev) => prev + 1);
      return;
    }

    const categories = availableCategories.length
      ? availableCategories
      : CATEGORIES;

    const currentCatIndex = Math.max(0, categories.indexOf(activeCategory));

    const nextCatIndex = (currentCatIndex + 1) % categories.length;

    const nextCat = categories[nextCatIndex];

    setActiveCategory(nextCat);
    setCurrentIndex(0);
  };

  const prevImage = () => {
    const currentCategoryImages = safeImages[activeCategory] || [];

    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      return;
    }

    const categories = availableCategories.length
      ? availableCategories
      : CATEGORIES;

    const currentCatIndex = Math.max(0, categories.indexOf(activeCategory));

    const prevCatIndex =
      (currentCatIndex - 1 + categories.length) % categories.length;

    const prevCat = categories[prevCatIndex];
    const prevCatImages = safeImages[prevCat] || [];

    setActiveCategory(prevCat);
    setCurrentIndex(Math.max(prevCatImages.length - 1, 0));
  };

  const combinedThumbnails = availableCategories.flatMap((cat) =>
    (safeImages[cat] || []).map((img) => ({
      ...img,
      category: cat,
    })),
  );


  return (
    <>
    {!hidePreview && (
      <div className="grid grid-cols-2 gap-2 overflow-hidden rounded-xl">
        <button
  type="button"
  className="relative z-20 block w-full cursor-pointer text-left"
  onClick={() => {
    openGallery(primaryCategory, 0);
  }}
>
          <img
            src={primaryImages[0]?.url || "/images/h1room.jpeg"}
            alt="Main"
            className="h-42 w-full rounded-xl object-cover shadow-md md:h-82"
          />
        </button>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            className="cursor-pointer text-left"
            onClick={() => openGallery(primaryCategory, 1)}
          >
            <img
              src={
                primaryImages[1]?.url ||
                primaryImages[0]?.url ||
                "/images/h1room.jpeg"
              }
              alt="Side1"
              className="h-20 w-full rounded-xl object-cover shadow-md md:h-40"
            />
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className="cursor-pointer text-left"
              onClick={() => openGallery(primaryCategory, 2)}
            >
              <img
                src={
                  primaryImages[2]?.url ||
                  primaryImages[0]?.url ||
                  "/images/h1room.jpeg"
                }
                alt="Side2"
                className="h-20 w-full rounded-xl object-cover shadow-md md:h-40"
              />
            </button>

            <button
              type="button"
              className="relative h-20 w-full cursor-pointer md:h-40"
              onClick={() => openGallery(primaryCategory, 3)}
            >
              <img
                src={
                  primaryImages[3]?.url ||
                  primaryImages[0]?.url ||
                  "/images/h1room.jpeg"
                }
                alt="Side3"
                className="h-20 w-full rounded-xl object-cover shadow-md md:h-40"
              />

              <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/50 text-sm font-semibold text-white md:text-lg">
                {primaryImages.length > 4
                  ? `+${primaryImages.length - 4} more`
                  : "View More"}
              </div>
            </button>
          </div>
        </div>
      </div>
      )}
      {galleryOpen && (
  <div
    className="fixed inset-0 flex flex-col bg-black/95"
    style={{ zIndex: 999999 }}
  >
    <button
      type="button"
      onClick={closeGallery}
      className="absolute right-5 top-5 cursor-pointer text-3xl font-bold text-white hover:text-secondary"
      style={{ zIndex: 1000000 }}
    >
      <RxCross2 />
    </button>

    <div className="mt-16 flex gap-6 overflow-x-auto whitespace-nowrap border-b border-white/30 px-4 pb-3 text-lg text-white scrollbar-none lg:justify-center">
      {availableCategories.map((cat) => (
        <button
          type="button"
          key={cat}
          onClick={() => {
            setActiveCategory(cat);
            setCurrentIndex(0);
          }}
          className={`cursor-pointer pb-2 capitalize ${
            activeCategory === cat
              ? "font-semibold text-secondary"
              : "text-gray-300 hover:text-secondary"
          }`}
        >
          {cat} ({(safeImages[cat] || []).length})
        </button>
      ))}
    </div>

    <div className="relative flex flex-1 items-center justify-center px-12">
      {allImages.length > 0 && (
        <>
          <button
            type="button"
            onClick={prevImage}
            className="absolute left-3 cursor-pointer text-3xl text-white hover:text-secondary md:left-8 md:text-5xl"
          >
            <MdOutlineArrowBackIos />
          </button>

          <img
            src={allImages[currentIndex]?.url}
            alt={`${activeCategory} ${currentIndex + 1}`}
            className="max-h-[70vh] max-w-[90vw] rounded-xl object-contain shadow-2xl"
          />

          <button
            type="button"
            onClick={nextImage}
            className="absolute right-3 cursor-pointer text-3xl text-white hover:text-secondary md:right-8 md:text-5xl"
          >
            <MdOutlineArrowForwardIos />
          </button>
        </>
      )}
    </div>

    <div className="flex gap-3 overflow-x-auto bg-black/50 px-6 py-4 scrollbar-none">
      {combinedThumbnails.map((thumb) => {
        const categoryImages = safeImages[thumb.category] || [];

        const indexInCategory = categoryImages.findIndex(
          (image) => image.id === thumb.id,
        );

        const isActive =
          thumb.category === activeCategory &&
          indexInCategory === currentIndex;

        return (
          <button
            type="button"
            key={`${thumb.category}-${thumb.id}`}
            onClick={() => {
              setActiveCategory(thumb.category);
              setCurrentIndex(indexInCategory);
            }}
            className="shrink-0 cursor-pointer"
          >
            <img
              src={thumb.url}
              alt={`${thumb.category} thumbnail`}
              className={`h-20 w-32 rounded-lg object-cover transition ${
                isActive
                  ? "scale-105 ring-4 ring-secondary"
                  : "opacity-70 hover:opacity-100"
              }`}
            />
          </button>
        );
      })}
    </div>
  </div>
)}

    </>
  );
}
