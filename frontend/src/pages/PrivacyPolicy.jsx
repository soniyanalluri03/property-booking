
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
  FaArrowRight,
  FaShieldAlt,
  FaChevronRight,
} from "react-icons/fa";

const sections = [
  { id: "information", number: "01", title: "Information We Collect", icon: FaDatabase },
  { id: "usage", number: "02", title: "How We Use Your Information", icon: FaUserCog },
  { id: "verification", number: "03", title: "Email & OTP Verification", icon: FaEnvelope },
  { id: "payment", number: "04", title: "Payment Information", icon: FaCreditCard },
  { id: "sharing", number: "05", title: "How We Share Information", icon: FaShareAlt },
  { id: "security", number: "06", title: "Information Security", icon: FaLock },
  { id: "retention", number: "07", title: "Data Retention", icon: FaClock },
  { id: "cookies", number: "08", title: "Cookies & Technologies", icon: FaCookieBite },
  { id: "third-party", number: "09", title: "Third-Party Services", icon: FaExternalLinkAlt },
  { id: "communications", number: "10", title: "Communications", icon: FaBullhorn },
  { id: "children", number: "11", title: "Children's Privacy", icon: FaChild },
  { id: "rights", number: "12", title: "Your Privacy Rights", icon: FaUserCheck },
  { id: "account", number: "13", title: "Account Information", icon: FaUserCog },
  { id: "changes", number: "14", title: "Policy Updates", icon: FaSyncAlt },
  { id: "contact", number: "15", title: "Contact & Support", icon: FaHeadset },
  { id: "consent", number: "16", title: "Your Consent", icon: FaCheckCircle },
];

const informationCards = [
  {
    title: "Personal Information",
    description:
      "Information provided when creating an account, making a booking, contacting us, or using our services.",
    items: [
      "Full name",
      "Email address",
      "Mobile phone number",
      "Account login information",
      "Booking details",
      "Communication preferences",
    ],
  },
  {
    title: "Property Owner Information",
    description:
      "Information collected from property owners who list and manage properties on StayLuxe.",
    items: [
      "Property information",
      "Property address and location",
      "Pricing and availability",
      "Settlement information",
      "Verification documents",
    ],
  },
  {
    title: "Booking Information",
    description:
      "Information associated with your reservations and accommodation arrangements.",
    items: [
      "Property selected",
      "Room or accommodation type",
      "Check-in and check-out dates",
      "Number of guests",
      "Selected add-ons",
      "Booking and payment status",
    ],
  },
  {
    title: "Technical Information",
    description:
      "Information collected automatically when you access our website or application.",
    items: [
      "IP address",
      "Browser and device information",
      "Operating system",
      "Approximate location",
      "Pages visited",
      "Error and diagnostic information",
    ],
  },
];

