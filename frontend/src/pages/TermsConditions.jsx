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
} from "react-icons/fa";

export default function TermsConditions() {
  const sections = [
    ["about", "About TripAlt"],
    ["eligibility", "Eligibility"],
    ["account", "User Account"],
    ["property", "Property Information"],
    ["booking", "Booking"],
    ["payments", "Pricing & Payments"],
    ["cancellation", "Cancellation & Refunds"],
    ["responsibilities", "User Responsibilities"],
    ["owners", "Property Owner Responsibilities"],
    ["prohibited", "Prohibited Activities"],
    ["intellectual", "Intellectual Property"],
    ["liability", "Limitation of Liability"],
    ["privacy", "Privacy"],
    ["changes", "Changes to These Terms"],
    ["termination", "Termination"],
    ["force-majeure", "Force Majeure"],
    ["governing-law", "Governing Law & Jurisdiction"],
    ["severability", "Severability"],
    ["agreement", "Entire Agreement"],
    ["contact", "Contact Us"],
  ];

  const quickLinks = [
    {
      icon: <FaShieldAlt />,
      title: "Safe & Transparent",
      text: "Clear terms for using TripAlt.",
    },
    {
      icon: <FaCreditCard />,
      title: "Secure Payments",
      text: "Transparent pricing and payment terms.",
    },
    {
      icon: <FaHotel />,
      title: "Verified Properties",
      text: "Property owners are responsible for accurate listings.",
    },
    {
      icon: <FaUserCheck />,
      title: "Fair Usage",
      text: "Users are expected to use TripAlt responsibly.",
    },
  ];

  return (
    <main className="min-h-screen bg-linear-to-b from-blue-50 via-white to-orange-50/40 pb-24">
      <div className="flex justify-center">
        <div className="w-full xl:w-3/4 2xl:w-2/3 px-4 sm:px-6 mt-24 xl:px-0">

          {/* HERO SECTION */}
          <section className="relative overflow-hidden rounded-2xl bg-linear-to-r from-[#0D2A4A] via-[#20244c] to-[#071A2F] p-7 text-white shadow-2xl sm:p-12">
            <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-orange-400/10 blur-3xl" />
            <div className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-blue-300/10 blur-3xl" />

            <div className="relative z-10 text-center">
              <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-xs font-semibold tracking-[0.18em] text-blue-100 backdrop-blur-md">
                <FaFileContract className="text-orange-300" />
                TRIPALT
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                Terms &{" "}
                <span className="text-orange-300">
                  Conditions
                </span>
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-blue-100 sm:text-lg">
                Please read these terms carefully before using TripAlt. By
                accessing or using our platform, you agree to be bound by these
                Terms & Conditions.
              </p>

              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <div className="rounded-full bg-white/10 px-5 py-2.5 text-sm font-medium backdrop-blur-md">
                  Safe & Transparent
                </div>

                <div className="rounded-full bg-white/10 px-5 py-2.5 text-sm font-medium backdrop-blur-md">
                  Secure Bookings
                </div>

                <div className="rounded-full bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg">
                  Last Updated: October 6, 2026
                </div>
              </div>
            </div>
          </section>

          {/* INTRO + ON THIS PAGE */}
          <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_0.82fr]">

            {/* INTRO */}
            <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <div className="h-1 w-12 rounded-full bg-[#fc7303]" />
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#20244c]">
                  Important Information
                </span>
              </div>

              <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#071A2F] sm:text-3xl">
                Your Agreement With TripAlt
              </h2>

              <p className="mt-4 text-[15px] leading-7 text-gray-600">
                These Terms & Conditions explain the rules and responsibilities
                that apply when you use TripAlt to discover, book, or manage
                properties and related services.
              </p>

              <p className="mt-3 text-[15px] leading-7 text-gray-600">
                Please review these terms before making a booking or using
                TripAlt services.
              </p>
            </div>

            {/* ON THIS PAGE */}
            <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#fc7303]">
                    Quick Navigation
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-[#071A2F]">
                    On This Page
                  </h2>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#20244c]">
                  <FaFileContract />
                </div>
              </div>

              <div className="mt-5 grid max-h-64 gap-1 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-1">
                {sections.map(([id, label], index) => (
                  <a
                    key={id}
                    href={`#${id}`}
                    className="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-600 transition hover:bg-orange-50 hover:text-[#20244c]"
                  >
                    <span className="w-6 text-xs font-bold text-orange-400">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="group-hover:font-medium">
                      {label}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </section>

          {/* QUICK INFO CARDS */}
          <section className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {quickLinks.map((item, index) => (
              <div
                key={index}
                className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-100 hover:shadow-md"
              >
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#20244c]">
                  {item.icon}
                </div>

                <h3 className="text-sm font-bold text-[#071A2F]">
                  {item.title}
                </h3>

                <p className="mt-1 text-xs leading-5 text-gray-500">
                  {item.text}
                </p>
              </div>
            ))}
          </section>

          {/* TERMS CONTENT */}
          <div className="mt-8 space-y-6">

            <TermsCard
              id="about"
              number="01"
              title="About TripAlt"
              icon={FaInfoCircle}
            >
              <p>
                TripAlt is an online platform that connects customers with
                property owners and property providers, including resorts,
                farmhouses, and function halls.
              </p>

              <p>TripAlt may provide services including:</p>

              <TermsList
                items={[
                  "Property discovery and search",
                  "Property details and availability",
                  "Room and property bookings",
                  "Booking management",
                  "Payment processing",
                  "Booking confirmations and notifications",
                  "Communication between customers and property owners",
                ]}
              />

              <p>
                TripAlt acts as a platform facilitating these services and does
                not necessarily own or operate the properties listed on the
                platform.
              </p>
            </TermsCard>

            <TermsCard
              id="eligibility"
              number="02"
              title="Eligibility"
              icon={FaUserCheck}
            >
              <p>To use TripAlt, you must:</p>

              <TermsList
                items={[
                  "Be legally capable of entering into a binding agreement.",
                  "Provide accurate and complete information.",
                  "Use the platform only for lawful purposes.",
                  "Maintain the confidentiality of your account credentials.",
                ]}
              />

              <p>
                TripAlt reserves the right to suspend or terminate accounts
                that violate these Terms & Conditions.
              </p>
            </TermsCard>

            <TermsCard
              id="account"
              number="03"
              title="User Account"
              icon={FaUser}
            >
              <p>
                Some TripAlt features may require you to create an account.
              </p>

              <p>You are responsible for:</p>

              <TermsList
                items={[
                  "Providing accurate registration information.",
                  "Keeping your login credentials secure.",
                  "Updating your information when necessary.",
                  "All activities performed through your account.",
                ]}
              />

              <p>
                You must immediately notify TripAlt if you believe your account
                has been accessed without authorization.
              </p>
            </TermsCard>

            <TermsCard
              id="property"
              number="04"
              title="Property Information"
              icon={FaHotel}
            >
              <p>
                Property owners and authorized property managers are
                responsible for providing accurate information about their
                properties.
              </p>

              <p>Property information may include:</p>

              <TermsList
                items={[
                  "Property name and location",
                  "Images and descriptions",
                  "Amenities",
                  "Room types",
                  "Pricing",
                  "Guest capacity",
                  "Availability",
                  "Property rules",
                  "Additional services or add-ons",
                ]}
              />

              <p>
                TripAlt makes reasonable efforts to display accurate
                information but does not guarantee that all property
                information is always complete, accurate, or up to date.
              </p>
            </TermsCard>

            <TermsCard
              id="booking"
              number="05"
              title="Booking"
              icon={FaCalendarCheck}
            >
              <p>When you make a booking through TripAlt:</p>

              <TermsList
                items={[
                  "You must provide accurate booking information.",
                  "You must select the appropriate property, date, guests, rooms, or other required details.",
                  "You must review the booking details before completing the booking.",
                  "A booking is considered confirmed only when TripAlt or the property confirms the booking.",
                  "Booking confirmation may be sent to your registered email address.",
                ]}
              />
            </TermsCard>

            <TermsCard
              id="payments"
              number="06"
              title="Pricing & Payments"
              icon={FaCreditCard}
            >
              <p>
                Property prices displayed on TripAlt may vary depending on:
              </p>

              <TermsList
                items={[
                  "Property",
                  "Room type",
                  "Booking dates",
                  "Number of guests",
                  "Number of rooms",
                  "Add-ons",
                  "Additional guest charges",
                  "Other property-specific conditions",
                ]}
              />

              <p>
                The applicable price will be displayed during the booking
                process.
              </p>

              <p>
                Customers are responsible for paying the amount shown at the
                time of booking, including applicable additional charges.
              </p>

              <p>
                TripAlt may use third-party payment service providers to
                process payments. Payment processing may be subject to the
                terms and policies of the applicable payment provider.
              </p>
            </TermsCard>

            <TermsCard
              id="cancellation"
              number="07"
              title="Cancellation & Refunds"
              icon={FaUndoAlt}
            >
              <p>
                Cancellation and refund policies may vary depending on the
                property and booking.
              </p>

              <p>
                Before completing a booking, customers should review the
                cancellation terms applicable to that booking.
              </p>

              <p>Where a refund is applicable:</p>

              <TermsList
                items={[
                  "The refund amount will depend on the applicable policy.",
                  "Processing times may vary depending on the payment provider.",
                  "Certain fees or charges may be non-refundable where specified.",
                ]}
              />
            </TermsCard>

            <TermsCard
              id="responsibilities"
              number="08"
              title="User Responsibilities"
              icon={FaUserShield}
            >
              <p>Customers agree to:</p>

              <TermsList
                items={[
                  "Provide truthful information.",
                  "Use properties responsibly.",
                  "Follow property rules.",
                  "Respect property staff and other guests.",
                  "Avoid damaging property or facilities.",
                  "Make payments on time.",
                  "Avoid fraudulent or unlawful activities.",
                ]}
              />

              <p>
                Customers may be responsible for costs resulting from damage
                caused by them or members of their group, subject to applicable
                law and the property's policies.
              </p>
            </TermsCard>

            <TermsCard
              id="owners"
              number="09"
              title="Property Owner Responsibilities"
              icon={FaBuilding}
            >
              <p>Property owners and property managers agree to:</p>

              <TermsList
                items={[
                  "Provide accurate property information.",
                  "Maintain accurate availability and pricing.",
                  "Honor confirmed bookings where reasonably possible.",
                  "Maintain properties in a reasonably safe condition.",
                  "Clearly communicate property-specific rules.",
                  "Provide advertised services and facilities.",
                  "Comply with applicable laws and regulations.",
                ]}
              />

              <p>
                Property owners are responsible for obtaining and maintaining
                any licenses, permissions, registrations, or approvals required
                to operate their properties.
              </p>
            </TermsCard>

            <TermsCard
              id="prohibited"
              number="10"
              title="Prohibited Activities"
              icon={FaBan}
            >
              <p>You must not use TripAlt to:</p>

              <TermsList
                items={[
                  "Commit fraud or other unlawful activities.",
                  "Create fake accounts.",
                  "Provide false or misleading information.",
                  "Make bookings using stolen or unauthorized payment methods.",
                  "Attempt to gain unauthorized access to TripAlt systems.",
                  "Introduce malware, viruses, or harmful code.",
                  "Scrape or copy TripAlt content without authorization.",
                  "Interfere with the operation of the platform.",
                  "Harass, threaten, or abuse other users.",
                ]}
              />

              <p>
                TripAlt may suspend or terminate accounts involved in
                prohibited activities.
              </p>
            </TermsCard>

            <TermsCard
              id="intellectual"
              number="11"
              title="Intellectual Property"
              icon={FaCopyright}
            >
              <p>
                All TripAlt content, including logos, branding, website design,
                text, graphics, software, images, features, and trademarks, is
                owned by or licensed to TripAlt and is protected by applicable
                intellectual property laws.
              </p>

              <p>
                You may not reproduce, modify, distribute, sell, or
                commercially exploit TripAlt content without prior written
                permission.
              </p>
            </TermsCard>

            <TermsCard
              id="liability"
              number="12"
              title="Limitation of Liability"
              icon={FaBalanceScale}
            >
              <p>
                To the extent permitted by applicable law, TripAlt will not be
                responsible for indirect, incidental, special, consequential,
                or unforeseeable losses arising from the use of the platform or
                services.
              </p>

              <p>This may include losses resulting from:</p>

              <TermsList
                items={[
                  "Property-related issues",
                  "Changes in property availability",
                  "Cancellations by property owners",
                  "User actions",
                  "Third-party services",
                  "Technical interruptions",
                  "Events outside TripAlt's reasonable control",
                ]}
              />
            </TermsCard>

            <TermsCard
              id="privacy"
              number="13"
              title="Privacy"
              icon={FaShieldAlt}
            >
              <p>
                Your use of TripAlt is also subject to our Privacy Policy.
              </p>

              <p>
                The Privacy Policy explains how TripAlt may collect, use, store,
                and process personal information.
              </p>

              <p>
                By using TripAlt, you acknowledge that you have reviewed the
                applicable Privacy Policy.
              </p>
            </TermsCard>

            <TermsCard
              id="changes"
              number="14"
              title="Changes to These Terms"
              icon={FaSyncAlt}
            >
              <p>
                TripAlt may update these Terms & Conditions from time to time.
              </p>

              <p>
                When changes are made, the updated version will be published on
                the TripAlt website with a revised "Last Updated" date.
              </p>

              <p>
                Your continued use of TripAlt after changes become effective
                constitutes acceptance of the updated Terms & Conditions.
              </p>
            </TermsCard>

            <TermsCard
              id="termination"
              number="15"
              title="Termination"
              icon={FaSignOutAlt}
            >
              <p>
                TripAlt may suspend or terminate your access to the platform if
                you:
              </p>

              <TermsList
                items={[
                  "Violate these Terms & Conditions.",
                  "Engage in fraudulent or unlawful activity.",
                  "Misuse the platform.",
                  "Provide false information.",
                  "Create security or operational risks.",
                ]}
              />

              <p>
                Users may stop using TripAlt at any time. Termination does not
                affect rights or obligations that arose before termination.
              </p>
            </TermsCard>

            <TermsCard
              id="force-majeure"
              number="16"
              title="Force Majeure"
              icon={FaExclamationTriangle}
            >
              <p>
                TripAlt will not be responsible for delays or failures caused
                by circumstances beyond its reasonable control, including:
              </p>

              <TermsList
                items={[
                  "Natural disasters",
                  "Floods or fires",
                  "Severe weather",
                  "Government restrictions",
                  "Wars or civil disturbances",
                  "Internet or infrastructure failures",
                  "Power outages",
                  "Epidemics or pandemics",
                  "Third-party service failures",
                ]}
              />
            </TermsCard>

            <TermsCard
              id="governing-law"
              number="17"
              title="Governing Law & Jurisdiction"
              icon={FaGavel}
            >
              <p>
                These Terms & Conditions shall be governed by and interpreted
                in accordance with the applicable laws of India.
              </p>

              <p>
                Subject to applicable law, disputes arising in connection with
                these Terms & Conditions or the use of TripAlt shall be subject
                to the jurisdiction of the appropriate courts in India.
              </p>
            </TermsCard>

            <TermsCard
              id="severability"
              number="18"
              title="Severability"
              icon={FaCheckCircle}
            >
              <p>
                If any provision of these Terms & Conditions is found to be
                invalid or unenforceable, the remaining provisions will
                continue to remain in effect.
              </p>
            </TermsCard>

            <TermsCard
              id="agreement"
              number="19"
              title="Entire Agreement"
              icon={FaFileContract}
            >
              <p>
                These Terms & Conditions, together with the TripAlt Privacy
                Policy and any applicable booking-specific terms, constitute
                the understanding between you and TripAlt regarding your use of
                the platform.
              </p>
            </TermsCard>

          </div>
        </div>
      </div>
    </main>
  );
}

function TermsCard({ id, number, title, icon: Icon, children }) {
  return (
    <section
      id={id}
      className="group relative scroll-mt-28 overflow-hidden rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg sm:p-8"
    >
      <div className="absolute left-0 top-0 h-1 w-20 rounded-br-full bg-linear-to-r from-[#fc7303] to-orange-300" />

      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#20244c] transition group-hover:bg-orange-50 group-hover:text-[#fc7303]">
          <Icon size={18} />
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-[0.16em] text-[#fc7303]">
              {number}
            </span>

            <span className="h-px w-6 bg-orange-200" />
          </div>

          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#071A2F] sm:text-3xl">
            {title}
          </h2>
        </div>
      </div>

      <div className="mt-6 space-y-4 text-[15px] leading-7 text-gray-600">
        {children}
      </div>
    </section>
  );
}

function TermsList({ items }) {
  return (
    <ul className="space-y-2 pl-5 marker:text-[#fc7303]">
      {items.map((item, index) => (
        <li key={index} className="pl-1">
          {item}
        </li>
      ))}
    </ul>
  );
}
