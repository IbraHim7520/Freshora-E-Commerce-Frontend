import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FaArrowRight,
  FaCheckCircle,
  FaEnvelope,
  FaShieldAlt,
  FaStar,
} from 'react-icons/fa';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = email.trim();

    if (!trimmed) return;

    setSubmittedEmail(trimmed);
    setIsSubscribed(true);
    setEmail('');
  };

  return (
    <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 px-3.5 py-5 text-white shadow-xl sm:rounded-3xl sm:px-5 sm:py-7 lg:px-6 lg:py-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 -left-12 h-64 w-64 rounded-full bg-teal-500/10 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-2xl space-y-4 text-center sm:space-y-5">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/20 px-3 py-1 text-[11px] font-semibold text-emerald-300 backdrop-blur-md sm:text-xs">
          <FaStar className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
          <span>Get ৳250 Off Your First Order</span>
        </div>

        <h2 className="text-xl font-black leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
          Subscribe &amp; Get Fresh Deals <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-emerald-400 to-teal-200 bg-clip-text text-transparent">
            Delivered To Your Inbox
          </span>
        </h2>

        <p className="mx-auto max-w-lg text-xs font-normal leading-relaxed text-slate-300 sm:text-sm">
          Join 25,000+ happy shoppers and receive weekly organic discount coupons,
          flash sale alerts, and fresh seasonal recipes.
        </p>

        {isSubscribed ? (
          <div className="flex flex-col items-center gap-2.5">
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/20 px-4 py-3 text-xs font-bold text-emerald-300 backdrop-blur-md sm:text-sm"
            >
              <FaCheckCircle
                className="h-4 w-4 shrink-0 text-emerald-400"
                aria-hidden="true"
              />
              <span>
                Thank you! Your welcome coupon has been sent to {submittedEmail}.
              </span>
            </motion.div>

            <button
              type="button"
              onClick={() => setIsSubscribed(false)}
              className="cursor-pointer text-xs font-medium text-emerald-300/90 underline-offset-4 hover:text-emerald-200 hover:underline"
            >
              Subscribe another email
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mx-auto flex max-w-md flex-col items-center gap-2.5 sm:flex-row"
          >
            <div className="relative w-full">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400"
              >
                <FaEnvelope className="h-4 w-4" />
              </div>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address..."
                aria-label="Email address for newsletter"
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-800/80 py-2.5 pl-10 pr-3.5 text-xs font-medium text-white placeholder-slate-400 transition-all focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/20 sm:text-sm"
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-md shadow-emerald-500/20 transition-all hover:bg-emerald-400 active:scale-95 sm:w-auto sm:text-sm"
            >
              <span>Subscribe</span>
              <FaArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </form>
        )}

        <div className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-slate-400">
          <FaShieldAlt
            className="h-3.5 w-3.5 text-emerald-400"
            aria-hidden="true"
          />
          <span>We respect your privacy. Unsubscribe at any time.</span>
        </div>
      </div>
    </section>
  );
}