export default function CountBadge({ count, active }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
        active ? "bg-white/15 text-white" : "bg-gray-100 text-gray-500"
      }`}
    >
      {count}
    </span>
  );
}
