import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Info,
  Package,
  PhoneCall,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import {
  getRelatedProducts,
  getVisibleProductSpecs,
  SPEC_FALLBACK_MESSAGE,
} from '../utils/catalog';
import {
  buildProductSeoDescription,
  buildProductSeoTitle,
} from '../utils/seo';
import { PageMeta } from '../components/PageMeta';
import { ProductCard } from '../components/ProductCard';
import { QuoteModal } from '../components/QuoteModal';
import { SafeImage } from '../components/SafeImage';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { products } = useAppData();

  const product = products.find(
    (p) => (p.slug === slug || p.id === slug) && p.published
  );

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quoteTargetProduct, setQuoteTargetProduct] = useState<string | null>(null);
  const [isHoverZoomed, setIsHoverZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const zoomRectRef = useRef<DOMRect | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);

  const gallery = useMemo(() => {
    if (!product) return [];
    const list = product.galleryImages?.length ? product.galleryImages : product.images;
    if (product.mainImage && !list.includes(product.mainImage)) {
      return [product.mainImage, ...list];
    }
    return list;
  }, [product]);

  useEffect(() => {
    setActiveImageIdx(0);
    setSelectedVariant(product?.variants[0] || '');
    setIsHoverZoomed(false);
    setQuoteTargetProduct(null);
    setLightboxOpen(false);
    setLightboxZoomed(false);
  }, [product]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      } else if (e.key === 'ArrowRight' && gallery.length > 1) {
        setActiveImageIdx((prev) => (prev + 1) % gallery.length);
      } else if (e.key === 'ArrowLeft' && gallery.length > 1) {
        setActiveImageIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxOpen, gallery.length]);

  if (!product) {
    return (
      <div className="bg-[#F1E8D6] min-h-[70vh] flex items-center justify-center p-6">
        <PageMeta
          title="Product Not Found – Pooja Global"
          description="The requested sourcing product was not found in the Pooja Global catalogue."
          noIndex
        />
        <div className="bg-white rounded-3xl p-8 sm:p-10 max-w-md w-full text-center border border-[#064B59]/12">
          <h1 className="text-2xl font-bold text-[#064B59] mb-3">
            Product Not Found
          </h1>
          <p className="text-sm text-[#26343A] mb-6">
            This product listing may have been updated or moved. Browse all products we source below.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FFC229] text-[#064B59] font-semibold text-sm hover:bg-[#F2B213] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Product Catalogue</span>
          </Link>
        </div>
      </div>
    );
  }

  const visibleSpecs = getVisibleProductSpecs(product);
  const relatedProducts = getRelatedProducts(products, product, 3);
  const activeImageSrc = gallery[activeImageIdx] || '';
  const selectedProductLabel = selectedVariant
    ? `${product.name} (${selectedVariant})`
    : product.name;

  const handleImageMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!activeImageSrc) return;
    zoomRectRef.current = e.currentTarget.getBoundingClientRect();
    setIsHoverZoomed(true);
  };

  const handleImageMouseLeave = () => {
    zoomRectRef.current = null;
    setIsHoverZoomed(false);
  };

  const handleImageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isHoverZoomed || !zoomRectRef.current) return;
    const rect = zoomRectRef.current;
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  return (
    <div className="bg-[#F1E8D6] py-10 sm:py-14">
      <PageMeta
        title={buildProductSeoTitle(product)}
        description={buildProductSeoDescription(product)}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#064B59]"
        >
          <Link to="/products" className="inline-flex items-center gap-1.5 hover:underline">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Products We Source</span>
          </Link>
          <span aria-hidden="true">/</span>
          <span>{product.category}</span>
          <span aria-hidden="true">/</span>
          <span className="text-[#26343A] font-semibold">{product.name}</span>
        </nav>

        {/* Primary Two-Column Layout */}
        <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-[#064B59]/12 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* LEFT SIDE: Large Image + Thumbnail Gallery + Zoom */}
            <div className="lg:col-span-6 space-y-4">
              <div
                onMouseEnter={handleImageMouseEnter}
                onMouseLeave={handleImageMouseLeave}
                onMouseMove={handleImageMouseMove}
                className="aspect-[4/3] w-full rounded-3xl overflow-hidden bg-[#F7F1E5] border border-[#064B59]/10 relative group"
              >
                <div
                  className="w-full h-full transition-transform duration-200 ease-out"
                  style={
                    isHoverZoomed && activeImageSrc
                      ? {
                          transform: 'scale(1.65)',
                          transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                        }
                      : undefined
                  }
                >
                  <SafeImage
                    src={activeImageSrc}
                    alt={`${product.name} — view ${activeImageIdx + 1}`}
                    fallbackTitle={product.name}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    sizes="(max-width: 1023px) 92vw, 560px"
                    className="w-full h-full object-cover"
                  />
                </div>

                {activeImageSrc && (
                  <button
                    type="button"
                    onClick={() => {
                      setLightboxZoomed(false);
                      setLightboxOpen(true);
                    }}
                    aria-label={`Zoom image for ${product.name}`}
                    className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/95 text-[#064B59] text-xs font-semibold shadow-sm border border-[#064B59]/15 hover:bg-[#FFC229] transition-colors cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>Zoom Image</span>
                  </button>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="flex flex-wrap gap-3" role="group" aria-label="Product image gallery thumbnails">
                  {gallery.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      aria-label={`View image ${idx + 1} for ${product.name}`}
                      aria-pressed={idx === activeImageIdx}
                      className={`w-20 h-16 rounded-xl overflow-hidden border-2 transition-all cursor-pointer bg-[#F7F1E5] ${
                        idx === activeImageIdx
                          ? 'border-[#FFC229] ring-2 ring-[#064B59]/25'
                          : 'border-[#064B59]/15 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <SafeImage
                        src={img}
                        alt={`${product.name} thumbnail ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT SIDE: Category, Name, Short Description, Key Info, CTAs */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#064B59] mb-2">
                  <span className="rounded-md bg-[#F1E8D6] px-2.5 py-1 uppercase tracking-wider">
                    {product.category}
                  </span>
                  {product.productType && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#26343A]">{product.productType}</span>
                    </>
                  )}
                </div>

                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#064B59] tracking-tight mb-4">
                  {product.name}
                </h1>

                <p className="text-base text-[#26343A] leading-relaxed">
                  {product.shortDescription}
                </p>
              </div>

              {/* Key Product Information (No empty/fabricated fields) */}
              <div className="pt-4 border-t border-[#064B59]/10">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#064B59]/80 mb-3">
                  Key Product Information
                </h2>

                {visibleSpecs.length > 0 || product.availabilityStatus ? (
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {visibleSpecs.slice(0, 4).map((spec) => (
                      <div key={spec.label} className="bg-[#F7F1E5] rounded-2xl p-3.5">
                        <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#064B59]/75 mb-0.5">
                          {spec.label}
                        </dt>
                        <dd className="text-sm font-medium text-[#26343A]">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                    {product.availabilityStatus && (
                      <div className="bg-[#F7F1E5] rounded-2xl p-3.5">
                        <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#064B59]/75 mb-0.5">
                          Sourcing Status
                        </dt>
                        <dd className="text-sm font-medium text-[#26343A]">
                          {product.availabilityStatus}
                        </dd>
                      </div>
                    )}
                  </dl>
                ) : (
                  <div className="bg-[#F7F1E5] rounded-2xl p-4 flex items-start gap-3">
                    <Info className="w-5 h-5 text-[#064B59] shrink-0 mt-0.5" />
                    <p className="text-sm font-medium text-[#064B59]">
                      {SPEC_FALLBACK_MESSAGE}
                    </p>
                  </div>
                )}
              </div>

              {/* Available Variants (if provided) */}
              {product.variants.length > 0 && (
                <div>
                  <h2 className="text-sm font-bold text-[#064B59] mb-2.5">
                    Available Variants
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((variant) => {
                      const active = selectedVariant === variant;
                      return (
                        <button
                          key={variant}
                          type="button"
                          onClick={() => setSelectedVariant(variant)}
                          className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#064B59] text-white'
                              : 'bg-[#F1E8D6] text-[#064B59] hover:bg-[#DCE7E5]'
                          }`}
                        >
                          {variant}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Primary B2B CTAs */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => setQuoteTargetProduct(selectedProductLabel)}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#FFC229] text-[#064B59] font-bold text-sm hover:bg-[#F2B213] transition-colors cursor-pointer"
                >
                  <span>REQUEST A QUOTE</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <Link
                  to={`/enquiries?type=buyer&product=${encodeURIComponent(selectedProductLabel)}`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-[#064B59]/25 text-[#064B59] font-semibold text-sm hover:bg-[#F1E8D6] transition-colors"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Contact for Specifications</span>
                </Link>
              </div>

              <div className="bg-[#DCE7E5]/65 rounded-2xl p-4 flex items-start gap-3">
                <Info className="w-5 h-5 text-[#064B59] shrink-0 mt-0.5" />
                <p className="text-xs text-[#26343A] leading-relaxed">
                  Pooja Global operates strictly as an export-import intermediary connecting international buyers with Indian manufacturers and suppliers. Final specifications, grades, and packaging are confirmed with verified suppliers per enquiry.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Lower Section: Overview, Technical Specs, Applications, Packaging */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Product Overview & Key Features */}
          <div className="lg:col-span-7 bg-white rounded-[28px] p-6 sm:p-8 border border-[#064B59]/12 space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-[#064B59] mb-3">
                Product Overview
              </h2>
              <p className="text-sm sm:text-base text-[#26343A] leading-relaxed">
                {product.description}
              </p>
            </div>

            {product.keyFeatures.length > 0 && (
              <div className="pt-5 border-t border-[#064B59]/10">
                <h3 className="text-lg font-bold text-[#064B59] mb-3">
                  Key Sourcing Highlights
                </h3>
                <ul className="space-y-2.5">
                  {product.keyFeatures.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-[#26343A]">
                      <span className="w-5 h-5 rounded-full bg-[#FFC229] text-[#064B59] flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3 h-3" strokeWidth={2.6} />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {product.applications.length > 0 && (
              <div className="pt-5 border-t border-[#064B59]/10">
                <h3 className="text-lg font-bold text-[#064B59] mb-3">
                  Applications
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {product.applications.map((app, idx) => (
                    <li
                      key={idx}
                      className="rounded-xl bg-[#F7F1E5] px-4 py-2.5 text-sm text-[#26343A] font-medium"
                    >
                      {app}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Technical Specifications & Packaging Information */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-[28px] p-6 sm:p-8 border border-[#064B59]/12">
              <h2 className="text-2xl font-bold text-[#064B59] mb-4">
                Technical Specifications
              </h2>

              {visibleSpecs.length > 0 || product.specifications.length > 0 ? (
                <div className="space-y-4">
                  {visibleSpecs.length > 0 && (
                    <dl className="divide-y divide-[#064B59]/10">
                      {visibleSpecs.map((spec) => (
                        <div
                          key={spec.label}
                          className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm"
                        >
                          <dt className="font-semibold text-[#064B59]">{spec.label}</dt>
                          <dd className="text-[#26343A] sm:text-right">{spec.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  {product.specifications.length > 0 && (
                    <ul className="space-y-2 pt-2">
                      {product.specifications.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-[#26343A]">
                          <span className="w-2 h-2 rounded-full bg-[#FFC229] shrink-0 mt-2" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <div className="bg-[#F7F1E5] rounded-2xl p-5 space-y-3">
                  <p className="text-sm font-semibold text-[#064B59]">
                    {SPEC_FALLBACK_MESSAGE}
                  </p>
                  <p className="text-xs text-[#26343A] leading-relaxed">
                    To ensure complete accuracy across supplier batches, exact material grades, dimensions, origin details, and compliance sheets are shared directly upon buyer enquiry.
                  </p>
                  <button
                    type="button"
                    onClick={() => setQuoteTargetProduct(selectedProductLabel)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#064B59] hover:underline cursor-pointer"
                  >
                    <span>Request Specification Sheet</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div className="bg-white rounded-[28px] p-6 sm:p-8 border border-[#064B59]/12">
              <div className="flex items-center gap-2.5 mb-3">
                <Package className="w-5 h-5 text-[#064B59]" />
                <h2 className="text-xl font-bold text-[#064B59]">
                  Packaging Information
                </h2>
              </div>
              {product.packaging ? (
                <p className="text-sm text-[#26343A] leading-relaxed">
                  {product.packaging}
                </p>
              ) : (
                <p className="text-sm text-[#26343A] leading-relaxed">
                  {SPEC_FALLBACK_MESSAGE} Share your preferred carton, pallet, bulk sack, or retail packaging format in the quotation enquiry form.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="pt-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#064B59] mb-1">
                  MORE IN {product.category}
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#064B59]">
                  Related Products
                </h2>
              </div>
              <Link
                to="/products"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#064B59] hover:underline"
              >
                <span>View Full Catalogue</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProducts.map((rel) => (
                <ProductCard
                  key={rel.id}
                  product={rel}
                  onRequestQuote={(item) => {
                    setQuoteTargetProduct(item.name);
                  }}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Image Zoom Lightbox Modal */}
      {lightboxOpen && activeImageSrc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Zoomed view for ${product.name}`}
          className="fixed inset-0 z-50 bg-[#064B59]/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxOpen(false);
          }}
        >
          <div className="max-w-4xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl border border-[#064B59]/20">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#064B59]/10 bg-[#F7F1E5]">
              <p className="text-sm font-bold text-[#064B59]">
                {product.name}{' '}
                {gallery.length > 1 && (
                  <span className="font-normal text-[#26343A] tabular-nums">
                    ({activeImageIdx + 1} / {gallery.length})
                  </span>
                )}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLightboxZoomed((z) => !z)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#064B59]/20 text-xs font-semibold text-[#064B59] hover:bg-[#FFC229] cursor-pointer"
                >
                  {lightboxZoomed ? (
                    <>
                      <ZoomOut className="w-3.5 h-3.5" />
                      <span>Reset Zoom</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="w-3.5 h-3.5" />
                      <span>Zoom In (2x)</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close zoomed image"
                  className="p-2 rounded-full bg-[#064B59] text-white hover:bg-[#043843] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="relative bg-[#F7F1E5] max-h-[75vh] overflow-auto flex items-center justify-center p-4">
              <img
                src={activeImageSrc}
                alt={`${product.name} enlarged view`}
                referrerPolicy="no-referrer"
                onClick={() => setLightboxZoomed((z) => !z)}
                className={`max-h-[68vh] w-auto object-contain rounded-2xl transition-transform duration-200 cursor-zoom-in ${
                  lightboxZoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
                }`}
              />

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous product image"
                    onClick={() =>
                      setActiveImageIdx((prev) => (prev - 1 + gallery.length) % gallery.length)
                    }
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 text-[#064B59] shadow-md flex items-center justify-center hover:bg-[#FFC229] cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next product image"
                    onClick={() =>
                      setActiveImageIdx((prev) => (prev + 1) % gallery.length)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 text-[#064B59] shadow-md flex items-center justify-center hover:bg-[#FFC229] cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Request a Quote Modal */}
      <QuoteModal
        isOpen={Boolean(quoteTargetProduct)}
        productName={quoteTargetProduct || selectedProductLabel}
        onClose={() => setQuoteTargetProduct(null)}
      />
    </div>
  );
};
