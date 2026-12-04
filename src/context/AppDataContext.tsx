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
  refreshPublicData: (force?: boolean) => Promise<void>;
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
  const [loadingPublic, setLoadingPublic] = useState(false);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const authUnsubRef = useRef<(() => void) | null>(null);
  const authInitStartedRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const refreshPublicData = useCallback(async (force = false) => {
    if (!isFirebaseConfigured) {
      if (mountedRef.current) setLoadingPublic(false);
      return;
    }
    if (mountedRef.current) setLoadingPublic(true);
    try {
      const { fetchPublicCatalogViaRest } = await import('../utils/firestoreRest');
      const {
        siteContent: remoteContent,
        categories: remoteCats,
        products: remoteProds,
      } = await fetchPublicCatalogViaRest({ force });

      if (!mountedRef.current) return;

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
      if (mountedRef.current) {
        setLoadingPublic(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      return;
    }
    let cancelled = false;
    let idleId: number | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const triggerRefresh = () => {
      if (cancelled) return;
      if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
        idleId = window.requestIdleCallback(
          () => {
            if (!cancelled) void refreshPublicData(false);
          },
          { timeout: 1500 }
        );
      } else {
        timerId = setTimeout(() => {
          if (!cancelled) void refreshPublicData(false);
        }, 120);
      }
    };

    const scheduleAfterLoad = () => {
      timerId = setTimeout(triggerRefresh, 300);
    };

    if (typeof document !== 'undefined' && document.readyState === 'complete') {
      scheduleAfterLoad();
    } else if (typeof window !== 'undefined') {
      window.addEventListener('load', scheduleAfterLoad, { once: true });
    }

    return () => {
      cancelled = true;
      if (typeof window !== 'undefined') {
        window.removeEventListener('load', scheduleAfterLoad);
        if (idleId !== null && 'cancelIdleCallback' in window) {
          window.cancelIdleCallback(idleId);
        }
      }
      if (timerId !== null) {
        clearTimeout(timerId);
      }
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
