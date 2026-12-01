
import React from "react";
import {
  FaHouse,
  FaArrowRight,
  FaArrowUpRightFromSquare,
  FaGem,
  FaUsers,
  FaLeaf,
  FaHeart,
  FaShieldHalved,
} from "react-icons/fa6";

const propertyTypes = [
  {
    name: "Hotels",
    description: "Comfort, convenience and a great stay, wherever you go.",
    image:
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Resorts",
    description: "Relax, recharge and escape the ordinary.",
    image:
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Farmhouses",
    description: "Private retreats for family time and memorable gatherings.",
    image:
      "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Function Halls",
    description: "Elegant spaces for celebrations and special occasions.",
    image:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=85",
  },
];

const values = [
  {
    icon: <FaGem />,
    title: "Trust",
    description: "A transparent and reliable experience.",
  },
  {
    icon: <FaUsers />,
    title: "Choice",
    description: "A diverse range of curated properties.",
  },
  {
    icon: <FaLeaf />,
    title: "Experience",
    description: "Spaces that turn plans into lasting memories.",
  },
];

const AboutUs = () => {
  return (
    <main className="min-h-screen bg-white text-[#142B50]">

      {/* HERO */}
      <section className="relative flex min-h-[480px] items-center overflow-hidden sm:min-h-[540px] lg:min-h-[590px]">

        <img
          src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=2200&q=90"
          alt="Luxury villa overlooking a beautiful landscape"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#071D35]/95 via-[#102B49]/75 to-transparent" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-20 sm:px-10 lg:px-12">

          <div className="max-w-2xl">

            <div className="mb-6 flex items-center gap-4">
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-blue-200">
                Our Story
              </span>
              <span className="h-px w-12 bg-blue-300" />
            </div>

            <h1 className="font-serif text-5xl font-semibold leading-[1.12] tracking-tight text-white sm:text-6xl lg:text-7xl">
              A better place to
              <span className="block text-blue-200">
                find your place.
              </span>
            </h1>

            <p className="mt-7 max-w-lg text-base leading-7 text-white/80 sm:text-lg">
              StayLuxe brings together exceptional stays and unique
              spaces — from relaxing getaways to grand celebrations —
              all in one trusted platform.
            </p>

            <a
              href="#spaces"
              className="mt-8 inline-flex items-center gap-4 border border-white/70 px-6 py-3 text-sm font-semibold text-white transition hover:border-blue-400 hover:bg-[#2685E8] hover:text-white"
            >
              Discover StayLuxe
              <FaArrowRight />
            </a>

          </div>
        </div>
      </section>

      {/* BRAND STORY */}
      <section id="story" className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-20 sm:px-10 lg:grid-cols-2 lg:gap-20 lg:px-12 lg:py-24">

        <div className="max-w-xl">

          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#2685E8]">
            The StayLuxe Story
          </span>

          <h2 className="mt-5 font-serif text-4xl font-semibold leading-tight text-[#142B50] sm:text-5xl">
            Every journey deserves a setting worth remembering.
          </h2>

          <div className="mt-6 h-1 w-14 bg-[#2685E8]" />

          <p className="mt-6 text-[15px] leading-7 text-slate-600">
            StayLuxe was created with a simple belief — finding the
            right space should be effortless, enjoyable and inspiring.
            We bring together a curated range of hotels, resorts,
            farmhouses and function halls, giving you more choices
            for the moments that matter.
          </p>

          <p className="mt-4 text-[15px] leading-7 text-slate-600">
            Whether you are planning a peaceful escape, a family
            gathering or a special celebration, we make it easier
            to discover spaces that fit your plans.
          </p>

          <a
            href="#spaces"
            className="mt-7 inline-flex items-center gap-3 text-sm font-bold text-[#2685E8] transition hover:gap-5"
          >
            Explore our spaces
            <FaArrowRight />
          </a>

        </div>

        <div className="relative">

          <img
            src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85"
            alt="Beautiful luxury property interior"
            className="h-[350px] w-full object-cover sm:h-[460px]"
          />

          <div className="absolute -bottom-5 -left-5 hidden bg-[#142B50] px-7 py-6 text-white sm:block">
            <p className="font-serif text-3xl">StayLuxe</p>
            <p className="mt-1 text-xs tracking-widest text-blue-200">
              STAY BETTER. LIVE LUXURIOUSLY.
            </p>
          </div>

        </div>
      </section>

      {/* PROPERTY COLLECTION */}
      <section id="spaces" className="bg-[#F8F6F1] py-20 sm:py-24">

        <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">

          <div className="mb-10 text-center">

            <div className="flex items-center justify-center gap-5">
              <span className="h-px w-10 bg-[#2685E8]" />
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#142B50]">
                Our Spaces
              </span>
              <span className="h-px w-10 bg-[#2685E8]" />
            </div>

            <h2 className="mt-5 font-serif text-4xl font-semibold text-[#142B50] sm:text-5xl">
              Spaces for every kind of escape.
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-500">
              From peaceful stays to unforgettable celebrations,
              discover spaces that make every occasion special.
            </p>

          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

            {propertyTypes.map((item) => (
              <article
                key={item.name}
                className="group relative h-[340px] overflow-hidden bg-[#142B50]"
              >

                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-6 text-white">

                  <h3 className="font-serif text-2xl font-semibold">
                    {item.name}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-white/80">
                    {item.description}
                  </p>

                  <div className="mt-4 flex items-center gap-2 text-xs font-semibold tracking-wide text-blue-200 opacity-0 transition duration-300 group-hover:opacity-100">
                    DISCOVER
                    <FaArrowUpRightFromSquare />
                  </div>

                </div>
              </article>
            ))}

          </div>
        </div>
      </section>

      {/* GUESTS AND PROPERTY OWNERS */}
      <section className="grid lg:min-h-[460px] lg:grid-cols-2">

        <div className="relative min-h-[340px] overflow-hidden lg:min-h-full">

          <img
            src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=85"
            alt="Friends enjoying time together"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />

        </div>

        <div className="flex items-center bg-[#142B50] px-7 py-16 text-white sm:px-12 lg:px-16">

          <div className="max-w-xl">

            <span className="text-xs font-bold uppercase tracking-[0.22em] text-blue-300">
              Made for every occasion
            </span>

            <h2 className="mt-5 font-serif text-4xl font-semibold leading-tight sm:text-5xl">
              For guests. For hosts.
              <span className="block text-blue-200">
                For every occasion.
              </span>
            </h2>

            <div className="mt-6 h-1 w-14 bg-[#2685E8]" />

            <p className="mt-6 text-[15px] leading-7 text-blue-100/75">
              Whether you're planning a quick getaway, a family
              reunion, a destination celebration or an elegant event,
              StayLuxe helps you find the right space.
            </p>

            <p className="mt-4 text-[15px] leading-7 text-blue-100/75">
              For property owners, we provide a platform to showcase
              properties, manage bookings and connect with potential
              guests.
            </p>

            <a
              href="#contact"
              className="mt-8 inline-flex items-center gap-4 border border-white/60 px-6 py-3 text-sm font-semibold text-white transition hover:border-[#2685E8] hover:bg-[#2685E8]"
            >
              Discover the StayLuxe experience
              <FaArrowRight />
            </a>

          </div>
        </div>
      </section>

      {/* OUR VALUES */}
      <section className="border-b border-slate-100 bg-white py-16">

        <div className="mx-auto grid max-w-7xl gap-10 px-6 sm:px-10 md:grid-cols-2 lg:grid-cols-[0.9fr_2.1fr] lg:items-center lg:px-12">

          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#2685E8]">
              What Drives Us
            </span>

            <h2 className="mt-3 font-serif text-4xl font-semibold text-[#142B50]">
              Our Values
            </h2>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">

            {values.map((item) => (
              <div key={item.title} className="flex gap-4">

                <div className="shrink-0 pt-1 text-2xl text-[#2685E8]">
                  {item.icon}
                </div>

                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#142B50]">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {item.description}
                  </p>
                </div>

              </div>
            ))}

          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="relative overflow-hidden bg-[#102945] px-6 py-20 text-center sm:py-24">

        <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-blue-400/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-3xl">

          <span className="text-xs font-bold uppercase tracking-[0.25em] text-blue-300">
            Let's Connect
          </span>

          <h2 className="mt-5 font-serif text-4xl font-semibold text-white sm:text-5xl">
            Your next experience starts here.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-blue-100/70">
            Have a question, need assistance or interested in
            partnering with StayLuxe? We'd love to hear from you.
          </p>

          <a
            href="/contact"
            className="mt-9 inline-flex items-center gap-4 bg-[#2685E8] px-8 py-4 text-sm font-bold text-white transition hover:bg-blue-500"
          >
            Get in Touch
            <FaArrowRight />
          </a>

        </div>
      </section>

    </main>
  );
};

export default AboutUs;
