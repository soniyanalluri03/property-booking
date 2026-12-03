
export default function ContactSection() {
  return (
    <section className="w-full  backdrop-blur-xl">
      <div className="mx-auto w-full max-w-7xl px-5 py-12 text-center sm:px-8 lg:px-7">

        <h2 className="mb-4 text-2xl font-bold tracking-tight text-[#20244c] md:text-3xl">
          Have Questions or Need Help?
        </h2>

        <p className="mx-auto mb-7 max-w-2xl text-sm leading-7 text-[#53647D] md:text-base">
          Our support team is here to assist you 24/7. Reach out anytime for
          help with bookings or inquiries.
        </p>

        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">

          {/* EMAIL BUTTON */}
          <a
            href="https://mail.google.com/mail/?view=cm&fs=1&to=dondamurisumanth@gmail.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-w-[145px] items-center justify-center rounded-xl bg-[#20244c] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#078BDA] hover:shadow-md focus:outline-none focus:ring-4 focus:ring-[#078BDA]/20"
          >
            Email Us
          </a>

          {/* CALL BUTTON */}
          <a
            href="tel:+919876543210"
            className="inline-flex min-w-[155px] items-center justify-center rounded-xl border border-[#20244c] bg-transparent px-6 py-3 text-sm font-semibold text-[#20244c] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#078BDA] hover:bg-[#EAF5FD] hover:text-[#078BDA] focus:outline-none focus:ring-4 focus:ring-[#078BDA]/20"
          >
            Call Support
          </a>

        </div>
      </div>
    </section>
  );
}