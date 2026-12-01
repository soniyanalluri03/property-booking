
import React from "react";
import {
  FaInfoCircle,
  FaUserCheck,
  FaUser,
  FaHotel,
  FaCalendarCheck,
  FaCreditCard,
  FaUndoAlt,
  FaUserShield,
  FaBuilding,
  FaBan,
  FaCopyright,
  FaBalanceScale,
  FaShieldAlt,
  FaSyncAlt,
  FaSignOutAlt,
  FaExclamationTriangle,
  FaGavel,
  FaCheckCircle,
  FaFileContract,
  FaHeadset,
  FaArrowRight,
  FaChevronRight,
} from "react-icons/fa";

const sections = [
  {
    id: "about",
    title: "About StayLuxe",
    icon: FaInfoCircle,
    paragraphs: [
      "StayLuxe is an online platform that connects customers with property owners and property providers, including resorts, farmhouses, and function halls.",
      "StayLuxe may provide services including:",
    ],
    list: [
      "Property discovery and search",
      "Property details and availability",
      "Room and property bookings",
      "Booking management",
      "Payment processing",
      "Booking confirmations and notifications",
      "Communication between customers and property owners",
    ],
    outro:
      "StayLuxe acts as a platform facilitating these services and does not necessarily own or operate the properties listed on the platform.",
  },
  {
    id: "eligibility",
    title: "Eligibility",
    icon: FaUserCheck,
    paragraphs: ["To use StayLuxe, you must:"],
    list: [
      "Be legally capable of entering into a binding agreement.",
      "Provide accurate and complete information.",
      "Use the platform only for lawful purposes.",
      "Maintain the confidentiality of your account credentials.",
    ],
    outro:
      "StayLuxe reserves the right to suspend or terminate accounts that violate these Terms & Conditions.",
  },
  {
    id: "account",
    title: "User Account",
    icon: FaUser,
    paragraphs: [
      "Some StayLuxe features may require you to create an account.",
      "You are responsible for:",
    ],
    list: [
      "Providing accurate registration information.",
      "Keeping your login credentials secure.",
      "Updating your information when necessary.",
      "All activities performed through your account.",
    ],
    outro:
      "You must immediately notify StayLuxe if you believe your account has been accessed without authorization.",
  },
  {
    id: "property",
    title: "Property Information",
    icon: FaHotel,
    paragraphs: [
      "Property owners and authorized property managers are responsible for providing accurate information about their properties.",
      "Property information may include:",
    ],
    list: [
      "Property name and location",
      "Images and descriptions",
      "Amenities",
      "Room types",
      "Pricing",
      "Guest capacity",
      "Availability",
      "Property rules",
      "Additional services or add-ons",
    ],
    outro:
      "StayLuxe makes reasonable efforts to display accurate information but does not guarantee that all property information is always complete, accurate, or up to date.",
  },
  {
    id: "booking",
    title: "Booking",
    icon: FaCalendarCheck,
    paragraphs: ["When you make a booking through StayLuxe:"],
    list: [
      "You must provide accurate booking information.",
      "You must select the appropriate property, date, guests, rooms, or other required details.",
      "You must review the booking details before completing the booking.",
      "A booking is considered confirmed only when StayLuxe or the property confirms the booking.",
      "Booking confirmation may be sent to your registered email address.",
    ],
  },
  {
    id: "payments",
    title: "Pricing & Payments",
    icon: FaCreditCard,
    paragraphs: [
      "Property prices displayed on StayLuxe may vary depending on:",
    ],
    list: [
      "Property",
      "Room type",
      "Booking dates",
      "Number of guests",
      "Number of rooms",
      "Add-ons",
      "Additional guest charges",
      "Other property-specific conditions",
    ],
    extraParagraphs: [
      "The applicable price will be displayed during the booking process.",
      "Customers are responsible for paying the amount shown at the time of booking, including applicable additional charges.",
      "StayLuxe may use third-party payment service providers to process payments. Payment processing may be subject to the terms and policies of the applicable payment provider.",
    ],
  },
  {
    id: "cancellation",
    title: "Cancellation & Refunds",
    icon: FaUndoAlt,
    paragraphs: [
      "Cancellation and refund policies may vary depending on the property and booking.",
      "Before completing a booking, customers should review the cancellation terms applicable to that booking.",
      "Where a refund is applicable:",
    ],
    list: [
      "The refund amount will depend on the applicable policy.",
      "Processing times may vary depending on the payment provider.",
      "Certain fees or charges may be non-refundable where specified.",
    ],
  },
  {
    id: "responsibilities",
    title: "User Responsibilities",
    icon: FaUserShield,
    paragraphs: ["Customers agree to:"],
    list: [
      "Provide truthful information.",
      "Use properties responsibly.",
      "Follow property rules.",
      "Respect property staff and other guests.",
      "Avoid damaging property or facilities.",
      "Make payments on time.",
      "Avoid fraudulent or unlawful activities.",
    ],
    outro:
      "Customers may be responsible for costs resulting from damage caused by them or members of their group, subject to applicable law and the property's policies.",
  },
  {
    id: "owners",
    title: "Property Owner Responsibilities",
    icon: FaBuilding,
    paragraphs: ["Property owners and property managers agree to:"],
    list: [
      "Provide accurate property information.",
      "Maintain accurate availability and pricing.",
      "Honor confirmed bookings where reasonably possible.",
      "Maintain properties in a reasonably safe condition.",
      "Clearly communicate property-specific rules.",
      "Provide advertised services and facilities.",
      "Comply with applicable laws and regulations.",
    ],
    outro:
      "Property owners are responsible for obtaining and maintaining any licenses, permissions, registrations, or approvals required to operate their properties.",
  },
  {
    id: "prohibited",
    title: "Prohibited Activities",
    icon: FaBan,
    paragraphs: ["You must not use StayLuxe to:"],
    list: [
      "Commit fraud or other unlawful activities.",
      "Create fake accounts.",
      "Provide false or misleading information.",
      "Make bookings using stolen or unauthorized payment methods.",
      "Attempt to gain unauthorized access to StayLuxe systems.",
      "Introduce malware, viruses, or harmful code.",
      "Scrape or copy StayLuxe content without authorization.",
      "Interfere with the operation of the platform.",
      "Harass, threaten, or abuse other users.",
    ],
    outro:
      "StayLuxe may suspend or terminate accounts involved in prohibited activities.",
  },
  {
    id: "intellectual",
    title: "Intellectual Property",
    icon: FaCopyright,
    paragraphs: [
      "All StayLuxe content, including logos, branding, website design, text, graphics, software, images, features, and trademarks, is owned by or licensed to StayLuxe and is protected by applicable intellectual property laws.",
      "You may not reproduce, modify, distribute, sell, or commercially exploit StayLuxe content without prior written permission.",
    ],
  },
  {
    id: "liability",
    title: "Limitation of Liability",
    icon: FaBalanceScale,
    paragraphs: [
      "To the extent permitted by applicable law, StayLuxe will not be responsible for indirect, incidental, special, consequential, or unforeseeable losses arising from the use of the platform or services.",
      "This may include losses resulting from:",
    ],
    list: [
      "Property-related issues",
      "Changes in property availability",
      "Cancellations by property owners",
      "User actions",
      "Third-party services",
      "Technical interruptions",
      "Events outside StayLuxe's reasonable control",
    ],
  },
  {
    id: "privacy",
    title: "Privacy",
    icon: FaShieldAlt,
    paragraphs: [
      "Your use of StayLuxe is also subject to our Privacy Policy.",
      "The Privacy Policy explains how StayLuxe may collect, use, store, and process personal information.",
      "By using StayLuxe, you acknowledge that you have reviewed the applicable Privacy Policy.",
    ],
    link: {
      label: "Read our Privacy Policy",
      href: "/privacy-policy",
    },
  },
  {
    id: "changes",
    title: "Changes to These Terms",
    icon: FaSyncAlt,
    paragraphs: [
      "StayLuxe may update these Terms & Conditions from time to time.",
      'When changes are made, the updated version will be published on the StayLuxe website with a revised "Last Updated" date.',
      "Your continued use of StayLuxe after changes become effective constitutes acceptance of the updated Terms & Conditions.",
    ],
  },
  {
    id: "termination",
    title: "Termination",
    icon: FaSignOutAlt,
    paragraphs: ["StayLuxe may suspend or terminate your access to the platform if you:"],
    list: [
      "Violate these Terms & Conditions.",
      "Engage in fraudulent or unlawful activity.",
      "Misuse the platform.",
      "Provide false information.",
      "Create security or operational risks.",
    ],
    outro:
      "Users may stop using StayLuxe at any time. Termination does not affect rights or obligations that arose before termination.",
  },
  {
    id: "force-majeure",
    title: "Force Majeure",
    icon: FaExclamationTriangle,
    paragraphs: [
      "StayLuxe will not be responsible for delays or failures caused by circumstances beyond its reasonable control, including:",
    ],
    list: [
      "Natural disasters",
      "Floods or fires",
      "Severe weather",
      "Government restrictions",
      "Wars or civil disturbances",
      "Internet or infrastructure failures",
      "Power outages",
      "Epidemics or pandemics",
      "Third-party service failures",
    ],
  },
  {
    id: "governing-law",
    title: "Governing Law & Jurisdiction",
    icon: FaGavel,
    paragraphs: [
      "These Terms & Conditions shall be governed by and interpreted in accordance with the applicable laws of India.",
      "Subject to applicable law, disputes arising in connection with these Terms & Conditions or the use of StayLuxe shall be subject to the jurisdiction of the appropriate courts in India.",
    ],
  },
  {
    id: "severability",
    title: "Severability",
    icon: FaCheckCircle,
    paragraphs: [
      "If any provision of these Terms & Conditions is found to be invalid or unenforceable, the remaining provisions will continue to remain in effect.",
    ],
  },
  {
    id: "agreement",
    title: "Entire Agreement",
    icon: FaFileContract,
    paragraphs: [
      "These Terms & Conditions, together with the StayLuxe Privacy Policy and any applicable booking-specific terms, constitute the understanding between you and StayLuxe regarding your use of the platform.",
    ],
  },
];

