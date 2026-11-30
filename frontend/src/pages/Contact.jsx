import React, { useState } from "react";
import {
  FaHeadset,
  FaEnvelope,
  FaPhoneAlt,
  FaMapMarkerAlt,
  FaClock,
  FaPaperPlane,
  FaCheckCircle,
  FaHotel,
  FaQuestionCircle,
} from "react-icons/fa";

export default function ContactUs() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const contactCards = [
    {
      icon: <FaEnvelope />,
      title: "Email Us",
      value: "support@tripalt.net",
      description: "For bookings, account help, and general queries.",
      href: "mailto:support@tripalt.net",
    },
    {
      icon: <FaPhoneAlt />,
      title: "Call Us",
      value: "+91 9XXXX XXXXX",
      description: "Speak with our support team for assistance.",
      href: "tel:+919876543210",
    },
    {
      icon: <FaClock />,
      title: "Support Hours",
      value: "10:00 AM – 7:00 PM",
      description: "Monday to Saturday",
    },
  ];

  const helpTopics = [
    {
      icon: <FaHotel />,
      title: "Booking Support",
      text: "Need help with a booking, property, room, or availability?",
    },
    {
      icon: <FaQuestionCircle />,
      title: "General Questions",
      text: "Have questions about TripAlt or how our platform works?",
    },
    {
      icon: <FaHeadset />,
      title: "Customer Assistance",
      text: "Our support team is here to help resolve your concerns.",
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

            <div className="relative z-10 text-center">
              <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-xs font-semibold tracking-[0.18em] text-white/80 backdrop-blur-md">
                <FaHeadset className="text-orange-300" />
                TRIPALT SUPPORT
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                Contact{" "}
                <span className="text-orange-300">
                  Us
                </span>
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/75 sm:text-lg">
                Have a question about a booking, property, payment, or anything
                else? Our team is here to help make your TripAlt experience
                simple and comfortable.
              </p>

              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <div className="rounded-full bg-white/10 px-5 py-2.5 text-sm font-medium backdrop-blur-md">
                  Quick Assistance
                </div>

                <div className="rounded-full bg-white/10 px-5 py-2.5 text-sm font-medium backdrop-blur-md">
                  Booking Support
                </div>

                <div className="rounded-full bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg">
                  We're Here to Help
                </div>
              </div>
            </div>
          </section>

          {/* CONTACT CARDS */}
          <section className="mt-8 grid gap-4 sm:grid-cols-3">
            {contactCards.map((item, index) => {
              const CardContent = (
                <>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#20244c]/10 text-[#20244c] transition group-hover:bg-orange-50 group-hover:text-[#fc7303]">
                    {item.icon}
                  </div>

                  <h2 className="mt-4 text-lg font-bold text-[#071A2F]">
                    {item.title}
                  </h2>

                  <p className="mt-1 font-semibold text-[#20244c]">
                    {item.value}
                  </p>

                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    {item.description}
                  </p>
                </>
              );

              return item.href ? (
                <a
                  key={index}
                  href={item.href}
                  className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#20244c]/20 hover:shadow-lg"
                >
                  {CardContent}
                </a>
              ) : (
                <div
                  key={index}
                  className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#20244c]/20 hover:shadow-lg"
                >
                  {CardContent}
                </div>
              );
            })}
          </section>

          {/* MAIN CONTACT AREA */}
          <section className="mt-8 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">

            {/* LEFT INFORMATION */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <div className="h-1 w-12 rounded-full bg-[#fc7303]" />
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#20244c]">
                  Get In Touch
                </span>
              </div>

              <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#071A2F] sm:text-3xl">
                How Can We Help?
              </h2>

              <p className="mt-4 text-[15px] leading-7 text-gray-600">
                Whether you need help with a reservation, want to know more
                about a property, or have feedback for us, feel free to reach
                out.
              </p>

              <div className="mt-7 space-y-4">
                {helpTopics.map((item, index) => (
                  <div
                    key={index}
                    className="group flex gap-4 rounded-xl border border-gray-100 bg-[#F8FAFC] p-4 transition hover:border-[#20244c]/15 hover:bg-orange-50/50"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#20244c]/10 text-[#20244c] transition group-hover:bg-orange-50 group-hover:text-[#fc7303]">
                      {item.icon}
                    </div>

                    <div>
                      <h3 className="font-bold text-[#071A2F]">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-sm leading-6 text-gray-500">
                        {item.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* LOCATION */}
              <div className="mt-7 rounded-xl border border-orange-100 bg-orange-50/60 p-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-[#fc7303]">
                    <FaMapMarkerAlt />
                  </div>

                  <div>
                    <h3 className="font-bold text-[#071A2F]">
                      TripAlt
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-gray-600">
                      Our support team is available to assist customers and
                      property partners through the contact channels provided
                      above.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* CONTACT FORM */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#fc7303]">
                    Send A Message
                  </p>

                  <h2 className="mt-1 text-2xl font-bold text-[#071A2F] sm:text-3xl">
                    Tell Us What You Need
                  </h2>
                </div>

                <div className="hidden h-11 w-11 items-center justify-center rounded-xl bg-[#20244c]/10 text-[#20244c] sm:flex">
                  <FaPaperPlane />
                </div>
              </div>

              {submitted ? (
                <div className="mt-8 rounded-2xl border border-green-100 bg-green-50 p-7 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600">
                    <FaCheckCircle size={25} />
                  </div>

                  <h3 className="mt-4 text-xl font-bold text-[#071A2F]">
                    Message Ready to Send
                  </h3>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-600">
                    Your message has been prepared successfully. Connect the
                    form to your backend or email service to submit it.
                  </p>

                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-5 rounded-full bg-[#20244c] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0D2A4A]"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#071A2F]">
                        Full Name
                      </label>

                      <input
                        type="text"
                        required
                        placeholder="Enter your name"
                        className="w-full rounded-xl border border-gray-200 bg-[#FAFBFC] px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#20244c] focus:bg-white focus:ring-2 focus:ring-[#20244c]/10"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#071A2F]">
                        Email Address
                      </label>

                      <input
                        type="email"
                        required
                        placeholder="Enter your email"
                        className="w-full rounded-xl border border-gray-200 bg-[#FAFBFC] px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#20244c] focus:bg-white focus:ring-2 focus:ring-[#20244c]/10"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#071A2F]">
                      Subject
                    </label>

                    <input
                      type="text"
                      required
                      placeholder="How can we help?"
                      className="w-full rounded-xl border border-gray-200 bg-[#FAFBFC] px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#20244c] focus:bg-white focus:ring-2 focus:ring-[#20244c]/10"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#071A2F]">
                      Message
                    </label>

                    <textarea
                      required
                      rows="6"
                      placeholder="Write your message here..."
                      className="w-full resize-none rounded-xl border border-gray-200 bg-[#FAFBFC] px-4 py-3 text-sm leading-6 text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#20244c] focus:bg-white focus:ring-2 focus:ring-[#20244c]/10"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#fc7303] to-orange-500 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <FaPaperPlane />
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </section>

          {/* BOTTOM CTA */}
          <section className="mt-8 overflow-hidden rounded-2xl bg-linear-to-r from-[#0D2A4A] via-[#20244c] to-[#071A2F] p-7 text-white shadow-xl sm:p-10">
            <div className="relative flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
              <div>
                <div className="flex items-center justify-center gap-3 sm:justify-start">
                  <div className="h-1 w-10 rounded-full bg-[#fc7303]" />

                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-white/60">
                    TripAlt Support
                  </span>
                </div>

                <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
                  We're here to make your journey easier.
                </h2>

                <p className="mt-2 max-w-xl text-sm leading-6 text-white/70">
                  Your questions, feedback, and concerns matter to us.
                </p>
              </div>

              <a
                href="mailto:support@tripalt.net"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#fc7303] px-7 py-3.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-orange-500 hover:shadow-xl"
              >
                <FaEnvelope />
                Email Support
              </a>
            </div>
          </section>

        </div>
      </div>
    </main>
  );
}
