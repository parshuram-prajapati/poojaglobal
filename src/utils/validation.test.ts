import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildContactWhatsAppUrl,
  isValidEmail,
  isValidPhone,
  slugify,
  validateBuyerEnquiry,
  validateContactForm,
  validateSupplierEnquiry,
} from './validation';
import {
  buildCanonicalUrl,
  buildProductSeoDescription,
  buildProductSeoTitle,
  CANONICAL_ORIGIN,
} from './seo';
import {
  buildWebpSrcSet,
  getOptimizedImageMeta,
} from './imageOptimization';
import {
  SPEC_FALLBACK_MESSAGE,
  filterEnquiries,
  filterProducts,
  getRelatedProducts,
  getVisibleProductSpecs,
  normalizeProductRecord,
} from './catalog';
import { DEFAULT_PRODUCTS, HERO_IMAGE_PATH } from '../data/seedData';
import { TradeEnquiry } from '../types/domain';

test('email and phone validation accept valid international business contacts and reject malformed inputs', () => {
  assert.equal(isValidEmail('buyer@globalhardware.com'), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidPhone('+91 92090 33440'), true);
  assert.equal(isValidPhone('123'), false);
});

test('slugify generates clean lowercase URL slugs', () => {
  assert.equal(slugify('Nuts & Bolts'), 'nuts-bolts');
  assert.equal(slugify('  Indian Jaggery (Gur)!! '), 'indian-jaggery-gur');
});

test('validateBuyerEnquiry flags missing required fields and accepts complete enquiry with packagingPreference', () => {
  const emptyResult = validateBuyerEnquiry({
    fullName: '',
    companyName: '',
    businessEmail: 'bad',
    phoneNumber: '12',
    country: '',
    productRequired: '',
    productSpecifications: '',
    requiredQuantity: '',
    packagingPreference: '',
    message: '',
  });
  assert.equal(emptyResult.valid, false);
  assert.ok(emptyResult.errors.fullName);
  assert.ok(emptyResult.errors.businessEmail);
  assert.ok(emptyResult.errors.country);

  const overlongPackaging = validateBuyerEnquiry({
    fullName: 'Aarav Mehta',
    companyName: 'Horizon Fasteners Ltd',
    businessEmail: 'procurement@horizonfasteners.co.uk',
    phoneNumber: '+44 20 7946 0921',
    country: 'United Kingdom',
    productRequired: 'Stainless Steel Hinges',
    productSpecifications: 'Heavy-duty door hinges',
    requiredQuantity: '10,000 units',
    packagingPreference: 'x'.repeat(205),
    message: 'Looking for reliable Indian supplier introductions.',
  });
  assert.equal(overlongPackaging.valid, false);
  assert.ok(overlongPackaging.errors.packagingPreference);

  const validResult = validateBuyerEnquiry({
    fullName: 'Aarav Mehta',
    companyName: 'Horizon Fasteners Ltd',
    businessEmail: 'procurement@horizonfasteners.co.uk',
    phoneNumber: '+44 20 7946 0921',
    country: 'United Kingdom',
    productRequired: 'Stainless Steel Hinges',
    productSpecifications: 'Butt hinge door fittings',
    requiredQuantity: '10,000 units',
    packagingPreference: 'Export master cartons',
    message: 'Looking for reliable Indian supplier introductions for hardware procurement.',
  });
  assert.equal(validResult.valid, true);
  assert.deepEqual(validResult.errors, {});
});

test('validateSupplierEnquiry requires Indian location and company introduction', () => {
  const invalidResult = validateSupplierEnquiry({
    contactPerson: 'Rajesh Patel',
    companyName: 'Shree Precision Works',
    businessEmail: 'sales@shreeprecision.in',
    phoneNumber: '+91 98250 11223',
    location: '',
    productCategories: 'Hardware & Industrial',
    companyIntroduction: 'Short',
    message: 'Interested in connecting.',
  });
  assert.equal(invalidResult.valid, false);
  assert.ok(invalidResult.errors.location);
  assert.ok(invalidResult.errors.companyIntroduction);
});

test('validateContactForm enforces valid email, phone, and message', () => {
  const result = validateContactForm({
    fullName: 'Elena Rossi',
    companyName: 'EuroBuild Trade',
    email: 'elena@eurobuild.it',
    phone: '+39 02 1234 5678',
    message: 'Would like to discuss sourcing industrial hardware from India.',
  });
  assert.equal(result.valid, true);
});

