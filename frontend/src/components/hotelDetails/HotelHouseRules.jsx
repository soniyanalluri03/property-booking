import {
  MdFreeCancellation,
  MdChildCare,
  MdOutlinePets,
} from "react-icons/md";
import {
  BsPersonCheckFill,
  BsArrowBarRight,
  BsArrowBarLeft,
} from "react-icons/bs";
import { FaRegCreditCard } from "react-icons/fa";

export default function HotelHouseRules({ houseRules = {} }) {
  const acceptedCards = Array.isArray(houseRules?.acceptedCards)
    ? houseRules.acceptedCards
    : [];

  const rules = [
    {
      icon: BsArrowBarRight,
      label: "Check-in",
      value: houseRules?.checkIn || "",
    },
    {
      icon: BsArrowBarLeft,
      label: "Check-out",
      value: houseRules?.checkOut || "",
    },
    {
      icon: MdFreeCancellation,
      label: "Cancellation",
      value: houseRules?.cancellation || "",
    },
    {
      icon: MdChildCare,
      label: "Children & Beds",
      value: houseRules?.childrenAndBeds || "",
    },
    {
      icon: BsPersonCheckFill,
      label: "Age Restriction",
      value: houseRules?.ageRestriction || "",
    },
    {
      icon: MdOutlinePets,
      label: "Pets",
      value: houseRules?.pets || "",
    },
    {
      icon: FaRegCreditCard,
      label: "Accepted Payment Methods",
      value: acceptedCards.join(", "),
    },
  ];

  // Don't show empty rules
  const visibleRules = rules.filter(
    (rule) =>
      rule.value !== undefined &&
      rule.value !== null &&
      String(rule.value).trim() !== ""
  );

  if (visibleRules.length === 0) return null;

  return (
  <div className="mt-6">
    <h2 className="text-lg font-semibold mb-4">House Rules</h2>

    <ul className="text-base text-gray-700 space-y-4">
      {visibleRules.map((rule, idx) => {
        const Icon = rule.icon;

        return (
          <li key={idx} className="flex items-start gap-3">
            <div className="flex items-center w-40 sm:w-48 shrink-0">
              <Icon className="text-xl mr-2 text-[#20244c]" />
              <strong>{rule.label}:</strong>
            </div>

            <span>{rule.value}</span>
          </li>
        );
      })}
    </ul>
  </div>
);
}