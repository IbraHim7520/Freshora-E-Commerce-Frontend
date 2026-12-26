import { motion } from 'framer-motion';
import {
  FaHeadphones,
  FaShieldAlt,
  FaStar,
  FaSyncAlt,
  FaTruck,
} from 'react-icons/fa';

const FEATURES = [
  {
    id: 'feature-1',
    icon: FaTruck,
    title: 'Fastest 15-Min Delivery',
    description:
      'Express shipping on qualifying orders delivered straight to your door.',
    badge: 'Lightning Fast',
    iconColor: 'text-emerald-600',
    bgColor: 'bg-emerald-50/70 border-emerald-100',
  },
  {
    id: 'feature-2',
    icon: FaShieldAlt,
    title: '100% Organic Guarantee',
    description:
      'Directly sourced from certified organic farms with strict quality checks.',
    badge: 'Farm Fresh',
    iconColor: 'text-blue-600',
    bgColor: 'bg-blue-50/70 border-blue-100',
  },
  {
    id: 'feature-3',
    icon: FaSyncAlt,
    title: 'Hassle-Free Returns',
    description:
      'Not satisfied with item freshness? Instant refund or replacement policy.',
    badge: '100% Protected',
    iconColor: 'text-amber-600',
    bgColor: 'bg-amber-50/70 border-amber-100',
  },
  {
    id: 'feature-4',
    icon: FaHeadphones,
    title: '24/7 Dedicated Support',
    description:
      'Our customer support team is always available to help you with your order.',
    badge: 'Always Active',
    iconColor: 'text-purple-600',
    bgColor: 'bg-purple-50/70 border-purple-100',
  },
];

export default function ServiceFeatures() {
  return (
    <section className="p-5 py-1 sm:p-7">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4 lg:gap-4">
        {FEATURES.map((feature, index) => {
          const Icon = feature.icon;

          return (
            <motion.div
              key={feature.id}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.3, delay: index * 0.08 }}
              className={`flex flex-col justify-between rounded-2xl border px-3 py-3.5 transition-all duration-300 hover:shadow-sm sm:px-4 sm:py-4 ${feature.bgColor}`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div
                    className={`rounded-xl bg-white p-2 shadow-sm sm:p-2.5 ${feature.iconColor}`}
                  >
                    <Icon
                      className="h-4 w-4 sm:h-5 sm:w-5"
                      aria-hidden="true"
                    />
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-full border border-slate-200/60 bg-white/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-700 shadow-sm">
                    <FaStar
                      className="h-2.5 w-2.5 text-amber-500"
                      aria-hidden="true"
                    />
                    <span>{feature.badge}</span>
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-sm font-bold leading-snug text-slate-900 sm:text-base">
                    {feature.title}
                  </h3>

                  <p className="text-[11px] font-normal leading-relaxed text-slate-600 sm:text-xs">
                    {feature.description}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}