test('filterProducts filters accurately by category, productType, and search keyword', () => {
  const allPublished = filterProducts(DEFAULT_PRODUCTS, '', 'All Products');
  assert.equal(allPublished.length, 10);

  const hardware = filterProducts(DEFAULT_PRODUCTS, '', 'Hardware & Industrial');
  assert.equal(hardware.length, 5);

  const agri = filterProducts(DEFAULT_PRODUCTS, '', 'Agricultural & Natural');
  assert.equal(agri.length, 1);
  assert.equal(agri[0].slug, 'cow-dung-cakes');

  const food = filterProducts(DEFAULT_PRODUCTS, '', 'Food Products');
  assert.equal(food.length, 4);

  const hinges = filterProducts(DEFAULT_PRODUCTS, '', 'All Products', true, 'Hinges');
  assert.equal(hinges.length, 2);

  const cardamom = filterProducts(DEFAULT_PRODUCTS, 'elaichi', 'All Products');
  assert.equal(cardamom.length, 1);
  assert.equal(cardamom[0].slug, 'green-cardamom-elaichi');
});

test('getVisibleProductSpecs omits blank/unverified fields and only displays non-empty category fields', () => {
  const hinge = DEFAULT_PRODUCTS.find((p) => p.slug === 'stainless-steel-hinges')!;
  const seedSpecs = getVisibleProductSpecs(hinge);
  // Only productType ('Hinges') is populated by default; no material/dimensions/finish are fabricated
  assert.deepEqual(seedSpecs, [{ label: 'Product Type', value: 'Hinges' }]);
  assert.equal(SPEC_FALLBACK_MESSAGE, 'Contact us for product specifications and availability.');

  const editedFood = normalizeProductRecord({
    ...DEFAULT_PRODUCTS.find((p) => p.slug === 'green-cardamom-elaichi')!,
    origin: 'Kerala, India',
    grade: '8mm Bold',
    shelfLife: '12 months',
  });
  const foodSpecs = getVisibleProductSpecs(editedFood);
  assert.deepEqual(
    foodSpecs.map((s) => s.label),
    ['Product Type', 'Origin', 'Grade', 'Shelf Life']
  );
});

test('getRelatedProducts returns same-category products excluding current item', () => {
  const hinge = DEFAULT_PRODUCTS.find((p) => p.slug === 'stainless-steel-hinges')!;
  const related = getRelatedProducts(DEFAULT_PRODUCTS, hinge, 3);
  assert.equal(related.length, 3);
  assert.ok(related.every((p) => p.category === 'Hardware & Industrial' && p.id !== hinge.id));
});

test('filterEnquiries filters by type, status, date window, and search text', () => {
  const now = 1_800_000_000_000;
  const enquiries: TradeEnquiry[] = [
    {
      id: 'enq-1',
      type: 'buyer',
      contactName: 'Liam Carter',
      companyName: 'Atlas Imports',
      email: 'liam@atlas.com',
      phone: '+1 555 234 5678',
      countryOrLocation: 'USA',
      productOrCategory: 'Anchor Bolts',
      specificationsOrIntro: 'Threaded anchor bolts',
      requiredQuantity: '10,000 pcs',
      packagingPreference: 'Wooden crates',
      message: 'Need supplier connection',
      status: 'new',
      internalNotes: '',
      createdAt: now - 2 * 24 * 60 * 60 * 1000,
      updatedAt: now - 2 * 24 * 60 * 60 * 1000,
    },
    {
      id: 'enq-2',
      type: 'supplier',
      contactName: 'Vikram Shah',
      companyName: 'Gujarat Fasteners',
      email: 'vikram@gujfast.in',
      phone: '+91 98111 22334',
      countryOrLocation: 'Rajkot, Gujarat',
      productOrCategory: 'Hardware & Industrial',
      specificationsOrIntro: 'Manufacturer of stainless steel hinges',
      requiredQuantity: '',
      packagingPreference: '',
      message: 'Ready for export connections',
      status: 'connected',
      internalNotes: 'Introduced to buyer',
      createdAt: now - 20 * 24 * 60 * 60 * 1000,
      updatedAt: now - 20 * 24 * 60 * 60 * 1000,
    },
  ];

  assert.equal(filterEnquiries(enquiries, { type: 'buyer', nowMs: now }).length, 1);
  assert.equal(filterEnquiries(enquiries, { status: 'connected', nowMs: now }).length, 1);
  assert.equal(filterEnquiries(enquiries, { dateRange: '7d', nowMs: now }).length, 1);
  assert.equal(filterEnquiries(enquiries, { search: 'rajkot', nowMs: now }).length, 1);
  assert.equal(filterEnquiries(enquiries, { search: 'crates', nowMs: now }).length, 1);
});

