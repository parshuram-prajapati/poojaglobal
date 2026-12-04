import React, { Suspense, lazy, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Check,
  Compass,
  Eye,
  Factory,
  Globe2,
  Handshake,
  Layers,
  Mail,
  MessageSquare,
  Phone,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import {
  HERO_IMAGE_PATH,
  HOW_WE_WORK_STEPS,
  WHY_CHOOSE_HIGHLIGHTS,
} from '../data/seedData';
import { PageMeta } from '../components/PageMeta';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
const WorldTradeMap = lazy(() =>
  import('../components/WorldTradeMap').then((m) => ({
    default: m.WorldTradeMap,
  }))
);

const SERVICE_ICONS = [
  Factory,
  SearchCheck,
  Globe2,
  Layers,
  Truck,
  MessageSquare,
];

const WHY_ICONS = [
  Handshake,
  SearchCheck,
  MessageSquare,
  ShieldCheck,
  Globe2,
  Briefcase,
];

export const HomePage: React.FC = React.memo(() => {
  const { siteContent, products } = useAppData();
  const visibleProducts = useMemo(
    () =>
      products
        .filter((p) => p.published)
        .sort((a, b) => Number(b.featured) - Number(a.featured) || a.displayOrder - b.displayOrder)
        .slice(0, 6),
    [products]
  );

  const renderHeadline = (headline: string) => {
    const matchTarget = headline.includes('Global Opportunities.')
      ? 'Global Opportunities.'
      : 'Global Opportunities';
    const idx = headline.indexOf(matchTarget);
    if (idx === -1) return headline;
    const before = headline.slice(0, idx);
    const after = headline.slice(idx + matchTarget.length);
    return (
      <>
        {before}
        <span className="underline decoration-[#FFC229] decoration-[6px] underline-offset-[8px]">
          {matchTarget}
        </span>
        {after}
      </>
    );
  };

  return (
    <div>
      <PageMeta
        title="Pooja Global | Indian Exporters, Suppliers & Global Trade"
        description="Pooja Global connects international buyers with verified Indian manufacturers and suppliers across hardware, agricultural, and food exports."
        canonicalPath="/"
      />

      {/* 1. HERO SECTION */}
      <section className="dotted-sand-bg relative overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-24">
        {/* Subtle geometric decorative shapes */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute -top-20 right-12 w-72 h-72 rounded-full bg-[#DCE7E5]/60 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="hidden lg:block absolute bottom-8 left-8 w-24 h-24 rounded-full bg-[#FFC229]/25 pointer-events-none"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6">
              <p className="text-xs sm:text-sm font-semibold tracking-wider text-[#064B59] mb-4">
                {siteContent.heroLabel}
              </p>

              <h1 className="text-[clamp(2.25rem,4vw,3.65rem)] font-extrabold text-[#064B59] leading-[1.14] tracking-tight mb-6 text-balance">
                {renderHeadline(siteContent.heroHeadline)}
              </h1>

              <p className="text-base sm:text-lg text-[#26343A] leading-relaxed mb-8 max-w-xl">
                {siteContent.heroSubtext}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mb-9">
                <Link
                  to="/services"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#FFC229] text-[#064B59] font-semibold text-sm hover:bg-[#F2B213] transition-colors shadow-xs whitespace-nowrap"
                >
                  <span>Explore Our Services</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/enquiries"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#064B59] text-white font-semibold text-sm hover:bg-[#043843] transition-colors whitespace-nowrap"
                >
                  <span>Start a Business Enquiry</span>
                </Link>
              </div>

              {/* Three crisp highlights */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-6 border-t border-[#064B59]/12 text-sm font-medium text-[#064B59]">
                <span className="inline-flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#FFC229] flex items-center justify-center">
                    <Check className="w-3.5 h-3.5 text-[#064B59]" strokeWidth={2.6} />
                  </span>
                  Global Business Connections
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#FFC229] flex items-center justify-center">
                    <Check className="w-3.5 h-3.5 text-[#064B59]" strokeWidth={2.6} />
                  </span>
                  Trusted Supplier Network
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#FFC229] flex items-center justify-center">
                    <Check className="w-3.5 h-3.5 text-[#064B59]" strokeWidth={2.6} />
                  </span>
                  International Trade Opportunities
                </span>
              </div>
            </div>

            {/* Hero Visual Composition */}
            <div className="lg:col-span-6">
              <div className="relative">
                {/* Decorative Offset Frame */}
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute -inset-3 rounded-[34px] bg-[#064B59]/8 translate-x-2 translate-y-2"
                />

                <div className="relative bg-white rounded-[28px] p-3 border border-[#064B59]/12 shadow-md">
                  <div className="aspect-[16/10] w-full rounded-[20px] overflow-hidden bg-[#F7F1E5]">
                    <SafeImage
                      src={HERO_IMAGE_PATH}
                      alt="International trade globe, shipping container, and industrial hardware arranged on a warm sand studio surface"
                      fallbackTitle="Pooja Global Trade Connections"
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                      width={1376}
                      height={768}
                      sizes="(max-width: 1023px) 92vw, 600px"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Clean Positioning Strip inside hero frame */}
                  <div className="mt-3 px-3 py-2.5 rounded-2xl bg-[#F7F1E5] flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#064B59]">
                    <span>Your Trusted Bridge to Global Trade</span>
                    <span className="text-[#26343A]/75">
                      Export-Import Intermediary · India
                    </span>
                  </div>
                </div>

                {/* Subtle Floating Geometric Globe Accent (top-right corner, clear of text) */}
                <div
                  aria-hidden="true"
                  className="hidden sm:flex animate-float-slow absolute -top-5 -right-4 w-14 h-14 rounded-2xl bg-[#064B59] text-[#FFC229] items-center justify-center shadow-md"
                >
                  <Globe2 className="w-7 h-7" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT POOJA GLOBAL */}
      <section className="bg-white py-16 sm:py-24 border-y border-[#064B59]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#064B59] mb-2">
              ABOUT POOJA GLOBAL
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#064B59] tracking-tight mb-4 text-balance">
              Building Connections Beyond Borders.
            </h2>
            <p className="text-base text-[#26343A] leading-relaxed">
              {siteContent.aboutIntro}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            <div className="bg-[#F1E8D6]/55 rounded-3xl p-7 border border-[#064B59]/10 shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-[#064B59] text-[#FFC229] flex items-center justify-center mb-5">
                <Globe2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#064B59] mb-3">Who We Are</h3>
              <p className="text-sm text-[#26343A] leading-relaxed">
                {siteContent.whoWeAre}
              </p>
            </div>

            <div className="bg-[#F1E8D6]/55 rounded-3xl p-7 border border-[#064B59]/10 shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-[#FFC229] text-[#064B59] flex items-center justify-center mb-5">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#064B59] mb-3">Our Mission</h3>
              <p className="text-sm text-[#26343A] leading-relaxed">
                {siteContent.ourMission}
              </p>
            </div>

            <div className="bg-[#F1E8D6]/55 rounded-3xl p-7 border border-[#064B59]/10 shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-[#DCE7E5] text-[#064B59] flex items-center justify-center mb-5">
                <Eye className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#064B59] mb-3">Our Vision</h3>
              <p className="text-sm text-[#26343A] leading-relaxed">
                {siteContent.ourVision}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HOW WE WORK (5-STEP PROCESS TIMELINE) */}
      <section className="bg-[#F1E8D6] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#064B59] mb-2">
                HOW WE WORK
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#064B59] tracking-tight text-balance">
                From Local Suppliers to Global Opportunities.
              </h2>
            </div>
            <Link
              to="/how-we-work"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#064B59] hover:text-[#043843] whitespace-nowrap"
            >
              <span>Explore Our Process</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="relative">
            {/* Desktop connecting line */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-11 left-12 right-12 h-[2px] bg-[#064B59]/25"
            />
            {/* Mobile vertical connecting line */}
            <div
              aria-hidden="true"
              className="lg:hidden absolute top-10 bottom-10 left-7 w-[2px] bg-[#064B59]/25"
            />

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 relative z-10">
              {HOW_WE_WORK_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="pl-14 lg:pl-0 relative"
                >
                  {/* Step Number Circle */}
                  <div className="lg:mx-auto lg:mb-5 absolute left-1.5 top-5 lg:static w-11 h-11 rounded-full bg-[#FFC229] border-4 border-[#F1E8D6] text-[#064B59] font-extrabold text-sm flex items-center justify-center shadow-xs tabular-nums">
                    {item.step}
                  </div>

                  <div className="bg-white rounded-3xl p-6 border border-[#064B59]/10 shadow-xs h-full">
                    <h3 className="text-base font-bold text-[#064B59] mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#26343A] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. PRODUCT CATALOGUE SHOWCASE */}
      <section className="bg-white py-16 sm:py-24 border-y border-[#064B59]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#064B59] mb-2">
                PRODUCTS WE SOURCE
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#064B59] tracking-tight mb-3 text-balance">
                Explore Our Product Sourcing Portfolio.
              </h2>
              <p className="text-base text-[#26343A] leading-relaxed">
                Discover hardware &amp; industrial components, natural agricultural products, and Indian food commodities coordinated through our product sourcing network.
              </p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#064B59] text-white text-sm font-semibold hover:bg-[#043843] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Browse Full Catalogue</span>
              <ArrowRight className="w-4 h-4 text-[#FFC229]" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. SERVICES SECTION */}
      <section className="bg-[#F1E8D6] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#064B59] mb-2">
              OUR SERVICES
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#064B59] tracking-tight mb-3 text-balance">
              Making Global Trade Connections Easier.
            </h2>
            <p className="text-base text-[#26343A] leading-relaxed">
              Dedicated export-import intermediary facilitation designed for international buyers and Indian hardware suppliers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {siteContent.services.map((service, index) => {
              const Icon = SERVICE_ICONS[index % SERVICE_ICONS.length];
              return (
                <div
                  key={service.id}
                  className="bg-white rounded-3xl p-7 border border-[#064B59]/10 hover:border-[#FFC229] hover:shadow-md transition-all duration-200"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#F1E8D6] text-[#064B59] flex items-center justify-center mb-5">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-[#064B59] mb-2">
                    {service.title}
                  </h3>
                  <p className="text-sm text-[#26343A] leading-relaxed">
                    {service.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. WHY CHOOSE POOJA GLOBAL */}
      <section className="bg-[#064B59] text-white py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#FFC229] mb-2">
              WHY POOJA GLOBAL
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight text-balance">
              Why Businesses Choose to Connect With Us.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_CHOOSE_HIGHLIGHTS.map((item, index) => {
              const Icon = WHY_ICONS[index % WHY_ICONS.length];
              return (
                <div
                  key={item.id}
                  className="bg-[#043843] rounded-3xl p-7 border border-white/10 hover:border-[#FFC229]/60 transition-colors"
                >
                  <div className="w-11 h-11 rounded-2xl bg-[#FFC229] text-[#064B59] flex items-center justify-center mb-5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#DCE7E5] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. GLOBAL CONNECTIONS */}
      <section className="bg-[#F1E8D6] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#064B59] mb-2">
              GLOBAL CONNECTIONS
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#064B59] tracking-tight mb-3 text-balance">
              Bridging India with the World.
            </h2>
            <p className="text-base text-[#26343A] leading-relaxed">
              Creating meaningful business connections between Indian suppliers and international buyers.
            </p>
          </div>

          <Suspense
            fallback={
              <div
                className="min-h-[460px] rounded-3xl bg-white border border-[#064B59]/12 shadow-sm"
                aria-hidden="true"
              />
            }
          >
            <WorldTradeMap />
          </Suspense>
        </div>
      </section>

      {/* 8. DUAL ENQUIRY & CONTACT CTA */}
      <section className="bg-white py-16 sm:py-20 border-t border-[#064B59]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#F1E8D6] rounded-3xl p-8 sm:p-10 border border-[#064B59]/12 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#064B59] mb-2">
                  International Buyers
                </p>
                <h3 className="text-2xl font-bold text-[#064B59] mb-3">
                  Looking for Indian Hardware Suppliers?
                </h3>
                <p className="text-sm text-[#26343A] leading-relaxed mb-6">
                  Submit your product requirements, specifications, and required quantities. Pooja Global coordinates suitable manufacturer and supplier connections from India.
                </p>
              </div>
              <div>
                <Link
                  to="/enquiries?type=buyer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FFC229] text-[#064B59] text-sm font-semibold hover:bg-[#F2B213] transition-colors"
                >
                  <span>Submit Buyer Enquiry</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="bg-[#DCE7E5] rounded-3xl p-8 sm:p-10 border border-[#064B59]/12 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#064B59] mb-2">
                  Indian Manufacturers &amp; Suppliers
                </p>
                <h3 className="text-2xl font-bold text-[#064B59] mb-3">
                  Are You an Indian Manufacturer or Supplier?
                </h3>
                <p className="text-sm text-[#26343A] leading-relaxed mb-6">
                  Introduce your company and hardware product categories to connect with international trade enquiries facilitated by Pooja Global.
                </p>
              </div>
              <div>
                <Link
                  to="/enquiries?type=supplier"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#064B59] text-white text-sm font-semibold hover:bg-[#043843] transition-colors"
                >
                  <span>Connect With Pooja Global</span>
                  <ArrowRight className="w-4 h-4 text-[#FFC229]" />
                </Link>
              </div>
            </div>
          </div>

          {/* Direct Contact Bar */}
          <div className="mt-8 bg-[#F7F1E5] rounded-3xl p-6 sm:p-8 border border-[#064B59]/10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div>
              <h3 className="text-xl font-bold text-[#064B59] mb-1">
                Let&apos;s Build a Global Business Connection.
              </h3>
              <p className="text-sm text-[#26343A]">
                Reach our sourcing coordination desk directly by phone, email, or WhatsApp.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`tel:${siteContent.contactPhone.replace(/[^0-9+]/g, '')}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#064B59]/20 text-sm font-semibold text-[#064B59] hover:bg-[#DCE7E5]/50 transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>{siteContent.contactPhone}</span>
              </a>
              <a
                href={`mailto:${siteContent.contactEmail}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#064B59]/20 text-sm font-semibold text-[#064B59] hover:bg-[#DCE7E5]/50 transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>{siteContent.contactEmail}</span>
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#064B59] text-white text-sm font-semibold hover:bg-[#043843] transition-colors"
              >
                <Sparkles className="w-4 h-4 text-[#FFC229]" />
                <span>Contact Page</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
});

HomePage.displayName = 'HomePage';
