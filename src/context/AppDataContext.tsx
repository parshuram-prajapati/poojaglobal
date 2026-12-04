import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_SITE_CONTENT,
} from '../data/seedData';
import {
  auth,
  googleProvider,
  isAuthorizedAdminEmail,
  isFirebaseConfigured,
} from '../lib/firebase';
import {
  fetchPublicCategories,
  fetchPublicProducts,
  fetchSiteContent,
} from '../services/firestoreService';
import { ProductCategory, ProductItem, SiteContent } from '../types/domain';
import { normalizeProductRecord } from '../utils/catalog';

interface AppDataContextValue {
  siteContent: SiteContent;
  categories: ProductCategory[];
  products: ProductItem[];
  loadingPublic: boolean;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  firebaseConfigured: boolean;
  refreshPublicData: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

export const AppDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [categories, setCategories] = useState<ProductCategory[]>(DEFAULT_CATEGORIES);
  const [products, setProducts] = useState<ProductItem[]>(
    DEFAULT_PRODUCTS.map((p) => normalizeProductRecord(p))
  );
  const [loadingPublic, setLoadingPublic] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const refreshPublicData = useCallback(async () => {
    setLoadingPublic(true);
    try {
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
          ['cat-hardware-industrial', 'cat-agricultural-natural', 'cat-food-products'].includes(c.id)
        );
        if (hasNewMainCats) {
          setCategories(remoteCats);
        }
      }
      if (remoteProds.length > 0) {
        const normalizedRemote = remoteProds.map((p) => normalizeProductRecord(p));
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
          // If Firestore still has only earlier seed items, append new default portfolio items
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
    refreshPublicData();
  }, [refreshPublicData]);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthReady(true);
      return;
    }
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const isAdmin = Boolean(
    user && user.emailVerified && isAuthorizedAdminEmail(user.email)
  );

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  return (
    <AppDataContext.Provider
      value={{
        siteContent,
        categories,
        products,
        loadingPublic,
        user,
        authReady,
        isAdmin,
        firebaseConfigured: isFirebaseConfigured,
        refreshPublicData,
        signInWithGoogle,
        signOutUser,
      }}
    >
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
