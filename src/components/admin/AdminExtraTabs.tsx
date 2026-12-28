import React, { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Megaphone,
  Plus,
  Trash2,
  Video,
} from 'lucide-react';
import { db } from '../../lib/firebase';
import {
  AnnouncementRecord,
  VideoItemRecord,
  WebsiteConfigRecord,
  useCms,
} from '../../lib/cmsContext';
import {
  LIMITS,
  isValidHttpsOrAssetUrl,
  makeSlug,
  truncate,
} from '../../lib/validation';
import {
  REGULATION_CATEGORIES,
  REGULATION_DISCLAIMER,
  RegulationDefault,
} from '../../data/hmsData';

export interface AdminTabSharedProps {
  userUid: string;
  canEdit: boolean;
  isSuper: boolean;
  saving: boolean;
  setSaving: (v: boolean) => void;
  showToast: (msg: string) => void;
  setErrorMsg: (msg: string) => void;
  logAudit: (
    action: string,
    resourceType: string,
    resourceId: string,
    summary: string
  ) => Promise<void>;
  refreshPublicContent: () => Promise<void>;
  reloadAdminData: () => Promise<void>;
}

const inputCls =
  'w-full px-3.5 py-2 text-sm rounded-lg border border-[#DFE8EF] bg-white text-[#020B2D] focus:outline-none focus:ring-2 focus:ring-[#087EA4]/30 focus:border-[#087EA4]';
const labelCls = 'block text-xs font-semibold text-[#102746] mb-1';
const btnPrimary =
  'inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#020B2D] text-white text-sm font-semibold hover:bg-[#102746] transition-colors disabled:opacity-50 cursor-pointer';
const cardCls = 'bg-white border border-[#DFE8EF] rounded-2xl p-6 sm:p-8 space-y-5';

function friendlySaveError(err: unknown, fallback: string): string {
  const message = err instanceof Error ? err.message : '';
  if (message.toLowerCase().includes('permission')) {
    return `${fallback} Deploy the updated firestore.rules from Firebase Console if this collection was recently added.`;
  }
  return fallback;
}

function linesToList(raw: string, maxItems: number): string[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, maxItems);
}

