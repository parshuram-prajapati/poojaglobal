import { firebaseConfig, isFirebaseConfigured } from '../lib/firebaseConfig';
import { ProductCategory, ProductItem, SiteContent } from '../types/domain';
import { normalizeProductRecord } from './catalog';

export type FirestoreRestValue =
  | { stringValue: string }
  | { booleanValue: boolean }
  | { integerValue: string | number }
  | { doubleValue: number }
  | { timestampValue: string }
  | { nullValue: null }
  | { arrayValue: { values?: FirestoreRestValue[] } }
  | { mapValue: { fields?: Record<string, FirestoreRestValue> } };

export interface FirestoreRestDocument {
  name: string;
  fields?: Record<string, FirestoreRestValue>;
  createTime?: string;
  updateTime?: string;
}

export interface PublicCatalogSnapshot {
  siteContent: SiteContent | null;
  categories: ProductCategory[];
  products: ProductItem[];
}

const CACHE_TTL_MS = 60_000;
let cachedSnapshot: PublicCatalogSnapshot | null = null;
let cachedAtMs = 0;
let inFlightRequest: Promise<PublicCatalogSnapshot> | null = null;

export function decodeFirestoreValue(val: FirestoreRestValue | undefined): unknown {
  if (!val || 'nullValue' in val) return null;
  if ('stringValue' in val) return val.stringValue;
  if ('booleanValue' in val) return val.booleanValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('timestampValue' in val) {
    const ms = Date.parse(val.timestampValue);
    return Number.isNaN(ms) ? Date.now() : ms;
  }
  if ('arrayValue' in val) {
    return (val.arrayValue.values || []).map((item) => decodeFirestoreValue(item));
  }
  if ('mapValue' in val) {
    return decodeFirestoreFields(val.mapValue.fields);
  }
  return null;
}

export function decodeFirestoreFields(
  fields?: Record<string, FirestoreRestValue>
): Record<string, unknown> {
  if (!fields) return {};
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(fields)) {
    result[key] = decodeFirestoreValue(value);
  }
  return result;
}

export function extractDocumentId(resourceName?: string): string {
  if (!resourceName) return '';
  const idx = resourceName.lastIndexOf('/');
  return idx >= 0 ? resourceName.slice(idx + 1) : resourceName;
}

export function decodeSiteContentDoc(
  doc?: FirestoreRestDocument | null
): SiteContent | null {
  if (!doc?.fields) return null;
  const raw = decodeFirestoreFields(doc.fields);
  return {
    ...(raw as unknown as SiteContent),
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now(),
  };
}

export function decodeCategoryDoc(doc: FirestoreRestDocument): ProductCategory {
  const raw = decodeFirestoreFields(doc.fields);
  return {
    ...(raw as unknown as ProductCategory),
    id: extractDocumentId(doc.name) || String(raw.id || ''),
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now(),
  };
}

export function decodeProductDoc(doc: FirestoreRestDocument): ProductItem {
  const raw = decodeFirestoreFields(doc.fields);
  return normalizeProductRecord({
    ...(raw as unknown as ProductItem),
    id: extractDocumentId(doc.name) || String(raw.id || ''),
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now(),
  });
}

async function fetchJsonWithTimeout<T>(
  url: string,
  body: unknown,
  timeoutMs: number
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Firestore REST HTTP ${response.status}`);
    }
    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export function resetPublicCatalogCache(): void {
  cachedSnapshot = null;
  cachedAtMs = 0;
}

/**
 * Fetches public read-only catalog documents via the stateless Firestore REST API.
 * Avoids loading the 478 KB Firestore SDK and avoids persistent WebChannel Listen
 * streams on public visitor pages, eliminating Listen net::ERR_TIMED_OUT errors.
 */
export async function fetchPublicCatalogViaRest(options?: {
  force?: boolean;
  timeoutMs?: number;
}): Promise<PublicCatalogSnapshot> {
  const force = Boolean(options?.force);
  const timeoutMs = options?.timeoutMs ?? 6000;

  if (!isFirebaseConfigured) {
    return { siteContent: null, categories: [], products: [] };
  }

  if (!force && cachedSnapshot && Date.now() - cachedAtMs < CACHE_TTL_MS) {
    return cachedSnapshot;
  }

  if (!force && inFlightRequest) {
    return inFlightRequest;
  }

  const dbPath = `projects/${firebaseConfig.projectId}/databases/${
    firebaseConfig.firestoreDatabaseId || '(default)'
  }`;
  const baseUrl = `https://firestore.googleapis.com/v1/${dbPath}/documents`;

  const requestPromise = (async (): Promise<PublicCatalogSnapshot> => {
    const [batchRes, catRes, prodRes] = await Promise.all([
      fetchJsonWithTimeout<Array<{ found?: FirestoreRestDocument; missing?: string }>>(
        `${baseUrl}:batchGet`,
        {
          documents: [`${dbPath}/documents/siteContent/main`],
        },
        timeoutMs
      ).catch(() => []),
      fetchJsonWithTimeout<Array<{ document?: FirestoreRestDocument }>>(
        `${baseUrl}:runQuery`,
        {
          structuredQuery: {
            from: [{ collectionId: 'categories' }],
            where: {
              fieldFilter: {
                field: { fieldPath: 'active' },
                op: 'EQUAL',
                value: { booleanValue: true },
              },
            },
          },
        },
        timeoutMs
      ).catch(() => []),
      fetchJsonWithTimeout<Array<{ document?: FirestoreRestDocument }>>(
        `${baseUrl}:runQuery`,
        {
          structuredQuery: {
            from: [{ collectionId: 'products' }],
            where: {
              fieldFilter: {
                field: { fieldPath: 'published' },
                op: 'EQUAL',
                value: { booleanValue: true },
              },
            },
          },
        },
        timeoutMs
      ).catch(() => []),
    ]);

    const foundSiteDoc = Array.isArray(batchRes) ? batchRes[0]?.found : undefined;
    const siteContent = decodeSiteContentDoc(foundSiteDoc);

    const categories = (Array.isArray(catRes) ? catRes : [])
      .filter((row): row is { document: FirestoreRestDocument } => Boolean(row.document))
      .map((row) => decodeCategoryDoc(row.document))
      .sort((a, b) => a.displayOrder - b.displayOrder);

    const products = (Array.isArray(prodRes) ? prodRes : [])
      .filter((row): row is { document: FirestoreRestDocument } => Boolean(row.document))
      .map((row) => decodeProductDoc(row.document))
      .sort((a, b) => a.displayOrder - b.displayOrder);

    const snapshot: PublicCatalogSnapshot = { siteContent, categories, products };
    cachedSnapshot = snapshot;
    cachedAtMs = Date.now();
    return snapshot;
  })();

  inFlightRequest = requestPromise;
  try {
    return await requestPromise;
  } finally {
    if (inFlightRequest === requestPromise) {
      inFlightRequest = null;
    }
  }
}
