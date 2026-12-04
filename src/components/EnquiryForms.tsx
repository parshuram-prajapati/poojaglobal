import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, MessageCircle, Send } from 'lucide-react';
import { submitEnquiry } from '../services/firestoreService';
import {
  BuyerEnquiryInput,
  ContactFormInput,
  SupplierEnquiryInput,
} from '../types/domain';
import {
  buildContactWhatsAppUrl,
  validateBuyerEnquiry,
  validateContactForm,
  validateSupplierEnquiry,
} from '../utils/validation';
import { useAppData } from '../context/AppDataContext';

const inputBase =
  'w-full rounded-xl border border-[#064B59]/20 bg-white px-4 py-3 text-sm text-[#26343A] placeholder:text-[#26343A]/45 focus:border-[#064B59] focus:outline-none focus:ring-2 focus:ring-[#FFC229]/60 transition-colors';

interface BuyerEnquiryFormProps {
  initialProduct?: string;
  heading?: string;
  subheading?: string;
  submitLabel?: string;
  compact?: boolean;
}

export const BuyerEnquiryForm: React.FC<BuyerEnquiryFormProps> = ({
  initialProduct = '',
  heading = 'International Buyer Enquiry',
  subheading = 'Share your product requirements so Pooja Global can identify and connect you with suitable Indian manufacturers and suppliers.',
  submitLabel = 'Submit Enquiry',
  compact = false,
}) => {
  const { firebaseConfigured } = useAppData();
  const [form, setForm] = useState<BuyerEnquiryInput>({
    fullName: '',
    companyName: '',
    businessEmail: '',
    phoneNumber: '',
    country: '',
    productRequired: initialProduct,
    productSpecifications: '',
    requiredQuantity: '',
    packagingPreference: '',
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    if (initialProduct) {
      setForm((prev) => ({ ...prev, productRequired: initialProduct }));
    }
  }, [initialProduct]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const result = validateBuyerEnquiry(form);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    if (!firebaseConfigured) {
      setSubmitError('Firebase is not configured yet. Enquiries cannot be saved until Firebase setup is complete.');
      return;
    }
    setSubmitting(true);
    try {
      const id = await submitEnquiry({
        type: 'buyer',
        contactName: form.fullName,
        companyName: form.companyName,
        email: form.businessEmail,
        phone: form.phoneNumber,
        countryOrLocation: form.country,
        productOrCategory: form.productRequired,
        specificationsOrIntro: form.productSpecifications,
        requiredQuantity: form.requiredQuantity,
        packagingPreference: form.packagingPreference || '',
        message: form.message,
      });
      setSubmittedId(id);
      setForm({
        fullName: '',
        companyName: '',
        businessEmail: '',
        phoneNumber: '',
        country: '',
        productRequired: initialProduct,
        productSpecifications: '',
        requiredQuantity: '',
        packagingPreference: '',
        message: '',
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Could not submit your buyer enquiry. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="bg-[#064B59] text-white rounded-3xl p-8 border border-[#064B59]">
        <div className="flex items-start gap-4">
          <CheckCircle2 className="w-8 h-8 text-[#FFC229] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-xl font-bold text-white mb-2">
              Quotation Enquiry Submitted
            </h3>
            <p className="text-sm text-[#DCE7E5] leading-relaxed mb-4">
              Thank you for contacting Pooja Global. Our sourcing coordination desk has received your enquiry and will connect with suitable Indian manufacturers and suppliers to follow up.
            </p>
            <p className="text-xs text-[#FFC229] font-medium mb-6">
              Reference ID: {submittedId}
            </p>
            <button
              type="button"
              onClick={() => setSubmittedId(null)}
              className="px-5 py-2.5 rounded-full bg-[#FFC229] text-[#064B59] font-semibold text-sm hover:bg-[#F2B213] transition-colors cursor-pointer"
            >
              Submit Another Enquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 sm:space-y-5">
      {!compact && (
        <div>
          <h3 className="text-2xl font-bold text-[#064B59] mb-1">{heading}</h3>
          <p className="text-sm text-[#26343A]">{subheading}</p>
        </div>
      )}

      {submitError && (
        <div role="alert" className="rounded-2xl bg-[#FFF4D4] border border-[#064B59]/25 p-4 flex items-start gap-3 text-sm text-[#064B59]">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="buyer-fullName" className="block text-xs font-semibold text-[#064B59] mb-1.5">
            Full Name *
          </label>
          <input
            id="buyer-fullName"
            type="text"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="Your full name"
            className={inputBase}
          />
          {errors.fullName && <p className="text-xs text-[#9B2C2C] mt-1">{errors.fullName}</p>}
        </div>

        <div>
          <label htmlFor="buyer-companyName" className="block text-xs font-semibold text-[#064B59] mb-1.5">
            Company Name *
          </label>
          <input
            id="buyer-companyName"
            type="text"
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            placeholder="Your business or organization"
            className={inputBase}
          />
          {errors.companyName && <p className="text-xs text-[#9B2C2C] mt-1">{errors.companyName}</p>}
        </div>

        <div>
          <label htmlFor="buyer-email" className="block text-xs font-semibold text-[#064B59] mb-1.5">
            Business Email *
          </label>
          <input
            id="buyer-email"
            type="email"
            value={form.businessEmail}
            onChange={(e) => setForm({ ...form, businessEmail: e.target.value })}
            placeholder="name@company.com"
            className={inputBase}
          />
          {errors.businessEmail && <p className="text-xs text-[#9B2C2C] mt-1">{errors.businessEmail}</p>}
        </div>

        <div>
          <label htmlFor="buyer-phone" className="block text-xs font-semibold text-[#064B59] mb-1.5">
            Phone Number *
          </label>
          <input
            id="buyer-phone"
            type="tel"
            value={form.phoneNumber}
            onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
            placeholder="+44 20 7946 0000"
            className={inputBase}
          />
          {errors.phoneNumber && <p className="text-xs text-[#9B2C2C] mt-1">{errors.phoneNumber}</p>}
        </div>

        <div>
          <label htmlFor="buyer-country" className="block text-xs font-semibold text-[#064B59] mb-1.5">
            Country *
          </label>
          <input
            id="buyer-country"
            type="text"
            value={form.country}
            onChange={(e) => setForm({ ...form, country: e.target.value })}
            placeholder="Destination country"
            className={inputBase}
          />
          {errors.country && <p className="text-xs text-[#9B2C2C] mt-1">{errors.country}</p>}
        </div>

        <div>
          <label htmlFor="buyer-product" className="block text-xs font-semibold text-[#064B59] mb-1.5">
            Selected Product *
          </label>
          <input
            id="buyer-product"
            type="text"
            value={form.productRequired}
            onChange={(e) => setForm({ ...form, productRequired: e.target.value })}
            placeholder="e.g., Stainless Steel Hinges, Green Cardamom"
            className={inputBase}
          />
          {errors.productRequired && <p className="text-xs text-[#9B2C2C] mt-1">{errors.productRequired}</p>}
        </div>

        <div>
          <label htmlFor="buyer-quantity" className="block text-xs font-semibold text-[#064B59] mb-1.5">
            Required Quantity
          </label>
          <input
            id="buyer-quantity"
            type="text"
            value={form.requiredQuantity}
            onChange={(e) => setForm({ ...form, requiredQuantity: e.target.value })}
            placeholder="e.g., 5,000 units or 500 kg"
            className={inputBase}
          />
          {errors.requiredQuantity && (
            <p className="text-xs text-[#9B2C2C] mt-1">{errors.requiredQuantity}</p>
          )}
        </div>

        <div>
          <label htmlFor="buyer-packaging" className="block text-xs font-semibold text-[#064B59] mb-1.5">
            Packaging Preference
          </label>
          <input
            id="buyer-packaging"
            type="text"
            value={form.packagingPreference || ''}
            onChange={(e) => setForm({ ...form, packagingPreference: e.target.value })}
            placeholder="e.g., Export cartons, bulk sacks, retail jars"
            className={inputBase}
          />
          {errors.packagingPreference && (
            <p className="text-xs text-[#9B2C2C] mt-1">{errors.packagingPreference}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="buyer-specs" className="block text-xs font-semibold text-[#064B59] mb-1.5">
          Product Specifications Required
        </label>
        <input
          id="buyer-specs"
          type="text"
          value={form.productSpecifications}
          onChange={(e) => setForm({ ...form, productSpecifications: e.target.value })}
          placeholder="Material, dimensions, grade, finish, or target standards"
          className={inputBase}
        />
        {errors.productSpecifications && (
          <p className="text-xs text-[#9B2C2C] mt-1">{errors.productSpecifications}</p>
        )}
      </div>

      <div>
        <label htmlFor="buyer-message" className="block text-xs font-semibold text-[#064B59] mb-1.5">
          Additional Message *
        </label>
        <textarea
          id="buyer-message"
          rows={compact ? 3 : 4}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Share delivery port, timeline, or additional sourcing requirements..."
          className={inputBase}
        />
        {errors.message && <p className="text-xs text-[#9B2C2C] mt-1">{errors.message}</p>}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#FFC229] text-[#064B59] font-semibold text-sm hover:bg-[#F2B213] disabled:opacity-60 transition-colors cursor-pointer w-full sm:w-auto"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Submitting Enquiry...</span>
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            <span>{submitLabel}</span>
          </>
        )}
      </button>
    </form>
  );
};

export const SupplierEnquiryForm: React.FC = () => {
  const { firebaseConfigured } = useAppData();
  const [form, setForm] = useState<SupplierEnquiryInput>({
    contactPerson: '',
    companyName: '',
    businessEmail: '',
    phoneNumber: '',
    location: '',
    productCategories: '',
    companyIntroduction: '',
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const result = validateSupplierEnquiry(form);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    if (!firebaseConfigured) {
      setSubmitError('Firebase is not configured yet. Enquiries cannot be saved until Firebase setup is complete.');
      return;
    }
    setSubmitting(true);
    try {
      const id = await submitEnquiry({
        type: 'supplier',
        contactName: form.contactPerson,
        companyName: form.companyName,
        email: form.businessEmail,
        phone: form.phoneNumber,
        countryOrLocation: form.location,
        productOrCategory: form.productCategories,
        specificationsOrIntro: form.companyIntroduction,
        requiredQuantity: '',
        packagingPreference: '',
        message: form.message,
      });
      setSubmittedId(id);
      setForm({
        contactPerson: '',
        companyName: '',
        businessEmail: '',
        phoneNumber: '',
        location: '',
        productCategories: '',
        companyIntroduction: '',
        message: '',
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Could not submit your supplier enquiry. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="bg-[#064B59] text-white rounded-3xl p-8 border border-[#064B59]">
        <div className="flex items-start gap-4">
          <CheckCircle2 className="w-8 h-8 text-[#FFC229] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-xl font-bold text-white mb-2">
              Supplier Profile Submitted
            </h3>
            <p className="text-sm text-[#DCE7E5] leading-relaxed mb-4">
              Thank you for connecting with Pooja Global. Our team will review your product categories and company introduction for relevant international buyer enquiries.
            </p>
            <p className="text-xs text-[#FFC229] font-medium mb-6">
              Reference ID: {submittedId}
            </p>
            <button
              type="button"
              onClick={() => setSubmittedId(null)}
              className="px-5 py-2.5 rounded-full bg-[#FFC229] text-[#064B59] font-semibold text-sm hover:bg-[#F2B213] transition-colors cursor-pointer"
            >
              Submit Another Supplier Profile
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <h3 className="text-2xl font-bold text-[#064B59] mb-1">
          Are You an Indian Manufacturer or Supplier?
        </h3>
        <p className="text-sm text-[#26343A]">
          Share your business profile and product lines to connect with international trade opportunities through Pooja Global.
        </p>
      </div>

      {submitError && (
        <div role="alert" className="rounded-2xl bg-[#FFF4D4] border border-[#064B59]/25 p-4 flex items-start gap-3 text-sm text-[#064B59]">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="supplier-contactPerson" className="block text-xs font-semibold text-[#064B59] mb-1.5">
            Contact Person *
          </label>
          <input
            id="supplier-contactPerson"
            type="text"
            value={form.contactPerson}
            onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
            placeholder="Full name"
            className={inputBase}
          />
          {errors.contactPerson && <p className="text-xs text-[#9B2C2C] mt-1">{errors.contactPerson}</p>}
        </div>

        <div>
          <label htmlFor="supplier-companyName" className="block text-xs font-semibold text-[#064B59] mb-1.5">
            Company Name *
          </label>
          <input
            id="supplier-companyName"
            type="text"
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            placeholder="Registered business name"
            className={inputBase}
          />
          {errors.companyName && <p className="text-xs text-[#9B2C2C] mt-1">{errors.companyName}</p>}
        </div>

        <div>
          <label htmlFor="supplier-email" className="block text-xs font-semibold text-[#064B59] mb-1.5">
            Business Email *
          </label>
          <input
            id="supplier-email"
            type="email"
            value={form.businessEmail}
            onChange={(e) => setForm({ ...form, businessEmail: e.target.value })}
            placeholder="sales@yourcompany.in"
            className={inputBase}
          />
          {errors.businessEmail && <p className="text-xs text-[#9B2C2C] mt-1">{errors.businessEmail}</p>}
        </div>

        <div>
          <label htmlFor="supplier-phone" className="block text-xs font-semibold text-[#064B59] mb-1.5">
            Phone Number *
          </label>
          <input
            id="supplier-phone"
            type="tel"
            value={form.phoneNumber}
            onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
            placeholder="+91 98000 00000"
            className={inputBase}
          />
          {errors.phoneNumber && <p className="text-xs text-[#9B2C2C] mt-1">{errors.phoneNumber}</p>}
        </div>

        <div>
          <label htmlFor="supplier-location" className="block text-xs font-semibold text-[#064B59] mb-1.5">
            Location *
          </label>
          <input
            id="supplier-location"
            type="text"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="City, State (e.g., Rajkot, Gujarat)"
            className={inputBase}
          />
          {errors.location && <p className="text-xs text-[#9B2C2C] mt-1">{errors.location}</p>}
        </div>

        <div>
          <label htmlFor="supplier-categories" className="block text-xs font-semibold text-[#064B59] mb-1.5">
            Product Categories *
          </label>
          <input
            id="supplier-categories"
            type="text"
            value={form.productCategories}
            onChange={(e) => setForm({ ...form, productCategories: e.target.value })}
            placeholder="e.g., Hardware Hinges, Spices, Food Products"
            className={inputBase}
          />
          {errors.productCategories && (
            <p className="text-xs text-[#9B2C2C] mt-1">{errors.productCategories}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="supplier-intro" className="block text-xs font-semibold text-[#064B59] mb-1.5">
          Company Introduction *
        </label>
        <textarea
          id="supplier-intro"
          rows={3}
          value={form.companyIntroduction}
          onChange={(e) => setForm({ ...form, companyIntroduction: e.target.value })}
          placeholder="Overview of your supply capabilities, product range, and export readiness..."
          className={inputBase}
        />
        {errors.companyIntroduction && (
          <p className="text-xs text-[#9B2C2C] mt-1">{errors.companyIntroduction}</p>
        )}
      </div>

      <div>
        <label htmlFor="supplier-message" className="block text-xs font-semibold text-[#064B59] mb-1.5">
          Message *
        </label>
        <textarea
          id="supplier-message"
          rows={3}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Additional details on how you would like to collaborate with Pooja Global..."
          className={inputBase}
        />
        {errors.message && <p className="text-xs text-[#9B2C2C] mt-1">{errors.message}</p>}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#064B59] text-white font-semibold text-sm hover:bg-[#043843] disabled:opacity-60 transition-colors cursor-pointer w-full sm:w-auto"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Connecting...</span>
          </>
        ) : (
          <>
            <Send className="w-4 h-4 text-[#FFC229]" />
            <span>Connect With Pooja Global</span>
          </>
        )}
      </button>
    </form>
  );
};

export const GeneralContactForm: React.FC = () => {
  const { firebaseConfigured, siteContent } = useAppData();
  const [form, setForm] = useState<ContactFormInput>({
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [lastWhatsappUrl, setLastWhatsappUrl] = useState<string | null>(null);

  const navigateToWhatsApp = (whatsappUrl: string) => {
    if (typeof window === 'undefined') return;
    if (window.self === window.top) {
      window.location.assign(whatsappUrl);
    } else {
      const anchor = document.createElement('a');
      anchor.href = whatsappUrl;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const result = validateContactForm(form);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setSubmitting(true);

    const whatsappUrl = buildContactWhatsAppUrl(siteContent.contactPhone, form);

    try {
      let savedId = 'WHATSAPP';
      if (firebaseConfigured) {
        try {
          savedId = await submitEnquiry({
            type: 'contact',
            contactName: form.fullName,
            companyName: form.companyName,
            email: form.email,
            phone: form.phone,
            countryOrLocation: '',
            productOrCategory: 'General Contact',
            specificationsOrIntro: '',
            requiredQuantity: '',
            packagingPreference: '',
            message: form.message,
          });
        } catch {
          // Do not block WhatsApp redirection if Firestore logging is unavailable
        }
      }

      setLastWhatsappUrl(whatsappUrl);
      setSubmittedId(savedId);
      setForm({
        fullName: '',
        companyName: '',
        email: '',
        phone: '',
        message: '',
      });
      navigateToWhatsApp(whatsappUrl);
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="bg-[#064B59] text-white rounded-3xl p-8">
        <div className="flex items-start gap-4">
          <CheckCircle2 className="w-7 h-7 text-[#FFC229] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-xl font-bold text-white mb-2">Redirecting to WhatsApp</h3>
            <p className="text-sm text-[#DCE7E5] leading-relaxed mb-4">
              Thank you for reaching out to Pooja Global
              {submittedId !== 'WHATSAPP' ? ` (Ref: ${submittedId})` : ''}. Your message has been prepared for WhatsApp—click below if WhatsApp did not open automatically.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {lastWhatsappUrl && (
                <a
                  href={lastWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FFC229] text-[#064B59] font-semibold text-sm hover:bg-[#F2B213] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Open WhatsApp Chat</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  setSubmittedId(null);
                  setLastWhatsappUrl(null);
                }}
                className="px-5 py-2.5 rounded-full border border-white/25 text-white font-semibold text-sm hover:bg-white/10 transition-colors cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {submitError && (
        <div role="alert" className="rounded-2xl bg-[#FFF4D4] border border-[#064B59]/25 p-4 flex items-start gap-3 text-sm text-[#064B59]">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="contact-fullName" className="block text-xs font-semibold text-[#064B59] mb-1.5">
            Full Name *
          </label>
          <input
            id="contact-fullName"
            type="text"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="Your full name"
            className={inputBase}
          />
          {errors.fullName && <p className="text-xs text-[#9B2C2C] mt-1">{errors.fullName}</p>}
        </div>

        <div>
          <label htmlFor="contact-companyName" className="block text-xs font-semibold text-[#064B59] mb-1.5">
            Company Name
          </label>
          <input
            id="contact-companyName"
            type="text"
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            placeholder="Optional"
            className={inputBase}
          />
          {errors.companyName && <p className="text-xs text-[#9B2C2C] mt-1">{errors.companyName}</p>}
        </div>

        <div>
          <label htmlFor="contact-email" className="block text-xs font-semibold text-[#064B59] mb-1.5">
            Email Address *
          </label>
          <input
            id="contact-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="name@company.com"
            className={inputBase}
          />
          {errors.email && <p className="text-xs text-[#9B2C2C] mt-1">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="contact-phone" className="block text-xs font-semibold text-[#064B59] mb-1.5">
            Phone Number *
          </label>
          <input
            id="contact-phone"
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+91 92090 33440"
            className={inputBase}
          />
          {errors.phone && <p className="text-xs text-[#9B2C2C] mt-1">{errors.phone}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-xs font-semibold text-[#064B59] mb-1.5">
          Message *
        </label>
        <textarea
          id="contact-message"
          rows={4}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="How can Pooja Global assist your trade connection?"
          className={inputBase}
        />
        {errors.message && <p className="text-xs text-[#9B2C2C] mt-1">{errors.message}</p>}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#FFC229] text-[#064B59] font-semibold text-sm hover:bg-[#F2B213] disabled:opacity-60 transition-colors cursor-pointer w-full sm:w-auto"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Sending Message...</span>
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            <span>Send Message</span>
          </>
        )}
      </button>
    </form>
  );
};
