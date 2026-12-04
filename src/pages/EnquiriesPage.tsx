import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Building2, Globe2 } from 'lucide-react';
import { BuyerEnquiryForm, SupplierEnquiryForm } from '../components/EnquiryForms';
import { PageMeta } from '../components/PageMeta';

export const EnquiriesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialType = searchParams.get('type') === 'supplier' ? 'supplier' : 'buyer';
  const initialProduct = searchParams.get('product') || '';

  const [pathway, setPathway] = useState<'buyer' | 'supplier'>(initialType);

  useEffect(() => {
    const paramType = searchParams.get('type');
    if (paramType === 'supplier' || paramType === 'buyer') {
      setPathway(paramType);
    }
  }, [searchParams]);

  const handleSelectPathway = (next: 'buyer' | 'supplier') => {
    setPathway(next);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('type', next);
    setSearchParams(nextParams, { replace: true });
  };

  return (
    <div className="bg-[#F1E8D6] min-h-[85vh]">
      <PageMeta
        title="Trade Enquiries | Buyer Sourcing & Supplier Registration – Pooja Global"
        description="Submit an international buyer product quotation enquiry or register your Indian manufacturing business to connect with global buyers via Pooja Global."
      />

      <section className="dotted-sand-bg py-12 sm:py-16 border-b border-[#064B59]/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#064B59] mb-2">
            TRADE ENQUIRY PORTAL
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#064B59] tracking-tight mb-4 text-balance">
            Start a Global Business Connection.
          </h1>
          <p className="text-base text-[#26343A] max-w-2xl mx-auto leading-relaxed">
            Select your business pathway below so Pooja Global can coordinate the right manufacturer or international buyer connection for you.
          </p>

          {/* Segmented Pathway Switch */}
          <div
            role="tablist"
            aria-label="Enquiry pathway selector"
            className="mt-8 inline-flex flex-col sm:flex-row p-1.5 rounded-2xl sm:rounded-full bg-white border border-[#064B59]/15 shadow-xs gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={pathway === 'buyer'}
              onClick={() => handleSelectPathway('buyer')}
              className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl sm:rounded-full text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                pathway === 'buyer'
                  ? 'bg-[#FFC229] text-[#064B59]'
                  : 'text-[#064B59] hover:bg-[#F1E8D6]'
              }`}
            >
              <Globe2 className="w-4 h-4" />
              <span>International Buyer Enquiry</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={pathway === 'supplier'}
              onClick={() => handleSelectPathway('supplier')}
              className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl sm:rounded-full text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                pathway === 'supplier'
                  ? 'bg-[#064B59] text-white'
                  : 'text-[#064B59] hover:bg-[#F1E8D6]'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Manufacturer / Supplier Enquiry</span>
            </button>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#064B59]/12 shadow-xs">
            {pathway === 'buyer' ? (
              <BuyerEnquiryForm initialProduct={initialProduct} />
            ) : (
              <SupplierEnquiryForm />
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
