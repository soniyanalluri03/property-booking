import AmenityIcon from "../AmenityIcon";

export default function HotelAmenities({ amenities = [] }) {
  return (
    <div className="mt-6">
      <h2 className="mb-2 text-lg font-semibold">Amenities</h2>

      <div className="flex flex-wrap gap-3">
        {amenities.map((amenity) => (
          <span
            key={amenity}
            className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-gray-700"
          >
            <AmenityIcon amenity={amenity} size={18} />
            <span className="text-sm">{amenity}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
