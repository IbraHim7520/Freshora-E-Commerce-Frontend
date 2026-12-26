import { useState } from 'react';
import { Link } from 'react-router';
import toast from 'react-hot-toast';
import {
  FaArrowRight,
  FaEnvelope,
  FaFacebookF,
  FaInstagram,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaStore,
  FaTwitter,
  FaYoutube,
} from 'react-icons/fa';

const SOCIAL_LINKS = [
  { name: 'Facebook', href: 'https://facebook.com', icon: FaFacebookF },
  { name: 'Instagram', href: 'https://www.instagram.com', icon: FaInstagram },
  { name: 'Twitter', href: 'https://twitter.com', icon: FaTwitter },
  { name: 'YouTube', href: 'https://youtube.com', icon: FaYoutube },
];

const QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Deals', to: '/deals' },
  { label: 'Wishlist', to: '/wishlist' },
  { label: 'Shopping Cart', to: '/cart' },
];

const CATEGORY_LINKS = [
  { label: 'Fruits & Vegetables', to: '/shop?category=fruits' },
  { label: 'Meat & Seafood', to: '/shop?category=meat' },
  { label: 'Dairy & Eggs', to: '/shop?category=dairy' },
  { label: 'Pantry Essentials', to: '/shop?category=pantry' },
  { label: 'Beverages', to: '/shop?category=beverages' },
];

export default function Footer() {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    toast.success('Subscribed to Freshora updates!');
    setEmail('');
  };

  return (
    <footer className="border-t border-emerald-100 bg-white text-slate-600">
      <div className="border-b border-emerald-100/80">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50 via-emerald-50/60 to-white p-5 shadow-sm sm:rounded-3xl sm:p-8 lg:flex-row lg:items-center lg:gap-8 lg:p-10">
            <div className="max-w-xl">
              <span className="mb-2.5 inline-block rounded-md bg-emerald-100/80 px-2.5 py-1 text-xs font-bold uppercase tracking-widest text-emerald-700">
                Stay Updated
              </span>

              <h2 className="text-xl font-extrabold tracking-tight text-slate-800 sm:text-2xl lg:text-3xl">
                Fresh deals, straight to your inbox.
              </h2>

              <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm lg:text-base">
                Get exclusive offers, new arrivals, and grocery tips delivered
                right to your inbox.
              </p>
            </div>

            <form onSubmit={handleSubscribe} className="w-full lg:max-w-md">
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  aria-label="Email address for footer newsletter"
                  className="h-11 flex-1 rounded-xl border border-emerald-200 bg-white px-4 text-sm text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 sm:h-12"
                />

                <button
                  type="submit"
                  className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-bold text-white shadow-sm transition-all hover:bg-emerald-700 hover:shadow-md active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 sm:h-12"
                >
                  <span>Subscribe</span>
                  <FaArrowRight className="text-xs" aria-hidden="true" />
                </button>
              </div>

              <p className="mt-2 text-[11px] text-slate-500">
                No spam. Unsubscribe anytime.
              </p>
            </form>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-10 lg:grid-cols-4 lg:gap-12">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 shadow-sm">
                <FaStore className="text-lg text-white" aria-hidden="true" />
              </div>

              <div className="leading-none">
                <h2 className="text-xl font-extrabold tracking-tight text-slate-800">
                  Fresh<span className="text-emerald-600">ora</span>
                </h2>

                <p className="mt-1 text-[9px] font-semibold uppercase tracking-widest text-emerald-700">
                  Fresh Everyday
                </p>
              </div>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-500 sm:mt-5">
              Your everyday grocery destination for fresh produce, quality
              essentials, and great deals delivered right to your doorstep.
            </p>

            <div className="mt-5 flex items-center gap-2.5 sm:mt-6">
              {SOCIAL_LINKS.map(({ name, href, icon: Icon }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={name}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-700 transition-all hover:border-emerald-600 hover:bg-emerald-600 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  <Icon className="text-sm" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-800 sm:mb-5 sm:text-sm">
              Quick Links
            </h3>

            <ul className="space-y-2.5 sm:space-y-3">
              {QUICK_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-sm text-slate-500 transition-colors hover:text-emerald-600"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-800 sm:mb-5 sm:text-sm">
              Categories
            </h3>

            <ul className="space-y-2.5 sm:space-y-3">
              {CATEGORY_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-sm text-slate-500 transition-colors hover:text-emerald-600"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-800 sm:mb-5 sm:text-sm">
              Contact Us
            </h3>

            <ul className="space-y-3.5 sm:space-y-4">
              <li className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-100 bg-emerald-50">
                  <FaMapMarkerAlt
                    className="text-xs text-emerald-600"
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <p className="mb-0.5 text-xs font-medium text-slate-400">
                    Our Location
                  </p>
                  <p className="text-sm text-slate-600">Dhaka, Bangladesh</p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-100 bg-emerald-50">
                  <FaPhoneAlt
                    className="text-xs text-emerald-600"
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <p className="mb-0.5 text-xs font-medium text-slate-400">
                    Call Us
                  </p>
                  <a
                    href="tel:+8801234567890"
                    className="text-sm text-slate-600 transition-colors hover:text-emerald-600"
                  >
                    +880 1234-567890
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-100 bg-emerald-50">
                  <FaEnvelope
                    className="text-xs text-emerald-600"
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <p className="mb-0.5 text-xs font-medium text-slate-400">
                    Email Us
                  </p>
                  <a
                    href="mailto:hello@freshora.com"
                    className="break-all text-sm text-slate-600 transition-colors hover:text-emerald-600"
                  >
                    hello@freshora.com
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-emerald-100 bg-emerald-50/50">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-5 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-center text-xs text-slate-500 sm:text-left">
              © {new Date().getFullYear()} Freshora. All rights reserved.
            </p>

            <div className="flex items-center gap-5">
              <Link
                to="/privacy"
                className="text-xs text-slate-500 transition-colors hover:text-emerald-600"
              >
                Privacy Policy
              </Link>

              <Link
                to="/terms"
                className="text-xs text-slate-500 transition-colors hover:text-emerald-600"
              >
                Terms &amp; Conditions
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}