const quickHighlights = [
  {
    icon: FaShieldAlt,
    title: "Clear & Transparent",
    text: "Understand the terms of using StayLuxe.",
  },
  {
    icon: FaCreditCard,
    title: "Secure Payments",
    text: "Understand pricing and payment conditions.",
  },
  {
    icon: FaHotel,
    title: "Property Listings",
    text: "Know the responsibilities of property providers.",
  },
  {
    icon: FaUserCheck,
    title: "Fair Usage",
    text: "Use the platform responsibly.",
  },
];

const TermsList = ({ items }) => (
  <ul className="mt-5 grid gap-3 sm:grid-cols-2">
    {items.map((item, index) => (
      <li
        key={index}
        className="flex items-start gap-3 text-sm leading-7 text-slate-600"
      >
        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2685E8]" />
        {item}
      </li>
    ))}
  </ul>
);

const TermsSection = ({ section, index }) => {
  const Icon = section.icon;

  return (
    <section
      id={section.id}
      className="scroll-mt-28 border-b border-slate-200 py-10 last:border-0 sm:py-12"
    >
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2685E8]">
          <Icon size={18} />
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2685E8]">
            Section {String(index + 1).padStart(2, "0")}
          </p>
          <h2 className="mt-2 font-serif text-2xl text-[#142B50] sm:text-3xl">
            {section.title}
          </h2>
        </div>
      </div>

      <div className="mt-6 space-y-4 pl-0 text-[15px] leading-8 text-slate-600 sm:pl-16">
        {section.paragraphs?.map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}

        {section.list && <TermsList items={section.list} />}

        {section.extraParagraphs?.map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}

        {section.outro && <p>{section.outro}</p>}

        {section.link && (
          <a
            href={section.link.href}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#2685E8] transition hover:text-[#142B50]"
          >
            {section.link.label}
            <FaArrowRight size={12} />
          </a>
        )}
      </div>
    </section>
  );
};

