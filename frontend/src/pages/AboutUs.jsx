import React from "react";
import {
  FaHotel,
  FaSmileBeam,
  FaShieldAlt,
  FaUsers,
  FaCheckCircle,
  FaSearch,
  FaCalendarCheck,
  FaHeadset,
  FaTags,
  FaHeart,
  FaArrowRight,
} from "react-icons/fa";

const AboutUs = () => {
  const features = [
    {
      icon: <FaHotel />,
      title: "Verified Quality Hotels",
      desc: "Discover trusted stays selected to make your travel experience comfortable and reliable.",
    },
    {
      icon: <FaUsers />,
      title: "Happy Travellers",
      desc: "We are building a growing community of travellers who value simple and reliable bookings.",
    },
    {
      icon: <FaShieldAlt />,
      title: "Secure Bookings",
      desc: "Your booking journey is designed with security and transparency at every step.",
    },
    {
      icon: <FaSmileBeam />,
      title: "Support That Cares",
      desc: "Our support team is here to help whenever you need assistance with your journey.",
    },
    {
      icon: <FaCheckCircle />,
      title: "Transparent Pricing",
      desc: "Clear pricing helps you understand what you are paying for before completing your booking.",
    },
    {
      icon: <FaHeart />,
      title: "Travel Made Better",
      desc: "Every TripAlt experience is designed around convenience, comfort, and your needs.",
    },
  ];

  const bookingSteps = [
    {
      icon: <FaSearch />,
      number: "01",
      title: "Discover",
      text: "Explore properties and find a stay that fits your plans.",
    },
    {
      icon: <FaCalendarCheck />,
      number: "02",
      title: "Choose",
      text: "Review availability, pricing, amenities, and booking details.",
    },
    {
      icon: <FaCheckCircle />,
      number: "03",
      title: "Book",
      text: "Complete your reservation through a simple and secure process.",
    },
    {
      icon: <FaHeadset />,
      number: "04",
      title: "Enjoy",
      text: "Travel with confidence knowing support is available when needed.",
    },
  ];

  return (
    <main className="min-h-screen bg-linear-to-b from-[#F4F7FA] via-white to-orange-50/40 pb-24">
      <div className="flex justify-center">
        <div className="w-full xl:w-3/4 2xl:w-2/3 px-4 sm:px-6 mt-24 xl:px-0">

          {/* HERO SECTION */}
          <section className="relative overflow-hidden rounded-2xl bg-linear-to-r from-[#0D2A4A] via-[#20244c] to-[#071A2F] p-7 text-white shadow-2xl sm:p-12">
            <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-orange-400/10 blur-3xl" />
            <div className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-white/5 blur-3xl" />
            <div className="absolute right-[18%] top-10 h-24 w-24 rounded-full border border-white/10" />

            <div className="relative z-10 text-center">
              <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-xs font-semibold tracking-[0.18em] text-white/80 backdrop-blur-md">
                <FaHotel className="text-orange-300" />
                ABOUT TRIPALT
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                Travel Better With{" "}
                <span className="text-orange-300">
                  TripAlt
                </span>
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/75 sm:text-lg">
                Your trusted partner for discovering stays you'll love —
                with simple booking, transparent pricing, reliable properties,
                and support when you need it.
              </p>

              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <div className="rounded-full bg-white/10 px-5 py-2.5 text-sm font-medium backdrop-blur-md">
                  Safe & Verified Hotels
                </div>

                <div className="rounded-full bg-white/10 px-5 py-2.5 text-sm font-medium backdrop-blur-md">
                  Easy Booking
                </div>

                <div className="rounded-full bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg">
                  Travel With Confidence
                </div>
              </div>
            </div>
          </section>

          {/* WHO WE ARE */}
          <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_0.82fr]">
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <div className="h-1 w-12 rounded-full bg-[#20244c]" />
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#fc7303]">
                  Who We Are
                </span>
              </div>

              <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#071A2F] sm:text-3xl">
                Making Travel Simple
              </h2>

              <p className="mt-4 text-[15px] leading-7 text-gray-600">
                We’re a passionate travel-tech brand that believes booking a
                stay shouldn’t feel complicated. TripAlt brings property
                discovery, availability, booking, and support together in one
                simple experience.
              </p>

              <p className="mt-3 text-[15px] leading-7 text-gray-600">
                From finding the right property to completing your reservation,
                our goal is to make every step clear, convenient, and
                enjoyable.
              </p>
            </div>

            {/* BRAND HIGHLIGHT */}
            <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-orange-50 via-white to-[#EAF1F7] p-6 shadow-sm sm:p-8">
              <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-orange-200/30 blur-2xl" />

              <div className="relative">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#20244c] text-xl text-white shadow-md">
                  <FaHeart />
                </div>

                <h3 className="mt-5 text-2xl font-bold text-[#071A2F]">
                  Built Around You
                </h3>

                <p className="mt-3 text-sm leading-6 text-gray-600">
                  Every part of TripAlt is designed with travellers and
                  property partners in mind — from easy discovery to a smooth
                  booking experience.
                </p>

                <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-[#20244c]">
                  <span className="h-1 w-8 rounded-full bg-[#fc7303]" />
                  Convenience. Trust. Comfort.
                </div>
              </div>
            </div>
          </section>

          {/* WHAT WE STAND FOR */}
          <section className="mt-8">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <div className="h-1 w-12 rounded-full bg-[#fc7303]" />
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#20244c]">
                    What We Stand For
                  </span>
                </div>

                <h2 className="mt-3 text-2xl font-bold text-[#071A2F] sm:text-3xl">
                  Everything You Need For A Better Stay
                </h2>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((item, index) => (
                <div
                  key={index}
                  className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#20244c]/20 hover:shadow-lg"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#20244c]/10 text-xl text-[#20244c] transition group-hover:bg-orange-50 group-hover:text-[#fc7303]">
                    {item.icon}
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-[#071A2F]">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* MISSION + VISION */}
          <section className="mt-8 overflow-hidden rounded-2xl border border-[#20244c]/10 bg-linear-to-r from-[#EAF1F7] via-white to-orange-50 p-6 shadow-sm sm:p-10">
            <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
              <div>
                <div className="flex items-center gap-3">
                  <div className="h-1 w-10 rounded-full bg-[#20244c]" />
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#20244c]">
                    Our Mission
                  </span>
                </div>

                <h2 className="mt-3 text-2xl font-bold text-[#071A2F] sm:text-3xl">
                  Simplifying The Way You Travel
                </h2>

                <p className="mt-4 text-[15px] leading-7 text-gray-600">
                  To revolutionize the hotel booking experience with smart
                  technology, transparent systems, and a user experience that
                  feels effortless.
                </p>
              </div>

              <div className="border-t border-[#20244c]/10 pt-8 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
                <div className="flex items-center gap-3">
                  <div className="h-1 w-10 rounded-full bg-[#fc7303]" />
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#fc7303]">
                    Our Vision
                  </span>
                </div>

                <h2 className="mt-3 text-2xl font-bold text-[#071A2F] sm:text-3xl">
                  Creating Better Travel Experiences
                </h2>

                <p className="mt-4 text-[15px] leading-7 text-gray-600">
                  To become India’s most trusted hotel booking platform —
                  built around convenience, reliability, and memorable travel
                  experiences.
                </p>
              </div>
            </div>
          </section>

          {/* HOW IT WORKS */}
          <section className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <div className="h-1 w-12 rounded-full bg-[#fc7303]" />
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#20244c]">
                How TripAlt Works
              </span>
            </div>

            <h2 className="mt-3 text-2xl font-bold text-[#071A2F] sm:text-3xl">
              From Search To Stay
            </h2>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {bookingSteps.map((item, index) => (
                <div
                  key={index}
                  className="relative rounded-xl border border-gray-100 bg-[#F8FAFC] p-5 transition hover:border-[#20244c]/15 hover:bg-orange-50/50"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#20244c]/10 text-[#20244c]">
                      {item.icon}
                    </div>

                    <span className="text-xs font-bold tracking-[0.16em] text-orange-400">
                      {item.number}
                    </span>
                  </div>

                  <h3 className="mt-4 font-bold text-[#071A2F]">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* WHY CHOOSE US */}
          <section className="mt-8">
            <div className="flex items-center gap-3">
              <div className="h-1 w-12 rounded-full bg-[#20244c]" />
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#fc7303]">
                Why Choose Us?
              </span>
            </div>

            <h2 className="mt-3 text-2xl font-bold text-[#071A2F] sm:text-3xl">
              Designed For A Better Booking Experience
            </h2>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  title: "Best Rated Stays",
                  desc: "We partner with trusted properties to help you find comfortable places to stay.",
                },
                {
                  title: "Effortless Booking",
                  desc: "A simple and intuitive experience helps you complete reservations with ease.",
                },
                {
                  title: "Friendly Support",
                  desc: "Our support team is available to guide you when you need assistance.",
                },
                {
                  title: "Full Transparency",
                  desc: "Clear information and pricing help you make confident booking decisions.",
                },
                {
                  title: "Smart Deals",
                  desc: "Discover offers and value-driven options for your travel plans.",
                },
                {
                  title: "Customer-First Design",
                  desc: "Every feature is designed around the needs of travellers and property partners.",
                },
              ].map((item, index) => (
                <div
                  key={index}
                  className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-orange-100 hover:bg-orange-50/50 hover:shadow-lg"
                >
                  <div className="mb-4 h-1 w-8 rounded-full bg-[#fc7303] transition-all group-hover:w-12" />

                  <h3 className="text-lg font-bold text-[#071A2F]">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* CONTACT CTA */}
          <section className="mt-8 overflow-hidden rounded-2xl bg-linear-to-r from-[#0D2A4A] via-[#20244c] to-[#071A2F] p-7 text-white shadow-xl sm:p-10">
            <div className="relative flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
              <div className="absolute -right-16 -top-20 h-48 w-48 rounded-full bg-orange-400/10 blur-3xl" />

              <div className="relative">
                <div className="flex items-center justify-center gap-3 sm:justify-start">
                  <div className="h-1 w-10 rounded-full bg-[#fc7303]" />
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-white/60">
                    Need Assistance?
                  </span>
                </div>

                <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
                  We're Here To Help
                </h2>

                <p className="mt-2 max-w-xl text-sm leading-6 text-white/70">
                  Our support team is here to guide you with bookings,
                  cancellations, or any questions about TripAlt.
                </p>
              </div>

              <a
                href="tel:+919876543210"
                className="relative inline-flex shrink-0 items-center gap-2 rounded-full bg-[#fc7303] px-7 py-3.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-orange-500 hover:shadow-xl"
              >
                <FaHeadset />
                Call Us
                <FaArrowRight className="text-xs" />
              </a>
            </div>
          </section>

        </div>
      </div>
    </main>
  );
};

export default AboutUs;
