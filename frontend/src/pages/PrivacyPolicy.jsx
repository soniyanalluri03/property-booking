import React from "react";
import {
  FaUserShield,
  FaDatabase,
  FaEnvelope,
  FaCreditCard,
  FaShareAlt,
  FaLock,
  FaClock,
  FaCookieBite,
  FaExternalLinkAlt,
  FaBullhorn,
  FaChild,
  FaUserCheck,
  FaUserCog,
  FaSyncAlt,
  FaHeadset,
  FaCheckCircle,
} from "react-icons/fa";

const sections = [
  { id: "information", number: "01", title: "Information We Collect" },
  { id: "usage", number: "02", title: "How We Use Your Information" },
  { id: "verification", number: "03", title: "Email & OTP Verification" },
  { id: "payment", number: "04", title: "Payment Information" },
  { id: "sharing", number: "05", title: "How We Share Information" },
  { id: "security", number: "06", title: "Information Security" },
  { id: "retention", number: "07", title: "Data Retention" },
  { id: "cookies", number: "08", title: "Cookies & Technologies" },
  { id: "third-party", number: "09", title: "Third-Party Services" },
  { id: "communications", number: "10", title: "Communications" },
  { id: "children", number: "11", title: "Children's Privacy" },
  { id: "rights", number: "12", title: "Your Privacy Rights" },
  { id: "account", number: "13", title: "Account Information" },
  { id: "changes", number: "14", title: "Changes to This Policy" },
  { id: "contact", number: "15", title: "Contact Us" },
  { id: "consent", number: "16", title: "Consent" },
];

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-orange-50/30 pb-24">
      <div className="flex justify-center">
        <div className="w-full xl:w-3/4 2xl:w-2/3 px-4 sm:px-6 mt-24 xl:px-0">

          {/* HERO */}
          <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#071A2F] via-[#0B2542] to-[#20244c] px-6 py-12 text-white shadow-xl sm:px-10 sm:py-14">

            {/* Decorative background */}
            <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-orange-500/15 blur-3xl" />

            <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-blue-400/10 blur-3xl" />

            <div className="absolute right-[-80px] bottom-[-140px] h-80 w-80 rounded-full border border-orange-400/10" />

            <div className="absolute left-[-120px] top-[-120px] h-72 w-72 rounded-full border border-white/5" />

            <div className="relative">

              {/* Badge */}
              <div className="flex justify-center">
                <div className="inline-flex items-center gap-2 rounded-full border border-orange-400/25 bg-orange-500/10 px-4 py-2 backdrop-blur-md">
                  <FaUserShield className="text-orange-400" size={12} />

                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-orange-300">
                    Privacy & Security
                  </span>
                </div>
              </div>

              {/* Heading */}
              <h1 className="mt-6 text-center text-4xl font-extrabold tracking-tight sm:text-5xl">
                Privacy{" "}
                <span className="text-orange-400">
                  Policy
                </span>
              </h1>

              <p className="mx-auto mt-4 max-w-2xl text-center text-base leading-7 text-blue-100/75 sm:text-lg">
                We value your trust. Here's how TripAlt collects, uses,
                protects, and manages your information.
              </p>

              {/* Meta */}
              <div className="mt-8 flex flex-wrap justify-center gap-3">

                <div className="rounded-full border border-white/10 bg-white/10 px-5 py-2.5 text-sm text-white/80 backdrop-blur-md">
                  Last updated: October 6, 2026
                </div>

                <div className="rounded-full border border-orange-400/20 bg-orange-500/10 px-5 py-2.5 text-sm font-medium text-orange-300 backdrop-blur-md">
                  TripAlt
                </div>

              </div>
            </div>

            {/* Bottom accent */}
            <div className="absolute bottom-0 left-1/2 h-1 w-24 -translate-x-1/2 rounded-full bg-orange-500" />
          </section>


          {/* INTRO + NAVIGATION */}
          <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_0.85fr]">

            {/* Introduction */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">

              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                  <FaUserShield size={15} />
                </span>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-orange-500">
                    Your Privacy
                  </p>

                  <h2 className="text-xl font-bold text-[#071A2F]">
                    Your trust matters
                  </h2>
                </div>
              </div>

              <p className="text-[15px] leading-7 text-gray-600">
                TripAlt ("TripAlt", "we", "us", or "our") respects your
                privacy and is committed to protecting your personal
                information. This Privacy Policy explains how we collect,
                use, store, and protect your information when you use the
                TripAlt website, application, and related services.
              </p>

              <p className="mt-4 text-[15px] leading-7 text-gray-500">
                By accessing or using TripAlt, you agree to the practices
                described in this Privacy Policy.
              </p>

            </div>


            {/* Quick Navigation */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">

              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-orange-500">
                    Explore
                  </p>

                  <h2 className="mt-1 text-xl font-bold text-[#071A2F]">
                    On this page
                  </h2>
                </div>

                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#20244c] text-xs font-bold text-white">
                  16
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {sections.slice(0, 6).map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="group rounded-lg px-2 py-2 text-xs text-gray-500 transition hover:bg-orange-50 hover:text-[#20244c]"
                  >
                    <span className="mr-2 font-bold text-orange-500">
                      {section.number}
                    </span>

                    {section.title}
                  </a>
                ))}
              </div>

              <a
                href="#contact"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#20244c] transition hover:text-orange-500"
              >
                View all sections
                <span className="transition group-hover:translate-x-1">
                  →
                </span>
              </a>

            </div>
          </section>


          {/* PRIVACY AT A GLANCE */}
          <section className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">

            {[
              {
                icon: FaLock,
                title: "Secure",
                text: "Protected information",
              },
              {
                icon: FaDatabase,
                title: "Responsible",
                text: "Purposeful data use",
              },
              {
                icon: FaUserCheck,
                title: "Transparent",
                text: "Clear practices",
              },
              {
                icon: FaHeadset,
                title: "Support",
                text: "We're here to help",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                    <Icon size={15} />
                  </div>

                  <p className="mt-3 text-sm font-bold text-[#071A2F]">
                    {item.title}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    {item.text}
                  </p>
                </div>
              );
            })}

          </section>


          {/* 01 INFORMATION */}
          <PolicySection
            id="information"
            number="01"
            title="Information We Collect"
            icon={FaDatabase}
          >
            <p className="text-gray-600">
              We may collect different types of information when you use
              TripAlt.
            </p>

            <div className="mt-7 grid gap-4 sm:grid-cols-2">

              <InfoCard
                title="Personal Information"
                icon={FaUserCheck}
                description="Information provided when creating an account, making a booking, contacting us, or using our services."
                items={[
                  "Full name",
                  "Email address",
                  "Mobile phone number",
                  "Account login information",
                  "Booking details",
                  "Communication preferences",
                ]}
              />

              <InfoCard
                title="Property Owner Information"
                icon={FaHotelIcon}
                description="Information collected from property owners who list and manage properties on TripAlt."
                items={[
                  "Property information",
                  "Property address and location",
                  "Pricing and availability",
                  "Settlement information",
                  "Verification documents",
                ]}
              />

              <InfoCard
                title="Booking Information"
                icon={FaCheckCircle}
                description="Information associated with your reservations and travel arrangements."
                items={[
                  "Property selected",
                  "Room or accommodation type",
                  "Check-in and check-out dates",
                  "Number of guests",
                  "Selected add-ons",
                  "Booking and payment status",
                ]}
              />

              <InfoCard
                title="Technical Information"
                icon={FaDatabase}
                description="Information collected automatically when you access our website or application."
                items={[
                  "IP address",
                  "Browser and device information",
                  "Operating system",
                  "Approximate location",
                  "Pages visited",
                  "Error and diagnostic information",
                ]}
              />

            </div>
          </PolicySection>


          {/* 02 */}
          <PolicySection
            id="usage"
            number="02"
            title="How We Use Your Information"
            icon={FaUserCog}
          >
            <p className="text-gray-600">
              We may use the information we collect to provide, maintain,
              secure, and improve TripAlt.
            </p>

            <PolicyList
              items={[
                "Create and manage user accounts",
                "Process and manage bookings",
                "Provide travel and accommodation services",
                "Process payments and refunds",
                "Verify user accounts and email addresses",
                "Send OTPs and verification communications",
                "Send booking confirmations and updates",
                "Provide customer support",
                "Manage property owner accounts and listings",
                "Improve our website and services",
                "Detect and prevent fraud and abuse",
                "Maintain security",
                "Comply with applicable laws",
              ]}
            />
          </PolicySection>


          {/* 03 */}
          <PolicySection
            id="verification"
            number="03"
            title="Email & OTP Verification"
            icon={FaEnvelope}
          >
            <p className="text-gray-600">
              TripAlt may use email verification and one-time passwords
              (OTPs) to verify user accounts and help protect account
              security.
            </p>

            <PolicyList
              items={[
                "You create an account",
                "You request email verification",
                "You request a password reset",
                "We need to verify account ownership",
                "Other security-related actions require verification",
              ]}
            />

            <Notice>
              <strong>Security Notice:</strong> OTP codes are intended for
              one-time use. Never share your OTP with another person.
            </Notice>
          </PolicySection>


          {/* 04 */}
          <PolicySection
            id="payment"
            number="04"
            title="Payment Information"
            icon={FaCreditCard}
          >
            <p className="text-gray-600">
              Payments made through TripAlt may be processed through
              third-party payment service providers.
            </p>

            <p className="mt-4 text-gray-600">
              TripAlt may receive information such as payment status,
              transaction reference, amount, and related transaction details.
              Payment card numbers, banking credentials, or other sensitive
              payment information may be processed directly by the applicable
              payment provider.
            </p>

            <p className="mt-4 text-gray-600">
              We do not intend to store complete payment card credentials on
              our own systems unless specifically required and legally
              permitted.
            </p>
          </PolicySection>


          {/* 05 */}
          <PolicySection
            id="sharing"
            number="05"
            title="How We Share Information"
            icon={FaShareAlt}
          >
            <PolicySubsection title="Service Providers">
              We may use third-party service providers for payment processing,
              email delivery, hosting, analytics, security, authentication,
              customer support, and communication services.
            </PolicySubsection>

            <PolicySubsection title="Property Owners">
              When you make a booking, relevant booking information may be
              shared with the applicable property owner or authorized property
              manager so that the booking can be fulfilled.
            </PolicySubsection>

            <PolicySubsection title="Legal and Regulatory Authorities">
              We may disclose information when required by applicable law,
              regulation, court order, legal process, or government request.
            </PolicySubsection>
          </PolicySection>


          {/* 06 */}
          <PolicySection
            id="security"
            number="06"
            title="Information Security"
            icon={FaLock}
          >
            <p className="text-gray-600">
              We take reasonable technical and organizational measures to
              protect personal information against unauthorized access,
              alteration, disclosure, misuse, or destruction.
            </p>

            <p className="mt-4 text-gray-600">
              However, no method of transmission over the Internet or
              electronic storage system can be guaranteed to be completely
              secure. Therefore, we cannot guarantee absolute security of
              your information.
            </p>

            <p className="mt-4 text-gray-600">
              You are responsible for keeping your account credentials and
              OTPs confidential.
            </p>
          </PolicySection>


          {/* 07 */}
          <PolicySection
            id="retention"
            number="07"
            title="Data Retention"
            icon={FaClock}
          >
            <p className="text-gray-600">
              We retain personal information for as long as reasonably
              necessary to provide our Services, maintain accounts, complete
              booking records, meet legal requirements, resolve disputes,
              prevent fraud, and protect our legitimate business interests.
            </p>

            <p className="mt-4 text-gray-600">
              When information is no longer required, we may delete,
              anonymize, or securely dispose of it in accordance with
              applicable laws.
            </p>
          </PolicySection>


          {/* 08 */}
          <PolicySection
            id="cookies"
            number="08"
            title="Cookies & Similar Technologies"
            icon={FaCookieBite}
          >
            <p className="text-gray-600">
              TripAlt may use cookies and similar technologies to:
            </p>

            <PolicyList
              items={[
                "Keep users signed in",
                "Maintain sessions",
                "Remember preferences",
                "Improve website functionality",
                "Understand website usage",
                "Improve performance and security",
              ]}
            />

            <p className="mt-4 text-gray-600">
              You may be able to manage or disable cookies through your
              browser settings. Some website features may not function
              properly if certain cookies are disabled.
            </p>
          </PolicySection>


          {/* 09 */}
          <PolicySection
            id="third-party"
            number="09"
            title="Third-Party Services & Links"
            icon={FaExternalLinkAlt}
          >
            <p className="text-gray-600">
              Our Services may contain links to third-party websites,
              applications, payment providers, or other services.
            </p>

            <p className="mt-4 text-gray-600">
              TripAlt is not responsible for the privacy practices, security,
              or content of third-party services. We encourage you to review
              the privacy policies of any third-party service you use.
            </p>
          </PolicySection>


          {/* 10 */}
          <PolicySection
            id="communications"
            number="10"
            title="Communications"
            icon={FaBullhorn}
          >
            <p className="text-gray-600">
              We may send you service-related communications, including:
            </p>

            <PolicyList
              items={[
                "Account verification emails",
                "OTP emails",
                "Booking confirmations",
                "Booking status updates",
                "Payment-related notifications",
                "Cancellation or modification notifications",
                "Important service announcements",
                "Customer support communications",
              ]}
            />

            <p className="mt-4 text-gray-600">
              Where permitted by law, we may also send promotional
              communications. You may opt out of promotional communications
              by using the unsubscribe option included in the relevant
              communication.
            </p>
          </PolicySection>


          {/* 11 */}
          <PolicySection
            id="children"
            number="11"
            title="Children's Privacy"
            icon={FaChild}
          >
            <p className="text-gray-600">
              TripAlt's Services are not intended for children who are not
              legally permitted to use such services.
            </p>

            <p className="mt-4 text-gray-600">
              We do not knowingly collect personal information from children
              in violation of applicable laws.
            </p>
          </PolicySection>


          {/* 12 */}
          <PolicySection
            id="rights"
            number="12"
            title="Your Privacy Rights"
            icon={FaUserCheck}
          >
            <p className="text-gray-600">
              Depending on your location and applicable law, you may have
              certain rights regarding your personal information.
            </p>

            <PolicyList
              items={[
                "Request access to personal information we hold about you",
                "Request correction of inaccurate information",
                "Request deletion of certain information",
                "Request restriction of certain processing",
                "Object to certain processing activities",
                "Withdraw consent where processing is based on consent",
                "Request information about how your data is used",
                "Request a copy of certain personal information",
              ]}
            />
          </PolicySection>


          {/* 13 */}
          <PolicySection
            id="account"
            number="13"
            title="Account Information"
            icon={FaUserCog}
          >
            <p className="text-gray-600">
              You are responsible for ensuring that the information
              associated with your TripAlt account is accurate and up to
              date.
            </p>

            <p className="mt-4 text-gray-600">
              If you believe that your account has been accessed without
              authorization, please contact us immediately.
            </p>
          </PolicySection>


          {/* 14 */}
          <PolicySection
            id="changes"
            number="14"
            title="Changes to This Privacy Policy"
            icon={FaSyncAlt}
          >
            <p className="text-gray-600">
              We may update this Privacy Policy from time to time to reflect
              changes in our Services, technology, legal requirements, or
              business practices.
            </p>

            <p className="mt-4 text-gray-600">
              When we make changes, we may update the "Last Updated" date at
              the top of this page.
            </p>

            <p className="mt-4 text-gray-600">
              We encourage you to review this Privacy Policy periodically to
              stay informed about how we handle your information.
            </p>
          </PolicySection>


          {/* 15 CONTACT */}
          {/* <section
            id="contact"
            className="scroll-mt-28 relative mt-8 overflow-hidden rounded-[24px] bg-gradient-to-br from-[#071A2F] via-[#0D2A4A] to-[#20244c] p-7 text-white shadow-xl sm:p-10"
          >
            <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-orange-500/15 blur-3xl" />

            <div className="relative">

              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500 text-white shadow-lg shadow-orange-500/20">
                  <FaHeadset size={17} />
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-orange-400">
                    Need Help?
                  </p>

                  <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
                    Contact Us
                  </h2>
                </div>
              </div>

              <p className="mt-5 max-w-2xl leading-7 text-blue-100/75">
                If you have questions, concerns, or requests regarding this
                Privacy Policy or the handling of your personal information,
                please contact us.
              </p>

              <div className="mt-7 grid gap-3 sm:grid-cols-3">

                <ContactCard
                  title="Company"
                  value="TripAlt"
                />

                <ContactCard
                  title="Email"
                  value="support@tripalt.net"
                  orange
                />

                <ContactCard
                  title="Website"
                  value="https://www.tripalt.net"
                />

              </div>

            </div>
          </section> */}


          {/* 16 CONSENT */}
          <section
            id="consent"
            className="scroll-mt-28 mt-8 rounded-[24px] border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-blue-50 p-7 shadow-sm sm:p-10"
          >

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500 text-white shadow-lg shadow-orange-500/20">
                <FaCheckCircle size={17} />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-orange-500">
                  Final Note
                </p>

                <h2 className="mt-1 text-2xl font-bold text-[#071A2F] sm:text-3xl">
                  Consent
                </h2>
              </div>
            </div>

            <p className="mt-6 leading-7 text-gray-600">
              By using TripAlt's Services, you acknowledge that you have
              read and understood this Privacy Policy and agree to the
              collection and use of information as described above, to the
              extent permitted by applicable law.
            </p>

            <div className="mt-7 h-px bg-gradient-to-r from-transparent via-orange-300 to-transparent" />

            <div className="mt-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <p className="text-sm text-gray-500">
                Thank you for trusting TripAlt.
              </p>

              <p className="text-sm font-bold text-orange-500">
                Travel with confidence.
              </p>
            </div>

          </section>

        </div>
      </div>
    </div>
  );
};


