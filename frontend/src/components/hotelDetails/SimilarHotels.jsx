
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import HotelCard from "../HotelCard";

export default function SimilarHotels({ displayedHotels, city }) {
  if (!displayedHotels?.length) return null;

  const scrollSlider = (direction) => {
    document.getElementById("similarHotelsSlider")?.scrollBy({
      left: direction * 350,
      behavior: "smooth",
    });
  };

  return (
    <section className="mt-10 py-8">
      <div className="mb-4 flex flex-col px-6 sm:flex-row sm:items-center sm:justify-between sm:px-10 xl:px-0">
        <h2 className="text-lg font-semibold text-gray-900 sm:text-2xl">
          <span className="text-primary">Similar Properties in</span>{" "}
          <span className="text-secondary">{city}</span>
        </h2>
      </div>

      <div className="group relative">
        <button
          type="button"
          onClick={() => scrollSlider(-1)}
          aria-label="Previous similar properties"
          className="absolute left-3 top-1/2 z-20 hidden -translate-y-1/2 rounded-full border border-gray-200 bg-white p-3 text-gray-700 shadow-md transition hover:text-secondary sm:flex cursor-pointer"
        >
          <FaChevronLeft size={18} />
        </button>

        <button
          type="button"
          onClick={() => scrollSlider(1)}
          aria-label="Next similar properties"
          className="absolute right-3 top-1/2 z-20 hidden -translate-y-1/2 rounded-full border border-gray-200 bg-white p-3 text-gray-700 shadow-md transition hover:text-secondary sm:flex cursor-pointer"
        >
          <FaChevronRight size={18} />
        </button>

        <div
          id="similarHotelsSlider"
          className="flex items-stretch gap-5 overflow-x-auto px-6 py-4 scrollbar-hide snap-x snap-mandatory sm:px-12"
        >
          {displayedHotels.map((hotel) => (
            <div
              key={hotel.id}
              className="w-[280px] shrink-0 snap-start sm:w-[320px] md:w-[340px]"
            >
              <div className="h-full [&>*]:h-full">
                <HotelCard hotel={hotel} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
