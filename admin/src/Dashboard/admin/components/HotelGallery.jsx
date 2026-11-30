import { useEffect, useMemo, useState } from "react";

import {
  MdOutlineArrowBackIos,
  MdOutlineArrowForwardIos,
} from "react-icons/md";

import { FaImages } from "react-icons/fa";

import { RxCross2 } from "react-icons/rx";

const CATEGORIES = [
  "rooms",
  "lobby",
  "reception",
  "facade",
  "entrance",
  "washroom",
  "exterior",
  "interior",
  "other",
];

const CATEGORY_LABELS = {
  rooms: "Rooms",
  lobby: "Lobby",
  reception: "Reception",
  facade: "Facade",
  entrance: "Entrance",
  washroom: "Washroom",
  exterior: "Exterior",
  interior: "Interior",
  other: "Other",
};

function normalizeImages(imagesByCategory = {}) {
  const normalized = {};

  CATEGORIES.forEach((category) => {
    const images = imagesByCategory?.[category] || [];

    normalized[category] = images
      .map((image, index) => {
        if (typeof image === "string") {
          return {
            id: `${category}-${index}`,
            url: image,
          };
        }

        return {
          ...image,
          id: image?.id || `${category}-${index}`,
          url: image?.url || image?.previewUrl || "",
        };
      })
      .filter((image) => Boolean(image.url));
  });

  return normalized;
}

