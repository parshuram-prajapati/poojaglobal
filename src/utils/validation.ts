import {
  BuyerEnquiryInput,
  ContactFormInput,
  SupplierEnquiryInput,
  ValidationResult,
} from '../types/domain';

export const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
export const SLUG_REGEX = /^[a-z0-9\-]+$/;
export const ID_REGEX = /^[a-zA-Z0-9_\-]+$/;

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length >= 5 && trimmed.length <= 160 && EMAIL_REGEX.test(trimmed);
}

export function isValidPhone(phone: string): boolean {
  const trimmed = phone.trim();
  const digits = trimmed.replace(/[^0-9]/g, '');
  return trimmed.length >= 5 && trimmed.length <= 40 && digits.length >= 7;
}

export function slugify(input: string): string {
  const clean = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s\-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return clean || 'item';
}

export function createSafeId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/[^a-zA-Z0-9]/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return `${prefix}-${Date.now().toString(36)}-${randomPart}`.slice(0, 120);
}

export function clampText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function validateBuyerEnquiry(input: BuyerEnquiryInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (input.fullName.trim().length < 2 || input.fullName.trim().length > 120) {
    errors.fullName = 'Please enter your full name (2–120 characters).';
  }
  if (input.companyName.trim().length < 2 || input.companyName.trim().length > 160) {
    errors.companyName = 'Please enter your company name.';
  }
  if (!isValidEmail(input.businessEmail)) {
    errors.businessEmail = 'Please enter a valid business email address.';
  }
  if (!isValidPhone(input.phoneNumber)) {
    errors.phoneNumber = 'Please enter a valid phone number (at least 7 digits).';
  }
  if (input.country.trim().length < 2 || input.country.trim().length > 120) {
    errors.country = 'Please enter your country.';
  }
  if (input.productRequired.trim().length < 2 || input.productRequired.trim().length > 200) {
    errors.productRequired = 'Please specify the required product.';
  }
  if (input.productSpecifications.trim().length > 2000) {
    errors.productSpecifications = 'Specifications must be under 2000 characters.';
  }
  if (input.requiredQuantity.trim().length > 120) {
    errors.requiredQuantity = 'Required quantity must be under 120 characters.';
  }
  if ((input.packagingPreference || '').trim().length > 200) {
    errors.packagingPreference = 'Packaging preference must be under 200 characters.';
  }
  if (input.message.trim().length < 5 || input.message.trim().length > 3000) {
    errors.message = 'Please include a brief message (5–3000 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateSupplierEnquiry(input: SupplierEnquiryInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (input.contactPerson.trim().length < 2 || input.contactPerson.trim().length > 120) {
    errors.contactPerson = 'Please enter the contact person name (2–120 characters).';
  }
  if (input.companyName.trim().length < 2 || input.companyName.trim().length > 160) {
    errors.companyName = 'Please enter your company name.';
  }
  if (!isValidEmail(input.businessEmail)) {
    errors.businessEmail = 'Please enter a valid business email address.';
  }
  if (!isValidPhone(input.phoneNumber)) {
    errors.phoneNumber = 'Please enter a valid phone number (at least 7 digits).';
  }
  if (input.location.trim().length < 2 || input.location.trim().length > 120) {
    errors.location = 'Please enter your city/state location in India.';
  }
  if (input.productCategories.trim().length < 2 || input.productCategories.trim().length > 200) {
    errors.productCategories = 'Please list your product categories.';
  }
  if (input.companyIntroduction.trim().length < 10 || input.companyIntroduction.trim().length > 2000) {
    errors.companyIntroduction = 'Please provide a brief company introduction (at least 10 characters).';
  }
  if (input.message.trim().length < 5 || input.message.trim().length > 3000) {
    errors.message = 'Please enter a message (5–3000 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateContactForm(input: ContactFormInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (input.fullName.trim().length < 2 || input.fullName.trim().length > 120) {
    errors.fullName = 'Please enter your full name.';
  }
  if (input.companyName.trim().length > 160) {
    errors.companyName = 'Company name must be under 160 characters.';
  }
  if (!isValidEmail(input.email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!isValidPhone(input.phone)) {
    errors.phone = 'Please enter a valid phone number.';
  }
  if (input.message.trim().length < 5 || input.message.trim().length > 3000) {
    errors.message = 'Please write your message (5–3000 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildContactWhatsAppUrl(
  contactPhone: string,
  input: ContactFormInput
): string {
  const digits = contactPhone.replace(/[^0-9]/g, '') || '919209033440';
  const lines = [
    'Hello Pooja Global,',
    '',
    '*New Business Contact Enquiry*',
    `Name: ${input.fullName.trim()}`,
    input.companyName.trim() ? `Company: ${input.companyName.trim()}` : null,
    `Email: ${input.email.trim()}`,
    `Phone: ${input.phone.trim()}`,
    `Message: ${input.message.trim()}`,
  ].filter((line): line is string => line !== null);

  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