/* -------------------------------------------------------------------------- */
/*                               1. DASHBOARD                                 */
/* -------------------------------------------------------------------------- */
export const DashboardTab: React.FC<{
  leadsCount: number;
  newLeadsCount: number;
  mediaCount: number;
  auditCount: number;
  recentAudit: { id: string; summary: string; actorEmail: string; action: string; createdAt?: { seconds?: number } }[];
  onGoToTab: (tab: string) => void;
}> = ({ leadsCount, newLeadsCount, mediaCount, auditCount, recentAudit, onGoToTab }) => {
  const {
    modules,
    announcements,
    regulations,
    videoItems,
    serviceCommitmentConfig,
    pricingConfig,
    heroMediaConfig,
  } = useCms();

  const stats = [
    { label: 'Active HMS Panels', value: modules.filter((m) => m.visible !== false).length, target: 'modules' },
    { label: 'Published Announcements', value: announcements.filter((a) => a.status === 'published' && a.enabled).length, target: 'announcements' },
    { label: 'Regulation Entries', value: regulations.length, target: 'regulations' },
    { label: 'CMS Video Items', value: videoItems.length, target: 'videos' },
    { label: 'Media References', value: mediaCount, target: 'media' },
    { label: 'Total Enquiries', value: leadsCount, sub: `${newLeadsCount} new`, target: 'leads' },
    { label: 'Audit Log Entries', value: auditCount, target: 'audit' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#DFE8EF] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#087EA4]">
            Founder Control Center
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-[#020B2D]">
            TAQVION HMS Website Overview
          </h1>
          <p className="mt-1 text-sm text-[#536579]">
            Live counts drawn directly from your configured CMS content and Firestore records.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onGoToTab('hero')}
            className="px-4 py-2 rounded-lg bg-[#EAF5FB] text-[#087EA4] text-xs font-semibold hover:bg-[#d7edf8] cursor-pointer"
          >
            Edit Hero &amp; Screenshots
          </button>
          <button
            type="button"
            onClick={() => onGoToTab('service-commitment')}
            className="px-4 py-2 rounded-lg border border-[#DFE8EF] text-[#102746] text-xs font-semibold hover:bg-[#F4F8FC] cursor-pointer"
          >
            6-Hr Policy: {serviceCommitmentConfig.status === 'published' && serviceCommitmentConfig.enabled ? 'Published' : 'Draft'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => onGoToTab(s.target)}
            className="text-left bg-white border border-[#DFE8EF] rounded-2xl p-5 hover:border-[#087EA4] transition-colors cursor-pointer"
          >
            <p className="text-xs font-medium text-[#536579]">{s.label}</p>
            <p className="mt-2 text-2xl font-semibold font-mono tabular-nums text-[#020B2D]">
              {s.value}
            </p>
            {s.sub && <p className="mt-1 text-xs font-medium text-[#087EA4]">{s.sub}</p>}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onGoToTab('pricing')}
          className="text-left bg-[#EAF5FB] border border-[#BBDCEB] rounded-2xl p-5 hover:border-[#087EA4] transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-[#087EA4]">Starting Price Label</p>
          <p className="mt-2 text-xl font-semibold font-mono tabular-nums text-[#020B2D]">
            {pricingConfig.accentLabel || '₹1,50,000'}
          </p>
          <p className="mt-1 text-xs text-[#536579]">
            Hero screenshot: {heroMediaConfig.primaryUrl ? 'Uploaded' : 'Interactive UI'}
          </p>
        </button>
      </div>

      <div className={cardCls}>
        <div className="flex items-center justify-between border-b border-[#DFE8EF] pb-3">
          <h2 className="text-base font-semibold text-[#020B2D]">Recent Admin Activity</h2>
          <button
            type="button"
            onClick={() => onGoToTab('audit')}
            className="text-xs font-semibold text-[#087EA4] hover:underline cursor-pointer"
          >
            View full log
          </button>
        </div>
        {recentAudit.length === 0 ? (
          <p className="text-sm text-[#536579]">No audit entries recorded yet.</p>
        ) : (
          <div className="divide-y divide-[#DFE8EF]">
            {recentAudit.slice(0, 6).map((item) => (
              <div key={item.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                <div>
                  <p className="font-medium text-[#020B2D]">{item.summary}</p>
                  <p className="text-xs text-[#536579]">
                    {item.actorEmail} · {item.action}
                  </p>
                </div>
                <span className="text-xs font-mono text-[#536579]">
                  {item.createdAt?.seconds ? new Date(item.createdAt.seconds * 1000).toLocaleString() : 'Pending'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                          2. HERO & SCREENSHOTS                             */
/* -------------------------------------------------------------------------- */
export const HeroMediaTab: React.FC<AdminTabSharedProps> = ({
  userUid,
  canEdit,
  saving,
  setSaving,
  showToast,
  setErrorMsg,
  logAudit,
  refreshPublicContent,
}) => {
  const { homepageContent, heroMediaConfig } = useCms();
  const [title, setTitle] = useState(homepageContent.title);
  const [subtitle, setSubtitle] = useState(homepageContent.subtitle || '');
  const [body, setBody] = useState(homepageContent.body || 'Meet TAQVION HMS.');
  const [ctaPrimary, setCtaPrimary] = useState(homepageContent.ctaPrimaryLabel || '');
  const [ctaSecondary, setCtaSecondary] = useState(homepageContent.ctaSecondaryLabel || '');
  const [liveUrl, setLiveUrl] = useState(homepageContent.liveAppUrl || '');
  const [status, setStatus] = useState<'draft' | 'published'>(homepageContent.status || 'published');
  const [primaryUrl, setPrimaryUrl] = useState(heroMediaConfig.primaryUrl || '');
  const [secondaryUrl, setSecondaryUrl] = useState(heroMediaConfig.secondaryUrl || '');

  useEffect(() => {
    setTitle(homepageContent.title);
    setSubtitle(homepageContent.subtitle || '');
    setBody(homepageContent.body || 'Meet TAQVION HMS.');
    setCtaPrimary(homepageContent.ctaPrimaryLabel || '');
    setCtaSecondary(homepageContent.ctaSecondaryLabel || '');
    setLiveUrl(homepageContent.liveAppUrl || '');
    setStatus(homepageContent.status || 'published');
    setPrimaryUrl(heroMediaConfig.primaryUrl || '');
    setSecondaryUrl(heroMediaConfig.secondaryUrl || '');
  }, [homepageContent, heroMediaConfig]);

  const handleSave = async () => {
    if (!canEdit) return setErrorMsg('Editor or Super Admin role required.');
    if (!isValidHttpsOrAssetUrl(primaryUrl) || !isValidHttpsOrAssetUrl(secondaryUrl)) {
      return setErrorMsg('Screenshot URLs must start with https://, /src/assets/, or /assets/.');
    }
    setSaving(true);
    try {
      await setDoc(doc(db, 'site_content', 'homepage'), {
        title: truncate(title || 'Your hospital deserves more than ordinary software.', LIMITS.TITLE_MAX),
        subtitle: truncate(subtitle, LIMITS.SUBTITLE_MAX),
        body: truncate(body, LIMITS.BODY_MAX),
        ctaPrimaryLabel: truncate(ctaPrimary, LIMITS.CTA_MAX),
        ctaSecondaryLabel: truncate(ctaSecondary, LIMITS.CTA_MAX),
        liveAppUrl: truncate(liveUrl, 300),
        status,
        updatedBy: userUid,
        updatedAt: serverTimestamp(),
      });

      await setDoc(doc(db, 'website_configs', 'hero_media'), {
        sectionKey: 'hero_media',
        headline: 'Interactive Product Workspace',
        primaryUrl: truncate(primaryUrl, 500),
        secondaryUrl: truncate(secondaryUrl, 500),
        themeVariant: 'light',
        enabled: true,
        status,
        updatedBy: userUid,
        updatedAt: serverTimestamp(),
      });

      await logAudit('upsert', 'hero_media', 'homepage', `Saved hero copy and laptop screenshot URL (${status}).`);
      await refreshPublicContent();
      showToast('Hero copy and software frame screenshots saved.');
    } catch (err) {
      setErrorMsg(friendlySaveError(err, 'Failed to save hero settings.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={cardCls}>
      <div className="border-b border-[#DFE8EF] pb-4">
        <h1 className="text-xl font-semibold text-[#020B2D]">Hero Copy &amp; 3D Software Frame</h1>
        <p className="text-xs text-[#536579] mt-1">
          Paste genuine TAQVION HMS dashboard screenshots to replace the default interactive preview inside the hero laptop frame.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div>
          <label className={labelCls}>Hero Headline</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Product Intro Line (e.g. Meet TAQVION HMS.)</label>
          <input value={body} onChange={(e) => setBody(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Supporting Subheading</label>
          <textarea rows={2} value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className={inputCls} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>Primary CTA</label>
            <input value={ctaPrimary} onChange={(e) => setCtaPrimary(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Secondary CTA</label>
            <input value={ctaSecondary} onChange={(e) => setCtaSecondary(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Publish Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as 'draft' | 'published')} className={inputCls}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>
        <div>
          <label className={labelCls}>Live Product Preview URL</label>
          <input value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} className={inputCls} />
        </div>
      </div>

      <div className="pt-4 border-t border-[#DFE8EF] space-y-4">
        <h2 className="text-sm font-semibold text-[#020B2D]">Uploaded Product Screenshots (Optional)</h2>
        <div>
          <label className={labelCls}>Primary Laptop Screenshot URL (https:// or /assets/...)</label>
          <input
            value={primaryUrl}
            onChange={(e) => setPrimaryUrl(e.target.value)}
            placeholder="Leave blank to display the Interactive Product Preview"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Secondary Perspective Screenshot URL</label>
          <input
            value={secondaryUrl}
            onChange={(e) => setSecondaryUrl(e.target.value)}
            placeholder="Optional secondary workspace screenshot"
            className={inputCls}
          />
        </div>
        {primaryUrl && isValidHttpsOrAssetUrl(primaryUrl) && (
          <div className="rounded-xl border border-[#DFE8EF] overflow-hidden bg-[#F4F8FC] p-2 max-w-md">
            <img src={primaryUrl} alt="Hero laptop preview" className="w-full h-44 object-cover rounded-lg" />
          </div>
        )}
      </div>

      <button type="button" disabled={saving || !canEdit} onClick={() => void handleSave()} className={btnPrimary}>
        {saving ? 'Saving...' : 'Save Hero & Media'}
      </button>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                         3. ANNOUNCEMENT STRIP                              */
/* -------------------------------------------------------------------------- */
export const AnnouncementsTab: React.FC<
  AdminTabSharedProps & { rows: AnnouncementRecord[] }
> = ({
  userUid,
  canEdit,
  isSuper,
  saving,
  setSaving,
  showToast,
  setErrorMsg,
  logAudit,
  refreshPublicContent,
  reloadAdminData,
  rows,
}) => {
  const { stripSettingsConfig } = useCms();
  const [stripEnabled, setStripEnabled] = useState(stripSettingsConfig.enabled);
  const [speedPreset, setSpeedPreset] = useState<'slow' | 'normal' | 'relaxed'>(
    stripSettingsConfig.speedPreset || 'slow'
  );
  const [text, setText] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [sortOrder, setSortOrder] = useState(10);
  const [status, setStatus] = useState<'draft' | 'published'>('published');

  useEffect(() => {
    setStripEnabled(stripSettingsConfig.enabled);
    setSpeedPreset(stripSettingsConfig.speedPreset || 'slow');
  }, [stripSettingsConfig]);

  const saveStripSettings = async () => {
    if (!canEdit) return;
    setSaving(true);
    try {
      await setDoc(doc(db, 'website_configs', 'announcement_settings'), {
        sectionKey: 'announcement_settings',
        themeVariant: 'navy',
        speedPreset,
        enabled: stripEnabled,
        status: 'published',
        updatedBy: userUid,
        updatedAt: serverTimestamp(),
      });
      await logAudit('upsert', 'website_configs', 'announcement_settings', `Strip enabled=${stripEnabled}, speed=${speedPreset}`);
      await refreshPublicContent();
      showToast('Announcement strip settings saved.');
    } catch (err) {
      setErrorMsg(friendlySaveError(err, 'Could not save strip settings.'));
    } finally {
      setSaving(false);
    }
  };

  const addAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    if (text.trim().length < 2) return setErrorMsg('Enter announcement text (min 2 chars).');
    setSaving(true);
    try {
      const ref = await addDoc(collection(db, 'announcements'), {
        text: truncate(text, 240),
        linkUrl: truncate(linkUrl, 300),
        sortOrder: Number.isFinite(sortOrder) ? Math.max(0, Math.min(999, sortOrder)) : 10,
        enabled: true,
        status,
        updatedBy: userUid,
        updatedAt: serverTimestamp(),
      });
      await logAudit('create', 'announcements', ref.id, `Added announcement (${status}): ${truncate(text, 80)}`);
      setText('');
      setLinkUrl('');
      await Promise.all([refreshPublicContent(), reloadAdminData()]);
      showToast('Announcement message saved.');
    } catch (err) {
      setErrorMsg(friendlySaveError(err, 'Could not save announcement.'));
    } finally {
      setSaving(false);
    }
  };

  const toggleItem = async (item: AnnouncementRecord) => {
    if (!canEdit) return;
    try {
      await setDoc(doc(db, 'announcements', item.id), {
        text: item.text,
        linkUrl: item.linkUrl || '',
        sortOrder: item.sortOrder,
        enabled: !item.enabled,
        status: item.status,
        updatedBy: userUid,
        updatedAt: serverTimestamp(),
      });
      await logAudit('update', 'announcements', item.id, `Set enabled=${!item.enabled}`);
      await Promise.all([refreshPublicContent(), reloadAdminData()]);
    } catch (err) {
      setErrorMsg(friendlySaveError(err, 'Could not toggle announcement.'));
    }
  };

  const deleteItem = async (id: string) => {
    if (!isSuper) return setErrorMsg('Only Super Admins can delete announcements.');
    try {
      await deleteDoc(doc(db, 'announcements', id));
      await logAudit('delete', 'announcements', id, 'Deleted announcement message.');
      await Promise.all([refreshPublicContent(), reloadAdminData()]);
      showToast('Announcement deleted.');
    } catch (err) {
      setErrorMsg(friendlySaveError(err, 'Could not delete announcement.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className={cardCls}>
        <div className="flex items-center gap-2.5 border-b border-[#DFE8EF] pb-3">
          <Megaphone className="w-5 h-5 text-[#087EA4]" />
          <div>
            <h1 className="text-xl font-semibold text-[#020B2D]">Top Announcement Strip</h1>
            <p className="text-xs text-[#536579]">
              Keep the six-hour response message unpublished until scope and hours are finalized.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-2 text-sm text-[#020B2D] font-medium">
            <input
              type="checkbox"
              checked={stripEnabled}
              onChange={(e) => setStripEnabled(e.target.checked)}
              className="w-4 h-4 accent-[#020B2D]"
            />
            Display announcement strip on public pages
          </label>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#536579]">Speed</span>
            <select
              value={speedPreset}
              onChange={(e) => setSpeedPreset(e.target.value as 'slow' | 'normal' | 'relaxed')}
              className="px-3 py-1.5 text-sm rounded-lg border border-[#DFE8EF] bg-white"
            >
              <option value="slow">Slow (Accessible Default)</option>
              <option value="relaxed">Relaxed</option>
              <option value="normal">Normal</option>
            </select>
          </div>
          <button type="button" disabled={saving || !canEdit} onClick={() => void saveStripSettings()} className={btnPrimary}>
            Save Strip Settings
          </button>
        </div>
      </div>

      <form onSubmit={addAnnouncement} className={cardCls}>
        <h2 className="text-base font-semibold text-[#020B2D]">Add Announcement Message</h2>
        <div>
          <label className={labelCls}>Message Text</label>
          <input required value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. PROJECTS STARTING FROM ₹1,50,000 ONWARDS" className={inputCls} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-1">
            <label className={labelCls}>Optional Link (#route or https://)</label>
            <input value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="#pricing" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Order</label>
            <input type="number" min={0} max={999} value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as 'draft' | 'published')} className={inputCls}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>
        <button type="submit" disabled={saving || !canEdit} className={btnPrimary}>
          <Plus className="w-4 h-4" /> Add Message
        </button>
      </form>

      <div className={cardCls}>
        <h2 className="text-base font-semibold text-[#020B2D]">Managed Messages ({rows.length})</h2>
        {rows.length === 0 ? (
          <p className="text-sm text-[#536579]">No custom Firestore messages yet; verified defaults are shown publicly.</p>
        ) : (
          <div className="divide-y divide-[#DFE8EF]">
            {rows.map((item) => (
              <div key={item.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#020B2D]">{item.text}</p>
                  <p className="text-xs text-[#536579]">
                    Order {item.sortOrder} · {item.status} · {item.enabled ? 'Enabled' : 'Paused'}
                    {item.linkUrl ? ` · ${item.linkUrl}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void toggleItem(item)}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#DFE8EF] text-[#102746] hover:bg-[#F4F8FC] cursor-pointer"
                  >
                    {item.enabled ? 'Pause' : 'Enable'}
                  </button>
                  {isSuper && (
                    <button
                      type="button"
                      onClick={() => void deleteItem(item.id)}
                      aria-label="Delete announcement"
                      className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                      4. SIMPLE CONFIG SECTION EDITOR                       */
/* -------------------------------------------------------------------------- */
export const ConfigSectionTab: React.FC<
  AdminTabSharedProps & {
    configKey: 'pricing' | 'service_commitment' | 'guarantee' | 'before_after';
    heading: string;
    description: string;
    config: WebsiteConfigRecord;
    showAccentLabel?: boolean;
    accentPlaceholder?: string;
    showItems?: boolean;
    itemsLabel?: string;
    showSecondaryItems?: boolean;
    secondaryItemsLabel?: string;
    showMediaUrls?: boolean;
    draftWarning?: string;
  }
> = ({
  userUid,
  canEdit,
  saving,
  setSaving,
  showToast,
  setErrorMsg,
  logAudit,
  refreshPublicContent,
  configKey,
  heading,
  description,
  config,
  showAccentLabel,
  accentPlaceholder,
  showItems,
  itemsLabel,
  showSecondaryItems,
  secondaryItemsLabel,
  showMediaUrls,
  draftWarning,
}) => {
  const [headline, setHeadline] = useState(config.headline || '');
  const [subheading, setSubheading] = useState(config.subheading || '');
  const [body, setBody] = useState(config.body || '');
  const [accentLabel, setAccentLabel] = useState(config.accentLabel || '');
  const [primaryUrl, setPrimaryUrl] = useState(config.primaryUrl || '');
  const [secondaryUrl, setSecondaryUrl] = useState(config.secondaryUrl || '');
  const [disclaimer, setDisclaimer] = useState(config.disclaimer || '');
  const [itemsText, setItemsText] = useState((config.items || []).join('\n'));
  const [secondaryItemsText, setSecondaryItemsText] = useState((config.secondaryItems || []).join('\n'));
  const [enabled, setEnabled] = useState(config.enabled);
  const [status, setStatus] = useState<'draft' | 'published'>(config.status);

  useEffect(() => {
    setHeadline(config.headline || '');
    setSubheading(config.subheading || '');
    setBody(config.body || '');
    setAccentLabel(config.accentLabel || '');
    setPrimaryUrl(config.primaryUrl || '');
    setSecondaryUrl(config.secondaryUrl || '');
    setDisclaimer(config.disclaimer || '');
    setItemsText((config.items || []).join('\n'));
    setSecondaryItemsText((config.secondaryItems || []).join('\n'));
    setEnabled(config.enabled);
    setStatus(config.status);
  }, [config]);

  const handleSave = async () => {
    if (!canEdit) return setErrorMsg('Editor or Super Admin role required.');
    if (showMediaUrls && (!isValidHttpsOrAssetUrl(primaryUrl) || !isValidHttpsOrAssetUrl(secondaryUrl))) {
      return setErrorMsg('URLs must start with https://, /src/assets/, or /assets/.');
    }
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        sectionKey: configKey,
        headline: truncate(headline, 240),
        subheading: truncate(subheading, 600),
        body: truncate(body, 4000),
        disclaimer: truncate(disclaimer, 1200),
        themeVariant: config.themeVariant || 'light',
        enabled,
        status,
        updatedBy: userUid,
        updatedAt: serverTimestamp(),
      };
      if (showAccentLabel) payload.accentLabel = truncate(accentLabel, 120);
      if (showItems) payload.items = linesToList(itemsText, 20);
      if (showSecondaryItems) payload.secondaryItems = linesToList(secondaryItemsText, 20);
      if (showMediaUrls) {
        payload.primaryUrl = truncate(primaryUrl, 500);
        payload.secondaryUrl = truncate(secondaryUrl, 500);
      }

      await setDoc(doc(db, 'website_configs', configKey), payload);
      await logAudit('upsert', 'website_configs', configKey, `Saved ${configKey} (enabled=${enabled}, status=${status}).`);
      await refreshPublicContent();
      showToast(`${heading} saved (${status}).`);
    } catch (err) {
      setErrorMsg(friendlySaveError(err, `Failed to save ${heading}.`));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={cardCls}>
      <div className="border-b border-[#DFE8EF] pb-4">
        <h1 className="text-xl font-semibold text-[#020B2D]">{heading}</h1>
        <p className="text-xs text-[#536579] mt-1">{description}</p>
      </div>

      {draftWarning && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-sm text-amber-900">
          <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <p>{draftWarning}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        <div>
          <label className={labelCls}>Section Headline</label>
          <input value={headline} onChange={(e) => setHeadline(e.target.value)} className={inputCls} />
        </div>
        {showAccentLabel && (
          <div>
            <label className={labelCls}>Highlight Label</label>
            <input value={accentLabel} onChange={(e) => setAccentLabel(e.target.value)} placeholder={accentPlaceholder} className={inputCls} />
          </div>
        )}
        <div>
          <label className={labelCls}>Subheading</label>
          <textarea rows={2} value={subheading} onChange={(e) => setSubheading(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Body Copy</label>
          <textarea rows={3} value={body} onChange={(e) => setBody(e.target.value)} className={inputCls} />
        </div>
        {showItems && (
          <div>
            <label className={labelCls}>{itemsLabel || 'Items (one per line, max 20)'}</label>
            <textarea rows={5} value={itemsText} onChange={(e) => setItemsText(e.target.value)} className={inputCls} />
          </div>
        )}
        {showSecondaryItems && (
          <div>
            <label className={labelCls}>{secondaryItemsLabel || 'Secondary Items (one per line, max 20)'}</label>
            <textarea rows={5} value={secondaryItemsText} onChange={(e) => setSecondaryItemsText(e.target.value)} className={inputCls} />
          </div>
        )}
        {showMediaUrls && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Before Visual URL (optional)</label>
              <input value={primaryUrl} onChange={(e) => setPrimaryUrl(e.target.value)} placeholder="https://..." className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>After Software Screenshot URL (optional)</label>
              <input value={secondaryUrl} onChange={(e) => setSecondaryUrl(e.target.value)} placeholder="https://..." className={inputCls} />
            </div>
          </div>
        )}
        <div>
          <label className={labelCls}>Disclaimer / Terms Note</label>
          <textarea rows={2} value={disclaimer} onChange={(e) => setDisclaimer(e.target.value)} className={inputCls} />
        </div>
        <div className="flex flex-wrap items-center gap-6 pt-1">
          <label className="flex items-center gap-2 text-sm text-[#020B2D] font-medium">
            <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} className="w-4 h-4 accent-[#020B2D]" />
            Enabled on public site
          </label>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#536579]">Status</span>
            <select value={status} onChange={(e) => setStatus(e.target.value as 'draft' | 'published')} className="px-3 py-1.5 text-sm rounded-lg border border-[#DFE8EF] bg-white">
              <option value="draft">Draft (Hidden)</option>
              <option value="published">Published (Live)</option>
            </select>
          </div>
        </div>
      </div>

      <button type="button" disabled={saving || !canEdit} onClick={() => void handleSave()} className={btnPrimary}>
        {saving ? 'Saving...' : `Save ${heading}`}
      </button>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                         5. HEALTHCARE REGULATIONS                          */
/* -------------------------------------------------------------------------- */
export const RegulationsTab: React.FC<
  AdminTabSharedProps & { rows: RegulationDefault[] }
> = ({
  userUid,
  canEdit,
  isSuper,
  saving,
  setSaving,
  showToast,
  setErrorMsg,
  logAudit,
  refreshPublicContent,
  reloadAdminData,
  rows,
}) => {
  const [title, setTitle] = useState('');
  const [jurisdiction, setJurisdiction] = useState('Maharashtra, India');
  const [documentType, setDocumentType] = useState('Legislative Bill');
  const [legalStatus, setLegalStatus] = useState<RegulationDefault['legalStatus']>('Proposed');
  const [category, setCategory] = useState<string>(REGULATION_CATEGORIES[0]);
  const [summary, setSummary] = useState('');
  const [applicability, setApplicability] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [secondarySourceUrl, setSecondarySourceUrl] = useState('');
  const [publicationDate, setPublicationDate] = useState('');
  const [lastReviewedDate, setLastReviewedDate] = useState(new Date().toISOString().slice(0, 10));
  const [disclaimer, setDisclaimer] = useState(REGULATION_DISCLAIMER);
  const [status, setStatus] = useState<'draft' | 'published' | 'archived'>('draft');
  const [verifiedReviewed, setVerifiedReviewed] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    if (status === 'published' && !verifiedReviewed) {
      return setErrorMsg('Check the verification box before publishing a regulation update live.');
    }
    if (summary.trim().length < 10) {
      return setErrorMsg('Summary must be at least 10 characters.');
    }
    setSaving(true);
    try {
      const id = makeSlug(title) || `reg-${Date.now()}`;
      await setDoc(doc(db, 'regulations', id), {
        title: truncate(title, 220),
        jurisdiction: truncate(jurisdiction, 100),
        documentType: truncate(documentType, 100),
        legalStatus,
        category: truncate(category, 80),
        summary: truncate(summary, 2500),
        applicability: truncate(applicability, 1200),
        sourceUrl: truncate(sourceUrl, 1000),
        secondarySourceUrl: truncate(secondarySourceUrl, 1000),
        publicationDate: truncate(publicationDate, 60),
        lastReviewedDate: truncate(lastReviewedDate, 60),
        disclaimer: truncate(disclaimer || REGULATION_DISCLAIMER, 1000),
        relatedPanels: ['Billing', 'Patient Management'],
        status,
        updatedBy: userUid,
        updatedAt: serverTimestamp(),
      });
      await logAudit('upsert', 'regulations', id, `Saved regulation (${status}): ${truncate(title, 80)}`);
      setTitle('');
      setSummary('');
      setApplicability('');
      setSourceUrl('');
      setSecondarySourceUrl('');
      setVerifiedReviewed(false);
      await Promise.all([refreshPublicContent(), reloadAdminData()]);
      showToast('Regulation update saved.');
    } catch (err) {
      setErrorMsg(friendlySaveError(err, 'Could not save regulation update.'));
    } finally {
      setSaving(false);
    }
  };

  const deleteRegulation = async (id: string) => {
    if (!isSuper) return setErrorMsg('Only Super Admins can delete regulations.');
    try {
      await deleteDoc(doc(db, 'regulations', id));
      await logAudit('delete', 'regulations', id, 'Deleted regulation entry.');
      await Promise.all([refreshPublicContent(), reloadAdminData()]);
      showToast('Regulation deleted.');
    } catch (err) {
      setErrorMsg(friendlySaveError(err, 'Could not delete regulation.'));
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreate} className={cardCls}>
        <div className="border-b border-[#DFE8EF] pb-3">
          <h1 className="text-xl font-semibold text-[#020B2D]">Healthcare Regulations &amp; Updates</h1>
          <p className="text-xs text-[#536579] mt-1">
            Publish verified legislative/official updates with accurate status and exact source links.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className={labelCls}>Title</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Jurisdiction</label>
            <input required value={jurisdiction} onChange={(e) => setJurisdiction(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Document Type</label>
            <input value={documentType} onChange={(e) => setDocumentType(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Legal Status</label>
            <select value={legalStatus} onChange={(e) => setLegalStatus(e.target.value as RegulationDefault['legalStatus'])} className={inputCls}>
              <option value="Proposed">Proposed</option>
              <option value="Passed">Passed</option>
              <option value="Notified">Notified</option>
              <option value="In force">In force</option>
              <option value="Superseded">Superseded</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
              {REGULATION_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Summary (verified facts only)</label>
            <textarea required rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Applicability Note</label>
            <textarea rows={2} value={applicability} onChange={(e) => setApplicability(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Primary Official Source URL</label>
            <input value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="https://..." className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Secondary Official Source URL</label>
            <input value={secondarySourceUrl} onChange={(e) => setSecondarySourceUrl(e.target.value)} placeholder="https://..." className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Publication Date</label>
            <input value={publicationDate} onChange={(e) => setPublicationDate(e.target.value)} placeholder="December 2026" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Last Reviewed Date</label>
            <input value={lastReviewedDate} onChange={(e) => setLastReviewedDate(e.target.value)} className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Mandatory Disclaimer</label>
            <textarea rows={2} value={disclaimer} onChange={(e) => setDisclaimer(e.target.value)} className={inputCls} />
          </div>
        </div>

        <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#EAF5FB] border border-[#BBDCEB] text-xs text-[#102746]">
          <input type="checkbox" checked={verifiedReviewed} onChange={(e) => setVerifiedReviewed(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#020B2D]" />
          <span>I confirm this entry accurately distinguishes Passed vs. In-force status, includes official government/PRS links, and makes no claim of guaranteed compliance.</span>
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <select value={status} onChange={(e) => setStatus(e.target.value as 'draft' | 'published' | 'archived')} className="px-3 py-2 text-sm rounded-lg border border-[#DFE8EF] bg-white">
            <option value="draft">Save as Draft</option>
            <option value="published">Publish Live</option>
            <option value="archived">Archive</option>
          </select>
          <button type="submit" disabled={saving || !canEdit} className={btnPrimary}>
            Save Regulation Update
          </button>
        </div>
      </form>

      <div className={cardCls}>
        <h2 className="text-base font-semibold text-[#020B2D]">Stored Regulation Updates ({rows.length})</h2>
        {rows.length === 0 ? (
          <p className="text-sm text-[#536579]">
            Default verified entry (Maharashtra Clinical Establishments Bill, 2026) is currently displayed publicly.
          </p>
        ) : (
          <div className="divide-y divide-[#DFE8EF]">
            {rows.map((r) => (
              <div key={r.id} className="py-3.5 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#020B2D]">{r.title}</p>
                  <p className="text-xs text-[#536579] mt-0.5">
                    {r.jurisdiction} · Legal Status: {r.legalStatus} · CMS: {r.status}
                  </p>
                  {r.sourceUrl && (
                    <a href={r.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-[#087EA4] hover:underline">
                      Official Source <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                {isSuper && (
                  <button type="button" onClick={() => void deleteRegulation(r.id)} aria-label="Delete regulation" className="p-2 text-slate-400 hover:text-red-600 cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                              6. VIDEO MANAGER                              */
/* -------------------------------------------------------------------------- */
export const VideosTab: React.FC<
  AdminTabSharedProps & { rows: VideoItemRecord[] }
> = ({
  userUid,
  canEdit,
  isSuper,
  saving,
  setSaving,
  showToast,
  setErrorMsg,
  logAudit,
  refreshPublicContent,
  reloadAdminData,
  rows,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Platform Overview');
  const [description, setDescription] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [durationLabel, setDurationLabel] = useState('');
  const [startTimeSeconds, setStartTimeSeconds] = useState(0);
  const [sortOrder, setSortOrder] = useState(10);
  const [status, setStatus] = useState<'draft' | 'published'>('draft');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    if (!isValidHttpsOrAssetUrl(videoUrl) || !isValidHttpsOrAssetUrl(thumbnailUrl)) {
      return setErrorMsg('Video and thumbnail URLs must start with https://, /src/assets/, or /assets/.');
    }
    setSaving(true);
    try {
      const ref = await addDoc(collection(db, 'video_items'), {
        title: truncate(title, 180),
        description: truncate(description, 800),
        videoUrl: truncate(videoUrl, 500),
        thumbnailUrl: truncate(thumbnailUrl, 500),
        durationLabel: truncate(durationLabel, 40),
        category: truncate(category, 60),
        startTimeSeconds: Math.max(0, Number(startTimeSeconds) || 0),
        sortOrder: Math.max(0, Math.min(999, Number(sortOrder) || 10)),
        status,
        updatedBy: userUid,
        updatedAt: serverTimestamp(),
      });
      await logAudit('create', 'video_items', ref.id, `Added video (${status}): ${truncate(title, 80)}`);
      setTitle('');
      setDescription('');
      setVideoUrl('');
      setThumbnailUrl('');
      setDurationLabel('');
      setStartTimeSeconds(0);
      await Promise.all([refreshPublicContent(), reloadAdminData()]);
      showToast('Video entry saved.');
    } catch (err) {
      setErrorMsg(friendlySaveError(err, 'Could not save video entry.'));
    } finally {
      setSaving(false);
    }
  };

  const deleteVideo = async (id: string) => {
    if (!isSuper) return setErrorMsg('Only Super Admins can delete video entries.');
    try {
      await deleteDoc(doc(db, 'video_items', id));
      await logAudit('delete', 'video_items', id, 'Deleted video entry.');
      await Promise.all([refreshPublicContent(), reloadAdminData()]);
      showToast('Video entry deleted.');
    } catch (err) {
      setErrorMsg(friendlySaveError(err, 'Could not delete video entry.'));
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreate} className={cardCls}>
        <div className="flex items-center gap-2.5 border-b border-[#DFE8EF] pb-3">
          <Video className="w-5 h-5 text-[#087EA4]" />
          <div>
            <h1 className="text-xl font-semibold text-[#020B2D]">Product Videos &amp; Walkthroughs</h1>
            <p className="text-xs text-[#536579]">
              Add genuine video URLs and durations only. Leave URL blank to link to a timestamp of the uploaded pitch film.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input required placeholder="Video Title" value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} />
          <input required placeholder="Category (e.g. Platform Overview)" value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls} />
          <input placeholder="Video URL (https:// or /assets/...)" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} className={inputCls} />
          <input placeholder="Thumbnail URL (optional)" value={thumbnailUrl} onChange={(e) => setThumbnailUrl(e.target.value)} className={inputCls} />
          <input placeholder="Duration label (e.g. 1:53)" value={durationLabel} onChange={(e) => setDurationLabel(e.target.value)} className={inputCls} />
          <div className="grid grid-cols-2 gap-2">
            <input type="number" min={0} placeholder="Start sec" value={startTimeSeconds} onChange={(e) => setStartTimeSeconds(Number(e.target.value))} className={inputCls} />
            <input type="number" min={0} max={999} placeholder="Order" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} className={inputCls} />
          </div>
          <textarea rows={2} placeholder="Short description" value={description} onChange={(e) => setDescription(e.target.value)} className={`${inputCls} sm:col-span-2`} />
        </div>
        <div className="flex items-center gap-3">
          <select value={status} onChange={(e) => setStatus(e.target.value as 'draft' | 'published')} className="px-3 py-2 text-sm rounded-lg border border-[#DFE8EF] bg-white">
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
          <button type="submit" disabled={saving || !canEdit} className={btnPrimary}>
            <Plus className="w-4 h-4" /> Save Video Item
          </button>
        </div>
      </form>

      <div className={cardCls}>
        <h2 className="text-base font-semibold text-[#020B2D]">CMS Video Library ({rows.length})</h2>
        {rows.length === 0 ? (
          <p className="text-sm text-[#536579] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#087EA4]" />
            Built-in verified pitch film (/assets/aistudio/TAQVION_HMS_pitch_voiceD_4735e791.mp4, 1:53) is active on the public site.
          </p>
        ) : (
          <div className="divide-y divide-[#DFE8EF]">
            {rows.map((v) => (
              <div key={v.id} className="py-3 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#020B2D] truncate">{v.title}</p>
                  <p className="text-xs text-[#536579]">
                    {v.category} · {v.status} {v.durationLabel ? `· ${v.durationLabel}` : ''}
                  </p>
                </div>
                {isSuper && (
                  <button type="button" onClick={() => void deleteVideo(v.id)} aria-label="Delete video" className="p-2 text-slate-400 hover:text-red-600 cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
