import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_CONTENT,
} from '../data/seedData';
import {
  db,
  firebaseApp,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from '../lib/firebase';
import {
  EnquiryStatus,
  EnquiryType,
  ProductCategory,
  ProductItem,
  SiteContent,
  TradeEnquiry,
} from '../types/domain';
import { normalizeProductRecord } from '../utils/catalog';
import { clampText, createSafeId, slugify } from '../utils/validation';

function normalizeTimestamp(val: unknown): number {
  if (val instanceof Timestamp) {
    return val.toMillis();
  }
  if (typeof val === 'number') {
    return val;
  }
  if (typeof val === 'string') {
    const parsed = Date.parse(val);
    return Number.isNaN(parsed) ? Date.now() : parsed;
  }
  return Date.now();
}

export async function fetchSiteContent(): Promise<SiteContent | null> {
  if (!isFirebaseConfigured) return null;
  const path = 'siteContent/main';
  try {
    const snap = await getDoc(doc(db, 'siteContent', 'main'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      ...(data as SiteContent),
      updatedAt: normalizeTimestamp(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveSiteContent(content: SiteContent): Promise<void> {
  const path = 'siteContent/main';
  try {
    const payload = {
      id: 'main',
      heroLabel: clampText(content.heroLabel, 120),
      heroHeadline: clampText(content.heroHeadline, 200),
      heroSubtext: clampText(content.heroSubtext, 600),
      tagline: clampText(content.tagline, 200),
      aboutIntro: clampText(content.aboutIntro, 1000),
      whoWeAre: clampText(content.whoWeAre, 600),
      ourMission: clampText(content.ourMission, 600),
      ourVision: clampText(content.ourVision, 600),
      services: content.services.slice(0, 12).map((s) => ({
        id: clampText(s.id || slugify(s.title), 80),
        title: clampText(s.title, 120),
        description: clampText(s.description, 500),
      })),
      contactPhone: clampText(content.contactPhone, 40),
      contactEmail: clampText(content.contactEmail, 160),
      instagramHandle: clampText(content.instagramHandle, 80),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'siteContent', 'main'), payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchPublicCategories(): Promise<ProductCategory[]> {
  if (!isFirebaseConfigured) return [];
  const path = 'categories';
  try {
    const q = query(collection(db, path), where('active', '==', true));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          ...(data as ProductCategory),
          id: d.id,
          createdAt: normalizeTimestamp(data.createdAt),
          updatedAt: normalizeTimestamp(data.updatedAt),
        };
      })
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllCategories(): Promise<ProductCategory[]> {
  const path = 'categories';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          ...(data as ProductCategory),
          id: d.id,
          createdAt: normalizeTimestamp(data.createdAt),
          updatedAt: normalizeTimestamp(data.updatedAt),
        };
      })
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertCategory(category: ProductCategory, isNew: boolean): Promise<void> {
  const id = category.id || createSafeId('cat');
  const path = `categories/${id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'categories', id), {
        id,
        name: clampText(category.name, 80),
        slug: slugify(category.slug || category.name).slice(0, 100),
        description: clampText(category.description, 500),
        imageUrl: category.imageUrl.slice(0, 200000),
        displayOrder: Number(category.displayOrder) || 0,
        active: Boolean(category.active),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'categories', id), {
        name: clampText(category.name, 80),
        slug: slugify(category.slug || category.name).slice(0, 100),
        description: clampText(category.description, 500),
        imageUrl: category.imageUrl.slice(0, 200000),
        displayOrder: Number(category.displayOrder) || 0,
        active: Boolean(category.active),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function removeCategory(id: string): Promise<void> {
  const path = `categories/${id}`;
  try {
    await deleteDoc(doc(db, 'categories', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchPublicProducts(): Promise<ProductItem[]> {
  if (!isFirebaseConfigured) return [];
  const path = 'products';
  try {
    const q = query(collection(db, path), where('published', '==', true));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return normalizeProductRecord({
          ...(data as ProductItem),
          id: d.id,
          createdAt: normalizeTimestamp(data.createdAt),
          updatedAt: normalizeTimestamp(data.updatedAt),
        });
      })
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllProducts(): Promise<ProductItem[]> {
  const path = 'products';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return normalizeProductRecord({
          ...(data as ProductItem),
          id: d.id,
          createdAt: normalizeTimestamp(data.createdAt),
          updatedAt: normalizeTimestamp(data.updatedAt),
        });
      })
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertProduct(product: ProductItem, isNew: boolean): Promise<void> {
  const id = product.id || createSafeId('prod');
  const path = `products/${id}`;
  const cleanList = (items: string[] | undefined, maxLen: number) =>
    (items || [])
      .map((s) => clampText(s, maxLen))
      .filter(Boolean)
      .slice(0, 20);

  const cleanImages = (product.galleryImages?.length ? product.galleryImages : product.images)
    .map((img) => img.trim().slice(0, 200000))
    .filter(Boolean)
    .slice(0, 10);
  const mainImage = (product.mainImage || cleanImages[0] || '').trim().slice(0, 200000);
  const normalizedImages = mainImage
    ? [mainImage, ...cleanImages.filter((img) => img !== mainImage)].slice(0, 10)
    : cleanImages;

  const mutablePayload = {
    productId: id,
    name: clampText(product.name, 140),
    slug: slugify(product.slug || product.name).slice(0, 160),
    category: clampText(product.category, 80),
    productType: clampText(product.productType || '', 80),
    shortDescription: clampText(product.shortDescription, 400),
    description: clampText(product.description, 4000),
    material: clampText(product.material || '', 300),
    size: clampText(product.size || '', 300),
    dimensions: clampText(product.dimensions || '', 300),
    finish: clampText(product.finish || '', 200),
    threadType: clampText(product.threadType || '', 200),
    origin: clampText(product.origin || '', 200),
    grade: clampText(product.grade || '', 200),
    processingMethod: clampText(product.processingMethod || '', 300),
    packaging: clampText(product.packaging || '', 400),
    shelfLife: clampText(product.shelfLife || '', 200),
    storageConditions: clampText(product.storageConditions || '', 300),
    certifications: clampText(product.certifications || '', 300),
    availabilityStatus: clampText(product.availabilityStatus || '', 120),
    keyFeatures: cleanList(product.keyFeatures, 300),
    applications: cleanList(product.applications, 200),
    specifications: cleanList(product.specifications, 300),
    variants: cleanList(product.variants, 160),
    mainImage,
    galleryImages: normalizedImages,
    images: normalizedImages,
    featured: Boolean(product.featured),
    published: Boolean(product.published),
    displayOrder: Number(product.displayOrder) || 0,
    updatedAt: serverTimestamp(),
  };

  try {
    if (isNew) {
      await setDoc(doc(db, 'products', id), {
        id,
        ...mutablePayload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'products', id), mutablePayload);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function removeProduct(id: string): Promise<void> {
  const path = `products/${id}`;
  try {
    await deleteDoc(doc(db, 'products', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface CreateEnquiryPayload {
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
}

export async function submitEnquiry(payload: CreateEnquiryPayload): Promise<string> {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured. Please complete Firebase setup.');
  }
  const id = createSafeId('enq');
  const path = `enquiries/${id}`;
  try {
    await setDoc(doc(db, 'enquiries', id), {
      id,
      type: payload.type,
      contactName: clampText(payload.contactName, 120),
      companyName: clampText(payload.companyName, 160),
      email: clampText(payload.email, 160),
      phone: clampText(payload.phone, 40),
      countryOrLocation: clampText(payload.countryOrLocation, 120),
      productOrCategory: clampText(payload.productOrCategory, 200),
      specificationsOrIntro: clampText(payload.specificationsOrIntro, 2000),
      requiredQuantity: clampText(payload.requiredQuantity, 120),
      packagingPreference: clampText(payload.packagingPreference || '', 200),
      message: clampText(payload.message, 3000),
      status: 'new',
      internalNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllEnquiries(): Promise<TradeEnquiry[]> {
  const path = 'enquiries';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...(data as TradeEnquiry),
        id: d.id,
        createdAt: normalizeTimestamp(data.createdAt),
        updatedAt: normalizeTimestamp(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateEnquiryWorkflow(
  id: string,
  status: EnquiryStatus,
  internalNotes: string
): Promise<void> {
  const path = `enquiries/${id}`;
  try {
    await updateDoc(doc(db, 'enquiries', id), {
      status,
      internalNotes: clampText(internalNotes, 3000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeEnquiry(id: string): Promise<void> {
  const path = `enquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'enquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => reject(new Error('Failed to load image for processing'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

export async function uploadProductImage(
  file: File,
  productId = 'general'
): Promise<{ url: string; source: 'storage' | 'embedded' }> {
  const safeName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '')}`;
  try {
    const { getDownloadURL, getStorage, ref, uploadBytes } = await import('firebase/storage');
    const storage = getStorage(firebaseApp);
    const storageRef = ref(storage, `products/${productId}/${safeName}`);
    const snap = await uploadBytes(storageRef, file);
    const url = await getDownloadURL(snap.ref);
    return { url, source: 'storage' };
  } catch {
    const dataUrl = await compressImageToDataUrl(file);
    return { url: dataUrl, source: 'embedded' };
  }
}

export async function seedDefaultCatalogToFirestore(): Promise<void> {
  const existingContent = await fetchSiteContent();
  if (!existingContent) {
    await saveSiteContent(DEFAULT_SITE_CONTENT);
  }

  const existingCats = await fetchAllCategories();
  const existingCatIds = new Set(existingCats.map((c) => c.id));
  for (const cat of DEFAULT_CATEGORIES) {
    if (!existingCatIds.has(cat.id)) {
      await upsertCategory(cat, true);
    }
  }

  const existingProds = await fetchAllProducts();
  const existingProdIds = new Set(existingProds.map((p) => p.id));
  for (const prod of DEFAULT_PRODUCTS) {
    if (!existingProdIds.has(prod.id)) {
      await upsertProduct(prod, true);
    }
  }
}
