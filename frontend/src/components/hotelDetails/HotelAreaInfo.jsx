import {
  MdLocationCity,
  MdDirectionsBus,
  MdOutlineEmojiNature,
} from "react-icons/md";
import { IoFastFoodOutline } from "react-icons/io5";
import { GiAirplaneDeparture } from "react-icons/gi";

export default function HotelAreaInfo({ areaInfo = {} }) {
  const sections = [
    {
      key: "attractions",
      icon: MdLocationCity,
      label: "Attractions",
    },
    {
      key: "restaurants",
      icon: IoFastFoodOutline,
      label: "Restaurants",
    },
    {
      key: "transport",
      icon: MdDirectionsBus,
      label: "Transport",
    },
    {
      key: "airports",
      icon: GiAirplaneDeparture,
      label: "Airports",
    },
    {
      key: "naturalBeauty",
      icon: MdOutlineEmojiNature,
      label: "Natural Beauty",
    },
  ];

  const availableSections = sections.filter(
    (section) =>
      Array.isArray(areaInfo?.[section.key]) &&
      areaInfo[section.key].length > 0
  );

  if (availableSections.length === 0) return null;

  return (
  <div className="mt-4">
    <h3 className="font-bold text-lg mb-3">Area Info</h3>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-gray-700">
      {availableSections.map((section) => {
        const Icon = section.icon;
        const items = areaInfo[section.key] || [];

        return (
          <div key={section.key}>
            <div className="flex items-center mb-2">
              <Icon className="text-2xl mr-2 text-[#20244c]" />

              <p className="font-semibold text-lg">
                {section.label}
              </p>
            </div>

            <ul className="space-y-2 ml-8">
              {items.map((item, i) => (
                <li
                  key={`${item?.name || "item"}-${i}`}
                  className="flex justify-between gap-4 pr-4"
                >
                  <span className="flex-1">
                    {item?.name || "-"}
                  </span>

                  {item?.distance && (
                    <span className="text-gray-500 whitespace-nowrap">
                      {item.distance}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  </div>
);
}