const policyContent = [
  {
    id: "information",
    number: "01",
    title: "Information We Collect",
    icon: FaDatabase,
    intro: "We may collect different types of information when you use StayLuxe.",
    cards: informationCards,
  },
  {
    id: "usage",
    number: "02",
    title: "How We Use Your Information",
    icon: FaUserCog,
    intro:
      "We may use the information we collect to provide, maintain, secure, and improve StayLuxe.",
    list: [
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
    ],
  },
  {
    id: "verification",
    number: "03",
    title: "Email & OTP Verification",
    icon: FaEnvelope,
    intro:
      "StayLuxe may use email verification and one-time passwords (OTPs) to verify user accounts and help protect account security.",
    list: [
      "You create an account",
      "You request email verification",
      "You request a password reset",
      "We need to verify account ownership",
      "Other security-related actions require verification",
    ],
    notice:
      "OTP codes are intended for one-time use. Never share your OTP with another person.",
  },
  {
    id: "payment",
    number: "04",
    title: "Payment Information",
    icon: FaCreditCard,
    paragraphs: [
      "Payments made through StayLuxe may be processed through third-party payment service providers.",
      "StayLuxe may receive information such as payment status, transaction reference, amount, and related transaction details. Payment card numbers, banking credentials, or other sensitive payment information may be processed directly by the applicable payment provider.",
      "We do not intend to store complete payment card credentials on our own systems unless specifically required and legally permitted.",
    ],
  },
  {
    id: "sharing",
    number: "05",
    title: "How We Share Information",
    icon: FaShareAlt,
    subsections: [
      {
        title: "Service Providers",
        text: "We may use third-party service providers for payment processing, email delivery, hosting, analytics, security, authentication, customer support, and communication services.",
      },
      {
        title: "Property Owners",
        text: "When you make a booking, relevant booking information may be shared with the applicable property owner or authorized property manager so that the booking can be fulfilled.",
      },
      {
        title: "Legal and Regulatory Authorities",
        text: "We may disclose information when required by applicable law, regulation, court order, legal process, or government request.",
      },
    ],
  },
  {
    id: "security",
    number: "06",
    title: "Information Security",
    icon: FaLock,
    paragraphs: [
      "We take reasonable technical and organizational measures to protect personal information against unauthorized access, alteration, disclosure, misuse, or destruction.",
      "However, no method of transmission over the Internet or electronic storage system can be guaranteed to be completely secure. Therefore, we cannot guarantee absolute security of your information.",
      "You are responsible for keeping your account credentials and OTPs confidential.",
    ],
  },
  {
    id: "retention",
    number: "07",
    title: "Data Retention",
    icon: FaClock,
    paragraphs: [
      "We retain personal information for as long as reasonably necessary to provide our Services, maintain accounts, complete booking records, meet legal requirements, resolve disputes, prevent fraud, and protect our legitimate business interests.",
      "When information is no longer required, we may delete, anonymize, or securely dispose of it in accordance with applicable laws.",
    ],
  },
  {
    id: "cookies",
    number: "08",
    title: "Cookies & Similar Technologies",
    icon: FaCookieBite,
    intro: "StayLuxe may use cookies and similar technologies to:",
    list: [
      "Keep users signed in",
      "Maintain sessions",
      "Remember preferences",
      "Improve website functionality",
      "Understand website usage",
      "Improve performance and security",
    ],
    outro:
      "You may be able to manage or disable cookies through your browser settings. Some website features may not function properly if certain cookies are disabled.",
  },
  {
    id: "third-party",
    number: "09",
    title: "Third-Party Services & Links",
    icon: FaExternalLinkAlt,
    paragraphs: [
      "Our Services may contain links to third-party websites, applications, payment providers, or other services.",
      "StayLuxe is not responsible for the privacy practices, security, or content of third-party services. We encourage you to review the privacy policies of any third-party service you use.",
    ],
  },
  {
    id: "communications",
    number: "10",
    title: "Communications",
    icon: FaBullhorn,
    intro: "We may send you service-related communications, including:",
    list: [
      "Account verification emails",
      "OTP emails",
      "Booking confirmations",
      "Booking status updates",
      "Payment-related notifications",
      "Cancellation or modification notifications",
      "Important service announcements",
      "Customer support communications",
    ],
    outro:
      "Where permitted by law, we may also send promotional communications. You may opt out of promotional communications by using the unsubscribe option included in the relevant communication.",
  },
  {
    id: "children",
    number: "11",
    title: "Children's Privacy",
    icon: FaChild,
    paragraphs: [
      "StayLuxe's Services are not intended for children who are not legally permitted to use such services.",
      "We do not knowingly collect personal information from children in violation of applicable laws.",
    ],
  },
  {
    id: "rights",
    number: "12",
    title: "Your Privacy Rights",
    icon: FaUserCheck,
    intro:
      "Depending on your location and applicable law, you may have certain rights regarding your personal information.",
    list: [
      "Request access to personal information we hold about you",
      "Request correction of inaccurate information",
      "Request deletion of certain information",
      "Request restriction of certain processing",
      "Object to certain processing activities",
      "Withdraw consent where processing is based on consent",
      "Request information about how your data is used",
      "Request a copy of certain personal information",
    ],
  },
  {
    id: "account",
    number: "13",
    title: "Account Information",
    icon: FaUserCog,
    paragraphs: [
      "You are responsible for ensuring that the information associated with your StayLuxe account is accurate and up to date.",
      "If you believe that your account has been accessed without authorization, please contact us immediately.",
    ],
  },
  {
    id: "changes",
    number: "14",
    title: "Changes to This Privacy Policy",
    icon: FaSyncAlt,
    paragraphs: [
      "We may update this Privacy Policy from time to time to reflect changes in our Services, technology, legal requirements, or business practices.",
      'When we make changes, we may update the "Last Updated" date at the top of this page.',
      "We encourage you to review this Privacy Policy periodically to stay informed about how we handle your information.",
    ],
  },
];

