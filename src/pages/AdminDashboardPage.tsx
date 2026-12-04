import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Database,
  FileEdit,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Package,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import {
  fetchAllCategories,
  fetchAllEnquiries,
  fetchAllProducts,
  seedDefaultCatalogToFirestore,
} from '../services/firestoreService';
import { ProductCategory, ProductItem, TradeEnquiry } from '../types/domain';
import { PageMeta } from '../components/PageMeta';
import {
  AdminEnquiriesPanel,
  statusBadgeClass,
} from '../components/admin/AdminEnquiriesPanel';
import { AdminProductsPanel } from '../components/admin/AdminProductsPanel';
import { AdminContentPanel } from '../components/admin/AdminContentPanel';

type AdminTab = 'overview' | 'enquiries' | 'products' | 'content';

export const AdminDashboardPage: React.FC = () => {
  const {
    user,
    authReady,
    isAdmin,
    firebaseConfigured,
    siteContent,
    products: publicProducts,
    categories: publicCategories,
    ensureAdminAuth,
    signInWithGoogle,
    signOutUser,
    refreshPublicData,
  } = useAppData();

  useEffect(() => {
    ensureAdminAuth();
  }, [ensureAdminAuth]);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [enquiries, setEnquiries] = useState<TradeEnquiry[]>([]);
  const [allProducts, setAllProducts] = useState<ProductItem[]>(publicProducts);
  const [allCategories, setAllCategories] =
    useState<ProductCategory[]>(publicCategories);
  const [loadingAdminData, setLoadingAdminData] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingAdminData(true);
    try {
      const [enqs, prods, cats] = await Promise.all([
        fetchAllEnquiries().catch(() => []),
        fetchAllProducts().catch(() => []),
        fetchAllCategories().catch(() => []),
      ]);
      setEnquiries(enqs);
      if (prods.length > 0) setAllProducts(prods);
      if (cats.length > 0) setAllCategories(cats);
      await refreshPublicData(true);
    } finally {
      setLoadingAdminData(false);
    }
  }, [isAdmin, refreshPublicData]);

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin, loadAdminData]);

  const handleSeedDatabase = async () => {
    setSeeding(true);
    try {
      await seedDefaultCatalogToFirestore();
      await loadAdminData();
    } finally {
      setSeeding(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to sign in with Google.'
      );
    }
  };

  const stats = useMemo(() => {
    const buyerCount = enquiries.filter((e) => e.type === 'buyer').length;
    const supplierCount = enquiries.filter((e) => e.type === 'supplier').length;
    const contactCount = enquiries.filter((e) => e.type === 'contact').length;
    const newCount = enquiries.filter((e) => e.status === 'new').length;
    const inReviewCount = enquiries.filter((e) => e.status === 'in_review').length;
    const connectedCount = enquiries.filter((e) => e.status === 'connected').length;
    const closedCount = enquiries.filter((e) => e.status === 'closed').length;
    return {
      total: enquiries.length,
      buyerCount,
      supplierCount,
      contactCount,
      newCount,
      inReviewCount,
      connectedCount,
      closedCount,
    };
  }, [enquiries]);

  if (!authReady) {
    return (
      <div className="min-h-[75vh] bg-[#F1E8D6] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-[#064B59] font-semibold">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Verifying session...</span>
        </div>
      </div>
    );
  }

  if (!firebaseConfigured) {
    return (
      <div className="min-h-[75vh] bg-[#F1E8D6] flex items-center justify-center p-6">
        <PageMeta
          title="Admin Setup Required – Pooja Global"
          description="Firebase configuration guide for Pooja Global Admin Dashboard."
          noIndex
        />
        <div className="max-w-lg w-full bg-white rounded-3xl p-8 border border-[#064B59]/15">
          <h1 className="text-2xl font-bold text-[#064B59] mb-3">
            Firebase Setup Required
          </h1>
          <p className="text-sm text-[#26343A] leading-relaxed">
            Firebase credentials are not configured in this environment. Complete Firebase provisioning with Authentication and Firestore enabled to use the Admin Dashboard.
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[75vh] bg-[#F1E8D6] flex items-center justify-center p-6">
        <PageMeta
          title="Admin Sign In – Pooja Global"
          description="Protected administrator portal for Pooja Global."
          noIndex
        />
        <div className="max-w-md w-full bg-white rounded-[32px] p-8 sm:p-10 border border-[#064B59]/12 shadow-sm text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#064B59] text-[#FFC229] flex items-center justify-center mx-auto mb-5">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#064B59] mb-2">
            Pooja Global Admin Portal
          </h1>
          <p className="text-sm text-[#26343A] leading-relaxed mb-6">
            Sign in with your authorized Google administrator account to manage enquiries, product categories, and website content.
          </p>

          {authError && (
            <div role="alert" className="mb-4 rounded-2xl bg-[#FFF4D4] p-3 text-xs text-[#064B59] font-medium">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#FFC229] text-[#064B59] font-semibold text-sm hover:bg-[#F2B213] transition-colors cursor-pointer"
          >
            <span>Sign in with Google</span>
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[75vh] bg-[#F1E8D6] flex items-center justify-center p-6">
        <PageMeta
          title="Access Restricted – Pooja Global Admin"
          description="Administrator access verification for Pooja Global."
          noIndex
        />
        <div className="max-w-md w-full bg-white rounded-[32px] p-8 border border-[#064B59]/15 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#FFF4D4] text-[#064B59] flex items-center justify-center mx-auto mb-5">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-[#064B59] mb-2">
            Administrator Access Required
          </h1>
          <p className="text-sm text-[#26343A] leading-relaxed mb-6">
            Signed in as <strong>{user.email}</strong>, which is not authorized for admin access. Please sign in with an authorized Pooja Global administrator account.
          </p>
          <button
            type="button"
            onClick={signOutUser}
            className="px-6 py-3 rounded-full bg-[#064B59] text-white text-sm font-semibold hover:bg-[#043843] cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F1E8D6] min-h-[85vh] py-10">
      <PageMeta
        title="Admin Dashboard – Pooja Global"
        description="Manage enquiries, hardware product categories, and corporate website content."
        noIndex
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Admin Header */}
        <div className="bg-white rounded-3xl p-6 border border-[#064B59]/12 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#064B59]/75">
              ADMINISTRATION PORTAL
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#064B59]">
              Pooja Global Management Console
            </h1>
            <p className="text-xs text-[#26343A] mt-0.5">
              Signed in as {user.email}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSeedDatabase}
              disabled={seeding}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#F1E8D6] text-[#064B59] text-xs font-semibold hover:bg-[#DCE7E5] cursor-pointer disabled:opacity-60"
            >
              {seeding ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Database className="w-3.5 h-3.5" />
              )}
              <span>Sync Default Catalog to Firestore</span>
            </button>

            <button
              type="button"
              onClick={signOutUser}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#064B59] text-white text-xs font-semibold hover:bg-[#043843] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-[#FFC229]" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Admin dashboard sections"
          className="flex flex-wrap gap-2 bg-white/80 p-1.5 rounded-2xl border border-[#064B59]/12 w-fit"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'overview'}
            onClick={() => setActiveTab('overview')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-[#064B59] text-white'
                : 'text-[#064B59] hover:bg-[#F1E8D6]'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Overview</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'enquiries'}
            onClick={() => setActiveTab('enquiries')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'enquiries'
                ? 'bg-[#064B59] text-white'
                : 'text-[#064B59] hover:bg-[#F1E8D6]'
            }`}
          >
            <Inbox className="w-4 h-4" />
            <span>Enquiries ({enquiries.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'products'}
            onClick={() => setActiveTab('products')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'products'
                ? 'bg-[#064B59] text-white'
                : 'text-[#064B59] hover:bg-[#F1E8D6]'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Products &amp; Categories</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'content'}
            onClick={() => setActiveTab('content')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'content'
                ? 'bg-[#064B59] text-white'
                : 'text-[#064B59] hover:bg-[#F1E8D6]'
            }`}
          >
            <FileEdit className="w-4 h-4" />
            <span>Website Content</span>
          </button>
        </div>

        {/* Active Panel */}
        {loadingAdminData && activeTab === 'overview' ? (
          <div className="bg-white rounded-3xl p-10 text-center text-sm text-[#064B59]">
            Loading dashboard records...
          </div>
        ) : (
          <>
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Summary KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  <div className="bg-white rounded-3xl p-6 border border-[#064B59]/12">
                    <p className="text-xs font-semibold text-[#064B59]/75 mb-1">
                      Total Enquiries
                    </p>
                    <p className="text-3xl font-extrabold text-[#064B59] tabular-nums">
                      {stats.total}
                    </p>
                  </div>
                  <div className="bg-white rounded-3xl p-6 border border-[#064B59]/12">
                    <p className="text-xs font-semibold text-[#064B59]/75 mb-1">
                      Buyer Enquiries
                    </p>
                    <p className="text-3xl font-extrabold text-[#064B59] tabular-nums">
                      {stats.buyerCount}
                    </p>
                  </div>
                  <div className="bg-white rounded-3xl p-6 border border-[#064B59]/12">
                    <p className="text-xs font-semibold text-[#064B59]/75 mb-1">
                      Supplier Enquiries
                    </p>
                    <p className="text-3xl font-extrabold text-[#064B59] tabular-nums">
                      {stats.supplierCount}
                    </p>
                  </div>
                  <div className="bg-white rounded-3xl p-6 border border-[#064B59]/12">
                    <p className="text-xs font-semibold text-[#064B59]/75 mb-1">
                      Active Catalogue Entries
                    </p>
                    <p className="text-3xl font-extrabold text-[#064B59] tabular-nums">
                      {allProducts.filter((p) => p.published).length}
                    </p>
                  </div>
                </div>

                {/* Status Overview + Recent Submissions */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-[#064B59]/12">
                    <h2 className="text-lg font-bold text-[#064B59] mb-4">
                      Enquiry Status Overview
                    </h2>
                    <div className="space-y-3 text-sm">
                      <div className="flex items-center justify-between py-2 border-b border-[#064B59]/10">
                        <span className="font-medium text-[#26343A]">New</span>
                        <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-[#FFC229] text-[#064B59] tabular-nums">
                          {stats.newCount}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-2 border-b border-[#064B59]/10">
                        <span className="font-medium text-[#26343A]">In Review</span>
                        <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-[#DCE7E5] text-[#064B59] tabular-nums">
                          {stats.inReviewCount}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-2 border-b border-[#064B59]/10">
                        <span className="font-medium text-[#26343A]">Connected</span>
                        <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-[#064B59] text-white tabular-nums">
                          {stats.connectedCount}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-2">
                        <span className="font-medium text-[#26343A]">Closed</span>
                        <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-[#E6DAC2] text-[#26343A] tabular-nums">
                          {stats.closedCount}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-[#064B59]/12">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-bold text-[#064B59]">
                        Recent Submissions
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('enquiries')}
                        className="text-xs font-semibold text-[#064B59] hover:underline cursor-pointer"
                      >
                        View All Enquiries
                      </button>
                    </div>

                    {enquiries.length === 0 ? (
                      <p className="text-sm text-[#26343A] py-6">
                        No enquiry submissions recorded yet. Submissions from the public Buyer, Supplier, and Contact forms appear here automatically.
                      </p>
                    ) : (
                      <div className="divide-y divide-[#064B59]/10">
                        {enquiries.slice(0, 5).map((item) => (
                          <div
                            key={item.id}
                            className="py-3 flex flex-wrap items-center justify-between gap-3"
                          >
                            <div>
                              <p className="text-sm font-semibold text-[#064B59]">
                                {item.contactName}{' '}
                                <span className="text-xs font-normal text-[#26343A]/75">
                                  ({item.type})
                                </span>
                              </p>
                              <p className="text-xs text-[#26343A]">
                                {item.productOrCategory || item.companyName || item.email}
                              </p>
                            </div>
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${statusBadgeClass(
                                item.status
                              )}`}
                            >
                              {item.status.replace('_', ' ')}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'enquiries' && (
              <AdminEnquiriesPanel enquiries={enquiries} onRefresh={loadAdminData} />
            )}

            {activeTab === 'products' && (
              <AdminProductsPanel
                products={allProducts}
                categories={allCategories}
                onRefresh={loadAdminData}
              />
            )}

            {activeTab === 'content' && (
              <AdminContentPanel
                initialContent={siteContent}
                onSaved={loadAdminData}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};
