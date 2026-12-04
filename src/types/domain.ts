export type EnquiryType = 'buyer' | 'supplier' | 'contact';

export type EnquiryStatus = 'new' | 'in_review' | 'connected' | 'closed';

export type MainCategoryName =
  | 'Hardware & Industrial'
  | 'Agricultural & Natural'
  | 'Food Products';

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  displayOrder: number;
  active: boolean;
  createdAt?: string | number;
  updatedAt?: string | number;
}

export interface ProductItem {
  id: string;
  productId?: string;
  name: string;
  slug: string;
  category: string;
  productType: string;
  shortDescription: string;
  description: string;
  material: string;
  size: string;
  dimensions: string;
  finish: string;
  threadType: string;
  origin: string;
  grade: string;
  processingMethod: string;
  packaging: string;
  shelfLife: string;
  storageConditions: string;
  certifications: string;
  availabilityStatus: string;
  keyFeatures: string[];
  applications: string[];
  specifications: string[];
  variants: string[];
  mainImage: string;
  galleryImages: string[];
  images: string[];
  featured: boolean;
  published: boolean;
  displayOrder: number;
  createdAt?: string | number;
  updatedAt?: string | number;
}

export interface TradeEnquiry {
  id: string;
  type: EnquiryType;
  contactName: string;
  companyName: string;
  email: string;
  phone: string;
  countryOrLocation: string;
  productOrCategory: string;
  specificationsOrIntro: string;
  requiredQuantity: string;
  packagingPreference?: string;
  message: string;
  status: EnquiryStatus;
  internalNotes: string;
  createdAt: string | number;
  updatedAt: string | number;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
}

export interface SiteContent {
  id: string;
  heroLabel: string;
  heroHeadline: string;
  heroSubtext: string;
  tagline: string;
  aboutIntro: string;
  whoWeAre: string;
  ourMission: string;
  ourVision: string;
  services: ServiceItem[];
  contactPhone: string;
  contactEmail: string;
  instagramHandle: string;
  updatedAt?: string | number;
}

export interface BuyerEnquiryInput {
  fullName: string;
  companyName: string;
  businessEmail: string;
  phoneNumber: string;
  country: string;
  productRequired: string;
  productSpecifications: string;
  requiredQuantity: string;
  packagingPreference?: string;
  message: string;
}

export interface SupplierEnquiryInput {
  contactPerson: string;
  companyName: string;
  businessEmail: string;
  phoneNumber: string;
  location: string;
  productCategories: string;
  companyIntroduction: string;
  message: string;
}

export interface ContactFormInput {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}
