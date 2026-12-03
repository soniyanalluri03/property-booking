import { Link } from "react-router-dom";
import {
  FaArrowLeft,
  FaEdit,
  FaMapMarkerAlt,
  FaStar,
} from "react-icons/fa";


function formatType(value) {
  if (!value) {
    return "Property";
  }

  return String(value)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );
}


function formatStatus(value) {
  if (!value) {
    return "Draft";
  }

  return String(value)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) =>
      char.toUpperCase()
    );
}


export default function HotelHeader({
  property,
  backTo = "/hotels",
  editTo,
  showEdit = true,
}) {
  if (!property) {
    return null;
  }


  const location = [
    property.area,
    property.city,
    property.state,
  ]
    .filter(Boolean)
    .join(", ");


  const status =
    property.status || "draft";


  const isActive =
    ["active", "published"].includes(
      String(status).toLowerCase()
    );


  const resolvedEditPath =
    editTo
    || `/hotels/edit/${property.id}`;


  return (
    <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="relative overflow-hidden bg-gradient-to-r from-[#07183F] via-[#0A1C4F] to-[#20244c] px-5 py-6 md:px-7 md:py-7">
        <div
          className="absolute -right-12 -top-20 h-52 w-52 rounded-full bg-[#078BDA]/10 blur-3xl"
          aria-hidden="true"
        />

        <div
          className="absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-white/5 blur-3xl"
          aria-hidden="true"
        />


        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            {/* Badges */}
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-white/90">
                {formatType(
                  property.type
                  || property.propertyType
                )}
              </span>


              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  isActive
                    ? "bg-green-400/15 text-green-200"
                    : "bg-[#078BDA]/15 text-[#078BDA]"
                }`}
              >
                {formatStatus(status)}
              </span>


              {property.isFeatured && (
                <span className="rounded-full bg-[#078BDA] px-3 py-1 text-xs font-semibold text-[#0A1C4F]">
                  Featured
                </span>
              )}
            </div>


            {/* Property Name */}
            <h1 className="max-w-3xl text-2xl font-bold leading-tight text-white md:text-3xl">
              {property.name}
            </h1>


            {/* Location + Rating */}
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/70">
              {location && (
                <div className="flex items-center gap-2">
                  <FaMapMarkerAlt className="text-[#078BDA]" />

                  <span>
                    {location}
                  </span>
                </div>
              )}


              {property.rating !== null
                && property.rating !== undefined && (
                  <div className="flex items-center gap-2">
                    <FaStar className="text-[#078BDA]" />

                    <span>
                      {Number(
                        property.rating
                      ).toFixed(1)}{" "}
                      Rating
                    </span>
                  </div>
                )}
            </div>
          </div>


          {/* Actions */}
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link
              to={backTo}
              className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/20"
            >
              <FaArrowLeft className="text-xs" />

              Back
            </Link>


            {showEdit && (
              <Link
                to={resolvedEditPath}
                className="inline-flex items-center gap-2 rounded-lg bg-[#078BDA] px-5 py-2.5 text-sm font-semibold text-[#0A1C4F] shadow-sm transition hover:bg-[#e5bd00]"
              >
                <FaEdit />

                Edit Property
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}