import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { BuyerEnquiryForm } from './EnquiryForms';

interface QuoteModalProps {
  isOpen: boolean;
  productName: string;
  onClose: () => void;
}

export const QuoteModal: React.FC<QuoteModalProps> = ({
  isOpen,
  productName,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-modal-title"
      className="fixed inset-0 z-50 bg-[#064B59]/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#F7F1E5] rounded-[28px] max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 border border-[#064B59]/15 shadow-xl">
        <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-[#064B59]/12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#064B59]/80 mb-1">
              REQUEST PRODUCT QUOTATION
            </p>
            <h2
              id="quote-modal-title"
              className="text-xl sm:text-2xl font-extrabold text-[#064B59]"
            >
              Enquire for {productName}
            </h2>
            <p className="text-xs text-[#26343A] mt-1">
              Pooja Global connects you with suitable Indian suppliers based on your quantity, packaging, and specification requirements.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quotation request modal"
            className="p-2.5 rounded-full bg-white text-[#064B59] border border-[#064B59]/15 hover:bg-[#DCE7E5] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <BuyerEnquiryForm
          initialProduct={productName}
          submitLabel="Submit Enquiry"
          compact
        />
      </div>
    </div>
  );
};
