
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiMapPin, FiArrowRight } from "react-icons/fi";

import Banner from "../components/Banner";
import SearchBar from "../components/SearchBar";
import HotelCard from "../components/HotelCard";

import {
  getProperties,
  getPropertyReviews,
  getApiError,
} from "../api";

import { adaptProperties } from "../adapters/propertyAdapter";
import Loader from "../components/Loader";

export default function Home() {
  const navigate = useNavigate();
  const { city } = useParams();

  const selectedCity = city
    ? city.replace(/-/g, " ")
    : "";

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError("");

        const result = await getProperties({
          ...(selectedCity ? { city: selectedCity } : {}),
          status: "active",
          size: 12,
        });

        const adaptedProperties = adaptProperties(
          result?.items || []
        );

        const propertiesWithReviews = await Promise.all(
          adaptedProperties.map(async (property) => {
            try {
              const reviews = await getPropertyReviews(property.id);

              const reviewRows = Array.isArray(reviews)
                ? reviews
                : [];

              const reviewsCount = reviewRows.length;

              const guestRating = reviewsCount
                ? reviewRows.reduce(
                    (sum, review) =>
                      sum + Number(review.rating || 0),
                    0
                  ) / reviewsCount
                : 0;

              return {
                ...property,
                guestRating,
                reviewsCount,
              };
            } catch {
              return {
                ...property,
                guestRating: Number(property.guestRating || 0),
                reviewsCount: 0,
              };
            }
          })
        );

        if (!cancelled) {
          setProperties(propertiesWithReviews);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            getApiError(err, "Unable to load properties")
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [selectedCity]);

  const topProperties = properties.slice(0, 6);

  const handleSeeMore = () => {
    const citySlug = selectedCity
      ? selectedCity.toLowerCase().replace(/\s+/g, "-")
      : "hyderabad";

    navigate(`/${citySlug}/search`);
  };

  return (
    <main className="w-full min-h-screen bg-white">

      {/* SEARCH SECTION */}
      <SearchBar />

      {/* BANNER SECTION */}
      <section className="w-full bg-white pb-5">
        <Banner />
      </section>

      {/* PROPERTY DISCOVERY SECTION */}
      <section className="w-full xl:py-3  py-12 sm:py-16">

        <div className="w-full max-w-6xl mx-auto px-5">

          {/* SECTION HEADER */}
          <div className="flex flex-col sm:flex-row
            sm:items-end sm:justify-between gap-5 mb-9">

            <div className="space-y-3">

              {/* SMALL LABEL */}
              <div className="flex items-center gap-2">
                <span className="w-8 h-[3px]
                  rounded-full bg-[#078BDA]" />

                <span className="text-xs font-bold
                  tracking-[0.16em] uppercase
                  text-[#078BDA]">
                  Explore StayLuxe
                </span>
              </div>

              {/* MAIN HEADING */}
              <h2 className="text-2xl sm:text-3xl
                md:text-[34px] font-bold
                text-[#20244c] tracking-tight">

                {selectedCity
                  ? `Popular stays in ${selectedCity}`
                  : "Find Your Perfect Getaway"}

              </h2>

              <p className="text-sm sm:text-base
                text-[#78849A] max-w-xl leading-relaxed">

                Discover beautiful places to stay,
                relax and create unforgettable memories.

              </p>

              {/* SELECTED CITY */}
              {selectedCity && (
                <div className="inline-flex items-center
                  gap-2 px-3 py-1.5 rounded-full
                  bg-white border border-[#DCEBFA]">

                  <FiMapPin className="text-[#078BDA]" />

                  <span className="text-xs font-semibold
                    text-[#20244c] capitalize">
                    {selectedCity}
                  </span>

                </div>
              )}

            </div>

            {/* VIEW ALL DESKTOP */}
            <button
              onClick={handleSeeMore}
              className="hidden sm:inline-flex items-center
                gap-2 px-5 py-2.5 rounded-xl
                bg-white border border-[#DCEBFA]
                text-[#20244c] text-sm font-semibold
                shadow-sm hover:border-[#078BDA]
                hover:text-[#078BDA]
                transition-all duration-300
                group cursor-pointer whitespace-nowrap"
            >
              View all properties

              <FiArrowRight
                className="text-lg transition-transform
                  group-hover:translate-x-1"
              />
            </button>

          </div>

          {/* LOADING STATE */}
          {loading && (
            <div className="bg-white rounded-2xl
              border border-[#E7EEF8] py-14">

              <Loader text="Finding beautiful stays..." />

            </div>
          )}

          {/* ERROR STATE */}
          {!loading && error && (
            <div className="bg-white border border-red-100
              rounded-2xl p-8 text-center">

              <div className="text-red-500 font-semibold">
                Unable to load properties
              </div>

              <p className="text-sm text-gray-500 mt-2">
                {error}
              </p>

              <button
                onClick={() => window.location.reload()}
                className="mt-4 px-5 py-2.5 rounded-lg
                  bg-[#20244c] text-white text-sm
                  font-semibold hover:bg-[#078BDA]
                  transition cursor-pointer"
              >
                Try again
              </button>

            </div>
          )}

          {/* EMPTY STATE */}
          {!loading &&
            !error &&
            topProperties.length === 0 && (

              <div className="bg-white rounded-2xl
                border border-[#E5EDF7]
                px-5 py-16 text-center">

                <div className="w-16 h-16 mx-auto mb-5
                  rounded-2xl bg-[#EDF5FF]
                  flex items-center justify-center">

                  <FiMapPin className="text-3xl
                    text-[#078BDA]" />

                </div>

                <h3 className="text-xl font-bold
                  text-[#20244c]">
                  No properties available
                </h3>

                <p className="mt-2 text-sm
                  text-[#78849A]">
                  We couldn't find active properties
                  {selectedCity ? ` in ${selectedCity}` : ""}.
                  Please explore another location.
                </p>

              </div>
            )}

          {/* PROPERTY GRID */}
          {!loading &&
            !error &&
            topProperties.length > 0 && (

              <div className="grid grid-cols-1
                sm:grid-cols-2 xl:grid-cols-3
                gap-5 lg:gap-7">

                {topProperties.map((property) => (
                  <HotelCard
                    key={property.id}
                    hotel={property}
                  />
                ))}

              </div>
            )}

          {/* VIEW ALL MOBILE */}
          {!loading && !error &&
            topProperties.length > 0 && (
              <div className="flex justify-center sm:hidden mt-9">

                <button
                  onClick={handleSeeMore}
                  className="inline-flex items-center
                    gap-2 px-6 py-3 rounded-xl
                    bg-white border border-[#DCEBFA]
                    text-[#20244c] text-sm font-semibold
                    shadow-sm hover:border-[#078BDA]
                    transition-all cursor-pointer"
                >
                  View all properties
                  <FiArrowRight className="text-lg" />
                </button>

              </div>
            )}

        </div>
      </section>

      {/* BOTTOM SPACING */}
      <div className="h-8 bg-white" />

    </main>
  );
}
