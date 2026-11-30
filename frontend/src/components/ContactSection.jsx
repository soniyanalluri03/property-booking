export default function ContactSection() {
  return (
    <section className="">
      <div className="w-full xl:w-3/4 2xl:w-2/3 mx-auto px-6 text-center rounded-t-xl bg-blue-50 py-12 mt-6">
        <h2 className="text-2xl font-semibold mb-4 text-gray-800">
          Have Questions or Need Help?
        </h2>
        <p className="text-gray-600 mb-6">
          Our support team is here to assist you 24/7. Reach out anytime for
          help with bookings or inquiries.
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
          <a
            href="https://mail.google.com/mail/?view=cm&fs=1&to=support@tripalt.net"
            target="_blank"
            rel="noopener noreferrer"
            className="clickButton"
          >
            Email Us
          </a>

          <a
            href="tel:+919876543210"
            className="button-secondary"
          >
            Call Support
          </a>
        </div>
      </div>
    </section>
  );
}
