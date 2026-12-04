import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Factory,
  Globe2,
  Layers,
  MessageSquare,
  SearchCheck,
  Truck,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { WHY_CHOOSE_HIGHLIGHTS } from '../data/seedData';
import { PageMeta } from '../components/PageMeta';

const SERVICE_ICONS = [
  Factory,
  SearchCheck,
  Globe2,
  Layers,
  Truck,
  MessageSquare,
];

export const ServicesPage: React.FC = () => {
  const { siteContent } = useAppData();

  return (
    <div className="bg-[#F1E8D6]">
      <PageMeta
        title="Trade Facilitation Services | Manufacturer & Buyer Connections – Pooja Global"
        description="Discover Pooja Global’s export-import facilitation services including Indian manufacturer connections, supplier sourcing, and international buyer enquiry coordination."
      />

      <section className="dotted-sand-bg py-14 sm:py-20 border-b border-[#064B59]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#064B59] mb-2">
              OUR SERVICES
            </p>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#064B59] tracking-tight mb-5 text-balance">
              Making Global Trade Connections Easier.
            </h1>
            <p className="text-base sm:text-lg text-[#26343A] leading-relaxed">
              Pooja Global acts strictly as an export-import intermediary—helping international buyers find suitable Indian hardware manufacturers and enabling Indian suppliers to explore global business enquiries.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {siteContent.services.map((service, index) => {
              const Icon = SERVICE_ICONS[index % SERVICE_ICONS.length];
              return (
                <div
                  key={service.id}
                  className="bg-[#F1E8D6]/55 rounded-3xl p-8 border border-[#064B59]/10 hover:border-[#FFC229] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-[#064B59] text-[#FFC229] flex items-center justify-center mb-5">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-bold text-[#064B59] mb-3">
                      {service.title}
                    </h2>
                    <p className="text-sm text-[#26343A] leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#064B59]/10">
                    <Link
                      to="/enquiries"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#064B59] hover:underline"
                    >
                      <span>Enquire about this service</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[#064B59] text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#FFC229] mb-2">
              WHY CHOOSE US
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Why Businesses Choose to Connect With Us.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {WHY_CHOOSE_HIGHLIGHTS.map((item) => (
              <div
                key={item.id}
                className="bg-[#043843] rounded-3xl p-7 border border-white/10"
              >
                <h3 className="text-lg font-bold text-[#FFC229] mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-[#DCE7E5] leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-4">
            <Link
              to="/enquiries?type=buyer"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#FFC229] text-[#064B59] font-semibold text-sm hover:bg-[#F2B213] transition-colors"
            >
              <span>Submit Buyer Enquiry</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/enquiries?type=supplier"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#064B59] font-semibold text-sm hover:bg-[#F1E8D6] transition-colors"
            >
              <span>Submit Supplier Profile</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
