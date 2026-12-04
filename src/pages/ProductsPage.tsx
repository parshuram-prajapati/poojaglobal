import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Info, RotateCcw, Search, X } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { ProductItem } from '../types/domain';
import { filterProducts } from '../utils/catalog';
import { PageMeta } from '../components/PageMeta';
import { ProductCard } from '../components/ProductCard';
import { QuoteModal } from '../components/QuoteModal';

const MAIN_CATEGORY_TABS = [
  'All Products',
  'Hardware & Industrial',
  'Agricultural & Natural',
  'Food Products',
];

export const ProductsPage: React.FC = () => {
  const { products, categories } = useAppData();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Products');
  const [selectedType, setSelectedType] = useState('All Types');
  const [quoteProduct, setQuoteProduct] = useState<ProductItem | null>(null);

  const categoryOptions = useMemo(() => {
    const activeNames = categories
      .filter((c) => c.active)
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((c) => c.name);
    const merged = [...MAIN_CATEGORY_TABS, ...activeNames];
    return Array.from(new Set(merged));
  }, [categories]);

  const productTypeOptions = useMemo(() => {
    const publishedProducts = products.filter((p) => p.published);
    const scoped =
      selectedCategory === 'All Products'
        ? publishedProducts
        : publishedProducts.filter(
            (p) => p.category.toLowerCase() === selectedCategory.toLowerCase()
          );
    const types = scoped
      .map((p) => p.productType)
      .filter((t): t is string => Boolean(t && t.trim()));
    return ['All Types', ...Array.from(new Set(types))];
  }, [products, selectedCategory]);

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setSelectedType('All Types');
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All Products');
    setSelectedType('All Types');
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'All Products' ||
    selectedType !== 'All Types';

  const publishedTotal = useMemo(
    () => products.filter((p) => p.published).length,
    [products]
  );

  const filteredProducts = useMemo(
    () =>
      filterProducts(
        products,
        searchQuery,
        selectedCategory,
        true,
        selectedType
      ),
    [products, searchQuery, selectedCategory, selectedType]
  );

  return (
    <div className="bg-[#F1E8D6] min-h-[80vh]">
      <PageMeta
        title="Products We Source | Hardware, Agricultural & Food Portfolio – Pooja Global"
        description="Browse Pooja Global’s B2B sourcing portfolio featuring stainless steel hinges, anchor bolts, fasteners, cow dung cakes, jaggery, cardamom, ghee, and vanilla."
      />

      <section className="dotted-sand-bg py-14 sm:py-16 border-b border-[#064B59]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#064B59] mb-2">
              PRODUCTS WE SOURCE · PRODUCT SOURCING NETWORK
            </p>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#064B59] tracking-tight mb-4 text-balance">
              International Product Sourcing Portfolio.
            </h1>
            <p className="text-base sm:text-lg text-[#26343A] leading-relaxed mb-6">
              Explore hardware &amp; industrial components, natural agricultural goods, and Indian food commodities coordinated for global buyers through our Indian supplier network.
            </p>
            <div className="bg-white/90 rounded-2xl p-4 border border-[#064B59]/15 flex items-start gap-3">
              <Info className="w-5 h-5 text-[#064B59] shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm text-[#26343A] leading-relaxed">
                <strong className="text-[#064B59]">Trade Intermediary Notice:</strong> Pooja Global connects international buyers with suitable Indian manufacturers and suppliers. All grades, technical dimensions, packaging formats, and availability are confirmed directly per quotation enquiry.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Search & Multi-Filter Toolbar */}
          <div className="bg-white rounded-3xl p-4 sm:p-6 border border-[#064B59]/12 shadow-xs mb-10 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* Search Input */}
              <div className="relative flex-1 max-w-lg">
                <Search className="w-4 h-4 text-[#064B59]/60 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <label htmlFor="product-search" className="sr-only">
                  Search products by name or keyword
                </label>
                <input
                  id="product-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products (e.g., Hinges, Anchor Bolts, Jaggery, Cardamom)..."
                  className="w-full rounded-full border border-[#064B59]/20 bg-[#F7F1E5] pl-11 pr-10 py-2.5 text-sm text-[#26343A] placeholder:text-[#26343A]/50 focus:bg-white focus:border-[#064B59] focus:outline-none focus:ring-2 focus:ring-[#FFC229]/60"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search query"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#064B59]/70 hover:text-[#064B59] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Product Type Filter + Product Count + Clear All */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="product-type-filter"
                    className="text-xs font-semibold text-[#064B59] whitespace-nowrap"
                  >
                    Product Type:
                  </label>
                  <select
                    id="product-type-filter"
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="rounded-full border border-[#064B59]/20 bg-[#F7F1E5] px-4 py-2 text-xs font-semibold text-[#064B59] focus:border-[#064B59] focus:outline-none focus:ring-2 focus:ring-[#FFC229]/60"
                  >
                    {productTypeOptions.map((typeOpt) => (
                      <option key={typeOpt} value={typeOpt}>
                        {typeOpt}
                      </option>
                    ))}
                  </select>
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F1E8D6] text-[#064B59] text-xs font-semibold hover:bg-[#FFC229] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Clear All Filters</span>
                  </button>
                )}

                <p className="text-xs font-semibold text-[#064B59] tabular-nums ml-auto lg:ml-2">
                  Showing {filteredProducts.length} of {publishedTotal} products
                </p>
              </div>
            </div>

            {/* Category Filter Tabs */}
            <div
              role="group"
              aria-label="Filter products by category"
              className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#064B59]/10"
            >
              {categoryOptions.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#064B59] text-white'
                        : 'bg-[#F1E8D6] text-[#064B59] hover:bg-[#DCE7E5]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Product Grid or Empty State */}
          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-[#064B59]/12">
              <h2 className="text-xl font-bold text-[#064B59] mb-2">
                No matching products found in our catalogue
              </h2>
              <p className="text-sm text-[#26343A] mb-6 max-w-md mx-auto">
                Try adjusting your search or clearing active filters, or send an international buyer enquiry with the exact product you want to source from India.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="px-5 py-2.5 rounded-full border border-[#064B59]/25 text-[#064B59] text-sm font-semibold hover:bg-[#F1E8D6] transition-colors cursor-pointer"
                >
                  Clear All Filters
                </button>
                <Link
                  to="/enquiries?type=buyer"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#FFC229] text-[#064B59] text-sm font-semibold hover:bg-[#F2B213] transition-colors"
                >
                  <span>Request Product Quotation</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onRequestQuote={(item) => setQuoteProduct(item)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <QuoteModal
        isOpen={Boolean(quoteProduct)}
        productName={quoteProduct?.name || ''}
        onClose={() => setQuoteProduct(null)}
      />
    </div>
  );
};
