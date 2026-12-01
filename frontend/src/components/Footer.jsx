
import {
  FaFacebookF,
  FaYoutube,
  FaInstagram,
  FaLinkedinIn,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-white/15 bg-secondary backdrop-blur-xl">
      <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 md:py-12 lg:px-7">
        <div className="grid grid-cols-1 gap-9 md:grid-cols-3 md:gap-12">

          {/* BRAND */}
          <div>
            <img
              src="/logo_footer.png"
              alt="StayLuxe"
              className="mb-5 w-36 object-contain"
            />

            <p className="max-w-sm text-sm leading-6 text-white/85">
              Discover and book your perfect stay — from budget-friendly
              rooms to luxury hotels, all in one place.
            </p>

            {/* SOCIAL LINKS */}
            <div className="mt-7 flex items-center gap-5 text-xl text-white">
              <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="transition-colors hover:text-[#078BDA]">
                <FaFacebookF />
              </a>

              <a href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="transition-colors hover:text-[#078BDA]">
                <FaYoutube />
              </a>

              <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="transition-colors hover:text-[#078BDA]">
                <FaInstagram />
              </a>

              <a href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="transition-colors hover:text-[#078BDA]">
                <FaLinkedinIn />
              </a>

              <a href="https://www.x.com/" target="_blank" rel="noopener noreferrer" aria-label="X" className="transition-colors hover:text-[#078BDA]">
                <FaXTwitter />
              </a>
            </div>
          </div>

          {/* QUICK LINKS */}
          <div>
            <h3 className="mb-5 text-lg font-bold text-white">
              Quick Links
            </h3>

            <ul className="space-y-3 text-sm text-white/85">
              <li>
                <a href="/about_us" className="transition-colors hover:text-[#078BDA]">
                  About Us
                </a>
              </li>
              <li>
                <a href="/contact" className="transition-colors hover:text-[#078BDA]">
                  Contact
                </a>
              </li>
              <li>
                <a href="/privacy-policy" className="transition-colors hover:text-[#078BDA]">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/terms-conditions" className="transition-colors hover:text-[#078BDA]">
                  Terms & Conditions
                </a>
              </li>
            </ul>
          </div>

          {/* CONTACT */}
          <div>
            <h3 className="mb-5 text-lg font-bold text-white">
              Contact
            </h3>

            <ul className="space-y-3 text-sm leading-6 text-white/85">
              <li>
                <span className="font-semibold text-white">Email:</span>
                <div className="break-all">
                  <a href="mailto:soniyanalluri0079@gmail.com" className="transition-colors hover:text-[#078BDA]">
                    soniyanalluri0079@gmail.com
                  </a>
                </div>
                <div className="break-all">
                  <a href="mailto:dondamurisumanth@gmail.com" className="transition-colors hover:text-[#078BDA]">
                    dondamurisumanth@gmail.com
                  </a>
                </div>
              </li>

              <li>
                <span className="font-semibold text-white">Phone:</span>{" "}
                +91 9XXXX XXXXX
              </li>

              <li>
                <span className="font-semibold text-white">Address:</span>{" "}
                Hyderabad, India
              </li>
            </ul>
          </div>
        </div>

        {/* COPYRIGHT */}
        <div className="mt-10 border-t border-white/20 pt-6">
          <div className="flex flex-col items-center justify-center gap-3 text-center text-xs text-white/70 sm:flex-row sm:gap-8 sm:text-sm">
            <span>
              © {currentYear} StayLuxe. All Rights Reserved.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}