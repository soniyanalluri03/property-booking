export default function EmptyState({ icon, title, description }) {
  return (
    <section className="rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-2xl text-gray-400">
        {icon}
      </div>

      <h3 className="mt-4 text-lg font-semibold text-[#0A1C4F]">{title}</h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
        {description}
      </p>
    </section>
  );
}
