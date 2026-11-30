
import { useEffect, useState } from "react";
import { getBanners } from "../api";

export default function Banner() {
  const [banners, setBanners] = useState([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    getBanners()
      .then((rows) => {
        setBanners(rows || []);
      })
      .catch(() => {
        setBanners([]);
      });
  }, []);

  useEffect(() => {
    if (banners.length < 2) return undefined;

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % banners.length);
    }, 5000);

    return () => {
      window.clearInterval(timer);
    };
  }, [banners.length]);

  if (banners.length === 0) return null;

  const banner = banners[index];

  const content = (
    <div className="w-full xl:w-3/4 2xl:w-2/3 my-8 mx-auto px-5 xl:px-0 relative rounded-xl overflow-hidden shadow-lg">
      <img
        src={banner.image_url}
        alt={banner.title || "TripAlt banner"}
        className="object-cover w-full h-60"
      />

      <div className="absolute inset-0 bg-black/40" />

      <div className="absolute top-0 left-0 p-6 sm:p-10">
        <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white leading-snug drop-shadow-md">
          {banner.title || "Book Your Perfect Stay"}
        </h2>
      </div>

      {banners.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
          {banners.map((bannerItem, i) => (
            <button
              key={bannerItem.id || i}
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIndex(i);
              }}
              className={`rounded-full transition-all duration-300 ${
                i === index
                  ? "w-3 h-3 bg-white"
                  : "w-2.5 h-2.5 bg-white/50 hover:bg-white/80"
              }`}
              aria-label={`Banner ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="w-full">
      {banner.link ? (
        <a
          href={banner.link}
          className="block w-full"
          target="_blank"
          rel="noreferrer"
        >
          {content}
        </a>
      ) : (
        content
      )}
    </div>
  );
}
