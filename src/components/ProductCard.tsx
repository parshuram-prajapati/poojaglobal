import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Images } from 'lucide-react';
import { ProductItem } from '../types/domain';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: ProductItem;
  onRequestQuote?: (product: ProductItem) => void;
}

export const ProductCard: React.FC<ProductCardProps> = React.memo(({
  product,
  onRequestQuote,
}) => {
  const images = product.galleryImages?.length
    ? product.galleryImages
    : product.images;
  const coverImage = product.mainImage || images[0] || '';

  return (
    <article className="group bg-white rounded-3xl border border-[#064B59]/12 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden">
      <Link
        to={`/products/${product.slug}`}
        className="block aspect-[4/3] w-full bg-[#F7F1E5] overflow-hidden relative"
      >
        <SafeImage
          src={coverImage}
          alt={`${product.name} — Pooja Global product sourcing portfolio`}
          fallbackTitle={product.name}
          loading="lazy"
          decoding="async"
          sizes="(max-width: 767px) 92vw, (max-width: 1023px) 46vw, 390px"
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
        />
        {images.length > 1 && (
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-[#064B59]/90 px-2.5 py-1 text-[11px] font-semibold text-white">
            <Images className="w-3.5 h-3.5 text-[#FFC229]" />
            <span className="tabular-nums">{images.length} photos</span>
          </span>
        )}
      </Link>

      <div className="p-6 flex flex-col flex-1 justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#064B59]/80 mb-2">
            <span className="inline-block rounded-md bg-[#F1E8D6] px-2.5 py-0.5 font-semibold text-[#064B59]">
              {product.category}
            </span>
            {product.productType && (
              <>
                <span aria-hidden="true">·</span>
                <span>{product.productType}</span>
              </>
            )}
          </div>

          <h3 className="text-xl font-bold text-[#064B59] mb-2 leading-snug">
            <Link
              to={`/products/${product.slug}`}
              className="hover:text-[#043843] transition-colors"
            >
              {product.name}
            </Link>
          </h3>

          <p className="text-sm text-[#26343A] leading-relaxed line-clamp-3">
            {product.shortDescription}
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-[#064B59]/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <Link
            to={`/products/${product.slug}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full border border-[#064B59]/25 text-[#064B59] text-xs font-semibold hover:bg-[#DCE7E5]/50 transition-colors whitespace-nowrap"
          >
            <span>View Product Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          {onRequestQuote ? (
            <button
              type="button"
              onClick={() => onRequestQuote(product)}
              className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-full bg-[#FFC229] text-[#064B59] text-xs font-semibold hover:bg-[#F2B213] transition-colors whitespace-nowrap cursor-pointer"
            >
              Request a Quote
            </button>
          ) : (
            <Link
              to={`/enquiries?type=buyer&product=${encodeURIComponent(product.name)}`}
              className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-full bg-[#FFC229] text-[#064B59] text-xs font-semibold hover:bg-[#F2B213] transition-colors whitespace-nowrap"
            >
              Request a Quote
            </Link>
          )}
        </div>
      </div>
    </article>
  );
});

ProductCard.displayName = 'ProductCard';
