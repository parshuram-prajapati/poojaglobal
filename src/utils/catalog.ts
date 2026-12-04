import { ProductItem, TradeEnquiry } from '../types/domain';

export const SPEC_FALLBACK_MESSAGE =
  'Contact us for product specifications and availability.';

export interface SpecEntry {
  label: string;
  value: string;
}

export function normalizeProductRecord(
  raw: Partial<ProductItem> & { id: string }
): ProductItem {
  const gallery = Array.isArray(raw.galleryImages) && raw.galleryImages.length > 0
    ? raw.galleryImages
    : Array.isArray(raw.images)
      ? raw.images
      : [];
  const mainImage = raw.mainImage || gallery[0] || '';
  const mergedImages = mainImage
    ? [mainImage, ...gallery.filter((img) => img !== mainImage)]
    : gallery;

  return {
    id: raw.id,
    productId: raw.productId || raw.id,
    name: raw.name || '',
    slug: raw.slug || raw.id,
    category: raw.category || 'Hardware & Industrial',
    productType: raw.productType || '',
    shortDescription: raw.shortDescription || '',
    description: raw.description || '',
    material: raw.material || '',
    size: raw.size || '',
    dimensions: raw.dimensions || '',
    finish: raw.finish || '',
    threadType: raw.threadType || '',
    origin: raw.origin || '',
    grade: raw.grade || '',
    processingMethod: raw.processingMethod || '',
    packaging: raw.packaging || '',
    shelfLife: raw.shelfLife || '',
    storageConditions: raw.storageConditions || '',
    certifications: raw.certifications || '',
    availabilityStatus: raw.availabilityStatus || '',
    keyFeatures: Array.isArray(raw.keyFeatures) ? raw.keyFeatures : [],
    applications: Array.isArray(raw.applications) ? raw.applications : [],
    specifications: Array.isArray(raw.specifications) ? raw.specifications : [],
    variants: Array.isArray(raw.variants) ? raw.variants : [],
    mainImage,
    galleryImages: mergedImages,
    images: mergedImages,
    featured: Boolean(raw.featured),
    published: raw.published !== undefined ? Boolean(raw.published) : true,
    displayOrder: Number(raw.displayOrder) || 0,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

/**
 * Returns ONLY non-empty specification fields ordered for the product's category.
 * Never returns blank or fabricated values.
 */
export function getVisibleProductSpecs(product: ProductItem): SpecEntry[] {
  const categoryLower = product.category.toLowerCase();
  const isFood = categoryLower.includes('food');
  const isAgri = categoryLower.includes('agricultural') || categoryLower.includes('natural');

  const candidates: SpecEntry[] = isFood
    ? [
        { label: 'Product Type', value: product.productType },
        { label: 'Origin', value: product.origin },
        { label: 'Grade', value: product.grade },
        { label: 'Processing Method', value: product.processingMethod },
        { label: 'Packaging', value: product.packaging },
        { label: 'Shelf Life', value: product.shelfLife },
        { label: 'Storage Conditions', value: product.storageConditions },
        { label: 'Food Certifications', value: product.certifications },
      ]
    : isAgri
      ? [
          { label: 'Product Type', value: product.productType },
          { label: 'Origin', value: product.origin },
          { label: 'Grade', value: product.grade },
          { label: 'Processing Method', value: product.processingMethod },
          { label: 'Packaging', value: product.packaging },
          { label: 'Storage Requirements', value: product.storageConditions },
        ]
      : [
          { label: 'Material', value: product.material },
          { label: 'Product Type', value: product.productType },
          { label: 'Dimensions', value: product.dimensions },
          { label: 'Size', value: product.size },
          { label: 'Finish', value: product.finish },
          { label: 'Thread Type', value: product.threadType },
          { label: 'Packaging', value: product.packaging },
        ];

  return candidates.filter((entry) => entry.value && entry.value.trim().length > 0);
}

export function getRelatedProducts(
  products: ProductItem[],
  currentProduct: ProductItem,
  limit = 3
): ProductItem[] {
  return products
    .filter(
      (item) =>
        item.published &&
        item.id !== currentProduct.id &&
        item.category.toLowerCase() === currentProduct.category.toLowerCase()
    )
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .slice(0, limit);
}

export function filterProducts(
  products: ProductItem[],
  searchQuery: string,
  selectedCategory: string,
  onlyPublished = true,
  selectedType = 'All'
): ProductItem[] {
  const query = searchQuery.trim().toLowerCase();

  return products
    .filter((item) => (onlyPublished ? item.published : true))
    .filter((item) => {
      if (!selectedCategory || selectedCategory === 'All' || selectedCategory === 'All Products') {
        return true;
      }
      return item.category.toLowerCase() === selectedCategory.toLowerCase();
    })
    .filter((item) => {
      if (!selectedType || selectedType === 'All' || selectedType === 'All Types') {
        return true;
      }
      return item.productType.toLowerCase() === selectedType.toLowerCase();
    })
    .filter((item) => {
      if (!query) {
        return true;
      }
      const haystack = [
        item.name,
        item.category,
        item.productType,
        item.shortDescription,
        item.description,
        item.material,
        item.origin,
        item.grade,
        ...item.applications,
        ...item.variants,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    })
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export function filterEnquiries(
  enquiries: TradeEnquiry[],
  options: {
    search?: string;
    type?: string;
    status?: string;
    dateRange?: 'all' | '7d' | '30d';
    nowMs?: number;
  }
): TradeEnquiry[] {
  const q = (options.search || '').trim().toLowerCase();
  const now = options.nowMs ?? Date.now();
  const cutoff =
    options.dateRange === '7d'
      ? now - 7 * 24 * 60 * 60 * 1000
      : options.dateRange === '30d'
        ? now - 30 * 24 * 60 * 60 * 1000
        : 0;

  return enquiries
    .filter((enq) => {
      if (options.type && options.type !== 'all' && enq.type !== options.type) {
        return false;
      }
      if (options.status && options.status !== 'all' && enq.status !== options.status) {
        return false;
      }
      if (cutoff > 0) {
        const createdMs =
          typeof enq.createdAt === 'number'
            ? enq.createdAt
            : Date.parse(String(enq.createdAt));
        if (!Number.isNaN(createdMs) && createdMs < cutoff) {
          return false;
        }
      }
      if (!q) {
        return true;
      }
      const haystack = [
        enq.contactName,
        enq.companyName,
        enq.email,
        enq.phone,
        enq.countryOrLocation,
        enq.productOrCategory,
        enq.packagingPreference || '',
        enq.message,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    })
    .sort((a, b) => {
      const aTime = typeof a.createdAt === 'number' ? a.createdAt : Date.parse(String(a.createdAt)) || 0;
      const bTime = typeof b.createdAt === 'number' ? b.createdAt : Date.parse(String(b.createdAt)) || 0;
      return bTime - aTime;
    });
}
