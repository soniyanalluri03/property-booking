
import React, { useState } from "react";
import {
  FaArrowRight,
  FaEnvelope,
  FaClock,
  FaHeadset,
  FaHotel,
  FaHandshake,
  FaMessage,
  FaCheck,
  FaHouse,
  FaBuilding,
  FaPaperPlane,
} from "react-icons/fa6";

const contactEmail = "hello@your-stayluxe-domain.com";

const contactOptions = [
  {
    icon: <FaEnvelope />,
    title: "Email Us",
    value: contactEmail,
    description: "For bookings, partnerships and general enquiries.",
    href: `mailto:${contactEmail}`,
  },
  {
    icon: <FaClock />,
    title: "Support Hours",
    value: "10 AM – 7 PM",
    description: "Monday to Saturday.",
  },
  {
    icon: <FaHeadset />,
    title: "Customer Support",
    value: "We're Here to Help",
    description: "Assistance for guests and property owners.",
  },
];

const enquiryTypes = [
  {
    icon: <FaHotel />,
    title: "Booking Assistance",
    description: "Questions about reservations, availability and payments.",
  },
  {
    icon: <FaBuilding />,
    title: "Property Enquiries",
    description: "Information about hotels, resorts and other properties.",
  },
  {
    icon: <FaHandshake />,
    title: "Partnerships",
    description: "Interested in listing your property on StayLuxe?",
  },
  {
    icon: <FaMessage />,
    title: "General Enquiries",
    description: "Feedback, suggestions and anything else you'd like to share.",
  },
];