/* POLICY SECTION */

const PolicySection = ({
  id,
  number,
  title,
  icon: Icon,
  children,
}) => {
  return (
    <section
      id={id}
      className="scroll-mt-28 mt-8 rounded-[24px] border border-gray-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md sm:p-8 lg:p-10"
    >

      <div className="mb-6 flex items-start gap-4">

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#20244c] text-white shadow-md">
          <Icon size={16} />
        </div>

        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-wider text-orange-500">
              {number}
            </span>

            <span className="h-px w-6 bg-orange-300" />
          </div>

          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#071A2F] sm:text-3xl">
            {title}
          </h2>
        </div>

      </div>

      <div className="text-[15px] leading-7">
        {children}
      </div>

    </section>
  );
};


/* INFORMATION CARD */

const InfoCard = ({
  title,
  description,
  items,
  icon: Icon,
}) => {
  return (
    <div className="group rounded-2xl border border-gray-100 bg-gray-50/80 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-200 hover:bg-orange-50/50 hover:shadow-md">

      <div className="flex items-center gap-3">

        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-orange-500 shadow-sm">
          <Icon size={14} />
        </div>

        <h3 className="font-bold text-[#20244c]">
          {title}
        </h3>

      </div>

      <p className="mt-4 text-sm leading-6 text-gray-500">
        {description}
      </p>

      <PolicyList items={items} compact />

    </div>
  );
};


