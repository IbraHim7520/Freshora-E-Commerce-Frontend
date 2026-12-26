import { lazy, Suspense } from "react";
import { motion } from "framer-motion";

const HeroSection = lazy(() => import("../components/home/HeroSection"));
const CategoryList = lazy(() => import("../components/home/CategoryList"));
const FeaturedProducts = lazy(() => import("../components/home/FeatureProducts"));
const PromoBanners = lazy(() => import("../components/home/PromoBanner"));
const DealsOfTheDay = lazy(() => import("../components/home/DealsOfTheDay"));
const ServiceFeatures = lazy(() => import("../components/home/ServiceFeature"));
const NewsletterSection = lazy(() => import("../components/home/Newsletter"));

function SectionLoader() {
  return (
    <div
      aria-busy="true"
      className="mx-auto max-w-7xl px-3 py-8 sm:px-6 sm:py-12 lg:px-8"
    >
      <div className="flex min-h-44 items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50/40 p-6 sm:rounded-3xl sm:p-10">
        <div className="flex flex-col items-center gap-3">
          <div
            className="loading loading-spinner loading-md text-emerald-600 sm:loading-lg"
            aria-hidden="true"
          />
          <span className="text-xs font-semibold text-emerald-800/70">
            Loading fresh section...
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full space-y-10 bg-white pb-10 text-slate-800 sm:space-y-12 sm:pb-14 md:space-y-16"
    >
      <Suspense fallback={<SectionLoader />}>
        <HeroSection />
      </Suspense>

      <Suspense fallback={<SectionLoader />}>
        <CategoryList />
      </Suspense>

      <Suspense fallback={<SectionLoader />}>
        <PromoBanners />
      </Suspense>

      <Suspense fallback={<SectionLoader />}>
        <FeaturedProducts />
      </Suspense>

      <Suspense fallback={<SectionLoader />}>
        <DealsOfTheDay />
      </Suspense>

      <Suspense fallback={<SectionLoader />}>
        <ServiceFeatures />
      </Suspense>

      <Suspense fallback={<SectionLoader />}>
        <NewsletterSection />
      </Suspense>
    </motion.div>
  );
}