export default function HotelGallery({
  imagesByCategory,
  propertyName = "Property",
}) {
  const safeImages = useMemo(
    () => normalizeImages(imagesByCategory),
    [imagesByCategory],
  );

  const allImages = useMemo(
    () =>
      CATEGORIES.flatMap((category) =>
        (safeImages[category] || []).map((image, index) => ({
          ...image,
          category,
          categoryIndex: index,
        })),
      ),
    [safeImages],
  );

  const availableCategories = useMemo(
    () =>
      CATEGORIES.filter((category) => (safeImages[category] || []).length > 0),
    [safeImages],
  );

  const [galleryOpen, setGalleryOpen] = useState(false);

  const [activeCategory, setActiveCategory] = useState("");

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!activeCategory && availableCategories.length) {
      setActiveCategory(availableCategories[0]);
    }
  }, [activeCategory, availableCategories]);

  useEffect(() => {
    if (!galleryOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [galleryOpen]);

  const categoryImages = safeImages[activeCategory] || [];

  const openGallery = (category, index = 0) => {
    const images = safeImages[category] || [];

    if (!images.length) {
      return;
    }

    setActiveCategory(category);

    setCurrentIndex(Math.min(index, images.length - 1));

    setGalleryOpen(true);
  };

  const moveToCategory = (direction) => {
    if (availableCategories.length === 0) {
      return;
    }

    const currentCategoryIndex = availableCategories.indexOf(activeCategory);

    const safeCurrentIndex =
      currentCategoryIndex >= 0 ? currentCategoryIndex : 0;

    const nextCategoryIndex =
      (safeCurrentIndex + direction + availableCategories.length) %
      availableCategories.length;

    const nextCategory = availableCategories[nextCategoryIndex];

    const nextImages = safeImages[nextCategory] || [];

    setActiveCategory(nextCategory);

    setCurrentIndex(direction > 0 ? 0 : Math.max(nextImages.length - 1, 0));
  };

  const nextImage = () => {
    if (categoryImages.length === 0) {
      return;
    }

    if (currentIndex < categoryImages.length - 1) {
      setCurrentIndex((current) => current + 1);

      return;
    }

    moveToCategory(1);
  };

  const previousImage = () => {
    if (categoryImages.length === 0) {
      return;
    }

    if (currentIndex > 0) {
      setCurrentIndex((current) => current - 1);

      return;
    }

    moveToCategory(-1);
  };

  useEffect(() => {
    if (!galleryOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setGalleryOpen(false);
      }

      if (event.key === "ArrowRight") {
        nextImage();
      }

      if (event.key === "ArrowLeft") {
        previousImage();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [galleryOpen, activeCategory, currentIndex, categoryImages.length]);

  if (allImages.length === 0) {
    return (
      <section className="flex min-h-56 items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-xl text-gray-400">
            <FaImages />
          </div>

          <p className="mt-3 font-medium text-gray-600">No property images</p>

          <p className="mt-1 text-sm text-gray-400">
            Images will appear here once they are uploaded.
          </p>
        </div>
      </section>
    );
  }

  const mainImage = allImages[0];

  const secondImage = allImages[1] || mainImage;

  const thirdImage = allImages[2] || mainImage;

  const fourthImage = allImages[3] || mainImage;

  return (
    <>
      {/* Same gallery layout used on customer property page */}
      <div className="grid grid-cols-2 gap-2 overflow-hidden rounded-xl">
        <button
          type="button"
          onClick={() =>
            openGallery(mainImage.category, mainImage.categoryIndex)
          }
          className="h-[168px] overflow-hidden rounded-xl md:h-[328px]"
        >
          <img
            src={mainImage.url}
            alt={`${propertyName} main`}
            className="h-full w-full object-cover"
          />
        </button>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() =>
              openGallery(secondImage.category, secondImage.categoryIndex)
            }
            className="h-20 overflow-hidden rounded-xl md:h-40"
          >
            <img
              src={secondImage.url}
              alt={`${propertyName} image`}
              className="h-full w-full object-cover"
            />
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                openGallery(thirdImage.category, thirdImage.categoryIndex)
              }
              className="h-20 overflow-hidden rounded-xl md:h-40"
            >
              <img
                src={thirdImage.url}
                alt={`${propertyName} image`}
                className="h-full w-full object-cover"
              />
            </button>

            <button
              type="button"
              onClick={() =>
                openGallery(fourthImage.category, fourthImage.categoryIndex)
              }
              className="group relative h-20 overflow-hidden rounded-xl md:h-40"
            >
              <img
                src={fourthImage.url}
                alt={`${propertyName} image`}
                className="h-full w-full object-cover"
              />

              <div className="absolute inset-0 flex items-center justify-center bg-black/50 transition group-hover:bg-black/60">
                <span className="text-sm font-semibold text-white md:text-lg">
                  {allImages.length > 4
                    ? `+${allImages.length - 4} more`
                    : "View More"}
                </span>
              </div>
            </button>
          </div>
        </div>
      </div>
      {/* Full Screen Gallery */}
      {galleryOpen && (
        <div className="fixed inset-0 z-[9999] flex h-screen flex-col bg-black/95">
          {/* Top */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 md:px-6">
            <div>
              <p className="font-semibold text-white">{propertyName}</p>

              <p className="text-xs text-white/50">
                {CATEGORY_LABELS[activeCategory]} · {currentIndex + 1} of{" "}
                {categoryImages.length}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setGalleryOpen(false)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-xl text-white transition hover:bg-white/20 hover:text-[#fc7303]"
              aria-label="Close gallery"
            >
              <RxCross2 />
            </button>
          </div>

          {/* Categories */}
          <div className="flex shrink-0 gap-2 overflow-x-auto border-b border-white/10 px-4 py-3 md:justify-center md:px-6">
            {availableCategories.map((category) => (
              <button
                type="button"
                key={category}
                onClick={() => {
                  setActiveCategory(category);

                  setCurrentIndex(0);
                }}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition md:text-sm ${
                  activeCategory === category
                    ? "bg-[#fc7303] text-[#0A1C4F]"
                    : "bg-white/10 text-white/70 hover:bg-white/15 hover:text-white"
                }`}
              >
                {CATEGORY_LABELS[category]} ({safeImages[category]?.length})
              </button>
            ))}
          </div>

          {/* Main Image */}
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-12 py-4 md:px-20">
            <button
              type="button"
              onClick={previousImage}
              className="absolute left-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-xl text-white backdrop-blur transition hover:bg-white/20 hover:text-[#fc7303] md:left-6 md:h-12 md:w-12 md:text-2xl"
              aria-label="Previous image"
            >
              <MdOutlineArrowBackIos />
            </button>

            {categoryImages[currentIndex] && (
              <img
                src={categoryImages[currentIndex].url}
                alt={`${propertyName} ${CATEGORY_LABELS[activeCategory]}`}
                className="max-h-full max-w-full rounded-xl object-contain shadow-2xl"
              />
            )}

            <button
              type="button"
              onClick={nextImage}
              className="absolute right-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-xl text-white backdrop-blur transition hover:bg-white/20 hover:text-[#fc7303] md:right-6 md:h-12 md:w-12 md:text-2xl"
              aria-label="Next image"
            >
              <MdOutlineArrowForwardIos />
            </button>
          </div>

          {/* Thumbnails */}
          <div className="shrink-0 border-t border-white/10 bg-black/40 px-4 py-3">
            <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto pb-1">
              {allImages.map((image, index) => {
                const active =
                  image.category === activeCategory &&
                  image.categoryIndex === currentIndex;

                return (
                  <button
                    type="button"
                    key={`${image.category}-${image.id}-${index}`}
                    onClick={() => {
                      setActiveCategory(image.category);

                      setCurrentIndex(image.categoryIndex);
                    }}
                    className={`shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      active
                        ? "border-[#fc7303] opacity-100"
                        : "border-transparent opacity-50 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={image.url}
                      alt=""
                      className="h-14 w-20 object-cover md:h-16 md:w-24"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
