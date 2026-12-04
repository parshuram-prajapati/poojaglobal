import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Handshake, ShieldCheck } from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { WorldTradeMap } from '../components/WorldTradeMap';

export const GlobalConnectionsPage: React.FC = () => {
  return (
    <div className="bg-[#F1E8D6]">
      <PageMeta
        title="Global Trade Connections | Bridging India with World Markets – Pooja Global"
        description="Connecting Indian manufacturing hubs with global buyers across Europe, the Middle East, Africa, Asia-Pacific, and North America through transparent trade."
      />

      <section className="dotted-sand-bg py-14 sm:py-20 border-b border-[#064B59]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#064B59] mb-2">
              GLOBAL CONNECTIONS
            </p>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#064B59] tracking-tight mb-5 text-balance">
              Bridging India with the World.
            </h1>
            <p className="text-base sm:text-lg text-[#26343A] leading-relaxed">
              Creating meaningful business connections between Indian suppliers and international buyers through focused sourcing coordination and transparent trade facilitation.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <WorldTradeMap />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            <div className="bg-white rounded-3xl p-7 border border-[#064B59]/10">
              <div className="w-11 h-11 rounded-2xl bg-[#F1E8D6] text-[#064B59] flex items-center justify-center mb-4">
                <Compass className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-[#064B59] mb-2">
                Indian Manufacturing Network
              </h2>
              <p className="text-sm text-[#26343A] leading-relaxed">
                India offers strong hardware, fastener, and metalworking production clusters. We help international buyers identify suitable manufacturing partners aligned to their specifications.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-7 border border-[#064B59]/10">
              <div className="w-11 h-11 rounded-2xl bg-[#FFC229] text-[#064B59] flex items-center justify-center mb-4">
                <Handshake className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-[#064B59] mb-2">
                Direct Business Introductions
              </h2>
              <p className="text-sm text-[#26343A] leading-relaxed">
                Instead of opaque middleman markups, Pooja Global focuses on transparent introductions, quotation coordination, and clear communication between buyers and suppliers.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-7 border border-[#064B59]/10">
              <div className="w-11 h-11 rounded-2xl bg-[#DCE7E5] text-[#064B59] flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-[#064B59] mb-2">
                Structured Trade Facilitation
              </h2>
              <p className="text-sm text-[#26343A] leading-relaxed">
                Every enquiry is reviewed carefully to match buyer product specifications, quantities, and quality expectations with capable Indian suppliers.
              </p>
            </div>
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/enquiries"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#064B59] text-white font-semibold text-sm hover:bg-[#043843] transition-colors"
            >
              <span>Connect With Our Sourcing Desk</span>
              <ArrowRight className="w-4 h-4 text-[#FFC229]" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
