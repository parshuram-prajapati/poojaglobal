import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Loader2,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  removeEnquiry,
  updateEnquiryWorkflow,
} from '../../services/firestoreService';
import { EnquiryStatus, TradeEnquiry } from '../../types/domain';
import { filterEnquiries } from '../../utils/catalog';

interface AdminEnquiriesPanelProps {
  enquiries: TradeEnquiry[];
  onRefresh: () => Promise<void>;
}

const STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: 'New',
  in_review: 'In Review',
  connected: 'Connected',
  closed: 'Closed',
};

export const statusBadgeClass = (status: EnquiryStatus): string => {
  switch (status) {
    case 'new':
      return 'bg-[#FFC229] text-[#064B59]';
    case 'in_review':
      return 'bg-[#DCE7E5] text-[#064B59]';
    case 'connected':
      return 'bg-[#064B59] text-white';
    case 'closed':
    default:
      return 'bg-[#E6DAC2] text-[#26343A]';
  }
};

export const AdminEnquiriesPanel: React.FC<AdminEnquiriesPanelProps> = ({
  enquiries,
  onRefresh,
}) => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState<'all' | '7d' | '30d'>('all');
  const [selected, setSelected] = useState<TradeEnquiry | null>(null);
  const [editStatus, setEditStatus] = useState<EnquiryStatus>('new');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      filterEnquiries(enquiries, {
        search,
        type: typeFilter,
        status: statusFilter,
        dateRange,
      }),
    [enquiries, search, typeFilter, statusFilter, dateRange]
  );

  const openEnquiry = (item: TradeEnquiry) => {
    setSelected(item);
    setEditStatus(item.status);
    setEditNotes(item.internalNotes || '');
    setFeedback(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setFeedback(null);
    try {
      await updateEnquiryWorkflow(selected.id, editStatus, editNotes);
      await onRefresh();
      setSelected((prev) =>
        prev ? { ...prev, status: editStatus, internalNotes: editNotes } : null
      );
      setFeedback('Enquiry status and internal notes saved.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setSaving(true);
    try {
      await removeEnquiry(id);
      if (selected?.id === id) setSelected(null);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Filter Toolbar */}
      <div className="bg-white rounded-3xl p-5 border border-[#064B59]/12 flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#064B59]/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <label htmlFor="admin-enq-search" className="sr-only">
            Search enquiries
          </label>
          <input
            id="admin-enq-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by contact, company, email, product..."
            className="w-full rounded-full border border-[#064B59]/20 bg-[#F7F1E5] pl-10 pr-4 py-2 text-sm text-[#26343A] focus:bg-white focus:border-[#064B59] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter by enquiry pathway"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-full border border-[#064B59]/20 bg-[#F7F1E5] px-3.5 py-2 text-xs font-semibold text-[#064B59]"
          >
            <option value="all">All Pathways</option>
            <option value="buyer">Buyer Enquiries</option>
            <option value="supplier">Supplier Enquiries</option>
            <option value="contact">Contact Messages</option>
          </select>

          <select
            aria-label="Filter by enquiry status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-full border border-[#064B59]/20 bg-[#F7F1E5] px-3.5 py-2 text-xs font-semibold text-[#064B59]"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="in_review">In Review</option>
            <option value="connected">Connected</option>
            <option value="closed">Closed</option>
          </select>

          <select
            aria-label="Filter by date range"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as 'all' | '7d' | '30d')}
            className="rounded-full border border-[#064B59]/20 bg-[#F7F1E5] px-3.5 py-2 text-xs font-semibold text-[#064B59]"
          >
            <option value="all">All Dates</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>
        </div>
      </div>

      {/* Enquiries Table */}
      <div className="bg-white rounded-3xl border border-[#064B59]/12 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#26343A]">
            No enquiries match the active filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#064B59]/10 bg-[#F7F1E5] text-xs font-semibold text-[#064B59]">
                  <th className="py-3.5 px-5">Contact &amp; Company</th>
                  <th className="py-3.5 px-4">Pathway</th>
                  <th className="py-3.5 px-4">Product / Location</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#064B59]/10 text-sm">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F7F1E5]/50 transition-colors">
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-[#064B59]">{item.contactName}</p>
                      <p className="text-xs text-[#26343A]/80">
                        {item.companyName || item.email}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 capitalize text-xs font-semibold text-[#064B59]">
                      {item.type}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#26343A]">
                      <p className="font-medium">{item.productOrCategory || 'General'}</p>
                      <p className="text-[#26343A]/70">{item.countryOrLocation || '—'}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#26343A] tabular-nums whitespace-nowrap">
                      {new Date(Number(item.createdAt) || Date.now()).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${statusBadgeClass(
                          item.status
                        )}`}
                      >
                        {STATUS_LABELS[item.status]}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEnquiry(item)}
                          aria-label={`Inspect enquiry from ${item.contactName}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F1E8D6] text-[#064B59] text-xs font-semibold hover:bg-[#FFC229] transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Manage</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          aria-label={`Delete enquiry from ${item.contactName}`}
                          className="p-1.5 rounded-full text-[#064B59]/70 hover:text-[#9B2C2C] hover:bg-[#F7F1E5] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Selected Enquiry Inspector Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Enquiry details and workflow update"
          className="fixed inset-0 z-50 bg-[#064B59]/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 border border-[#064B59]/15 shadow-xl">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#064B59]/10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#064B59]/75">
                  {selected.type} enquiry · {selected.id}
                </p>
                <h3 className="text-2xl font-bold text-[#064B59] mt-0.5">
                  {selected.contactName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close enquiry dialog"
                className="p-2 rounded-full bg-[#F1E8D6] text-[#064B59] hover:bg-[#DCE7E5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 text-sm border-b border-[#064B59]/10">
              <div>
                <p className="text-xs text-[#26343A]/70">Company</p>
                <p className="font-semibold text-[#064B59]">{selected.companyName || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-[#26343A]/70">Email</p>
                <p className="font-semibold text-[#064B59] break-all">{selected.email}</p>
              </div>
              <div>
                <p className="text-xs text-[#26343A]/70">Phone</p>
                <p className="font-semibold text-[#064B59]">{selected.phone}</p>
              </div>
              <div>
                <p className="text-xs text-[#26343A]/70">Country / Location</p>
                <p className="font-semibold text-[#064B59]">
                  {selected.countryOrLocation || '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#26343A]/70">Product / Category</p>
                <p className="font-semibold text-[#064B59]">
                  {selected.productOrCategory || '—'}
                </p>
              </div>
              {selected.requiredQuantity && (
                <div>
                  <p className="text-xs text-[#26343A]/70">Required Quantity</p>
                  <p className="font-semibold text-[#064B59]">
                    {selected.requiredQuantity}
                  </p>
                </div>
              )}
              {selected.packagingPreference && (
                <div>
                  <p className="text-xs text-[#26343A]/70">Packaging Preference</p>
                  <p className="font-semibold text-[#064B59]">
                    {selected.packagingPreference}
                  </p>
                </div>
              )}
            </div>

            {selected.specificationsOrIntro && (
              <div className="py-4 border-b border-[#064B59]/10">
                <p className="text-xs font-semibold text-[#064B59]/75 mb-1">
                  {selected.type === 'supplier'
                    ? 'Company Introduction'
                    : 'Specifications'}
                </p>
                <p className="text-sm text-[#26343A] leading-relaxed whitespace-pre-wrap">
                  {selected.specificationsOrIntro}
                </p>
              </div>
            )}

            <div className="py-4 border-b border-[#064B59]/10">
              <p className="text-xs font-semibold text-[#064B59]/75 mb-1">Message</p>
              <p className="text-sm text-[#26343A] leading-relaxed whitespace-pre-wrap">
                {selected.message}
              </p>
            </div>

            <form onSubmit={handleSave} className="pt-5 space-y-4">
              {feedback && (
                <div className="rounded-2xl bg-[#DCE7E5] p-3 text-xs font-semibold text-[#064B59] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{feedback}</span>
                </div>
              )}

              <div>
                <label htmlFor="enq-status-select" className="block text-xs font-semibold text-[#064B59] mb-1.5">
                  Enquiry Status
                </label>
                <select
                  id="enq-status-select"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as EnquiryStatus)}
                  className="w-full rounded-xl border border-[#064B59]/20 px-4 py-2.5 text-sm text-[#064B59] bg-[#F7F1E5]"
                >
                  <option value="new">New</option>
                  <option value="in_review">In Review</option>
                  <option value="connected">Connected</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div>
                <label htmlFor="enq-internal-notes" className="block text-xs font-semibold text-[#064B59] mb-1.5">
                  Internal Notes (Admin Only)
                </label>
                <textarea
                  id="enq-internal-notes"
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Record shortlisted Indian suppliers, follow-up dates, or coordination notes..."
                  className="w-full rounded-xl border border-[#064B59]/20 px-4 py-2.5 text-sm text-[#26343A]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-5 py-2.5 rounded-full border border-[#064B59]/20 text-xs font-semibold text-[#064B59] cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#FFC229] text-[#064B59] text-xs font-semibold hover:bg-[#F2B213] cursor-pointer disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Update</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
