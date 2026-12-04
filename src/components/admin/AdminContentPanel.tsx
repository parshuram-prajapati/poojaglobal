import React, { useState } from 'react';
import { CheckCircle2, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { saveSiteContent } from '../../services/firestoreService';
import { SiteContent } from '../../types/domain';
import { createSafeId } from '../../utils/validation';

interface AdminContentPanelProps {
  initialContent: SiteContent;
  onSaved: () => Promise<void>;
}

export const AdminContentPanel: React.FC<AdminContentPanelProps> = ({
  initialContent,
  onSaved,
}) => {
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      await saveSiteContent(content);
      await onSaved();
      setSavedMsg('Website content updated in Firestore.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {savedMsg && (
        <div className="rounded-2xl bg-[#DCE7E5] px-4 py-3 text-xs font-semibold text-[#064B59] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* Homepage & Hero */}
      <div className="bg-white rounded-3xl p-6 border border-[#064B59]/12 space-y-4">
        <h2 className="text-lg font-bold text-[#064B59]">Homepage Content</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#064B59] mb-1">
              Hero Label
            </label>
            <input
              type="text"
              required
              value={content.heroLabel}
              onChange={(e) => setContent({ ...content, heroLabel: e.target.value })}
              className="w-full rounded-xl border border-[#064B59]/20 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#064B59] mb-1">
              Tagline
            </label>
            <input
              type="text"
              required
              value={content.tagline}
              onChange={(e) => setContent({ ...content, tagline: e.target.value })}
              className="w-full rounded-xl border border-[#064B59]/20 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#064B59] mb-1">
            Hero Headline
          </label>
          <input
            type="text"
            required
            value={content.heroHeadline}
            onChange={(e) => setContent({ ...content, heroHeadline: e.target.value })}
            className="w-full rounded-xl border border-[#064B59]/20 px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#064B59] mb-1">
            Hero Supporting Text
          </label>
          <textarea
            rows={3}
            required
            value={content.heroSubtext}
            onChange={(e) => setContent({ ...content, heroSubtext: e.target.value })}
            className="w-full rounded-xl border border-[#064B59]/20 px-3.5 py-2 text-sm"
          />
        </div>
      </div>

      {/* About, Mission, Vision */}
      <div className="bg-white rounded-3xl p-6 border border-[#064B59]/12 space-y-4">
        <h2 className="text-lg font-bold text-[#064B59]">
          About Us, Mission &amp; Vision
        </h2>

        <div>
          <label className="block text-xs font-semibold text-[#064B59] mb-1">
            About Introduction
          </label>
          <textarea
            rows={3}
            required
            value={content.aboutIntro}
            onChange={(e) => setContent({ ...content, aboutIntro: e.target.value })}
            className="w-full rounded-xl border border-[#064B59]/20 px-3.5 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#064B59] mb-1">
              Who We Are
            </label>
            <textarea
              rows={4}
              required
              value={content.whoWeAre}
              onChange={(e) => setContent({ ...content, whoWeAre: e.target.value })}
              className="w-full rounded-xl border border-[#064B59]/20 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#064B59] mb-1">
              Our Mission
            </label>
            <textarea
              rows={4}
              required
              value={content.ourMission}
              onChange={(e) => setContent({ ...content, ourMission: e.target.value })}
              className="w-full rounded-xl border border-[#064B59]/20 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#064B59] mb-1">
              Our Vision
            </label>
            <textarea
              rows={4}
              required
              value={content.ourVision}
              onChange={(e) => setContent({ ...content, ourVision: e.target.value })}
              className="w-full rounded-xl border border-[#064B59]/20 px-3.5 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Services Editor */}
      <div className="bg-white rounded-3xl p-6 border border-[#064B59]/12 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#064B59]">
            Services ({content.services.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setContent({
                ...content,
                services: [
                  ...content.services,
                  { id: createSafeId('svc'), title: '', description: '' },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F1E8D6] text-[#064B59] text-xs font-semibold hover:bg-[#FFC229] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Service</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {content.services.map((svc, idx) => (
            <div
              key={svc.id}
              className="rounded-2xl bg-[#F7F1E5] p-4 border border-[#064B59]/10 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  required
                  value={svc.title}
                  onChange={(e) => {
                    const next = [...content.services];
                    next[idx] = { ...svc, title: e.target.value };
                    setContent({ ...content, services: next });
                  }}
                  placeholder="Service title"
                  className="flex-1 rounded-xl border border-[#064B59]/20 bg-white px-3 py-1.5 text-sm font-semibold"
                />
                <button
                  type="button"
                  onClick={() =>
                    setContent({
                      ...content,
                      services: content.services.filter((_, i) => i !== idx),
                    })
                  }
                  aria-label={`Remove service ${svc.title}`}
                  className="p-1.5 text-[#064B59]/70 hover:text-[#9B2C2C] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <textarea
                rows={2}
                required
                value={svc.description}
                onChange={(e) => {
                  const next = [...content.services];
                  next[idx] = { ...svc, description: e.target.value };
                  setContent({ ...content, services: next });
                }}
                placeholder="Service description"
                className="w-full rounded-xl border border-[#064B59]/20 bg-white px-3 py-1.5 text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Contact Information */}
      <div className="bg-white rounded-3xl p-6 border border-[#064B59]/12 space-y-4">
        <h2 className="text-lg font-bold text-[#064B59]">Contact Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#064B59] mb-1">
              Phone Number
            </label>
            <input
              type="text"
              required
              value={content.contactPhone}
              onChange={(e) => setContent({ ...content, contactPhone: e.target.value })}
              className="w-full rounded-xl border border-[#064B59]/20 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#064B59] mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={content.contactEmail}
              onChange={(e) => setContent({ ...content, contactEmail: e.target.value })}
              className="w-full rounded-xl border border-[#064B59]/20 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#064B59] mb-1">
              Instagram Handle
            </label>
            <input
              type="text"
              required
              value={content.instagramHandle}
              onChange={(e) =>
                setContent({ ...content, instagramHandle: e.target.value })
              }
              className="w-full rounded-xl border border-[#064B59]/20 px-3.5 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#FFC229] text-[#064B59] font-semibold text-sm hover:bg-[#F2B213] cursor-pointer disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>Save All Website Content</span>
        </button>
      </div>
    </form>
  );
};