export default function TermsConditions() {
  return (
    <main className="min-h-screen bg-white pb-20">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#142B50]">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full border border-white" />
          <div className="absolute -right-5 -top-16 h-72 w-72 rounded-full border border-white" />
          <div className="absolute -bottom-48 -left-20 h-96 w-96 rounded-full border border-white" />
        </div>

        <div className="relative mx-auto max-w-7xl px-5 pb-20 pt-32 sm:px-8 sm:pb-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-blue-100">
              <FaFileContract className="text-blue-300" />
              The StayLuxe agreement
            </div>

            <h1 className="mt-7 font-serif text-5xl leading-tight text-white sm:text-6xl lg:text-7xl">
              Good stays begin
              <br />
              with <span className="italic text-blue-300">clarity.</span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-blue-100/80 sm:text-lg">
              Please read these terms carefully before using StayLuxe. By
              accessing or using our platform, you agree to be bound by these
              Terms & Conditions.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3 text-sm text-blue-100/80">
              <span className="rounded-full border border-white/20 px-4 py-2">
                Last updated: October 6, 2026
              </span>
              <span className="rounded-full border border-white/20 px-4 py-2">
                20 sections
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#2685E8]">
            Important information
          </p>
          <h2 className="mt-4 max-w-xl font-serif text-3xl leading-tight text-[#142B50] sm:text-4xl">
            Your agreement with StayLuxe.
          </h2>
          <p className="mt-6 max-w-2xl text-[15px] leading-8 text-slate-600">
            These Terms & Conditions explain the rules and responsibilities
            that apply when you use StayLuxe to discover, book, or manage
            properties and related services.
          </p>
          <p className="mt-4 max-w-2xl text-[15px] leading-8 text-slate-500">
            Please review these terms before making a booking or using
            StayLuxe services.
          </p>
        </div>

        <div className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-2xl bg-[#EFF6FF] p-7 sm:p-9">
          <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-blue-200/50 blur-2xl" />
          <div className="relative">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#2685E8] shadow-sm">
              <FaFileContract size={20} />
            </div>
            <h3 className="mt-6 font-serif text-2xl text-[#142B50]">
              A shared understanding.
            </h3>
            <p className="mt-3 max-w-sm text-sm leading-7 text-slate-600">
              These terms outline what customers, property owners, and
              StayLuxe are responsible for when using the platform.
            </p>
          </div>
          <p className="relative mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-[#2685E8]">
            StayLuxe · Terms & Conditions
          </p>
        </div>
      </section>

      {/* HIGHLIGHTS */}
      <section className="border-y border-slate-100 bg-[#F8FAFC]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-10 sm:px-8 md:grid-cols-4">
          {quickHighlights.map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.title} className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#2685E8] shadow-sm">
                  <Icon size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#142B50]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {item.text}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CONTENT */}
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="mb-12 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#2685E8]">
            The details
          </p>
          <h2 className="mt-3 font-serif text-3xl text-[#142B50] sm:text-4xl">
            The terms, section by section.
          </h2>
          <p className="mt-4 text-sm leading-7 text-slate-500">
            Browse the sections below to understand the conditions that apply
            to your use of the StayLuxe platform.
          </p>
        </div>

        <div className="grid items-start gap-12 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-16">
          {/* STICKY NAVIGATION */}
          <aside className="lg:sticky lg:top-28">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2685E8]">
                Quick navigation
              </p>
              <h3 className="mt-2 font-serif text-xl text-[#142B50]">
                On this page
              </h3>

              <nav className="mt-5 space-y-1">
                {sections.map((section, index) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="group flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-xs text-slate-500 transition hover:bg-[#EFF6FF] hover:text-[#142B50]"
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-semibold text-[#2685E8]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>{section.title}</span>
                    </span>
                    <FaChevronRight className="shrink-0 text-[9px] opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100" />
                  </a>
                ))}

                <a
                  href="#contact"
                  className="group flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-xs text-slate-500 transition hover:bg-[#EFF6FF] hover:text-[#142B50]"
                >
                  <span className="flex items-center gap-3">
                    <span className="font-semibold text-[#2685E8]">20</span>
                    <span>Contact Us</span>
                  </span>
                  <FaChevronRight className="shrink-0 text-[9px] opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100" />
                </a>
              </nav>
            </div>

            <div className="mt-5 rounded-2xl bg-[#142B50] p-5 text-white">
              <FaHeadset className="text-xl text-blue-300" />
              <h3 className="mt-4 font-serif text-xl">Have a question?</h3>
              <p className="mt-2 text-xs leading-6 text-blue-100/70">
                Our team can help if you need clarification about these
                Terms & Conditions.
              </p>
              <a
                href="/contact"
                className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-blue-300 transition hover:text-white"
              >
                Contact our team <FaArrowRight />
              </a>
            </div>
          </aside>

          {/* TERMS SECTIONS */}
          <div className="min-w-0">
            {sections.map((section, index) => (
              <TermsSection
                key={section.id}
                section={section}
                index={index}
              />
            ))}

            {/* CONTACT - SECTION 20 */}
            <section
              id="contact"
              className="scroll-mt-28 border-b border-slate-200 py-10 sm:py-12"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2685E8]">
                  <FaHeadset size={18} />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2685E8]">
                    Section 20
                  </p>
                  <h2 className="mt-2 font-serif text-2xl text-[#142B50] sm:text-3xl">
                    Contact Us
                  </h2>
                </div>
              </div>

              <div className="mt-6 pl-0 sm:pl-16">
                <p className="text-[15px] leading-8 text-slate-600">
                  If you have questions or concerns about these Terms &
                  Conditions or your use of StayLuxe, please contact our
                  support team through the contact options available on
                  our website.
                </p>

                <a
                  href="/contact"
                  className="mt-6 inline-flex items-center gap-3 rounded-full bg-[#142B50] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#2685E8]"
                >
                  Contact StayLuxe <FaArrowRight />
                </a>
              </div>
            </section>

            {/* FINAL NOTE */}
            <section className="mt-10 overflow-hidden rounded-2xl bg-[#EFF6FF] p-7 sm:p-10">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#2685E8] shadow-sm">
                <FaCheckCircle size={20} />
              </div>

              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#2685E8]">
                Before you continue
              </p>
              <h2 className="mt-2 font-serif text-3xl text-[#142B50]">
                Thank you for choosing StayLuxe.
              </h2>
              <p className="mt-5 text-[15px] leading-8 text-slate-600">
                By using StayLuxe, you acknowledge that you have read and
                understood these Terms & Conditions. We appreciate your
                trust and look forward to being part of your next stay.
              </p>

              <div className="mt-8 border-t border-blue-200 pt-5">
                <p className="font-serif text-xl italic text-[#2685E8]">
                  Stay Better. Live Luxuriously.
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