/* LIST */

const PolicyList = ({ items, compact = false }) => {
  return (
    <ul className={`${compact ? "mt-4" : "mt-6"} space-y-2.5`}>
      {items.map((item, index) => (
        <li
          key={index}
          className="flex items-start gap-3 text-gray-600"
        >
          <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />

          <span className="leading-6">
            {item}
          </span>
        </li>
      ))}
    </ul>
  );
};


/* SUBSECTION */

const PolicySubsection = ({
  title,
  children,
}) => {
  return (
    <div className="border-l-2 border-orange-200 pl-5">
      <h3 className="font-bold text-[#20244c]">
        {title}
      </h3>

      <p className="mt-2 leading-7 text-gray-600">
        {children}
      </p>
    </div>
  );
};


/* NOTICE */

const Notice = ({ children }) => {
  return (
    <div className="mt-6 rounded-xl border border-orange-200 bg-orange-50 px-5 py-4">
      <p className="text-sm leading-6 text-[#0D2A4A]">
        {children}
      </p>
    </div>
  );
};


/* CONTACT CARD */

const ContactCard = ({
  title,
  value,
  orange = false,
}) => {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-md">
      <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-blue-200/50">
        {title}
      </p>

      <p
        className={`mt-2 break-all text-sm font-semibold ${
          orange ? "text-orange-400" : "text-white"
        }`}
      >
        {value}
      </p>
    </div>
  );
};


/* SIMPLE ICON ADAPTER */

const FaHotelIcon = FaDatabase;

export default PrivacyPolicy;