import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Eye, Globe2, ShieldCheck } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { PageMeta } from '../components/PageMeta';
import { WHY_CHOOSE_HIGHLIGHTS } from '../data/seedData';

export const AboutPage: React.FC = () => {
  const { siteContent } = useAppData();

  return (
    <div className="bg-[#F1E8D6]">
      <PageMeta
        title="About Pooja Global | Indian Export-Import Trade Intermediary"
        description="Learn how Pooja Global bridges Indian manufacturers and hardware, agricultural, and food suppliers with global importers through transparent sourcing."
      />

      <section className="dotted-sand-bg py-14 sm:py-20 border-b border-[#064B59]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#064B59] mb-2">
              ABOUT POOJA GLOBAL
            </p>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#064B59] tracking-tight mb-5 text-balance">
              Building Connections Beyond Borders.
            </h1>
            <p className="text-base sm:text-lg text-[#26343A] leading-relaxed mb-6">
              {siteContent.aboutIntro}
            </p>
            <div className="bg-white rounded-2xl p-5 border border-[#064B59]/12 inline-flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#064B59] shrink-0 mt-0.5" />
              <p className="text-sm text-[#26343A] leading-relaxed">
                <strong className="text-[#064B59]">Our Intermediary Model:</strong> Pooja Global does not manufacture products directly. We serve as an international trade bridge connecting verified Indian manufacturers and hardware suppliers with global importers and buyers.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mb-16">
            <div className="bg-[#F1E8D6]/60 rounded-3xl p-8 border border-[#064B59]/10">
              <div className="w-12 h-12 rounded-2xl bg-[#064B59] text-[#FFC229] flex items-center justify-center mb-5">
                <Globe2 className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-[#064B59] mb-3">Who We Are</h2>
              <p className="text-sm text-[#26343A] leading-relaxed">
                {siteContent.whoWeAre}
              </p>
            </div>

            <div className="bg-[#F1E8D6]/60 rounded-3xl p-8 border border-[#064B59]/10">
              <div className="w-12 h-12 rounded-2xl bg-[#FFC229] text-[#064B59] flex items-center justify-center mb-5">
                <Compass className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-[#064B59] mb-3">Our Mission</h2>
              <p className="text-sm text-[#26343A] leading-relaxed">
                {siteContent.ourMission}
              </p>
            </div>

            <div className="bg-[#F1E8D6]/60 rounded-3xl p-8 border border-[#064B59]/10">
              <div className="w-12 h-12 rounded-2xl bg-[#DCE7E5] text-[#064B59] flex items-center justify-center mb-5">
                <Eye className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-[#064B59] mb-3">Our Vision</h2>
              <p className="text-sm text-[#26343A] leading-relaxed">
                {siteContent.ourVision}
              </p>
            </div>
          </div>

          <div className="bg-[#064B59] text-white rounded-3xl p-8 sm:p-12">
            <div className="max-w-2xl mb-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#FFC229] mb-2">
                CORE PRINCIPLES
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                Why Businesses Choose to Connect With Us.
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
              {WHY_CHOOSE_HIGHLIGHTS.map((h) => (
                <div key={h.id} className="bg-[#043843] rounded-2xl p-5 border border-white/10">
                  <h3 className="text-base font-bold text-[#FFC229] mb-1.5">{h.title}</h3>
                  <p className="text-sm text-[#DCE7E5] leading-relaxed">{h.description}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/enquiries?type=buyer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FFC229] text-[#064B59] font-semibold text-sm hover:bg-[#F2B213] transition-colors"
              >
                <span>Start Buyer Enquiry</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/enquiries?type=supplier"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#064B59] font-semibold text-sm hover:bg-[#F1E8D6] transition-colors"
              >
                <span>Partner as an Indian Supplier</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
