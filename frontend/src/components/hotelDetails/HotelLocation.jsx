
const HotelLocation = ({ embedUrl }) => {
  const getStaticEmbedUrl = (url) => {
    if (!url) return "";

    try {
      const mapUrl = new URL(url);

      // Disable map interaction and controls.
      // mapUrl.searchParams.set("zoomControl", "0");
      // mapUrl.searchParams.set("maptypeControl", "0");
      // mapUrl.searchParams.set("streetviewControl", "0");
      // mapUrl.searchParams.set("fullscreenControl", "0");
      // mapUrl.searchParams.set("scrollwheel", "0");
      // mapUrl.searchParams.set("gestureHandling", "none");

      return mapUrl.toString();
    } catch {
      return url;
    }
  };

  return (
    <div className="mt-6">
      <h2 className="py-2 text-xl font-semibold text-[#20244c]">
        Location
      </h2>

      <div className="h-[200px] w-full overflow-hidden rounded-xl border-2 border-[#fc7303] bg-slate-100 shadow-sm sm:h-[300px]">
        {embedUrl ? (
          <iframe
            title="Hotel Location Map"
            src={getStaticEmbedUrl(embedUrl)}
            width="100%"
            height="100%"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="pointer-events-none block border-0"
            tabIndex={-1}
            aria-label="Static hotel location map"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-slate-500">
            No location data available.
          </div>
        )}
      </div>
    </div>
  );
};

export default HotelLocation;