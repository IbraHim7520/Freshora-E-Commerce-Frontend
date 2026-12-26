import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { FaArrowRight, FaCheck, FaCopy, FaPercent, FaTag } from 'react-icons/fa';

const BANNERS = [
  {
    id: 'banner-1',
    title: 'Everyday Organic Essentials',
    subtitle: 'Save up to 30% on fresh farm vegetables & fruits',
    code: 'ORGANIC30',
    badge: 'Limited Offer',
    ctaText: 'Shop Organic',
    link: '/shop?category=produce',
    bgColor: 'from-emerald-900 via-emerald-800 to-slate-900',
    badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
    image:
      'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'banner-2',
    title: 'Fresh Bakery & Pastries',
    subtitle: 'Buy 1 Get 1 50% Off on artisan sourdough breads',
    code: 'BAKERYBOGO',
    badge: 'Daily Special',
    ctaText: 'Claim Offer',
    link: '/shop?category=bakery',
    bgColor: 'from-amber-950 via-amber-900 to-slate-900',
    badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
    image:
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&auto=format&fit=crop&q=80',
  },
];

export default function PromoBanners() {
  const [copiedCode, setCopiedCode] = useState(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCopyCode = async (code) => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      }
    } catch {
      // Fallback still gives visual feedback for manual copying
    }

    setCopiedCode(code);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => setCopiedCode(null), 2500);
  };

  return (
    <section className="p-5 py-1 sm:p-7">
      <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2 lg:gap-5">
        {BANNERS.map((banner, index) => {
          const isCopied = copiedCode === banner.code;

          return (
            <motion.div
              key={banner.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: index * 0.1 }}
              className={`relative flex min-h-52 flex-col justify-between overflow-hidden rounded-2xl border border-slate-700/50 bg-linear-to-r ${banner.bgColor} px-3.5 py-3.5 text-white shadow-md sm:min-h-56 sm:rounded-3xl sm:px-5 sm:py-5 lg:px-6`}
            >
              <div className="pointer-events-none absolute inset-0 z-0 opacity-25 mix-blend-overlay">
                <img
                  src={banner.image}
                  alt={banner.title}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.opacity = '0';
                  }}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="relative z-10 flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-md ${banner.badgeBg}`}
                >
                  <FaPercent className="h-3 w-3" aria-hidden="true" />
                  <span>{banner.badge}</span>
                </span>

                <button
                  type="button"
                  onClick={() => handleCopyCode(banner.code)}
                  aria-label={
                    isCopied
                      ? `Copied promo code ${banner.code}`
                      : `Copy promo code ${banner.code}`
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/80 px-2.5 py-1 font-mono text-[11px] font-bold text-slate-200 backdrop-blur-md transition-all hover:bg-slate-900 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <FaTag className="h-3 w-3 text-slate-400" aria-hidden="true" />
                  <span>{banner.code}</span>
                  <span aria-live="polite" className="inline-flex items-center">
                    {isCopied ? (
                      <FaCheck
                        className="h-3 w-3 text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <FaCopy
                        className="h-3 w-3 text-slate-400"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                </button>
              </div>

              <div className="relative z-10 my-2.5 max-w-md space-y-1">
                <h3 className="text-lg font-black leading-snug tracking-tight sm:text-2xl">
                  {banner.title}
                </h3>

                <p className="line-clamp-2 text-xs font-normal text-slate-300 sm:text-sm">
                  {banner.subtitle}
                </p>
              </div>

              <div className="relative z-10 pt-1">
                <Link
                  to={banner.link}
                  className="group inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-950 shadow-sm transition-all hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:text-sm"
                >
                  <span>{banner.ctaText}</span>
                  <FaArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}