test('buildContactWhatsAppUrl builds valid wa.me URL with encoded enquiry details', () => {
  const url = buildContactWhatsAppUrl('+91 92090 33440', {
    fullName: 'Aarav Patel',
    companyName: 'Patel Exports',
    email: 'aarav@patelexports.com',
    phone: '+91 98765 43210',
    message: 'Need pricing for Stainless Steel Hinges',
  });
  assert.ok(url.startsWith('https://wa.me/919209033440?text='));
  const decoded = decodeURIComponent(url.split('text=')[1]);
  assert.ok(decoded.includes('Aarav Patel'));
  assert.ok(decoded.includes('Patel Exports'));
  assert.ok(decoded.includes('aarav@patelexports.com'));
  assert.ok(decoded.includes('Need pricing for Stainless Steel Hinges'));
});

test('buildCanonicalUrl returns clean absolute HTTPS URLs for Pooja Global', () => {
  assert.equal(buildCanonicalUrl('/'), `${CANONICAL_ORIGIN}/`);
  assert.equal(buildCanonicalUrl('/about/'), `${CANONICAL_ORIGIN}/about`);
  assert.equal(
    buildCanonicalUrl('/enquiries?type=buyer&product=Pure+Ghee'),
    `${CANONICAL_ORIGIN}/enquiries`
  );
  assert.equal(
    buildCanonicalUrl('/products/stainless-steel-hinges'),
    `${CANONICAL_ORIGIN}/products/stainless-steel-hinges`
  );
});

test('public/sitemap.xml and public/robots.txt contain valid absolute https://poojaglobal.in URLs and no duplicates', () => {
  const sitemapXml = fs.readFileSync(
    path.resolve(process.cwd(), 'public/sitemap.xml'),
    'utf8'
  );
  const robotsTxt = fs.readFileSync(
    path.resolve(process.cwd(), 'public/robots.txt'),
    'utf8'
  );

  assert.ok(sitemapXml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(sitemapXml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));

  const locs = Array.from(sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);
  assert.ok(locs.length >= 18);
  assert.equal(new Set(locs).size, locs.length, 'sitemap.xml must not contain duplicate URLs');

  for (const loc of locs) {
    assert.ok(loc.startsWith('https://poojaglobal.in/'), `Expected absolute HTTPS URL: ${loc}`);
    assert.ok(!loc.includes('/admin'), 'sitemap.xml must not list /admin');
  }

  for (const product of DEFAULT_PRODUCTS) {
    assert.ok(
      locs.includes(`https://poojaglobal.in/products/${product.slug}`),
      `Missing product route in sitemap.xml: ${product.slug}`
    );
  }

  assert.ok(robotsTxt.includes('Allow: /'));
  assert.ok(robotsTxt.includes('Sitemap: https://poojaglobal.in/sitemap.xml'));
  assert.ok(!robotsTxt.includes('Disallow: /\n'));
});

test('every default product produces a unique SEO title and concise unique meta description', () => {
  const titles = DEFAULT_PRODUCTS.map((p) => buildProductSeoTitle(p));
  const descriptions = DEFAULT_PRODUCTS.map((p) => buildProductSeoDescription(p));

  assert.equal(titles.length, 10);
  assert.equal(new Set(titles).size, 10, 'Every product must have a unique SEO title');
  assert.equal(new Set(descriptions).size, 10, 'Every product must have a unique meta description');

  for (const description of descriptions) {
    assert.ok(description.length >= 60 && description.length <= 160, `Invalid description length: ${description.length}`);
  }
});

test('index.html contains required homepage SEO tags and valid Organization + WebSite JSON-LD', () => {
  const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');

  assert.ok(indexHtml.includes('<title>Pooja Global | Indian Exporters, Suppliers &amp; Global Trade</title>'));
  assert.ok(indexHtml.includes('<meta name="robots" content="index, follow" />'));
  assert.ok(indexHtml.includes('<link rel="canonical" href="https://poojaglobal.in/" />'));
  assert.ok(indexHtml.includes('<meta property="og:url" content="https://poojaglobal.in/" />'));

  const ldMatches = Array.from(indexHtml.matchAll(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/g));
  assert.equal(ldMatches.length, 1, 'Expected exactly one JSON-LD script block in index.html');
  const parsed = JSON.parse(ldMatches[0][1]);
  assert.equal(parsed['@context'], 'https://schema.org');
  assert.ok(Array.isArray(parsed['@graph']));

  const orgs = parsed['@graph'].filter((node: { '@type'?: string }) => node['@type'] === 'Organization');
  const site = parsed['@graph'].find((node: { '@type'?: string }) => node['@type'] === 'WebSite');
  assert.equal(orgs.length, 1, 'Expected exactly one Organization JSON-LD node');
  const org = orgs[0];
  assert.ok(site, 'Expected WebSite JSON-LD node');
  assert.equal(org.name, 'Pooja Global');
  assert.equal(org.url, 'https://poojaglobal.in/');
  assert.equal(org.logo, 'https://poojaglobal.in/logo.png');
  assert.equal(
    org.image,
    'https://poojaglobal.in/src/assets/images/hero_global_trade_1796217596811.jpg'
  );
  assert.equal(org.email, 'poojaglobal0327@gmail.com');
  assert.equal(org.telephone, '+91 92090 33440');
  assert.ok(Array.isArray(org.sameAs) && org.sameAs.includes('https://instagram.com/poojaglobal_3440'));
  assert.deepEqual(org.address, {
    '@type': 'PostalAddress',
    addressCountry: 'IN',
  });
  assert.equal(site.url, 'https://poojaglobal.in/');
  assert.equal(site.name, 'Pooja Global');
});

