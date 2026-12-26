import { Link } from 'react-router';
import { motion } from 'framer-motion';
import {
  FaArrowRight,
  FaCheckCircle,
  FaClock,
  FaLeaf,
  FaShieldAlt,
  FaShoppingBag,
  FaStar,
  FaTruck,
} from 'react-icons/fa';

const FEATURES = [
  {
    icon: FaTruck,
    title: 'Free Delivery',
    subtitle: 'On qualifying orders',
  },
  {
    icon: FaShieldAlt,
    title: 'Quality Guaranteed',
    subtitle: 'Freshness you can trust',
  },
  {
    icon: FaClock,
    title: 'Always Here',
    subtitle: '24/7 customer support',
  },
];

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1000&auto=format&fit=crop&q=85';

export default function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden bg-linear-to-br from-emerald-950 via-emerald-900 to-slate-950 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-emerald-500/15 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-20 h-96 w-96 rounded-full bg-teal-400/10 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 h-64 w-2/3 -translate-x-1/2 rounded-full bg-emerald-600/10 blur-[100px]"
      />

      <div className="container relative z-10 mx-auto px-5 py-14 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="space-y-7 text-center lg:col-span-7 lg:text-left"
          >
            <div className="flex justify-center lg:justify-start">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-4 py-2 text-xs font-semibold text-emerald-200 shadow-lg shadow-emerald-950/20 backdrop-blur-xl sm:text-sm">
                <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </span>
                Fresh groceries, delivered in 15 minutes
                <FaArrowRight className="ml-1 text-[10px]" aria-hidden="true" />
              </div>
            </div>

            <h1 className="text-4xl font-black leading-[1.12] tracking-tight sm:text-5xl md:text-6xl lg:text-[4.1rem] xl:text-7xl">
              Freshness You
              <br className="hidden sm:block" />
              Deserve,{' '}
              <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-emerald-100 bg-clip-text text-transparent">
                Every Day.
              </span>
            </h1>

            <p className="mx-auto max-w-xl text-sm leading-7 text-slate-300 sm:text-base sm:leading-8 lg:mx-0 lg:text-lg">
              From farm-fresh vegetables to everyday essentials, get the best
              quality groceries delivered straight to your doorstep. Fresh
              choices. Fair prices. Zero hassle.
            </p>

            <div className="flex flex-col justify-center gap-3 pt-1 sm:flex-row lg:justify-start">
              <Link
                to="/shop"
                className="group inline-flex items-center justify-center gap-3 rounded-xl bg-emerald-400 px-7 py-4 text-sm font-bold text-slate-950 shadow-xl shadow-emerald-500/20 transition-all duration-300 hover:-translate-y-1 hover:bg-emerald-300 hover:shadow-emerald-400/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-950 sm:text-base"
              >
                <FaShoppingBag
                  className="text-base transition-transform duration-300 group-hover:scale-110"
                  aria-hidden="true"
                />
                <span>Shop Groceries</span>
                <FaArrowRight
                  className="text-xs transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>

              <Link
                to="/shop?filter=deals"
                className="group inline-flex items-center justify-center gap-3 rounded-xl border border-white/15 bg-white/5 px-7 py-4 text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/50 hover:bg-emerald-400/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-950 sm:text-base"
              >
                <FaStar className="text-amber-300" aria-hidden="true" />
                <span>Explore Today&apos;s Deals</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 pt-1 text-xs text-slate-300 sm:text-sm lg:justify-start">
              <span className="inline-flex items-center gap-2">
                <FaCheckCircle className="text-emerald-400" aria-hidden="true" />
                Carefully selected produce
              </span>

              <span className="inline-flex items-center gap-2">
                <FaCheckCircle className="text-emerald-400" aria-hidden="true" />
                Hassle-free shopping
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-white/10 pt-7 sm:grid-cols-3 lg:gap-4">
              {FEATURES.map((feature, index) => {
                const Icon = feature.icon;

                return (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.5,
                      delay: 0.35 + index * 0.12,
                    }}
                    className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.035] p-3.5 text-left transition-all duration-300 hover:border-emerald-400/20 hover:bg-white/[0.07] sm:flex-col sm:items-start sm:border-transparent sm:bg-transparent sm:p-2 lg:flex-row lg:items-center"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-400/15 bg-emerald-400/10 text-emerald-300">
                      <Icon className="text-base" aria-hidden="true" />
                    </div>

                    <div>
                      <p className="text-xs font-bold text-white sm:text-sm">
                        {feature.title}
                      </p>
                      <p className="mt-1 text-[11px] leading-5 text-slate-400 sm:text-xs">
                        {feature.subtitle}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: 'easeOut' }}
            className="relative mx-auto w-full max-w-lg lg:col-span-5 lg:max-w-none"
          >
            <div
              aria-hidden="true"
              className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-emerald-400/20 via-teal-400/10 to-transparent blur-2xl"
            />

            <div className="relative aspect-[4/4.5] overflow-hidden rounded-[2rem] border border-white/15 bg-slate-800 shadow-2xl shadow-black/30 sm:aspect-square">
              <img
                src={HERO_IMAGE}
                alt="Fresh vegetables and organic produce"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                fetchPriority="high"
                onError={(e) => {
                  e.currentTarget.style.opacity = '0';
                }}
              />

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/10 to-slate-950/10"
              />

              <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-medium text-emerald-200 backdrop-blur-md">
                  <FaLeaf aria-hidden="true" />
                  <span>Fresh from nature</span>
                </div>

                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Eat Fresh.
                  <br />
                  <span className="text-emerald-300">Live Better.</span>
                </h2>

                <p className="mt-2 max-w-xs text-sm leading-6 text-slate-300">
                  Better ingredients for happier, healthier everyday meals.
                </p>
              </div>

              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{
                  repeat: Infinity,
                  duration: 4,
                  ease: 'easeInOut',
                }}
                className="absolute left-3 top-4 flex items-center gap-3 rounded-2xl border border-white/15 bg-slate-950/80 p-3 shadow-2xl backdrop-blur-xl sm:left-5 sm:top-6 sm:p-3.5"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
                  <FaTruck className="text-lg" aria-hidden="true" />
                </div>

                <div>
                  <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400 sm:text-xs">
                    Express delivery
                  </p>
                  <p className="mt-1 text-xs font-bold text-white sm:text-sm">
                    At your doorstep in 15 min
                  </p>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, 5, 0] }}
                transition={{
                  repeat: Infinity,
                  duration: 4.5,
                  ease: 'easeInOut',
                }}
                className="absolute right-3 top-24 flex items-center gap-3 rounded-2xl border border-white/15 bg-slate-950/80 p-3 shadow-2xl backdrop-blur-xl sm:right-5 sm:top-28 sm:p-3.5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
                  <FaStar className="text-lg" aria-hidden="true" />
                </div>

                <div>
                  <p className="text-sm font-extrabold text-white">4.9 / 5</p>
                  <p className="mt-1 text-[10px] text-slate-400 sm:text-xs">
                    Customer rating
                  </p>
                </div>
              </motion.div>
            </div>

            <div
              aria-hidden="true"
              className="absolute -bottom-4 -right-3 -z-10 h-24 w-24 rounded-3xl border border-emerald-400/20 bg-emerald-400/5 sm:-bottom-5 sm:-right-5 sm:h-32 sm:w-32"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}