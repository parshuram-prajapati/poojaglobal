import { ProductItem } from '../types/domain';

export const CANONICAL_ORIGIN = 'https://poojaglobal.in';

export function buildCanonicalUrl(pathname: string): string {
  const cleanPath = (pathname || '/').split('?')[0].split('#')[0].trim();
  if (!cleanPath || cleanPath === '/') {
    return `${CANONICAL_ORIGIN}/`;
  }
  const normalized = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
  const withoutTrailing = normalized.replace(/\/+$/, '');
  return `${CANONICAL_ORIGIN}${withoutTrailing || '/'}`;
}

export function buildProductSeoTitle(product: Pick<ProductItem, 'name' | 'category'>): string {
  return `${product.name} | ${product.category} – Pooja Global`;
}

export function buildProductSeoDescription(
  product: Pick<ProductItem, 'name' | 'category' | 'productType' | 'shortDescription'>
): string {
  const scope = product.productType
    ? `${product.productType} (${product.category})`
    : product.category;
  const base = `Source ${product.name} (${scope}) from Indian suppliers via Pooja Global. ${product.shortDescription}`;
  if (base.length <= 160) {
    return base;
  }
  const sliced = base.slice(0, 157);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${lastSpace > 100 ? sliced.slice(0, lastSpace) : sliced}...`;
}
