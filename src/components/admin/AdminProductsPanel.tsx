import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  removeCategory,
  removeProduct,
  uploadProductImage,
  upsertCategory,
  upsertProduct,
} from '../../services/firestoreService';
import { ProductCategory, ProductItem } from '../../types/domain';
import { createSafeId, slugify } from '../../utils/validation';
import { SafeImage } from '../SafeImage';

interface AdminProductsPanelProps {
  products: ProductItem[];
  categories: ProductCategory[];
  onRefresh: () => Promise<void>;
}

const DEFAULT_MAIN_CATEGORIES = [
  'Hardware & Industrial',
  'Agricultural & Natural',
  'Food Products',
];

export const AdminProductsPanel: React.FC<AdminProductsPanelProps> = ({
  products,
  categories,
  onRefresh,
}) => {
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [specsText, setSpecsText] = useState('');
  const [featuresText, setFeaturesText] = useState('');
  const [applicationsText, setApplicationsText] = useState('');
  const [variantsText, setVariantsText] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Category modal state
  const [editingCat, setEditingCat] = useState<ProductCategory | null>(null);
  const [isNewCat, setIsNewCat] = useState(false);

  const categorySelectOptions = Array.from(
    new Set([...DEFAULT_MAIN_CATEGORIES, ...categories.map((c) => c.name)])
  );

  const openNewProduct = () => {
    const newId = createSafeId('prod');
    setIsNewProduct(true);
    setEditingProduct({
      id: newId,
      productId: newId,
      name: '',
      slug: '',
      category: categorySelectOptions[0] || 'Hardware & Industrial',
      productType: '',
      shortDescription: '',
      description: '',
      material: '',
      size: '',
      dimensions: '',
      finish: '',
      threadType: '',
      origin: '',
      grade: '',
      processingMethod: '',
      packaging: '',
      shelfLife: '',
      storageConditions: '',
      certifications: '',
      availabilityStatus: '',
      keyFeatures: [],
      applications: [],
      specifications: [],
      variants: [],
      mainImage: '',
      galleryImages: [],
      images: [],
      featured: false,
      published: true,
      displayOrder: products.length + 1,
    });
    setSpecsText('');
    setFeaturesText('');
    setApplicationsText('');
    setVariantsText('');
    setImageUrlInput('');
    setFeedback(null);
  };

  const openEditProduct = (prod: ProductItem) => {
    setIsNewProduct(false);
    const gallery = prod.galleryImages?.length ? prod.galleryImages : prod.images;
    setEditingProduct({
      ...prod,
      mainImage: prod.mainImage || gallery[0] || '',
      galleryImages: gallery,
      images: gallery,
    });
    setSpecsText((prod.specifications || []).join('\n'));
    setFeaturesText((prod.keyFeatures || []).join('\n'));
    setApplicationsText((prod.applications || []).join('\n'));
    setVariantsText((prod.variants || []).join(', '));
    setImageUrlInput('');
    setFeedback(null);
  };

  const handleMultiImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0 || !editingProduct) return;
    setUploadingImage(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const res = await uploadProductImage(file, editingProduct.id);
        uploadedUrls.push(res.url);
      }
      setEditingProduct((prev) => {
        if (!prev) return null;
        const merged = [...prev.galleryImages, ...uploadedUrls].slice(0, 10);
        return {
          ...prev,
          mainImage: prev.mainImage || merged[0] || '',
          galleryImages: merged,
          images: merged,
        };
      });
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    if (!editingProduct || !imageUrlInput.trim()) return;
    const cleanUrl = imageUrlInput.trim();
    const merged = [...editingProduct.galleryImages, cleanUrl].slice(0, 10);
    setEditingProduct({
      ...editingProduct,
      mainImage: editingProduct.mainImage || merged[0] || '',
      galleryImages: merged,
      images: merged,
    });
    setImageUrlInput('');
  };

  const handleSetMainImage = (url: string) => {
    if (!editingProduct) return;
    const reordered = [url, ...editingProduct.galleryImages.filter((u) => u !== url)];
    setEditingProduct({
      ...editingProduct,
      mainImage: url,
      galleryImages: reordered,
      images: reordered,
    });
  };

  const handleRemoveImage = (index: number) => {
    if (!editingProduct) return;
    const filtered = editingProduct.galleryImages.filter((_, idx) => idx !== index);
    setEditingProduct({
      ...editingProduct,
      mainImage: filtered[0] || '',
      galleryImages: filtered,
      images: filtered,
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (editingProduct.name.trim().length < 2) {
      setFeedback('Product name must be at least 2 characters.');
      return;
    }
    if (editingProduct.shortDescription.trim().length < 10) {
      setFeedback('Short description must be at least 10 characters.');
      return;
    }
    if (editingProduct.description.trim().length < 10) {
      setFeedback('Full description must be at least 10 characters.');
      return;
    }

    setSaving(true);
    setFeedback(null);
    try {
      const splitLines = (raw: string) =>
        raw
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 20);

      const nextProd: ProductItem = {
        ...editingProduct,
        slug: slugify(editingProduct.slug || editingProduct.name),
        specifications: splitLines(specsText),
        keyFeatures: splitLines(featuresText),
        applications: splitLines(applicationsText),
        variants: variantsText
          .split(',')
          .map((v) => v.trim())
          .filter(Boolean)
          .slice(0, 20),
      };
      await upsertProduct(nextProd, isNewProduct);
      await onRefresh();
      setEditingProduct(null);
      setFeedback(`Saved "${nextProd.name}" to Firestore.`);
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (prod: ProductItem) => {
    setSaving(true);
    try {
      await upsertProduct({ ...prod, published: !prod.published }, false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeatured = async (prod: ProductItem) => {
    setSaving(true);
    try {
      await upsertProduct({ ...prod, featured: !prod.featured }, false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleReorder = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= products.length) return;
    const current = products[index];
    const swapWith = products[targetIdx];
    setSaving(true);
    try {
      await upsertProduct({ ...current, displayOrder: targetIdx + 1 }, false);
      await upsertProduct({ ...swapWith, displayOrder: index + 1 }, false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    setSaving(true);
    try {
      await removeProduct(id);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat) return;
    setSaving(true);
    try {
      await upsertCategory(
        {
          ...editingCat,
          slug: slugify(editingCat.slug || editingCat.name),
        },
        isNewCat
      );
      await onRefresh();
      setEditingCat(null);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    setSaving(true);
    try {
      await removeCategory(id);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const editingCatLower = (editingProduct?.category || '').toLowerCase();
  const isEditingHardware = editingCatLower.includes('hardware');
  const isEditingFood = editingCatLower.includes('food');
  const isEditingAgri = editingCatLower.includes('agricultural') || editingCatLower.includes('natural');

  return (
    <div className="space-y-8">
      {feedback && (
        <div className="rounded-2xl bg-[#DCE7E5] px-4 py-3 text-xs font-semibold text-[#064B59] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Products Section */}
      <div className="bg-white rounded-3xl p-6 border border-[#064B59]/12">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-[#064B59]">
              Product Portfolio ({products.length})
            </h2>
            <p className="text-xs text-[#26343A]">
              Add, edit, reorder, publish/unpublish, feature, and manage specifications &amp; galleries.
            </p>
          </div>
          <button
            type="button"
            onClick={openNewProduct}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FFC229] text-[#064B59] text-xs font-semibold hover:bg-[#F2B213] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((prod, idx) => (
            <div
              key={prod.id}
              className="rounded-2xl border border-[#064B59]/12 bg-[#F7F1E5]/60 overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] w-full bg-[#F1E8D6] relative">
                <SafeImage
                  src={prod.mainImage || prod.images[0] || ''}
                  alt={prod.name}
                  fallbackTitle={prod.name}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-white/90 text-[11px] font-bold text-[#064B59] tabular-nums">
                  #{prod.displayOrder}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-medium text-[#064B59]/80">
                      {prod.category}
                      {prod.productType ? ` · ${prod.productType}` : ''}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {prod.featured && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFC229] text-[#064B59]">
                          Featured
                        </span>
                      )}
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          prod.published
                            ? 'bg-[#064B59] text-white'
                            : 'bg-[#E6DAC2] text-[#26343A]'
                        }`}
                      >
                        {prod.published ? 'Published' : 'Draft'}
                      </span>
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-[#064B59] mb-1">
                    {prod.name}
                  </h3>
                  <p className="text-xs text-[#26343A] line-clamp-2">
                    {prod.shortDescription}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#064B59]/10 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditProduct(prod)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-[#064B59]/20 text-xs font-semibold text-[#064B59] hover:bg-[#DCE7E5] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTogglePublished(prod)}
                      disabled={saving}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-[#064B59]/20 text-xs font-semibold text-[#064B59] hover:bg-[#FFC229] cursor-pointer"
                    >
                      {prod.published ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Hide</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Publish</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleToggleFeatured(prod)}
                      disabled={saving}
                      aria-label={prod.featured ? `Unfeature ${prod.name}` : `Feature ${prod.name}`}
                      title={prod.featured ? 'Featured on Home' : 'Mark as Featured'}
                      className={`p-1.5 rounded-full cursor-pointer ${
                        prod.featured
                          ? 'bg-[#FFC229] text-[#064B59]'
                          : 'text-[#064B59]/55 hover:text-[#064B59]'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReorder(idx, -1)}
                      disabled={saving || idx === 0}
                      aria-label={`Move ${prod.name} up`}
                      className="p-1.5 rounded-full text-[#064B59]/70 hover:bg-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReorder(idx, 1)}
                      disabled={saving || idx === products.length - 1}
                      aria-label={`Move ${prod.name} down`}
                      className="p-1.5 rounded-full text-[#064B59]/70 hover:bg-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(prod.id)}
                      disabled={saving}
                      aria-label={`Delete ${prod.name}`}
                      className="p-1.5 rounded-full text-[#064B59]/70 hover:text-[#9B2C2C] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Categories Section */}
      <div className="bg-white rounded-3xl p-6 border border-[#064B59]/12">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-xl font-bold text-[#064B59]">
              Product Categories ({categories.length})
            </h2>
            <p className="text-xs text-[#26343A]">
              Manage main product categories displayed in catalogue filters.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsNewCat(true);
              setEditingCat({
                id: createSafeId('cat'),
                name: '',
                slug: '',
                description: '',
                imageUrl: '',
                displayOrder: categories.length + 1,
                active: true,
              });
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#064B59] text-white text-xs font-semibold hover:bg-[#043843] cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#FFC229]" />
            <span>Add Category</span>
          </button>
        </div>

        <div className="divide-y divide-[#064B59]/10">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="py-3.5 flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <p className="font-semibold text-sm text-[#064B59]">
                  {cat.name}{' '}
                  <span className="text-xs font-normal text-[#26343A]/70">
                    ({cat.active ? 'Active' : 'Hidden'})
                  </span>
                </p>
                <p className="text-xs text-[#26343A] max-w-2xl">{cat.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsNewCat(false);
                    setEditingCat({ ...cat });
                  }}
                  className="px-3.5 py-1.5 rounded-full bg-[#F1E8D6] text-[#064B59] text-xs font-semibold hover:bg-[#FFC229] cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat.id)}
                  aria-label={`Delete category ${cat.name}`}
                  className="p-1.5 text-[#064B59]/70 hover:text-[#9B2C2C] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Product Editor Modal */}
      {editingProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit product details"
          className="fixed inset-0 z-50 bg-[#064B59]/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 border border-[#064B59]/15 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#064B59]/10 mb-5">
              <h3 className="text-xl font-bold text-[#064B59]">
                {isNewProduct ? 'Add Product' : `Edit ${editingProduct.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                aria-label="Close product editor"
                className="p-2 rounded-full bg-[#F1E8D6] text-[#064B59] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#064B59] mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, name: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#064B59]/20 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#064B59] mb-1">
                    Category *
                  </label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, category: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#064B59]/20 px-3.5 py-2 text-sm bg-white"
                  >
                    {categorySelectOptions.map((catName) => (
                      <option key={catName} value={catName}>
                        {catName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#064B59] mb-1">
                    Product Type
                  </label>
                  <input
                    type="text"
                    value={editingProduct.productType}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, productType: e.target.value })
                    }
                    placeholder="e.g., Hinges, Spices"
                    className="w-full rounded-xl border border-[#064B59]/20 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#064B59] mb-1">
                  Short Description *
                </label>
                <input
                  type="text"
                  required
                  value={editingProduct.shortDescription}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      shortDescription: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#064B59]/20 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#064B59] mb-1">
                  Full Product Overview *
                </label>
                <textarea
                  rows={3}
                  required
                  value={editingProduct.description}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      description: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-[#064B59]/20 px-3.5 py-2 text-sm"
                />
              </div>

              {/* Category-Specific Editable Specification Fields */}
              <div className="rounded-2xl bg-[#F7F1E5] p-4 space-y-3 border border-[#064B59]/10">
                <p className="text-xs font-bold text-[#064B59]">
                  Verified Specification Fields (leave blank if unconfirmed — blanks stay hidden on public site)
                </p>

                {isEditingHardware && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#064B59] mb-1">
                        Material
                      </label>
                      <input
                        type="text"
                        value={editingProduct.material}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, material: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#064B59]/20 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#064B59] mb-1">
                        Dimensions
                      </label>
                      <input
                        type="text"
                        value={editingProduct.dimensions}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, dimensions: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#064B59]/20 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#064B59] mb-1">
                        Size
                      </label>
                      <input
                        type="text"
                        value={editingProduct.size}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, size: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#064B59]/20 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#064B59] mb-1">
                        Finish
                      </label>
                      <input
                        type="text"
                        value={editingProduct.finish}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, finish: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#064B59]/20 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#064B59] mb-1">
                        Thread Type (where applicable)
                      </label>
                      <input
                        type="text"
                        value={editingProduct.threadType}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, threadType: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#064B59]/20 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                )}

                {(isEditingFood || isEditingAgri) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#064B59] mb-1">
                        Origin
                      </label>
                      <input
                        type="text"
                        value={editingProduct.origin}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, origin: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#064B59]/20 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#064B59] mb-1">
                        Grade
                      </label>
                      <input
                        type="text"
                        value={editingProduct.grade}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, grade: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#064B59]/20 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#064B59] mb-1">
                        Processing Method
                      </label>
                      <input
                        type="text"
                        value={editingProduct.processingMethod}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            processingMethod: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-[#064B59]/20 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#064B59] mb-1">
                        Storage Conditions / Requirements
                      </label>
                      <input
                        type="text"
                        value={editingProduct.storageConditions}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            storageConditions: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-[#064B59]/20 bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    {isEditingFood && (
                      <>
                        <div>
                          <label className="block text-xs font-semibold text-[#064B59] mb-1">
                            Shelf Life
                          </label>
                          <input
                            type="text"
                            value={editingProduct.shelfLife}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, shelfLife: e.target.value })
                            }
                            className="w-full rounded-xl border border-[#064B59]/20 bg-white px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#064B59] mb-1">
                            Verified Food Certifications
                          </label>
                          <input
                            type="text"
                            value={editingProduct.certifications}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                certifications: e.target.value,
                              })
                            }
                            className="w-full rounded-xl border border-[#064B59]/20 bg-white px-3 py-2 text-sm"
                          />
                        </div>
                      </>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#064B59] mb-1">
                      Packaging Details
                    </label>
                    <input
                      type="text"
                      value={editingProduct.packaging}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, packaging: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#064B59]/20 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#064B59] mb-1">
                      Availability Status
                    </label>
                    <input
                      type="text"
                      value={editingProduct.availabilityStatus}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          availabilityStatus: e.target.value,
                        })
                      }
                      placeholder="Leave blank if confirmed per enquiry"
                      className="w-full rounded-xl border border-[#064B59]/20 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#064B59] mb-1">
                    Key Features (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={featuresText}
                    onChange={(e) => setFeaturesText(e.target.value)}
                    className="w-full rounded-xl border border-[#064B59]/20 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#064B59] mb-1">
                    Applications (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={applicationsText}
                    onChange={(e) => setApplicationsText(e.target.value)}
                    className="w-full rounded-xl border border-[#064B59]/20 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#064B59] mb-1">
                    Additional Specifications (one per line)
                  </label>
                  <textarea
                    rows={2}
                    value={specsText}
                    onChange={(e) => setSpecsText(e.target.value)}
                    className="w-full rounded-xl border border-[#064B59]/20 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#064B59] mb-1">
                    Available Variants (comma-separated)
                  </label>
                  <textarea
                    rows={2}
                    value={variantsText}
                    onChange={(e) => setVariantsText(e.target.value)}
                    placeholder="Variant A, Variant B"
                    className="w-full rounded-xl border border-[#064B59]/20 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Multi-Image Upload + Main Image Selector */}
              <div>
                <label className="block text-xs font-semibold text-[#064B59] mb-1.5">
                  Product Gallery Images ({editingProduct.galleryImages.length}/10)
                </label>
                <div className="flex flex-wrap gap-3 mb-3">
                  {editingProduct.galleryImages.map((img, i) => {
                    const isMain = img === editingProduct.mainImage || (i === 0 && !editingProduct.mainImage);
                    return (
                      <div
                        key={`${img}-${i}`}
                        className={`relative w-24 h-20 rounded-xl overflow-hidden border-2 ${
                          isMain ? 'border-[#FFC229]' : 'border-[#064B59]/20'
                        }`}
                      >
                        <SafeImage src={img} alt="Product preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleSetMainImage(img)}
                          className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-[#064B59]/90 text-[10px] font-semibold text-white cursor-pointer"
                        >
                          {isMain ? 'Main' : 'Set Main'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(i)}
                          aria-label="Remove product image"
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#064B59] text-white flex items-center justify-center text-xs cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    );
                  })}

                  <label className="w-28 h-20 rounded-xl border border-dashed border-[#064B59]/35 bg-[#F7F1E5] flex flex-col items-center justify-center text-xs font-semibold text-[#064B59] cursor-pointer hover:bg-[#DCE7E5]">
                    {uploadingImage ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mb-1" />
                        <span>Upload Files</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleMultiImageUpload}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="Or paste an image URL / asset path..."
                    className="flex-1 rounded-xl border border-[#064B59]/20 px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="px-4 py-1.5 rounded-xl bg-[#F1E8D6] text-xs font-semibold text-[#064B59] hover:bg-[#FFC229] cursor-pointer"
                  >
                    Add URL
                  </button>
                </div>
              </div>

              {/* Ordering, Featured, Published toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 items-center">
                <div>
                  <label className="block text-xs font-semibold text-[#064B59] mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={editingProduct.displayOrder}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        displayOrder: Number(e.target.value) || 1,
                      })
                    }
                    className="w-full rounded-xl border border-[#064B59]/20 px-3 py-1.5 text-sm tabular-nums"
                  />
                </div>

                <div className="flex items-center gap-2.5 pt-4">
                  <input
                    id="prod-featured-toggle"
                    type="checkbox"
                    checked={editingProduct.featured}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, featured: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#064B59]"
                  />
                  <label htmlFor="prod-featured-toggle" className="text-sm font-medium text-[#064B59]">
                    Featured product
                  </label>
                </div>

                <div className="flex items-center gap-2.5 pt-4">
                  <input
                    id="prod-published-toggle"
                    type="checkbox"
                    checked={editingProduct.published}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, published: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#064B59]"
                  />
                  <label htmlFor="prod-published-toggle" className="text-sm font-medium text-[#064B59]">
                    Published publicly
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#064B59]/10">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-5 py-2.5 rounded-full border border-[#064B59]/20 text-xs font-semibold text-[#064B59] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#FFC229] text-[#064B59] text-xs font-semibold hover:bg-[#F2B213] cursor-pointer"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Product</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Editor Modal */}
      {editingCat && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit product category"
          className="fixed inset-0 z-50 bg-[#064B59]/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-[#064B59]/15 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#064B59]/10 mb-5">
              <h3 className="text-xl font-bold text-[#064B59]">
                {isNewCat ? 'Add Category' : `Edit ${editingCat.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingCat(null)}
                aria-label="Close category editor"
                className="p-2 rounded-full bg-[#F1E8D6] text-[#064B59] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#064B59] mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={editingCat.name}
                  onChange={(e) => setEditingCat({ ...editingCat, name: e.target.value })}
                  className="w-full rounded-xl border border-[#064B59]/20 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#064B59] mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={editingCat.description}
                  onChange={(e) =>
                    setEditingCat({ ...editingCat, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#064B59]/20 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="flex items-center gap-3">
                <input
                  id="cat-active-toggle"
                  type="checkbox"
                  checked={editingCat.active}
                  onChange={(e) => setEditingCat({ ...editingCat, active: e.target.checked })}
                  className="w-4 h-4 accent-[#064B59]"
                />
                <label htmlFor="cat-active-toggle" className="text-sm font-medium text-[#064B59]">
                  Active in catalogue filters
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#064B59]/10">
                <button
                  type="button"
                  onClick={() => setEditingCat(null)}
                  className="px-5 py-2.5 rounded-full border border-[#064B59]/20 text-xs font-semibold text-[#064B59] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#FFC229] text-[#064B59] text-xs font-semibold hover:bg-[#F2B213] cursor-pointer"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Category</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
