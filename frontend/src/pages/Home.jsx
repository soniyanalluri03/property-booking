import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { IoIosArrowRoundForward } from "react-icons/io";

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
          ...(selectedCity
            ? { city: selectedCity }
            : {}),
          status: "active",
          size: 12,
        });

        const adaptedProperties = adaptProperties(
          result?.items || []
        );
console.log(
  "RAW RESORT:",
  result?.items?.find(
    (item) =>
      String(item.property_type)
        .toLowerCase()
        .includes("resort"),
  ),
);

console.log(
  "ADAPTED RESORT:",
  adaptedProperties.find(
    (item) =>
      String(
        item.propertyType ||
        item.type,
      )
        .toLowerCase()
        .includes("resort"),
  ),
);
        const propertiesWithReviews = await Promise.all(
          adaptedProperties.map(async (property) => {
            try {
              const reviews = await getPropertyReviews(
                property.id
              );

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
                guestRating: Number(
                  property.guestRating || 0
                ),
                reviewsCount: 0,
              };
            }
          })
        );

        if (!cancelled) {
          setProperties(
            propertiesWithReviews
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            getApiError(
              err,
              "Unable to load properties"
            )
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

  return (
    <div className="w-full">
      <SearchBar />
      <Banner />

      <section className="w-full py-3 pb-6">
        <div className="w-full xl:w-3/4 2xl:w-2/3 mx-auto px-5 xl:px-0">
          <h2 className="text-2xl sm:text-3xl font-semibold mb-6 text-primary">
            {selectedCity
              ? `Top picks in ${selectedCity}`
              : "Top picks for you"}
          </h2>

          {loading && (
            <Loader text="Loading stays..." />
          )}

          {!loading && error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
              {error}
            </div>
          )}

          {!loading &&
            !error &&
            topProperties.length === 0 && (
              <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-gray-500">
                No active properties found
                {selectedCity
                  ? ` in ${selectedCity}`
                  : ""}.
              </div>
            )}

          {!loading &&
            !error &&
            topProperties.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 mb-4">
                {topProperties.map(
                  (property) => (
                    <HotelCard
                      key={property.id}
                      hotel={property}
                    />
                  )
                )}
              </div>
            )}

          <div className="flex justify-end">
            <button
              onClick={() => {
                const citySlug = selectedCity
                  ? selectedCity
                      .toLowerCase()
                      .replace(/\s+/g, "-")
                  : "hyderabad";

                navigate(
                  `/${citySlug}/search`
                );
              }}
              className="text-sm font-medium text-[#fc7303] hover:text-[#20244c] transition-colors duration-200 flex items-center cursor-pointer"
            >
              <p>See more</p>

              <p className="text-lg pt-1">
                <IoIosArrowRoundForward />
              </p>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}