export default function ContactUs() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Connect your FastAPI contact endpoint here.
    setSubmitted(true);
  };

  return (
    <main className="min-h-screen bg-white text-[#142B50]">

      {/* HERO SECTION */}
      <section className="relative flex min-h-[450px] items-center overflow-hidden sm:min-h-[540px]">

        <img
          src="https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=2200&q=90"
          alt="Beautiful luxury hospitality space"
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#071D35]/95 via-[#102B49]/75 to-transparent" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-20 sm:px-10 lg:px-12">
          <div className="max-w-2xl">

            <div className="mb-6 flex items-center gap-4">
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-blue-200">
                Get in Touch
              </span>
              <span className="h-px w-12 bg-blue-300" />
            </div>

            <h1 className="font-serif text-5xl font-semibold leading-tight text-white sm:text-6xl lg:text-7xl">
              Let's start a
              <span className="block text-blue-200">
                conversation.
              </span>
            </h1>

            <p className="mt-7 max-w-lg text-base leading-8 text-white/80 sm:text-lg">
              Every great experience begins with a simple conversation.
              Whether you're planning a stay or exploring a partnership,
              we're here to help.
            </p>

            <a
              href="#send-message"
              className="mt-8 inline-flex items-center gap-4 border border-white/70 px-7 py-3.5 text-sm font-semibold text-white transition hover:border-[#2685E8] hover:bg-[#2685E8]"
            >
              Talk to Our Team
              <FaArrowRight />
            </a>

          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-20 sm:px-10 lg:grid-cols-2 lg:gap-20 lg:px-12 lg:py-24">

        <div className="max-w-xl">

          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#2685E8]">
            We're Listening
          </span>

          <h2 className="mt-5 font-serif text-4xl font-semibold leading-tight text-[#142B50] sm:text-5xl">
            Your questions matter. Your experience matters more.
          </h2>

          <div className="mt-6 h-1 w-14 bg-[#2685E8]" />

          <p className="mt-6 text-[15px] leading-8 text-slate-600">
            At StayLuxe, we believe a great booking experience goes
            beyond discovering the right property. It also means
            having the right support whenever you need it.
          </p>

          <p className="mt-4 text-[15px] leading-8 text-slate-600">
            From reservation enquiries to property partnerships,
            our team is here to make your experience straightforward
            and convenient.
          </p>

          <a
            href="#contact-options"
            className="mt-7 inline-flex items-center gap-3 text-sm font-bold text-[#2685E8] transition hover:gap-5"
          >
            Explore Contact Options
            <FaArrowRight />
          </a>

        </div>

        <div className="relative">

          <img
            src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85"
            alt="Elegant and welcoming hospitality interior"
            className="h-[350px] w-full object-cover sm:h-[440px]"
          />

          <div className="absolute -bottom-5 -left-5 hidden bg-[#142B50] px-7 py-6 text-white sm:block">
            <p className="font-serif text-3xl">StayLuxe</p>
            <p className="mt-1 text-xs tracking-widest text-blue-200">
              HERE FOR EVERY EXPERIENCE
            </p>
          </div>

        </div>
      </section>

      {/* CONTACT OPTIONS */}
      <section id="contact-options" className="bg-[#F8F6F1] py-20 sm:py-24">

        <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">

          <div className="mb-12 text-center">

            <div className="flex items-center justify-center gap-5">
              <span className="h-px w-10 bg-[#2685E8]" />
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#142B50]">
                Reach Out
              </span>
              <span className="h-px w-10 bg-[#2685E8]" />
            </div>

            <h2 className="mt-5 font-serif text-4xl font-semibold text-[#142B50] sm:text-5xl">
              We're just a message away.
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-500">
              Choose the most convenient way to connect with our team.
            </p>

          </div>

          <div className="grid gap-5 md:grid-cols-3">

            {contactOptions.map((item) => {
              const content = (
                <>
                  <div className="flex h-12 w-12 items-center justify-center bg-[#EFF6FF] text-xl text-[#2685E8] transition group-hover:bg-[#142B50] group-hover:text-white">
                    {item.icon}
                  </div>

                  <h3 className="mt-6 font-serif text-2xl font-semibold text-[#142B50]">
                    {item.title}
                  </h3>

                  <p className="mt-3 break-all text-sm font-bold text-[#2685E8]">
                    {item.value}
                  </p>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {item.description}
                  </p>
                </>
              );

              return item.href ? (
                <a
                  key={item.title}
                  href={item.href}
                  className="group bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:p-9"
                >
                  {content}
                </a>
              ) : (
                <div
                  key={item.title}
                  className="group bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:p-9"
                >
                  {content}
                </div>
              );
            })}

          </div>
        </div>
      </section>

      {/* ENQUIRY TYPES */}
      <section className="mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-12">

        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">

          <div>

            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#2685E8]">
              How We Can Help
            </span>

            <h2 className="mt-5 font-serif text-4xl font-semibold leading-tight text-[#142B50] sm:text-5xl">
              Whatever brings you here, let's make it easier.
            </h2>

            <div className="mt-6 h-1 w-14 bg-[#2685E8]" />

            <p className="mt-6 text-[15px] leading-8 text-slate-600">
              Our team welcomes enquiries from guests, property
              owners and anyone interested in the StayLuxe platform.
              Find the right support for your needs.
            </p>

          </div>

          <div className="grid gap-x-10 sm:grid-cols-2">

            {enquiryTypes.map((item, index) => (
              <div
                key={item.title}
                className="border-b border-slate-100 py-7"
              >

                <div className="flex items-center justify-between">

                  <div className="flex h-11 w-11 items-center justify-center bg-[#EFF6FF] text-lg text-[#2685E8]">
                    {item.icon}
                  </div>

                  <span className="text-xs font-bold tracking-widest text-[#2685E8]">
                    0{index + 1}
                  </span>

                </div>

                <h3 className="mt-5 font-serif text-xl font-semibold text-[#142B50]">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {item.description}
                </p>

              </div>
            ))}

          </div>

        </div>
      </section>

      {/* CONTACT FORM */}
      <section id="send-message" className="grid lg:grid-cols-2">

        {/* LEFT PANEL */}
        <div className="relative overflow-hidden bg-[#142B50] px-7 py-16 text-white sm:px-12 lg:px-16 lg:py-24">

          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#2685E8]/15 blur-3xl" />

          <div className="relative mx-auto max-w-xl">

            <span className="text-xs font-bold uppercase tracking-[0.22em] text-blue-300">
              Send Us a Message
            </span>

            <h2 className="mt-6 font-serif text-4xl font-semibold leading-tight sm:text-5xl">
              Tell us what's on your mind.
            </h2>

            <div className="mt-6 h-1 w-14 bg-[#2685E8]" />

            <p className="mt-6 text-[15px] leading-8 text-blue-100/75">
              Have a question or something you'd like to share?
              Complete the enquiry form and let us know how
              we can assist you.
            </p>

            <div className="mt-12 space-y-6">

              <div className="flex items-center gap-4">
                <FaEnvelope className="text-xl text-blue-300" />
                <div>
                  <p className="text-xs text-blue-200/60">Email</p>
                  <p className="mt-1 break-all text-sm font-semibold">
                    {contactEmail}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <FaClock className="text-xl text-blue-300" />
                <div>
                  <p className="text-xs text-blue-200/60">Working Hours</p>
                  <p className="mt-1 text-sm font-semibold">
                    Monday – Saturday, 10 AM – 7 PM
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <FaHeadset className="text-xl text-blue-300" />
                <div>
                  <p className="text-xs text-blue-200/60">Support</p>
                  <p className="mt-1 text-sm font-semibold">
                    Assistance for every enquiry
                  </p>
                </div>
              </div>

            </div>

          </div>
        </div>

        {/* RIGHT FORM */}
        <div className="bg-[#F8FAFD] px-6 py-16 sm:px-12 lg:px-16 lg:py-24">

          <div className="mx-auto max-w-xl">

            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#2685E8]">
              Your Enquiry
            </span>

            <h2 className="mt-4 font-serif text-3xl font-semibold text-[#142B50] sm:text-4xl">
              We'd love to hear from you.
            </h2>

            {submitted ? (

              <div className="mt-9 border border-blue-100 bg-white p-8 text-center">

                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EFF6FF] text-2xl text-[#2685E8]">
                  <FaCheck />
                </div>

                <h3 className="mt-5 font-serif text-2xl font-semibold">
                  Form completed
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  The frontend form validation was successful.
                  Please connect your backend API to submit
                  and store enquiries.
                </p>

                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-6 bg-[#142B50] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#2685E8]"
                >
                  Send Another Enquiry
                </button>

              </div>

            ) : (

              <form onSubmit={handleSubmit} className="mt-9 space-y-5">

                <div className="grid gap-5 sm:grid-cols-2">

                  <div>
                    <label htmlFor="name" className="mb-2 block text-sm font-semibold text-[#142B50]">
                      Full Name *
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      placeholder="Enter your name"
                      className="w-full border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#2685E8] focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="mb-2 block text-sm font-semibold text-[#142B50]">
                      Email Address *
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      placeholder="Enter your email"
                      className="w-full border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#2685E8] focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                </div>

                <div>
                  <label htmlFor="phone" className="mb-2 block text-sm font-semibold text-[#142B50]">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="Enter your phone number"
                    className="w-full border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#2685E8] focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label htmlFor="subject" className="mb-2 block text-sm font-semibold text-[#142B50]">
                    Enquiry Type *
                  </label>
                  <select
                    id="subject"
                    name="subject"
                    required
                    defaultValue=""
                    className="w-full border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#2685E8] focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="" disabled>Select an enquiry</option>
                    <option value="booking">Booking Assistance</option>
                    <option value="property">Property Enquiry</option>
                    <option value="partnership">Property Partnership</option>
                    <option value="payment">Payment Related</option>
                    <option value="cancellation">Cancellation</option>
                    <option value="feedback">Feedback</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="message" className="mb-2 block text-sm font-semibold text-[#142B50]">
                    Your Message *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={5}
                    placeholder="Write your message here..."
                    className="w-full resize-none border border-slate-200 bg-white px-4 py-3.5 text-sm leading-7 outline-none transition focus:border-[#2685E8] focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <button
                  type="submit"
                  className="group flex w-full items-center justify-center gap-3 bg-[#142B50] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#2685E8]"
                >
                  Send Your Message
                  <FaPaperPlane className="transition group-hover:translate-x-1" />
                </button>

                <p className="text-center text-xs text-slate-400">
                  We appreciate you taking the time to reach out.
                </p>

              </form>
            )}

          </div>
        </div>
      </section>

      {/* PROPERTY PARTNERSHIP */}
      <section className="grid lg:grid-cols-2">

        <div className="relative min-h-[330px] overflow-hidden lg:min-h-[420px]">

          <img
            src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85"
            alt="Beautiful luxury property available for guests"
            className="absolute inset-0 h-full w-full object-cover"
          />

        </div>

        <div className="flex items-center bg-[#F8F6F1] px-7 py-16 sm:px-12 lg:px-16">

          <div className="max-w-xl">

            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#2685E8]">
              Grow With StayLuxe
            </span>

            <h2 className="mt-5 font-serif text-4xl font-semibold leading-tight text-[#142B50] sm:text-5xl">
              Have a property to share with the world?
            </h2>

            <p className="mt-5 text-sm leading-8 text-slate-600">
              Join StayLuxe as a property partner. Showcase your
              property, manage your bookings and connect with
              guests looking for memorable experiences.
            </p>

            <a
              href="/owner/register"
              className="mt-8 inline-flex items-center gap-4 bg-[#142B50] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#2685E8]"
            >
              Become a Partner
              <FaArrowRight />
            </a>

          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden bg-[#102945] px-6 py-20 text-center sm:py-24">

        <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-blue-400/10 blur-3xl" />

        <div className="relative mx-auto max-w-3xl">

          <div className="flex items-center justify-center gap-3 text-blue-300">
            <FaHouse />
            <span className="text-xs font-bold uppercase tracking-[0.25em]">
              StayLuxe
            </span>
          </div>

          <h2 className="mt-6 font-serif text-4xl font-semibold text-white sm:text-5xl">
            Your next experience starts with us.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-blue-100/70">
            We're always happy to connect. Let's make your
            next stay or special occasion a memorable one.
          </p>

          <a
            href={`mailto:${contactEmail}`}
            className="mt-9 inline-flex items-center gap-4 border border-white/60 px-7 py-3.5 text-sm font-semibold text-white transition hover:border-[#2685E8] hover:bg-[#2685E8]"
          >
            Contact StayLuxe
            <FaArrowRight />
          </a>

        </div>
      </section>

    </main>
  );
}
