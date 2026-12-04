import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { HOW_WE_WORK_STEPS } from '../data/seedData';
import { PageMeta } from '../components/PageMeta';

export const HowWeWorkPage: React.FC = () => {
  return (
    <div className="bg-[#F1E8D6]">
      <PageMeta
        title="How We Work | Five-Step Global Sourcing Process – Pooja Global"
        description="Explore Pooja Global’s structured trade facilitation workflow from buyer requirement analysis and Indian supplier matching to international enquiry coordination."
      />

      <section className="dotted-sand-bg py-14 sm:py-20 border-b border-[#064B59]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#064B59] mb-2">
              HOW WE WORK
            </p>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#064B59] tracking-tight mb-5 text-balance">
              From Local Suppliers to Global Opportunities.
            </h1>
            <p className="text-base sm:text-lg text-[#26343A] leading-relaxed">
              Our structured five-step intermediary workflow ensures both international buyers and Indian hardware suppliers communicate clearly from initial enquiry to commercial discussion.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative space-y-6">
            <div
              aria-hidden="true"
              className="hidden sm:block absolute top-10 bottom-10 left-8 w-[2px] bg-[#064B59]/20"
            />
            {HOW_WE_WORK_STEPS.map((item) => (
              <div
                key={item.step}
                className="relative sm:pl-20 flex flex-col sm:flex-row items-start gap-4"
              >
                <div className="sm:absolute sm:left-0 sm:top-6 w-16 h-16 rounded-2xl bg-[#064B59] text-[#FFC229] font-extrabold text-xl flex items-center justify-center shadow-xs shrink-0 tabular-nums">
                  {item.step}
                </div>

                <div className="flex-1 bg-[#F1E8D6]/55 rounded-3xl p-7 border border-[#064B59]/12 w-full">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#064B59]/75 mb-1">
                    <CheckCircle2 className="w-4 h-4 text-[#064B59]" />
                    <span>STEP {item.step}</span>
                  </div>
                  <h2 className="text-2xl font-bold text-[#064B59] mb-2">
                    {item.title}
                  </h2>
                  <p className="text-base text-[#26343A] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-14 bg-[#064B59] rounded-3xl p-8 sm:p-10 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">
                Ready to Start Step 01?
              </h2>
              <p className="text-sm text-[#DCE7E5] max-w-xl leading-relaxed">
                Share your product specifications as an international buyer or introduce your manufacturing lines as an Indian supplier.
              </p>
            </div>
            <Link
              to="/enquiries"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#FFC229] text-[#064B59] font-semibold text-sm hover:bg-[#F2B213] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Start a Business Enquiry</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
