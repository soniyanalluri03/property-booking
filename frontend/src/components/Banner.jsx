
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

    return () => window.clearInterval(timer);
  }, [banners.length]);

  if (banners.length === 0) return null;

  const banner = banners[index];

  const content = (
    <div className="w-full max-w-6xl my-8 mx-auto px-5 xl:px-0
      relative rounded-2xl overflow-hidden
      shadow-[0_8px_25px_rgba(32,36,76,0.10)]">

      <img
        src={banner.image_url}
        alt={banner.title || "StayLuxe banner"}
        className="object-cover w-full h-[220px]
          sm:h-[260px] lg:h-[300px]"
      />

      <div className="absolute inset-0 bg-black/35" />

      <div className="absolute top-0 left-0 p-6 sm:p-10">
        <h2 className="text-xl sm:text-2xl md:text-3xl
          lg:text-4xl font-bold text-white
          leading-snug drop-shadow-md">
          {banner.title || "Find Your Perfect Stay"}
        </h2>
      </div>

      {banners.length > 1 && (
        <div className="absolute bottom-4 left-1/2
          -translate-x-1/2 flex items-center gap-2">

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
                  ? "w-7 h-2.5 bg-[#078BDA]"
                  : "w-2.5 h-2.5 bg-white/60 hover:bg-white"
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