test('optimized WebP variants and new logo/favicon assets exist on disk for hero and all default products', () => {
  const requiredPublicFiles = [
    'logo.png',
    'favicon.svg',
    'favicon-32x32.png',
    'apple-touch-icon.png',
    'favicon.ico',
    'assets/logo/pooja-global-logo-320.webp',
    'assets/logo/pooja-global-logo-440.webp',
    'assets/logo/pooja-global-logo-640.webp',
    'assets/logo/pooja-global-icon-192.png',
  ];
  for (const relPath of requiredPublicFiles) {
    assert.ok(
      fs.existsSync(path.resolve(process.cwd(), 'public', relPath)),
      `Missing public asset: ${relPath}`
    );
  }

  const imagePathsToCheck = [
    HERO_IMAGE_PATH,
    ...DEFAULT_PRODUCTS.flatMap((p) => p.images),
  ];
  for (const imgPath of imagePathsToCheck) {
    const meta = getOptimizedImageMeta(imgPath);
    assert.ok(meta, `Missing optimized WebP entry for ${imgPath}`);
    assert.ok(meta.width > 0 && meta.height > 0);
    assert.ok(buildWebpSrcSet(meta).includes('.webp'));
    for (const variant of meta.variants) {
      const diskPath = path.resolve(
        process.cwd(),
        'public',
        variant.url.replace(/^\//, '')
      );
      assert.ok(fs.existsSync(diskPath), `Missing WebP file on disk: ${diskPath}`);
    }
  }
});

test('firestoreRest decoders cleanly parse REST documents and missing siteContent without errors', async () => {
  const { decodeCategoryDoc, decodeProductDoc, decodeSiteContentDoc } = await import('./firestoreRest');

  assert.equal(decodeSiteContentDoc(null), null);
  assert.equal(decodeSiteContentDoc({ name: 'projects/x/databases/d/documents/siteContent/main' }), null);

  const cat = decodeCategoryDoc({
    name: 'projects/banded-anthem-q07pf/databases/ai-studio/documents/categories/cat-test',
    fields: {
      name: { stringValue: 'Test Category' },
      slug: { stringValue: 'test-category' },
      description: { stringValue: 'Sample description' },
      imageUrl: { stringValue: '/logo.png' },
      displayOrder: { integerValue: '2' },
      active: { booleanValue: true },
      createdAt: { timestampValue: '2026-12-01T10:00:00.000Z' },
      updatedAt: { timestampValue: '2026-12-01T11:00:00.000Z' },
    },
  });
  assert.equal(cat.id, 'cat-test');
  assert.equal(cat.displayOrder, 2);
  assert.equal(cat.active, true);

  const prod = decodeProductDoc({
    name: 'projects/banded-anthem-q07pf/databases/ai-studio/documents/products/prod-hinges',
    fields: {
      name: { stringValue: 'Stainless Steel Hinges' },
      slug: { stringValue: 'stainless-steel-hinges' },
      category: { stringValue: 'Hardware & Industrial' },
      shortDescription: { stringValue: 'Precision door hinges' },
      description: { stringValue: 'Detailed hinge portfolio item' },
      specifications: { arrayValue: { values: [{ stringValue: 'SS 304' }] } },
      variants: { arrayValue: { values: [{ stringValue: '4 inch' }] } },
      images: { arrayValue: { values: [{ stringValue: '/assets/aistudio/test.jpeg' }] } },
      published: { booleanValue: true },
      featured: { booleanValue: true },
      displayOrder: { integerValue: '1' },
    },
  });
  assert.equal(prod.id, 'prod-hinges');
  assert.equal(prod.mainImage, '/assets/aistudio/test.jpeg');
  assert.deepEqual(prod.specifications, ['SS 304']);
  assert.equal(prod.featured, true);
});
