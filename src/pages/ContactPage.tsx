import React from 'react';
import { Instagram, Mail, MessageCircle, Phone } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { GeneralContactForm } from '../components/EnquiryForms';
import { PageMeta } from '../components/PageMeta';

export const ContactPage: React.FC = () => {
  const { siteContent } = useAppData();
  const phoneClean = siteContent.contactPhone.replace(/[^0-9+]/g, '');
  const whatsappNumber = siteContent.contactPhone.replace(/[^0-9]/g, '');
  const instagramUsername = siteContent.instagramHandle.replace(/^@/, '');

  return (
    <div className="bg-[#F1E8D6] min-h-[85vh]">
      <PageMeta
        title="Contact Pooja Global | Phone, Email & WhatsApp Trade Desk"
        description="Contact Pooja Global via WhatsApp, phone (+91 92090 33440), email, or our direct business contact form for Indian export-import trade enquiries."
      />

      <section className="dotted-sand-bg py-14 sm:py-20 border-b border-[#064B59]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#064B59] mb-2">
              CONTACT US
            </p>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#064B59] tracking-tight mb-4 text-balance">
              Let&apos;s Build a Global Business Connection.
            </h1>
            <p className="text-base sm:text-lg text-[#26343A] leading-relaxed">
              Reach out to discuss hardware sourcing requirements, supplier partnerships, or international trade coordination.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Contact Cards */}
            <div className="lg:col-span-5 space-y-4">
              <a
                href={`tel:${phoneClean}`}
                className="block bg-white rounded-3xl p-6 border border-[#064B59]/12 hover:border-[#FFC229] shadow-xs transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#F1E8D6] text-[#064B59] flex items-center justify-center shrink-0 group-hover:bg-[#FFC229] transition-colors">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#064B59]/75">
                      Click to Call
                    </p>
                    <p className="text-lg font-bold text-[#064B59]">
                      {siteContent.contactPhone}
                    </p>
                  </div>
                </div>
              </a>

              <a
                href={`mailto:${siteContent.contactEmail}`}
                className="block bg-white rounded-3xl p-6 border border-[#064B59]/12 hover:border-[#FFC229] shadow-xs transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#F1E8D6] text-[#064B59] flex items-center justify-center shrink-0 group-hover:bg-[#FFC229] transition-colors">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#064B59]/75">
                      Click to Email
                    </p>
                    <p className="text-lg font-bold text-[#064B59] break-all">
                      {siteContent.contactEmail}
                    </p>
                  </div>
                </div>
              </a>

              <a
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                  'Hello Pooja Global, I would like to discuss a business enquiry.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block bg-[#064B59] text-white rounded-3xl p-6 border border-[#064B59] hover:bg-[#043843] shadow-xs transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#FFC229] text-[#064B59] flex items-center justify-center shrink-0">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#FFC229]">
                      WhatsApp Business Enquiry
                    </p>
                    <p className="text-lg font-bold text-white">
                      Chat on WhatsApp ({siteContent.contactPhone})
                    </p>
                  </div>
                </div>
              </a>

              <a
                href={`https://instagram.com/${instagramUsername}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block bg-white rounded-3xl p-6 border border-[#064B59]/12 hover:border-[#FFC229] shadow-xs transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#DCE7E5] text-[#064B59] flex items-center justify-center shrink-0 group-hover:bg-[#FFC229] transition-colors">
                    <Instagram className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#064B59]/75">
                      Instagram Profile
                    </p>
                    <p className="text-lg font-bold text-[#064B59]">
                      {siteContent.instagramHandle}
                    </p>
                  </div>
                </div>
              </a>
            </div>

            {/* General Contact Form */}
            <div className="lg:col-span-7 bg-white rounded-[32px] p-6 sm:p-10 border border-[#064B59]/12 shadow-xs">
              <h2 className="text-2xl font-bold text-[#064B59] mb-2">
                Send a General Business Message
              </h2>
              <p className="text-sm text-[#26343A] mb-6">
                Prefer to write directly? Leave your contact details and enquiry message below.
              </p>
              <GeneralContactForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
