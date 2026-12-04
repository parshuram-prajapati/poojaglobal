export interface OptimizedImageVariant {
  width: number;
  url: string;
}

export interface OptimizedImageMeta {
  width: number;
  height: number;
  variants: OptimizedImageVariant[];
}

const OPTIMIZED_IMAGE_MAP: Record<string, OptimizedImageMeta> = {
  '/src/assets/images/hero_global_trade_1796217596811.jpg': {
    width: 1376,
    height: 768,
    variants: [
      { width: 480, url: '/assets/optimized/hero-global-trade-480.webp' },
      { width: 800, url: '/assets/optimized/hero-global-trade-800.webp' },
      { width: 1376, url: '/assets/optimized/hero-global-trade-1376.webp' },
    ],
  },
  '/src/assets/images/product_nuts_bolts_1796217597702.jpg': {
    width: 1200,
    height: 896,
    variants: [
      { width: 480, url: '/assets/optimized/product-nuts-bolts-480.webp' },
      { width: 800, url: '/assets/optimized/product-nuts-bolts-800.webp' },
    ],
  },
  '/assets/aistudio/WhatsApp_Image_2026-12-02_at_9.33.26_PM_50f6692c.jpeg': {
    width: 1280,
    height: 853,
    variants: [
      { width: 480, url: '/assets/optimized/hinge-and-anchors-480.webp' },
      { width: 800, url: '/assets/optimized/hinge-and-anchors-800.webp' },
    ],
  },
  '/assets/aistudio/WhatsApp_Image_2026-12-02_at_9.33.27_PM__1__a07f1bf7.jpeg': {
    width: 1280,
    height: 960,
    variants: [
      { width: 480, url: '/assets/optimized/cow-dung-cakes-480.webp' },
      { width: 800, url: '/assets/optimized/cow-dung-cakes-800.webp' },
    ],
  },
  '/assets/aistudio/WhatsApp_Image_2026-12-02_at_9.33.27_PM_695f15fc.jpeg': {
    width: 1280,
    height: 960,
    variants: [
      { width: 480, url: '/assets/optimized/anchor-bolts-480.webp' },
      { width: 800, url: '/assets/optimized/anchor-bolts-800.webp' },
    ],
  },
  '/assets/aistudio/WhatsApp_Image_2026-12-02_at_9.33.28_PM_33aa7d1b.jpeg': {
    width: 1280,
    height: 853,
    variants: [
      { width: 480, url: '/assets/optimized/indian-jaggery-480.webp' },
      { width: 800, url: '/assets/optimized/indian-jaggery-800.webp' },
    ],
  },
  '/assets/aistudio/WhatsApp_Image_2026-12-02_at_9.33.29_PM__1__fa17d87d.jpeg': {
    width: 1280,
    height: 853,
    variants: [
      { width: 480, url: '/assets/optimized/green-cardamom-480.webp' },
      { width: 800, url: '/assets/optimized/green-cardamom-800.webp' },
    ],
  },
  '/assets/aistudio/WhatsApp_Image_2026-12-02_at_9.33.29_PM_15ce9f5b.jpeg': {
    width: 1280,
    height: 853,
    variants: [
      { width: 480, url: '/assets/optimized/pure-ghee-480.webp' },
      { width: 800, url: '/assets/optimized/pure-ghee-800.webp' },
    ],
  },
  '/assets/aistudio/WhatsApp_Image_2026-12-02_at_9.33.30_PM_78a2a4f0.jpeg': {
    width: 1280,
    height: 853,
    variants: [
      { width: 480, url: '/assets/optimized/vanilla-beans-480.webp' },
      { width: 800, url: '/assets/optimized/vanilla-beans-800.webp' },
    ],
  },
  '/assets/aistudio/WhatsApp_Image_2026-12-02_at_9.33.30_PM__1__3d833991.jpeg': {
    width: 1000,
    height: 1000,
    variants: [
      { width: 480, url: '/assets/optimized/ss-butt-hinge-480.webp' },
      { width: 800, url: '/assets/optimized/ss-butt-hinge-800.webp' },
    ],
  },
  '/assets/aistudio/WhatsApp_Image_2026-12-02_at_9.33.31_PM__1__e46ee149.jpeg': {
    width: 554,
    height: 554,
    variants: [
      { width: 480, url: '/assets/optimized/metal-hinge-flat-480.webp' },
      { width: 554, url: '/assets/optimized/metal-hinge-flat-554.webp' },
    ],
  },
  '/assets/aistudio/WhatsApp_Image_2026-12-02_at_9.33.31_PM_231f2219.jpeg': {
    width: 554,
    height: 554,
    variants: [
      { width: 480, url: '/assets/optimized/metal-hinge-angled-480.webp' },
      { width: 554, url: '/assets/optimized/metal-hinge-angled-554.webp' },
    ],
  },
  '/assets/aistudio/WhatsApp_Image_2026-12-02_at_9.33.32_PM_678fbb5d.jpeg': {
    width: 554,
    height: 554,
    variants: [
      { width: 480, url: '/assets/optimized/metal-hinge-dark-480.webp' },
      { width: 554, url: '/assets/optimized/metal-hinge-dark-554.webp' },
    ],
  },
};

export function getOptimizedImageMeta(src?: string): OptimizedImageMeta | null {
  if (!src) return null;
  return OPTIMIZED_IMAGE_MAP[src.trim()] ?? null;
}

export function buildWebpSrcSet(meta: OptimizedImageMeta): string {
  return meta.variants.map((variant) => `${variant.url} ${variant.width}w`).join(', ');
}