const PolicyList = ({ items }) => (
  <ul className="mt-5 grid gap-3 sm:grid-cols-2">
    {items.map((item, index) => (
      <li key={index} className="flex items-start gap-3 text-sm leading-6 text-slate-600">
        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2685E8]" />
        {item}
      </li>
    ))}
  </ul>
);

const PolicySection = ({ section }) => {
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

        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2685E8]">
            Section {section.number}
          </p>
          <h2 className="mt-2 font-serif text-2xl text-[#142B50] sm:text-3xl">
            {section.title}
          </h2>
        </div>
      </div>

      <div className="mt-6 pl-0 text-[15px] leading-8 text-slate-600 sm:pl-16">
        {section.intro && <p>{section.intro}</p>}

        {section.cards && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {section.cards.map((card) => (
              <div
                key={card.title}
                className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 transition hover:border-blue-200 hover:bg-blue-50/40"
              >
                <h3 className="font-semibold text-[#142B50]">{card.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {card.description}
                </p>
                <PolicyList items={card.items} />
              </div>
            ))}
          </div>
        )}

        {section.list && <PolicyList items={section.list} />}

        {section.paragraphs?.map((paragraph, index) => (
          <p key={index} className={index > 0 ? "mt-4" : ""}>
            {paragraph}
          </p>
        ))}

        {section.subsections && (
          <div className="mt-5 space-y-6">
            {section.subsections.map((item) => (
              <div key={item.title} className="border-l-2 border-blue-200 pl-5">
                <h3 className="font-semibold text-[#142B50]">{item.title}</h3>
                <p className="mt-2">{item.text}</p>
              </div>
            ))}
          </div>
        )}

        {section.notice && (
          <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-5 text-sm leading-7 text-[#142B50]">
            <strong className="font-semibold">Security notice: </strong>
            {section.notice}
          </div>
        )}

        {section.outro && <p className="mt-5">{section.outro}</p>}
      </div>
    </section>
  );
};

