import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_CONTENT,
} from '../data/seedData';
import {
  isAuthorizedAdminEmail,
  isFirebaseConfigured,
} from '../lib/firebaseConfig';
import type { AdminUser } from '../lib/firebaseAuth';
import { ProductCategory, ProductItem, SiteContent } from '../types/domain';
import { normalizeProductRecord } from '../utils/catalog';

interface AppDataContextValue {
  siteContent: SiteContent;
  categories: ProductCategory[];
  products: ProductItem[];
  loadingPublic: boolean;
  user: AdminUser | null;
  authReady: boolean;
  isAdmin: boolean;
  firebaseConfigured: boolean;
  refreshPublicData: () => Promise<void>;
  ensureAdminAuth: () => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

const INITIAL_PRODUCTS = DEFAULT_PRODUCTS.map((p) => normalizeProductRecord(p));

export const AppDataProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [siteContent, setSiteContent] = useState<SiteContent>(
    DEFAULT_SITE_CONTENT
  );
  const [categories, setCategories] =
    useState<ProductCategory[]>(DEFAULT_CATEGORIES);
  const [products, setProducts] = useState<ProductItem[]>(INITIAL_PRODUCTS);
  const [loadingPublic, setLoadingPublic] = useState(true);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const authUnsubRef = useRef<(() => void) | null>(null);
  const authInitStartedRef = useRef(false);

  const refreshPublicData = useCallback(async () => {
    if (!isFirebaseConfigured) {
      setLoadingPublic(false);
      return;
    }
    setLoadingPublic(true);
    try {
      const {
        fetchPublicCategories,
        fetchPublicProducts,
        fetchSiteContent,
      } = await import('../services/firestoreService');

      const [remoteContent, remoteCats, remoteProds] = await Promise.all([
        fetchSiteContent().catch(() => null),
        fetchPublicCategories().catch(() => []),
        fetchPublicProducts().catch(() => []),
      ]);
      if (remoteContent) {
        setSiteContent(remoteContent);
      }
      if (remoteCats.length > 0) {
        const hasNewMainCats = remoteCats.some((c) =>
          [
            'cat-hardware-industrial',
            'cat-agricultural-natural',
            'cat-food-products',
          ].includes(c.id)
        );
        if (hasNewMainCats) {
          setCategories(remoteCats);
        }
      }
      if (remoteProds.length > 0) {
        const normalizedRemote = remoteProds.map((p) =>
          normalizeProductRecord(p)
        );
        const hasUpdatedPortfolio = normalizedRemote.some((p) =>
          [
            'prod-stainless-steel-hinges',
            'prod-cow-dung-cakes',
            'prod-green-cardamom-elaichi',
          ].includes(p.id)
        );
        if (hasUpdatedPortfolio) {
          setProducts(normalizedRemote);
        } else {
          const remoteIds = new Set(normalizedRemote.map((p) => p.id));
          const merged = [
            ...DEFAULT_PRODUCTS.filter((dp) => !remoteIds.has(dp.id)).map((p) =>
              normalizeProductRecord(p)
            ),
            ...normalizedRemote,
          ].sort((a, b) => a.displayOrder - b.displayOrder);
          setProducts(merged);
        }
      }
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoadingPublic(false);
      return;
    }
    let cancelled = false;
    const scheduleFetch = () => {
      if (!cancelled) {
        void refreshPublicData();
      }
    };

    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      const idleId = window.requestIdleCallback(scheduleFetch, { timeout: 400 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback(idleId);
      };
    }

    const timer = setTimeout(scheduleFetch, 50);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [refreshPublicData]);

  const ensureAdminAuth = useCallback(() => {
    if (!isFirebaseConfigured) {
      setAuthReady(true);
      return;
    }
    if (authInitStartedRef.current) return;
    authInitStartedRef.current = true;

    void import('../lib/firebaseAuth').then(({ subscribeAdminAuth }) => {
      authUnsubRef.current = subscribeAdminAuth((currentUser) => {
        setUser(currentUser);
        setAuthReady(true);
      });
    });
  }, []);

  useEffect(() => {
    return () => {
      authUnsubRef.current?.();
      authUnsubRef.current = null;
    };
  }, []);

  const isAdmin = Boolean(
    user && user.emailVerified && isAuthorizedAdminEmail(user.email)
  );

  const signInWithGoogle = useCallback(async () => {
    const { signInAdminWithGoogle } = await import('../lib/firebaseAuth');
    await signInAdminWithGoogle();
  }, []);

  const signOutUser = useCallback(async () => {
    const { signOutAdmin } = await import('../lib/firebaseAuth');
    await signOutAdmin();
  }, []);

  const contextValue = useMemo<AppDataContextValue>(
    () => ({
      siteContent,
      categories,
      products,
      loadingPublic,
      user,
      authReady,
      isAdmin,
      firebaseConfigured: isFirebaseConfigured,
      refreshPublicData,
      ensureAdminAuth,
      signInWithGoogle,
      signOutUser,
    }),
    [
      siteContent,
      categories,
      products,
      loadingPublic,
      user,
      authReady,
      isAdmin,
      refreshPublicData,
      ensureAdminAuth,
      signInWithGoogle,
      signOutUser,
    ]
  );

  return (
    <AppDataContext.Provider value={contextValue}>
      {children}
    </AppDataContext.Provider>
  );
};

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error('useAppData must be used inside AppDataProvider');
  }
  return ctx;
}