const PrivacyPolicy = () => {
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
              <FaShieldAlt className="text-blue-300" />
              Your privacy matters
            </div>

            <h1 className="mt-7 font-serif text-5xl leading-tight text-white sm:text-6xl lg:text-7xl">
              Privacy is part
              <br />
              of the <span className="italic text-blue-300">experience.</span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-blue-100/80 sm:text-lg">
              Your trust means everything to us. Discover how StayLuxe
              collects, uses, and protects your information while you explore
              places to stay and create memorable experiences.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4 text-sm text-blue-100/70">
              <span className="rounded-full border border-white/20 px-4 py-2">
                Last updated: October 6, 2026
              </span>
              <span className="flex items-center gap-2">
                <FaLock className="text-blue-300" />
                Privacy & security
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* INTRO */}
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#2685E8]">
            Our commitment
          </p>
          <h2 className="mt-4 max-w-xl font-serif text-3xl leading-tight text-[#142B50] sm:text-4xl">
            A more thoughtful way to stay, with your privacy in mind.
          </h2>
          <p className="mt-6 max-w-2xl text-[15px] leading-8 text-slate-600">
            StayLuxe ("StayLuxe", "we", "us", or "our") respects your privacy
            and is committed to protecting your personal information. This
            Privacy Policy explains how we collect, use, store, and protect
            your information when you use the StayLuxe website, application,
            and related services.
          </p>
          <p className="mt-4 max-w-2xl text-[15px] leading-8 text-slate-500">
            By accessing or using StayLuxe, you agree to the practices
            described in this Privacy Policy.
          </p>
        </div>

        <div className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-2xl bg-[#EFF6FF] p-7 sm:p-9">
          <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-blue-200/50 blur-2xl" />
          <div className="relative">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#2685E8] shadow-sm">
              <FaUserShield size={20} />
            </div>
            <h3 className="mt-6 font-serif text-2xl text-[#142B50]">
              Clear. Careful. Transparent.
            </h3>
            <p className="mt-3 max-w-sm text-sm leading-7 text-slate-600">
              We believe you should understand what information is collected
              and how it is used when you interact with our platform.
            </p>
          </div>
          <p className="relative mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-[#2685E8]">
            The StayLuxe commitment
          </p>
        </div>
      </section>

      {/* PRIVACY PRINCIPLES */}
      <section className="border-y border-slate-100 bg-[#F8FAFC]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-10 sm:px-8 md:grid-cols-4">
          {[
            { icon: FaLock, title: "Security", text: "Protecting your information" },
            { icon: FaDatabase, title: "Responsibility", text: "Purposeful data use" },
            { icon: FaUserCheck, title: "Transparency", text: "Clear privacy practices" },
            { icon: FaHeadset, title: "Support", text: "Help when you need it" },
          ].map((item) => {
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

      {/* POLICY CONTENT */}
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="mb-12 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#2685E8]">
            The details
          </p>
          <h2 className="mt-3 font-serif text-3xl text-[#142B50] sm:text-4xl">
            Your privacy, explained.
          </h2>
          <p className="mt-4 text-sm leading-7 text-slate-500">
            Explore the sections below to understand how your information is
            handled across the StayLuxe experience.
          </p>
        </div>

        <div className="grid items-start gap-12 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-16">
          {/* TABLE OF CONTENTS */}
          <aside className="lg:sticky lg:top-28">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2685E8]">
                Quick navigation
              </p>
              <h3 className="mt-2 font-serif text-xl text-[#142B50]">
                On this page
              </h3>

              <nav className="mt-5 space-y-1">
                {sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="group flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-xs text-slate-500 transition hover:bg-[#EFF6FF] hover:text-[#142B50]"
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-semibold text-[#2685E8]">
                        {section.number}
                      </span>
                      <span>{section.title}</span>
                    </span>
                    <FaChevronRight className="shrink-0 text-[9px] opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100" />
                  </a>
                ))}
              </nav>
            </div>

            <div className="mt-5 rounded-2xl bg-[#142B50] p-5 text-white">
              <FaHeadset className="text-xl text-blue-300" />
              <h3 className="mt-4 font-serif text-xl">Need assistance?</h3>
              <p className="mt-2 text-xs leading-6 text-blue-100/70">
                If you have questions about this policy or your personal
                information, please contact the StayLuxe support team.
              </p>
              <a
                href="#contact"
                className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-blue-300 transition hover:text-white"
              >
                Get in touch <FaArrowRight />
              </a>
            </div>
          </aside>

          {/* POLICY SECTIONS */}
          <div className="min-w-0">
            {policyContent.map((section) => (
              <PolicySection key={section.id} section={section} />
            ))}

            {/* CONTACT */}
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
                    Section 15
                  </p>
                  <h2 className="mt-2 font-serif text-2xl text-[#142B50] sm:text-3xl">
                    Contact & Support
                  </h2>
                </div>
              </div>

              <div className="mt-6 pl-0 sm:pl-16">
                <p className="text-[15px] leading-8 text-slate-600">
                  If you have questions, concerns, or requests regarding this
                  Privacy Policy or the handling of your personal information,
                  please contact the StayLuxe support team through the
                  contact options provided on our website.
                </p>
                <a
                  href="/contact"
                  className="mt-6 inline-flex items-center gap-3 rounded-full bg-[#142B50] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#2685E8]"
                >
                  Contact StayLuxe <FaArrowRight />
                </a>
              </div>
            </section>

            {/* CONSENT */}
            <section
              id="consent"
              className="scroll-mt-28 mt-10 overflow-hidden rounded-2xl bg-[#EFF6FF] p-7 sm:p-10"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#2685E8] shadow-sm">
                <FaCheckCircle size={20} />
              </div>

              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#2685E8]">
                Section 16 · Final note
              </p>
              <h2 className="mt-2 font-serif text-3xl text-[#142B50]">
                Your Consent
              </h2>
              <p className="mt-5 text-[15px] leading-8 text-slate-600">
                By using StayLuxe's Services, you acknowledge that you have
                read and understood this Privacy Policy and agree to the
                collection and use of information as described above, to the
                extent permitted by applicable law.
              </p>

              <div className="mt-8 border-t border-blue-200 pt-5">
                <p className="text-sm text-slate-500">
                  Thank you for trusting StayLuxe.
                </p>
                <p className="mt-2 font-serif text-xl italic text-[#2685E8]">
                  Stay Better. Live Luxuriously.
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
};

export default PrivacyPolicy;
