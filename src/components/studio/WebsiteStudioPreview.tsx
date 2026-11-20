import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Globe,
  Monitor,
  Smartphone,
  Download,
  Sparkles,
  RefreshCw,
  Image as ImageIcon,
  ImagePlus,
  Plus,
  Check,
  Code,
  FileCode2,
  ExternalLink,
  Mail,
  Zap,
  CheckCircle2,
  Trash2,
  X,
  Maximize2,
  Minimize2,
  MoreVertical,
  Edit3,
  Pencil,
  Save,
  ChevronDown,
  ChevronRight,
  Menu,
  Lock,
  ShieldCheck,
  AlertCircle,
  Copy,
  Clock,
  Phone,
  MapPin,
  CloudUpload,
  HelpCircle,
  KeyRound,
  Layers,
} from 'lucide-react';
import { GeneratedWebsiteProject, GeneratedFile, WebsiteDnsRecord, WebsiteHiddenModal } from '../../types';
import { useApp } from '../../context/AppContext';
import { downloadProjectZip } from '../../utils/zipDownloader';

interface WebsiteStudioPreviewProps {
  websiteProject: GeneratedWebsiteProject;
  isLoading: boolean;
  onUpdateWebsite: (updated: GeneratedWebsiteProject) => void;
  onLoadArchivedWebsite: (site: GeneratedWebsiteProject) => void;
  onReformat: (formatType: string) => void;
  onAddImage: (imageUrl: string, label: string) => void;
  onRemoveImage: (imageId: string) => void;
  onToggleFeature: (featureId: string) => void;
}

export const WebsiteStudioPreview: React.FC<WebsiteStudioPreviewProps> = ({
  websiteProject,
  isLoading,
  onUpdateWebsite,
  onLoadArchivedWebsite,
  onReformat,
  onAddImage,
  onRemoveImage,
  onToggleFeature,
}) => {
  const {
    businessInfo,
    addToast,
    celebrate,
    websiteArchive,
    publishWebsite,
    unpublishWebsite,
    deleteWebsiteFromArchive,
  } = useApp();

  const [previewMode, setPreviewMode] = useState<'web' | 'mobile'>('web');
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Top-left 3-dotted straight-line menu inside website & Actions dropdown state
  const [isCornerMenuOpen, setIsCornerMenuOpen] = useState(false);
  const [isActionsExpanded, setIsActionsExpanded] = useState(false);

  // Edit Ready Mode, per-section Pencil toggles, Header 3-dotted menu, Hidden Modals & Picture Editing
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingSections, setEditingSections] = useState<Record<string, boolean>>({});
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false);
  const [activeHiddenModalId, setActiveHiddenModalId] = useState<string | null>(null);
  const [pictureContextMenuId, setPictureContextMenuId] = useState<string | null>(null);
  const [pendingPictureId, setPendingPictureId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [draftSite, setDraftSite] = useState<GeneratedWebsiteProject>(websiteProject);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Publish / Unpublish Modal state
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [showUnpublishConfirm, setShowUnpublishConfirm] = useState(false);
  const [suggestedSlug, setSuggestedSlug] = useState('');
  const [domainSuffix, setDomainSuffix] = useState<'reach.web' | 'reach.free'>('reach.web');
  const [isPublishingCloud, setIsPublishingCloud] = useState(false);

  // Add Domain flow & separate DNS Check Modal state
  const [showAddDomainPanel, setShowAddDomainPanel] = useState(false);
  const [showDnsCheckModal, setShowDnsCheckModal] = useState(false);
  const [customDomainInput, setCustomDomainInput] = useState('');
  const [domainCheckStatus, setDomainCheckStatus] = useState<
    'idle' | 'checking' | 'unavailable' | 'verifying-dns' | 'valid'
  >('idle');
  const [domainStatusMessage, setDomainStatusMessage] = useState('');
  const [domainStatusReason, setDomainStatusReason] = useState('');
  const [backendDnsRecords, setBackendDnsRecords] = useState<WebsiteDnsRecord[]>([]);
  const [waitSecondsLeft, setWaitSecondsLeft] = useState(0);
  const [copiedRecordId, setCopiedRecordId] = useState<string | null>(null);

  // Code preview & image import state
  const [selectedFile, setSelectedFile] = useState<GeneratedFile | null>(websiteProject.files[0] || null);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [customImageLabel, setCustomImageLabel] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
  const [archiveFilter, setArchiveFilter] = useState<'all' | 'published' | 'unpublished'>('all');

  // Keep draft synced when websiteProject changes externally (generation / archive load)
  useEffect(() => {
    setDraftSite(websiteProject);
    setHasUnsavedChanges(false);
    setIsEditMode(false);
    setEditingSections({});
    setHeaderMenuOpen(false);
    setActiveHiddenModalId(null);
    setPictureContextMenuId(null);
    const defaultSlug =
      websiteProject.subdomain ||
      websiteProject.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') ||
      'my-website';
    setSuggestedSlug(defaultSlug);
    if (websiteProject.domainSuffix) {
      setDomainSuffix(websiteProject.domainSuffix);
    }
    if (websiteProject.customDomain) {
      setCustomDomainInput(websiteProject.customDomain);
    }
  }, [websiteProject]);

  // Fetch backend-linked DNS records whenever site/slug/suffix changes
  useEffect(() => {
    let active = true;
    fetch('/api/dns-records', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        siteId: draftSite.id,
        slug: suggestedSlug || 'site',
        domainSuffix,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data?.records)) {
          setBackendDnsRecords(data.records);
        }
      })
      .catch(() => {
        // fallback computed records will be used
      });
    return () => {
      active = false;
    };
  }, [draftSite.id, suggestedSlug, domainSuffix]);

  // Automatic Custom Domain availability & DNS configuration check on input change
  useEffect(() => {
    const val = customDomainInput.trim().toLowerCase();
    if (!val) {
      setDomainCheckStatus('idle');
      setDomainStatusMessage('');
      setDomainStatusReason('');
      return;
    }

    let cancelled = false;
    setDomainCheckStatus('checking');
    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/verify-dns', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            domain: val,
            siteId: draftSite.id,
            slug: suggestedSlug || 'site',
            domainSuffix,
          }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (Array.isArray(data?.records)) {
          setBackendDnsRecords(data.records);
        }
        if (data?.available && data?.configured) {
          setDomainCheckStatus('valid');
          setDomainStatusMessage(
            data.statusText || `DNS check: https://${val} is Available & Valid!`
          );
          setDomainStatusReason('');
        } else {
          setDomainCheckStatus('unavailable');
          setDomainStatusMessage(data?.statusText || 'DNS check: Domain NOT available');
          setDomainStatusReason(
            data?.reason || 'Domain not yet found or DNS keys not configured.'
          );
        }
      } catch {
        if (cancelled) return;
        setDomainCheckStatus('unavailable');
        setDomainStatusMessage('DNS check: Domain NOT available');
        setDomainStatusReason('DNS records could not be verified for this domain yet.');
      }
    }, 450);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [customDomainInput, draftSite.id, suggestedSlug, domainSuffix]);

  // DNS Propagation Wait Timer -> verifies with backend and resolves to green "Available and Valid"
  useEffect(() => {
    if (domainCheckStatus !== 'verifying-dns') return;
    if (waitSecondsLeft <= 0) {
      const targetDomain = customDomainInput.trim().toLowerCase();
      fetch('/api/verify-dns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain: targetDomain,
          siteId: draftSite.id,
          slug: suggestedSlug || 'site',
          domainSuffix,
          completeVerification: true,
        }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data?.available && data?.configured) {
            setDomainCheckStatus('valid');
            setDomainStatusMessage(
              `DNS check: https://${targetDomain} is Available & Valid (HTTPS enforced)`
            );
            setDomainStatusReason('');
            const updatedSite: GeneratedWebsiteProject = {
              ...draftSite,
              customDomain: targetDomain,
              customDomainStatus: 'valid',
            };
            onUpdateWebsite(updatedSite);
            celebrate();
            addToast(
              'Custom Domain Validated',
              `https://${targetDomain} is now live & secure!`,
              'success'
            );
          } else {
            setDomainCheckStatus('unavailable');
            setDomainStatusMessage(data?.statusText || 'DNS check: Domain NOT available');
            setDomainStatusReason(data?.reason || 'Domain cannot be claimed or failed DNS check.');
          }
        })
        .catch(() => {
          setDomainCheckStatus('unavailable');
          setDomainStatusMessage('DNS check: Domain NOT available');
          setDomainStatusReason('Verification request failed. Please try again.');
        });
      return;
    }

    const interval = setTimeout(() => {
      setWaitSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(interval);
  }, [domainCheckStatus, waitSecondsLeft]);

  const activeSections =
    draftSite.sections && draftSite.sections.length > 0
      ? draftSite.sections
      : [
          { id: 'sec-home', name: 'Home', headline: `Welcome to ${draftSite.name}`, description: draftSite.tagline, ctaText: 'Get Started' },
          { id: 'sec-about', name: 'About', headline: `About ${draftSite.name}`, description: 'Driven by clarity, craft, and client outcomes.' },
          { id: 'sec-services', name: 'Services', headline: 'Our Services', description: 'Solutions designed to elevate your experience.' },
          { id: 'sec-contacts', name: 'Contacts', headline: 'Contacts', description: 'Reach out anytime via phone or email.' },
        ];

  const contactsInfo = draftSite.contactDetails || {
    email: businessInfo.contactInfo.email || 'hello@website.com',
    phone: businessInfo.contactInfo.phone || '+1 (415) 890-3412',
    address: businessInfo.contactInfo.address || '548 Market St, San Francisco, CA',
  };

  const getDefaultHiddenModals = (site: GeneratedWebsiteProject): WebsiteHiddenModal[] => [
    {
      id: 'modal-get-started',
      name: 'Get Started Modal',
      title: `Start Your Journey with ${site.name}`,
      body: `Submit your project details below to receive a personalized onboarding plan from ${site.name}.`,
      ctaText: 'Submit Request',
    },
    {
      id: 'modal-privacy',
      name: 'Privacy Policy Modal',
      title: 'Privacy & Security Policy',
      body: `${site.name} protects visitor communications with automatic HTTPS encryption and strict data privacy commitments.`,
      ctaText: 'Acknowledge',
    },
    {
      id: 'modal-terms',
      name: 'Terms of Service Modal',
      title: 'Terms & Conditions',
      body: `By accessing ${site.name}, you agree to standard service terms, copyright protections, and platform guidelines.`,
      ctaText: 'Accept Terms',
    },
    {
      id: 'modal-promo',
      name: 'Special Offer Modal',
      title: `Exclusive Launch Offer — ${site.name}`,
      body: 'Subscribe to unlock member updates, early releases, and priority client consultations.',
      ctaText: 'Claim Access',
    },
  ];

  const activeHiddenModals: WebsiteHiddenModal[] =
    draftSite.hiddenModals && draftSite.hiddenModals.length > 0
      ? draftSite.hiddenModals
      : getDefaultHiddenModals(draftSite);

  const activeHiddenModal = activeHiddenModals.find((m) => m.id === activeHiddenModalId) || null;

  const activeServicesList: string[] =
    draftSite.servicesList && draftSite.servicesList.length > 0
      ? draftSite.servicesList
      : (businessInfo.services && businessInfo.services.length > 0
          ? businessInfo.services
          : ['Strategy & Design', 'Cloud Delivery', '24/7 Client Support']
        ).slice(0, 3);

  // Manual Editing Helpers
  const updateDraftField = (updater: (prev: GeneratedWebsiteProject) => GeneratedWebsiteProject) => {
    setDraftSite((prev) => updater(prev));
    setHasUnsavedChanges(true);
  };

  const toggleSectionEdit = (sectionKey: string) => {
    setIsEditMode(true);
    setEditingSections((prev) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey],
    }));
  };

  const handleTriggerPictureChange = (imgId: string) => {
    setPendingPictureId(imgId);
    setPictureContextMenuId(null);
    setTimeout(() => {
      fileInputRef.current?.click();
    }, 0);
  };

  const handleDeviceFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !pendingPictureId) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const cleanLabel = file.name.replace(/\.[^.]+$/, '') || 'Uploaded Photo';
      updateDraftField((prev) => ({
        ...prev,
        importedImages: prev.importedImages.map((img) =>
          img.id === pendingPictureId ? { ...img, url: dataUrl, label: cleanLabel } : img
        ),
      }));
      addToast('Picture Replaced', `Loaded "${file.name}" from device. Click Save Changes to persist.`, 'success');
      setPendingPictureId(null);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDeletePictureInline = (imgId: string) => {
    setPictureContextMenuId(null);
    updateDraftField((prev) => ({
      ...prev,
      importedImages: prev.importedImages.filter((i) => i.id !== imgId),
    }));
    addToast('Picture Deleted', 'Removed image from website preview. Click Save Changes to persist.', 'info');
  };

  const handleSaveManualChanges = () => {
    if (!hasUnsavedChanges) return;
    const savedSite: GeneratedWebsiteProject = {
      ...draftSite,
      files: draftSite.files.map((f) => {
        if (f.path === 'index.html') {
          return {
            ...f,
            content: `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>${draftSite.name}</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.tsx"></script>\n  </body>\n</html>`,
          };
        }
        return f;
      }),
    };
    onUpdateWebsite(savedSite);
    setHasUnsavedChanges(false);
    setIsEditMode(false);
    setEditingSections({});
    setHeaderMenuOpen(false);
    setPictureContextMenuId(null);
    setIsCornerMenuOpen(false);
    setIsActionsExpanded(false);
    celebrate();
    addToast(
      'Changes Saved',
      savedSite.publishStatus === 'published' && savedSite.publishedUrl
        ? `Updated live hosted website at ${savedSite.publishedUrl}`
        : `Saved edits to "${savedSite.name}" and updated archive.`,
      'success'
    );
  };

  const handleDownloadZip = async () => {
    setIsDownloading(true);
    try {
      await downloadProjectZip(draftSite.name, draftSite.files, `${draftSite.name}-website`);
      celebrate();
      addToast('Downloaded as Zip', `Exported full ${draftSite.name} website package (.zip)`, 'success');
    } catch {
      addToast('Download Failed', 'Could not generate zip archive', 'error');
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePublishConfirm = () => {
    const cleanSlug =
      suggestedSlug
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '') || 'reach-site';

    setIsPublishingCloud(true);
    setTimeout(() => {
      const published = publishWebsite(draftSite, cleanSlug, domainSuffix);
      onUpdateWebsite(published);
      setIsPublishingCloud(false);
      celebrate();
      addToast(
        'Website Published (HTTPS Enforced)',
        `Live securely at ${published.publishedUrl}`,
        'success'
      );
    }, 800);
  };

  const handleConfirmUnpublish = () => {
    unpublishWebsite(draftSite.id);
    const updated: GeneratedWebsiteProject = {
      ...draftSite,
      publishStatus: 'unpublished',
      publishedUrl: undefined,
    };
    onUpdateWebsite(updated);
    setShowUnpublishConfirm(false);
    setShowPublishModal(false);
    setIsCornerMenuOpen(false);
    addToast('Website Unpublished', `"${draftSite.name}" has been taken offline and moved to Unpublished drafts.`, 'info');
  };

  const handleImageImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customImageUrl.trim()) return;
    onAddImage(customImageUrl.trim(), customImageLabel.trim() || 'Brand Picture');
    setCustomImageUrl('');
    setCustomImageLabel('');
    addToast('Picture Imported', 'Added image into website showcase gallery!', 'success');
  };

  const fallbackDnsRecords: WebsiteDnsRecord[] = [
    {
      id: 'key-1',
      simplifiedKey: 'reach-site-1001',
      label: 'Site Verification Key',
      type: 'TXT',
      host: '@',
      value: 'reach-site-1001',
    },
    {
      id: 'key-2',
      simplifiedKey: 'reach-site-1002',
      label: 'HTTPS SSL Security Key',
      type: 'TXT',
      host: '@',
      value: 'reach-site-1002',
    },
    {
      id: 'key-3',
      simplifiedKey: 'reach-site-1003',
      label: 'Edge Routing Key',
      type: 'TXT',
      host: '@',
      value: 'reach-site-1003',
    },
    {
      id: 'cname-1',
      simplifiedKey: 'reach-cname-1001',
      label: 'Primary Web Alias CNAME',
      type: 'CNAME',
      host: 'www',
      value: 'reach-cname-1001',
    },
  ];

  const dnsConfigurationRecords: WebsiteDnsRecord[] =
    backendDnsRecords.length > 0 ? backendDnsRecords : fallbackDnsRecords;

  const handleCopyRecord = (id: string, val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedRecordId(id);
    addToast('Copied DNS Record', val, 'info');
    setTimeout(() => setCopiedRecordId(null), 1800);
  };

  const sampleImportImages = [
    { label: 'Executive Workspace', url: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1200&q=80' },
    { label: 'Modern Team Collab', url: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=80' },
    { label: 'Growth Metrics Chart', url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80' },
  ];

  const filteredArchive = websiteArchive.filter((site) => {
    if (archiveFilter === 'published') return site.publishStatus === 'published';
    if (archiveFilter === 'unpublished') return site.publishStatus !== 'published';
    return true;
  });

  // Reusable Top-Left Translucent Straight-Line Floating Menu (Inside Opened Website)
  const renderInsideWebsiteFloatingMenu = () => (
    <div className="absolute top-3 left-3 z-40">
      {!isCornerMenuOpen ? (
        <button
          type="button"
          onClick={() => {
            setIsCornerMenuOpen(true);
            setIsActionsExpanded(false);
          }}
          className="w-9 h-9 rounded-full bg-[#090916]/65 hover:bg-[#090916]/85 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shadow-xl transition-all cursor-pointer group relative"
          title="Open Website Options"
        >
          <MoreVertical className="w-4 h-4" />
          <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute left-11 top-1/2 -translate-y-1/2 whitespace-nowrap px-2 py-1 rounded-md bg-black/90 text-white text-[10px] font-bold border border-white/15 shadow-lg">
            Menu
          </span>
        </button>
      ) : (
        <motion.div
          initial={{ opacity: 0, width: 40 }}
          animate={{ opacity: 1, width: 'auto' }}
          className="inline-flex items-center gap-1.5 px-1.5 py-1 rounded-full bg-[#090916]/70 backdrop-blur-md border border-white/25 shadow-2xl"
        >
          {/* Same top-left position: '+' button to hide stretched options back */}
          <button
            type="button"
            onClick={() => {
              setIsCornerMenuOpen(false);
              setIsActionsExpanded(false);
            }}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer group relative shrink-0"
            title="Hide Options"
          >
            <Plus className="w-4 h-4" />
            <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute left-1/2 -translate-x-1/2 top-10 whitespace-nowrap px-2 py-0.5 rounded-md bg-black/90 text-white text-[10px] font-bold border border-white/15 shadow-lg z-50">
              Hide Options
            </span>
          </button>

          {/* 1. Actions Icon Button (opens text dropdown with Publish/Unpublish & Download as Zip) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsActionsExpanded((prev) => !prev)}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer group relative shrink-0 ${
                isActionsExpanded
                  ? 'bg-teal-500 text-slate-950'
                  : 'bg-white/10 hover:bg-teal-500/30 text-teal-300'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute left-1/2 -translate-x-1/2 top-10 whitespace-nowrap px-2 py-0.5 rounded-md bg-black/90 text-white text-[10px] font-bold border border-white/15 shadow-lg z-50">
                Actions
              </span>
            </button>

            {/* Text-Based Dropdown under Actions Icon */}
            <AnimatePresence>
              {isActionsExpanded && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="absolute left-0 top-10 w-44 rounded-xl bg-[#0F0F24]/95 backdrop-blur-md border border-white/20 shadow-2xl p-1.5 z-50 space-y-1"
                >
                  {draftSite.publishStatus === 'published' ? (
                    <button
                      type="button"
                      onClick={() => {
                        setShowUnpublishConfirm(true);
                        setIsActionsExpanded(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold text-rose-300 hover:bg-rose-500/20 transition-colors cursor-pointer"
                    >
                      Unpublish
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setShowPublishModal(true);
                        setIsActionsExpanded(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold text-emerald-300 hover:bg-emerald-500/20 transition-colors cursor-pointer"
                    >
                      Publish
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      handleDownloadZip();
                      setIsActionsExpanded(false);
                    }}
                    disabled={isDownloading}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold text-cyan-300 hover:bg-cyan-500/20 transition-colors cursor-pointer"
                  >
                    Download as Zip
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 2. Edit Icon Button */}
          <button
            type="button"
            onClick={() => {
              const next = !isEditMode;
              setIsEditMode(next);
              setIsActionsExpanded(false);
              if (!next) {
                setEditingSections({});
                setHeaderMenuOpen(false);
                setPictureContextMenuId(null);
              } else {
                addToast(
                  'Edit Mode Ready',
                  'Blue borders highlight editable sections. Click any top-right pencil icon to edit.',
                  'info'
                );
              }
            }}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer group relative shrink-0 ${
              isEditMode
                ? 'bg-blue-500 text-white shadow-md shadow-blue-500/40'
                : 'bg-white/10 hover:bg-blue-500/30 text-blue-300'
            }`}
          >
            <Pencil className="w-3.5 h-3.5" />
            <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute left-1/2 -translate-x-1/2 top-10 whitespace-nowrap px-2 py-0.5 rounded-md bg-black/90 text-white text-[10px] font-bold border border-white/15 shadow-lg z-50">
              {isEditMode ? 'Exit Edit' : 'Edit'}
            </span>
          </button>

          {/* 3. Save Changes Icon Button */}
          <button
            type="button"
            disabled={!hasUnsavedChanges}
            onClick={handleSaveManualChanges}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all group relative shrink-0 ${
              hasUnsavedChanges
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/40 hover:brightness-110 cursor-pointer'
                : 'bg-white/5 text-slate-500 cursor-not-allowed opacity-45'
            }`}
          >
            <Save className="w-3.5 h-3.5" />
            <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute left-1/2 -translate-x-1/2 top-10 whitespace-nowrap px-2 py-0.5 rounded-md bg-black/90 text-white text-[10px] font-bold border border-white/15 shadow-lg z-50">
              Save Changes
            </span>
          </button>
        </motion.div>
      )}
    </div>
  );

  // Reusable Desktop / Full-Screen Website Canvas (rendered inside Web View or Full Screen)
  const renderDesktopWebsiteCanvas = (fullViewport: boolean) => (
    <div
      className={`${
        fullViewport
          ? 'fixed inset-0 z-[70] bg-[#090912] flex flex-col'
          : 'w-full h-[640px] rounded-2xl bg-[#090912] border border-white/15 shadow-2xl flex flex-col overflow-hidden relative'
      }`}
    >
      {/* Browser Top Chrome */}
      <div className="px-4 py-2.5 bg-[#141424] border-b border-white/10 flex items-center justify-between gap-3 shrink-0 relative z-40">
        <div className="hidden sm:flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
        </div>

        {/* Enforced HTTPS URL Bar */}
        <div className="flex-1 max-w-md mx-2 px-3 py-1 rounded-lg bg-black/50 border border-white/10 text-[11px] font-mono text-slate-300 text-center truncate flex items-center justify-center gap-1.5">
          <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
          <span className="truncate">
            {draftSite.publishStatus === 'published' && draftSite.publishedUrl
              ? draftSite.publishedUrl
              : `https://${suggestedSlug || 'preview'}.${domainSuffix}`}
          </span>
          {draftSite.publishStatus === 'published' && (
            <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold shrink-0">
              HOSTED
            </span>
          )}
        </div>

        {/* Right Toolbar: Edit Status + View Full Screen / Back to Normal Display */}
        <div className="flex items-center gap-2 shrink-0">
          {isEditMode && (
            <span className="hidden md:inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-500/20 border border-blue-400/50 text-blue-300 text-[10px] font-bold">
              <Pencil className="w-3 h-3" />
              <span>Edit Ready</span>
            </span>
          )}

          {hasUnsavedChanges && (
            <button
              type="button"
              onClick={handleSaveManualChanges}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 font-extrabold text-[11px] shadow cursor-pointer"
            >
              <Save className="w-3 h-3" />
              <span>Save Changes</span>
            </button>
          )}

          {fullViewport ? (
            <button
              type="button"
              onClick={() => setIsFullScreen(false)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold text-xs shadow-lg cursor-pointer"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span>Back to Normal Display</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsFullScreen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-teal-500/20 text-teal-300 hover:text-white border border-white/15 font-bold text-[11px] transition-colors cursor-pointer"
              title="Open website across entire screen"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>View Full Screen</span>
            </button>
          )}
        </div>
      </div>

      {/* Opened Website Viewport Wrapper (contains Top-Left Translucent Menu + Scrollable Site + Hidden Modal Overlay) */}
      <div
        className="flex-1 relative overflow-hidden flex flex-col"
        onClick={() => {
          if (pictureContextMenuId) setPictureContextMenuId(null);
        }}
      >
        {/* Main Top-Left 3-Dotted Button INSIDE the Opened Website */}
        {renderInsideWebsiteFloatingMenu()}

        {/* Scrollable Website Content Canvas */}
        <div className="flex-1 overflow-y-auto font-sans text-white scroll-smooth">
          {/* 1. WEBSITE STICKY NAVIGATION HEADER */}
          <header
            className={`pl-14 pr-6 py-4 flex items-center justify-between backdrop-blur-md sticky top-0 bg-[#090912]/90 z-20 transition-all ${
              isEditMode
                ? 'border border-blue-400/90 ring-1 ring-blue-500/25 m-2 rounded-xl'
                : 'border-b border-white/10'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-teal-400 to-cyan-500 flex items-center justify-center font-black text-slate-950 text-xs shrink-0">
                {draftSite.name.charAt(0).toUpperCase()}
              </div>
              {editingSections['header'] ? (
                <input
                  type="text"
                  value={draftSite.name}
                  onChange={(e) => updateDraftField((prev) => ({ ...prev, name: e.target.value }))}
                  className="px-2 py-1 rounded bg-white/10 border border-blue-400 text-sm font-extrabold text-white focus:outline-none w-36"
                />
              ) : (
                <span className="text-sm font-extrabold tracking-tight">{draftSite.name}</span>
              )}
            </div>

            <div className="flex items-center gap-4">
              <nav className="flex items-center gap-4 text-xs text-slate-300 font-semibold flex-wrap">
                {activeSections.map((sec, idx) =>
                  editingSections['header'] ? (
                    <input
                      key={sec.id}
                      type="text"
                      value={sec.name}
                      onChange={(e) =>
                        updateDraftField((prev) => ({
                          ...prev,
                          sections: activeSections.map((s, sIdx) =>
                            sIdx === idx ? { ...s, name: e.target.value } : s
                          ),
                        }))
                      }
                      className="w-20 px-1.5 py-0.5 rounded bg-white/10 border border-blue-400 text-[11px] font-bold text-white focus:outline-none"
                    />
                  ) : (
                    <a key={sec.id} href={`#${sec.id}`} className="hover:text-teal-300 transition-colors">
                      {sec.name}
                    </a>
                  )
                )}

                {editingSections['header'] ? (
                  <input
                    type="text"
                    value={draftSite.headerCtaText || 'Get Started'}
                    onChange={(e) =>
                      updateDraftField((prev) => ({ ...prev, headerCtaText: e.target.value }))
                    }
                    className="w-24 px-2 py-1 rounded-lg bg-teal-500/20 border border-blue-400 text-xs font-extrabold text-teal-200 focus:outline-none"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveHiddenModalId(activeHiddenModals[0]?.id || null)}
                    className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-teal-400 to-cyan-500 text-slate-950 font-extrabold text-xs cursor-pointer"
                  >
                    {draftSite.headerCtaText || 'Get Started'}
                  </button>
                )}
              </nav>

              {/* Header Edit Controls (Only in Edit Mode: Header 3-Dotted Button + Top-Right Pencil Button) */}
              {isEditMode && (
                <div className="flex items-center gap-1.5 relative shrink-0">
                  {/* Header 3-Dotted Button -> Shows Pencil Button + List of Hidden Sections/Modals */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setHeaderMenuOpen((prev) => !prev);
                      }}
                      className="w-7 h-7 rounded-lg bg-blue-500/25 hover:bg-blue-500 text-blue-200 hover:text-white border border-blue-400/70 flex items-center justify-center transition-colors cursor-pointer"
                      title="Header Options & Hidden Modals"
                    >
                      <MoreVertical className="w-3.5 h-3.5" />
                    </button>

                    <AnimatePresence>
                      {headerMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          className="absolute right-0 top-9 w-64 rounded-2xl bg-[#101028] border border-blue-400/60 shadow-2xl p-2 z-50 space-y-1.5"
                        >
                          {/* Pencil Button Row inside Header 3-dot menu */}
                          <button
                            type="button"
                            onClick={() => {
                              toggleSectionEdit('header');
                              setHeaderMenuOpen(false);
                            }}
                            className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-blue-500/20 hover:bg-blue-500/35 text-xs font-bold text-white border border-blue-400/40 cursor-pointer"
                          >
                            <span className="flex items-center gap-2">
                              <Pencil className="w-3.5 h-3.5 text-blue-300" />
                              <span>{editingSections['header'] ? 'Finish Header Edit' : 'Edit Header Navigation'}</span>
                            </span>
                          </button>

                          <div className="pt-1 border-t border-white/10">
                            <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-300 flex items-center gap-1.5">
                              <Layers className="w-3 h-3" />
                              <span>Hidden Sections & Modals</span>
                            </div>
                            <div className="space-y-1">
                              {activeHiddenModals.map((modal) => (
                                <button
                                  key={modal.id}
                                  type="button"
                                  onClick={() => {
                                    setActiveHiddenModalId(modal.id);
                                    setHeaderMenuOpen(false);
                                  }}
                                  className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-slate-200 hover:bg-white/10 hover:text-white transition-colors flex items-center justify-between cursor-pointer"
                                >
                                  <span className="truncate">{modal.name}</span>
                                  <span className="text-[10px] text-blue-300 font-semibold shrink-0 ml-2">Open</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Top-Right Header Pencil Icon Button */}
                  <button
                    type="button"
                    onClick={() => toggleSectionEdit('header')}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer shadow ${
                      editingSections['header']
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-blue-500 hover:bg-blue-400 text-white'
                    }`}
                    title={editingSections['header'] ? 'Done editing header' : 'Edit Header'}
                  >
                    {editingSections['header'] ? <Check className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
                  </button>
                </div>
              )}
            </div>
          </header>

          {/* 2. HOME SECTION */}
          {activeSections[0] && (
            <section
              id={activeSections[0].id}
              className={`px-8 py-14 text-center max-w-3xl mx-auto space-y-5 transition-all ${
                isEditMode ? 'border border-blue-400/90 ring-1 ring-blue-500/20 rounded-xl my-4 relative' : ''
              }`}
            >
              {isEditMode && (
                <button
                  type="button"
                  onClick={() => toggleSectionEdit(activeSections[0].id)}
                  className={`absolute top-3 right-3 w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer shadow z-20 ${
                    editingSections[activeSections[0].id]
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-blue-500 hover:bg-blue-400 text-white'
                  }`}
                  title="Edit Home Section"
                >
                  {editingSections[activeSections[0].id] ? <Check className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
                </button>
              )}

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-500/30 text-teal-300 text-[11px] font-bold">
                <Sparkles className="w-3 h-3 text-teal-400" />
                {editingSections[activeSections[0].id] ? (
                  <input
                    type="text"
                    value={draftSite.websiteType || 'Official Platform'}
                    onChange={(e) => updateDraftField((prev) => ({ ...prev, websiteType: e.target.value }))}
                    className="bg-black/40 border border-blue-400 rounded px-2 py-0.5 text-[11px] text-white focus:outline-none"
                  />
                ) : (
                  <span>{draftSite.websiteType || 'Official Platform'}</span>
                )}
              </div>

              {editingSections[activeSections[0].id] ? (
                <input
                  type="text"
                  value={activeSections[0].headline}
                  onChange={(e) =>
                    updateDraftField((prev) => ({
                      ...prev,
                      sections: activeSections.map((s, idx) => (idx === 0 ? { ...s, headline: e.target.value } : s)),
                    }))
                  }
                  className="w-full text-center text-2xl sm:text-3xl font-black bg-white/10 border border-blue-400 rounded-xl px-3 py-2 text-white focus:outline-none"
                />
              ) : (
                <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                  {activeSections[0].headline}
                </h2>
              )}

              {editingSections[activeSections[0].id] ? (
                <textarea
                  rows={2}
                  value={activeSections[0].description}
                  onChange={(e) =>
                    updateDraftField((prev) => ({
                      ...prev,
                      sections: activeSections.map((s, idx) => (idx === 0 ? { ...s, description: e.target.value } : s)),
                    }))
                  }
                  className="w-full text-center text-xs sm:text-sm bg-white/10 border border-blue-400 rounded-xl p-2.5 text-slate-200 focus:outline-none"
                />
              ) : (
                <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
                  {activeSections[0].description}
                </p>
              )}

              <div className="flex items-center justify-center gap-3 pt-2">
                {editingSections[activeSections[0].id] ? (
                  <input
                    type="text"
                    value={activeSections[0].ctaText || 'Explore Services'}
                    onChange={(e) =>
                      updateDraftField((prev) => ({
                        ...prev,
                        sections: activeSections.map((s, idx) => (idx === 0 ? { ...s, ctaText: e.target.value } : s)),
                      }))
                    }
                    className="px-4 py-2 rounded-xl bg-teal-500/20 border border-blue-400 text-xs font-extrabold text-teal-200 text-center focus:outline-none"
                  />
                ) : (
                  <a
                    href="#sec-services"
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-500 text-slate-950 font-extrabold text-xs shadow-lg shadow-teal-500/25"
                  >
                    {activeSections[0].ctaText || 'Explore Services'}
                  </a>
                )}
                <a
                  href="#sec-contacts"
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs border border-white/10"
                >
                  Contact Us
                </a>
              </div>
            </section>
          )}

          {/* 3. PICTURE SHOWCASE GALLERY (Each Picture Has Blue Border, Change Icon -> File Browser & Right-Click Menu) */}
          {draftSite.importedImages.length > 0 && (
            <section
              className={`px-8 py-8 bg-[#0F0F1E]/60 space-y-4 transition-all ${
                isEditMode
                  ? 'border border-blue-400/90 ring-1 ring-blue-500/20 rounded-xl mx-4 my-4 relative'
                  : 'border-y border-white/10'
              }`}
            >
              {isEditMode && (
                <button
                  type="button"
                  onClick={() => toggleSectionEdit('gallery')}
                  className={`absolute top-3 right-3 w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer shadow z-20 ${
                    editingSections['gallery']
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-blue-500 hover:bg-blue-400 text-white'
                  }`}
                  title="Edit Showcase Section"
                >
                  {editingSections['gallery'] ? <Check className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
                </button>
              )}

              <div className="flex items-center justify-between max-w-4xl mx-auto">
                <div>
                  <h3 className="text-sm font-bold text-white">Featured Showcase</h3>
                  <p className="text-[11px] text-slate-400">
                    {isEditMode
                      ? 'Left-click the top-right Change icon on any picture for Change Picture or Delete options'
                      : 'Curated imagery embedded across your platform'}
                  </p>
                </div>
                <span className="text-[10px] text-teal-300 font-mono">HTTPS Media</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-4xl mx-auto">
                {draftSite.importedImages.map((img) => (
                  <div
                    key={img.id}
                    className={`rounded-xl overflow-hidden shadow-md group relative aspect-video transition-all ${
                      isEditMode
                        ? 'border-2 border-blue-400/90 ring-1 ring-blue-500/30'
                        : 'border border-white/10'
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={img.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    {/* Top-right Change Button Icon (Left-click opens Change Picture / Delete options) */}
                    {isEditMode && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPictureContextMenuId((prev) => (prev === img.id ? null : img.id));
                        }}
                        className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-blue-500 hover:bg-blue-400 text-white shadow-lg flex items-center justify-center cursor-pointer z-40"
                        title="Click for Change Picture or Delete"
                      >
                        <ImagePlus className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {/* Left-Click Action Overlay with 'Change Picture' and 'Delete' Buttons */}
                    {isEditMode && pictureContextMenuId === img.id && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute inset-0 bg-black/75 backdrop-blur-xs flex flex-col items-center justify-center gap-2 p-3 z-30"
                      >
                        <button
                          type="button"
                          onClick={() => handleTriggerPictureChange(img.id)}
                          className="w-full max-w-[150px] py-1.5 px-3 rounded-lg bg-blue-500 hover:bg-blue-400 text-white text-xs font-bold shadow cursor-pointer"
                        >
                          Change Picture
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePictureInline(img.id)}
                          className="w-full max-w-[150px] py-1.5 px-3 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold shadow cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    )}

                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-2 text-[10px] font-bold text-white flex items-center justify-between gap-2">
                      {editingSections['gallery'] ? (
                        <input
                          type="text"
                          value={img.label}
                          onChange={(e) =>
                            updateDraftField((prev) => ({
                              ...prev,
                              importedImages: prev.importedImages.map((item) =>
                                item.id === img.id ? { ...item, label: e.target.value } : item
                              ),
                            }))
                          }
                          className="w-full bg-black/70 border border-blue-400 rounded px-1.5 py-0.5 text-[10px] text-white focus:outline-none"
                        />
                      ) : (
                        <span className="truncate">{img.label}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 4. REMAINING DYNAMIC SECTIONS (About, Services, Extras, Contacts) */}
          <div className={isEditMode ? 'space-y-4 px-4 pb-4' : 'divide-y divide-white/10'}>
            {activeSections.slice(1).map((sec, idx) => {
              const realIndex = idx + 1;
              const isContacts = sec.name.toLowerCase().includes('contact');
              const isEditingThis = Boolean(editingSections[sec.id]);

              return (
                <section
                  key={sec.id}
                  id={sec.id}
                  className={`px-8 py-12 max-w-4xl mx-auto space-y-6 transition-all ${
                    isEditMode
                      ? 'border border-blue-400/90 ring-1 ring-blue-500/20 rounded-xl relative bg-white/[0.015]'
                      : ''
                  }`}
                >
                  {/* Top-Right Pencil Icon Button on Section Border */}
                  {isEditMode && (
                    <button
                      type="button"
                      onClick={() => toggleSectionEdit(sec.id)}
                      className={`absolute top-3 right-3 w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer shadow z-20 ${
                        isEditingThis
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-blue-500 hover:bg-blue-400 text-white'
                      }`}
                      title={isEditingThis ? `Finish editing ${sec.name}` : `Edit ${sec.name}`}
                    >
                      {isEditingThis ? <Check className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
                    </button>
                  )}

                  <div className="text-center space-y-2">
                    {isEditingThis ? (
                      <input
                        type="text"
                        value={sec.name}
                        onChange={(e) =>
                          updateDraftField((prev) => ({
                            ...prev,
                            sections: activeSections.map((item, sIdx) =>
                              sIdx === realIndex ? { ...item, name: e.target.value } : item
                            ),
                          }))
                        }
                        className="text-center text-[10px] font-bold uppercase tracking-widest text-teal-300 bg-white/10 border border-blue-400 rounded px-2 py-0.5 focus:outline-none"
                      />
                    ) : (
                      <span className="text-[10px] font-bold uppercase tracking-widest text-teal-400 block">
                        {sec.name}
                      </span>
                    )}

                    {isEditingThis ? (
                      <input
                        type="text"
                        value={sec.headline}
                        onChange={(e) =>
                          updateDraftField((prev) => ({
                            ...prev,
                            sections: activeSections.map((item, sIdx) =>
                              sIdx === realIndex ? { ...item, headline: e.target.value } : item
                            ),
                          }))
                        }
                        className="w-full text-center text-xl font-black bg-white/10 border border-blue-400 rounded-xl px-3 py-1.5 text-white focus:outline-none"
                      />
                    ) : (
                      <h3 className="text-2xl font-black text-white">{sec.headline}</h3>
                    )}

                    {isEditingThis ? (
                      <textarea
                        rows={2}
                        value={sec.description}
                        onChange={(e) =>
                          updateDraftField((prev) => ({
                            ...prev,
                            sections: activeSections.map((item, sIdx) =>
                              sIdx === realIndex ? { ...item, description: e.target.value } : item
                            ),
                          }))
                        }
                        className="w-full text-center text-xs bg-white/10 border border-blue-400 rounded-xl p-2 text-slate-300 focus:outline-none"
                      />
                    ) : (
                      <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
                        {sec.description}
                      </p>
                    )}
                  </div>

                  {/* Extra Cards for Services Section */}
                  {sec.name.toLowerCase().includes('service') && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                      {activeServicesList.map((svc, sIdx) => (
                        <div key={sIdx} className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
                          <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-300 flex items-center justify-center font-bold text-xs">
                            0{sIdx + 1}
                          </div>
                          {isEditingThis ? (
                            <input
                              type="text"
                              value={svc}
                              onChange={(e) =>
                                updateDraftField((prev) => ({
                                  ...prev,
                                  servicesList: activeServicesList.map((srv, rIdx) =>
                                    rIdx === sIdx ? e.target.value : srv
                                  ),
                                }))
                              }
                              className="w-full px-2 py-1 rounded bg-white/10 border border-blue-400 text-xs font-bold text-white focus:outline-none"
                            />
                          ) : (
                            <div className="text-xs font-bold text-white">{svc}</div>
                          )}
                          <div className="text-[11px] text-slate-400">
                            Tailored execution aligned with {draftSite.name}.
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Contacts Card & Form */}
                  {isContacts && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                      <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3 text-xs">
                        <div className="font-bold text-white text-sm">Direct Channels</div>
                        <div className="flex items-center gap-2.5 text-slate-300">
                          <Mail className="w-4 h-4 text-teal-400 shrink-0" />
                          {isEditingThis ? (
                            <input
                              type="text"
                              value={contactsInfo.email}
                              onChange={(e) =>
                                updateDraftField((prev) => ({
                                  ...prev,
                                  contactDetails: { ...contactsInfo, email: e.target.value },
                                }))
                              }
                              className="flex-1 px-2 py-1 rounded bg-white/10 border border-blue-400 text-white text-xs focus:outline-none"
                            />
                          ) : (
                            <span>{contactsInfo.email}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2.5 text-slate-300">
                          <Phone className="w-4 h-4 text-teal-400 shrink-0" />
                          {isEditingThis ? (
                            <input
                              type="text"
                              value={contactsInfo.phone}
                              onChange={(e) =>
                                updateDraftField((prev) => ({
                                  ...prev,
                                  contactDetails: { ...contactsInfo, phone: e.target.value },
                                }))
                              }
                              className="flex-1 px-2 py-1 rounded bg-white/10 border border-blue-400 text-white text-xs focus:outline-none"
                            />
                          ) : (
                            <span>{contactsInfo.phone}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2.5 text-slate-300">
                          <MapPin className="w-4 h-4 text-teal-400 shrink-0" />
                          {isEditingThis ? (
                            <input
                              type="text"
                              value={contactsInfo.address}
                              onChange={(e) =>
                                updateDraftField((prev) => ({
                                  ...prev,
                                  contactDetails: { ...contactsInfo, address: e.target.value },
                                }))
                              }
                              className="flex-1 px-2 py-1 rounded bg-white/10 border border-blue-400 text-white text-xs focus:outline-none"
                            />
                          ) : (
                            <span>{contactsInfo.address}</span>
                          )}
                        </div>
                      </div>

                      <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5">
                        <input
                          type="text"
                          placeholder="Your Name"
                          className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white placeholder-slate-500"
                        />
                        <input
                          type="email"
                          placeholder="Your Email"
                          className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white placeholder-slate-500"
                        />
                        {isEditingThis ? (
                          <input
                            type="text"
                            value={sec.ctaText || 'Send Message'}
                            onChange={(e) =>
                              updateDraftField((prev) => ({
                                ...prev,
                                sections: activeSections.map((item, sIdx) =>
                                  sIdx === realIndex ? { ...item, ctaText: e.target.value } : item
                                ),
                              }))
                            }
                            className="w-full py-2 px-3 rounded-xl bg-teal-500/20 border border-blue-400 text-white font-extrabold text-xs text-center focus:outline-none"
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={() => addToast('Contact Inquiry Preview', 'Live websites route messages directly to your inbox.', 'info')}
                            className="w-full py-2 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-500 text-slate-950 font-extrabold text-xs cursor-pointer"
                          >
                            {sec.ctaText || 'Send Message'}
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </section>
              );
            })}
          </div>

          {/* 5. FOOTER SECTION (With Quick Triggers for Hidden Modals & Thin Blue Border + Pencil in Edit Mode) */}
          <footer
            className={`px-8 py-6 bg-black/40 text-center text-[11px] text-slate-400 space-y-2 transition-all ${
              isEditMode
                ? 'border border-blue-400/90 ring-1 ring-blue-500/20 mx-4 mb-4 rounded-xl relative'
                : 'border-t border-white/10'
            }`}
          >
            {isEditMode && (
              <button
                type="button"
                onClick={() => toggleSectionEdit('footer')}
                className={`absolute top-2.5 right-2.5 w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer shadow ${
                  editingSections['footer']
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-blue-500 hover:bg-blue-400 text-white'
                }`}
                title="Edit Footer"
              >
                {editingSections['footer'] ? <Check className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
              </button>
            )}

            {editingSections['footer'] ? (
              <input
                type="text"
                value={draftSite.footerText || `© ${new Date().getFullYear()} ${draftSite.name} · Protected by Automatic HTTPS`}
                onChange={(e) => updateDraftField((prev) => ({ ...prev, footerText: e.target.value }))}
                className="w-full max-w-lg mx-auto text-center px-3 py-1 rounded bg-white/10 border border-blue-400 text-white text-xs focus:outline-none"
              />
            ) : (
              <div>
                {draftSite.footerText || `© ${new Date().getFullYear()} ${draftSite.name} · Protected by Automatic HTTPS`}
              </div>
            )}

            <div className="flex items-center justify-center gap-4 text-[10px] text-slate-500 flex-wrap">
              {activeHiddenModals.map((modal) => (
                <button
                  key={modal.id}
                  type="button"
                  onClick={() => setActiveHiddenModalId(modal.id)}
                  className="hover:text-teal-300 underline cursor-pointer"
                >
                  {modal.name}
                </button>
              ))}
            </div>
          </footer>
        </div>

        {/* ========================================================= */}
        {/* OPENED HIDDEN SECTION / MODAL OVERLAY (Inside Web View)   */}
        {/* Enclosed in Thin Blue Border + Right-Sided Pencil Button  */}
        {/* ========================================================= */}
        <AnimatePresence>
          {activeHiddenModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-5"
            >
              <motion.div
                initial={{ scale: 0.95, y: 8 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 8 }}
                className={`w-full max-w-md rounded-2xl bg-[#101024] p-6 shadow-2xl space-y-4 relative ${
                  isEditMode
                    ? 'border-2 border-blue-400/95 ring-2 ring-blue-500/30'
                    : 'border border-white/15'
                }`}
              >
                {/* Modal Header with Right-Sided Pencil Button (in Edit Mode) & Close Button */}
                <div className="flex items-start justify-between gap-3 pr-1">
                  <div className="space-y-1 flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-teal-400">
                      {activeHiddenModal.name}
                    </span>
                    {editingSections[`modal-${activeHiddenModal.id}`] ? (
                      <input
                        type="text"
                        value={activeHiddenModal.title}
                        onChange={(e) =>
                          updateDraftField((prev) => ({
                            ...prev,
                            hiddenModals: activeHiddenModals.map((m) =>
                              m.id === activeHiddenModal.id ? { ...m, title: e.target.value } : m
                            ),
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white/10 border border-blue-400 text-sm font-black text-white focus:outline-none"
                      />
                    ) : (
                      <h4 className="text-base font-black text-white">{activeHiddenModal.title}</h4>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* Right-sided Pencil button enforcing edit in modal content */}
                    {isEditMode && (
                      <button
                        type="button"
                        onClick={() => toggleSectionEdit(`modal-${activeHiddenModal.id}`)}
                        className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer shadow ${
                          editingSections[`modal-${activeHiddenModal.id}`]
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-blue-500 hover:bg-blue-400 text-white'
                        }`}
                        title={
                          editingSections[`modal-${activeHiddenModal.id}`]
                            ? 'Finish editing modal content'
                            : 'Edit modal content'
                        }
                      >
                        {editingSections[`modal-${activeHiddenModal.id}`] ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Pencil className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setActiveHiddenModalId(null)}
                      className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
                      title="Close modal"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {editingSections[`modal-${activeHiddenModal.id}`] ? (
                  <textarea
                    rows={4}
                    value={activeHiddenModal.body}
                    onChange={(e) =>
                      updateDraftField((prev) => ({
                        ...prev,
                        hiddenModals: activeHiddenModals.map((m) =>
                          m.id === activeHiddenModal.id ? { ...m, body: e.target.value } : m
                        ),
                      }))
                    }
                    className="w-full p-3 rounded-xl bg-white/10 border border-blue-400 text-xs text-slate-200 focus:outline-none leading-relaxed"
                  />
                ) : (
                  <p className="text-xs text-slate-300 leading-relaxed">{activeHiddenModal.body}</p>
                )}

                <div className="pt-1 flex items-center justify-end gap-2">
                  {editingSections[`modal-${activeHiddenModal.id}`] ? (
                    <input
                      type="text"
                      value={activeHiddenModal.ctaText}
                      onChange={(e) =>
                        updateDraftField((prev) => ({
                          ...prev,
                          hiddenModals: activeHiddenModals.map((m) =>
                            m.id === activeHiddenModal.id ? { ...m, ctaText: e.target.value } : m
                          ),
                        }))
                      }
                      className="px-3 py-2 rounded-xl bg-teal-500/20 border border-blue-400 text-xs font-bold text-teal-200 focus:outline-none"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveHiddenModalId(null);
                        addToast(activeHiddenModal.name, `"${activeHiddenModal.ctaText}" action triggered.`, 'info');
                      }}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-500 text-slate-950 font-extrabold text-xs cursor-pointer"
                    >
                      {activeHiddenModal.ctaText}
                    </button>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Hidden File Input for Browsing Device Pictures on Change Icon Click */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleDeviceFileSelected}
        className="hidden"
      />

      {/* Full-Screen Viewport Overlay */}
      {isFullScreen && renderDesktopWebsiteCanvas(true)}

      {/* Top Banner Toolbar */}
      <div className="p-4 rounded-2xl glass-panel border border-white/10 bg-[#0E0E1B] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <Globe className="w-5 h-5 text-teal-400" />
            <h3 className="text-base font-extrabold text-white">{draftSite.name}</h3>
            {draftSite.websiteType && (
              <span className="px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 text-[10px] font-bold border border-teal-500/30">
                {draftSite.websiteType}
              </span>
            )}
            {draftSite.publishStatus === 'published' && draftSite.publishedUrl ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40">
                <Lock className="w-2.5 h-2.5" />
                <span>{draftSite.publishedUrl}</span>
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full bg-white/10 text-slate-300 text-[10px] font-bold border border-white/10">
                Unpublished Draft
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">{draftSite.tagline}</p>
        </div>

        {/* Device Mode Switchers, View Full Screen & Publish */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-black/40 border border-white/10">
            <button
              type="button"
              onClick={() => setPreviewMode('web')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                previewMode === 'web'
                  ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-black shadow-md shadow-teal-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Monitor className="w-4 h-4" />
              <span>Web view</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPreviewMode('mobile');
                setMobileNavOpen(false);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                previewMode === 'mobile'
                  ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-black shadow-md shadow-teal-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span>Mobile screen</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsFullScreen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-teal-300 border border-teal-500/30 text-xs font-bold transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>View Full Screen</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPublishModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-500 hover:brightness-110 text-slate-950 text-xs font-extrabold shadow-lg shadow-teal-500/25 transition-all cursor-pointer"
          >
            <CloudUpload className="w-3.5 h-3.5" />
            <span>{draftSite.publishStatus === 'published' ? 'Hosting & Domain' : 'Publish Website'}</span>
          </button>
        </div>
      </div>

      {/* Main Split Layout: Left Controls & Directory Archive + Right Responsive Web Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT SIDE: Generated Code, Pictures, Publishing & Archive Listing (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* 1. Website Directory Archive: Published & Unpublished Websites Listing */}
          <div className="p-5 rounded-2xl glass-panel border border-white/10 bg-[#0E0E1B] space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-teal-400" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Website Directory Archive
                </h4>
              </div>
              <div className="flex items-center gap-1 bg-black/40 p-0.5 rounded-lg border border-white/10 text-[10px]">
                {(['all', 'published', 'unpublished'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setArchiveFilter(tab)}
                    className={`px-2 py-0.5 rounded-md font-bold capitalize cursor-pointer ${
                      archiveFilter === tab ? 'bg-teal-500 text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {filteredArchive.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-4">No websites in this filter yet.</p>
              ) : (
                filteredArchive.map((site) => {
                  const isPub = site.publishStatus === 'published';
                  const isCurrent = site.id === draftSite.id;
                  return (
                    <div
                      key={site.id}
                      className={`p-3 rounded-xl border transition-all space-y-1.5 ${
                        isCurrent
                          ? 'bg-teal-500/10 border-teal-400/50'
                          : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onLoadArchivedWebsite(site)}
                          className="text-xs font-bold text-white hover:text-teal-300 truncate text-left cursor-pointer"
                        >
                          {site.name}
                        </button>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase shrink-0 ${
                            isPub
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          }`}
                        >
                          {isPub ? 'Published' : 'Unpublished'}
                        </span>
                      </div>

                      {isPub && site.publishedUrl ? (
                        <div className="flex items-center justify-between text-[10px] font-mono text-emerald-300 bg-black/40 px-2 py-1 rounded-lg border border-emerald-500/20">
                          <span className="flex items-center gap-1 truncate">
                            <Lock className="w-2.5 h-2.5 shrink-0" />
                            <span className="truncate">{site.publishedUrl}</span>
                          </span>
                          <span className="text-[9px] text-emerald-400 font-bold shrink-0 ml-2">HTTPS Enforced</span>
                        </div>
                      ) : (
                        <div className="text-[10px] text-slate-400 flex items-center justify-between">
                          <span>{site.websiteType || 'Website Draft'}</span>
                          <span>{site.createdAt}</span>
                        </div>
                      )}

                      <div className="flex items-center justify-end gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => onLoadArchivedWebsite(site)}
                          className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[10px] font-semibold text-slate-200 cursor-pointer"
                        >
                          Open
                        </button>
                        {isPub ? (
                          <button
                            type="button"
                            onClick={() => {
                              onLoadArchivedWebsite(site);
                              setShowUnpublishConfirm(true);
                            }}
                            className="px-2 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-[10px] font-semibold text-rose-300 cursor-pointer"
                          >
                            Unpublish
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              onLoadArchivedWebsite(site);
                              setShowPublishModal(true);
                            }}
                            className="px-2 py-1 rounded-lg bg-teal-500/20 hover:bg-teal-500/30 text-[10px] font-semibold text-teal-300 cursor-pointer"
                          >
                            Publish
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteWebsiteFromArchive(site.id)}
                          className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                          title="Delete from archive"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* 2. Generated Code Files */}
          <div className="p-5 rounded-2xl glass-panel border border-white/10 bg-[#0E0E1B] space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <FileCode2 className="w-4 h-4 text-teal-400" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Generated Web Files ({draftSite.files.length})
                </h4>
              </div>
              <button
                type="button"
                onClick={handleDownloadZip}
                className="text-[11px] text-teal-300 hover:text-white font-bold flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3 h-3" />
                <span>Download as Zip</span>
              </button>
            </div>

            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {draftSite.files.map((file) => (
                <div
                  key={file.path}
                  onClick={() => {
                    setSelectedFile(file);
                    setShowCodeModal(true);
                  }}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Code className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                    <span className="text-xs font-mono font-medium text-slate-200 group-hover:text-white truncate">
                      {file.path}
                    </span>
                  </div>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                    ✓ Ready
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Imported Brand Pictures */}
          <div className="p-5 rounded-2xl glass-panel border border-white/10 bg-[#0E0E1B] space-y-3">
            <div className="border-b border-white/10 pb-2.5 flex items-center justify-between">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-cyan-400" />
                <span>Website Pictures ({draftSite.importedImages.length})</span>
              </h4>
              <button
                type="button"
                onClick={() => onReformat('modern-sections')}
                className="text-[11px] text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Re-generate</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {draftSite.importedImages.map((img) => (
                <div key={img.id} className="relative group rounded-xl overflow-hidden border border-white/10 aspect-video">
                  <img src={img.url} alt={img.label} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-between p-1.5">
                    <span className="text-[9px] text-white truncate max-w-[60px]">{img.label}</span>
                    <button
                      type="button"
                      onClick={() => onRemoveImage(img.id)}
                      className="p-1 rounded bg-rose-500/80 hover:bg-rose-600 text-white"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleImageImport} className="flex gap-2 pt-1">
              <input
                type="text"
                value={customImageUrl}
                onChange={(e) => setCustomImageUrl(e.target.value)}
                placeholder="Paste image URL (https://...)"
                className="flex-1 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-teal-400"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </form>

            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 flex-wrap">
              <span>Samples:</span>
              {sampleImportImages.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onAddImage(s.url, s.label)}
                  className="text-cyan-400 hover:text-white underline cursor-pointer"
                >
                  +{s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT SIDE: Responsive Website Preview (7 cols) */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center">
          {isLoading ? (
            <div className="w-full h-[640px] rounded-3xl bg-black border border-slate-800 shadow-2xl flex flex-col items-center justify-center p-8 text-center">
              <motion.div
                animate={{ scale: [0.92, 1.08, 0.92], opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                className="space-y-4"
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-teal-400 via-cyan-500 to-indigo-600 mx-auto flex items-center justify-center shadow-lg shadow-teal-500/50">
                  <Globe className="w-8 h-8 text-slate-950 animate-pulse" />
                </div>
                <h3 className="text-xl font-black text-white">Building Website...</h3>
                <p className="text-xs text-teal-300 font-mono">
                  Generating Home, About, Services & Contacts sections with mobile hamburger menu...
                </p>
              </motion.div>
            </div>
          ) : previewMode === 'web' ? (
            renderDesktopWebsiteCanvas(false)
          ) : (
            /* Mobile Screen Preview with Hamburger Menu List */
            <div className="w-full max-w-[360px] h-[640px] rounded-[44px] bg-[#090912] border-4 border-slate-700 shadow-2xl flex flex-col overflow-hidden ring-1 ring-white/20 relative">
              {/* Mobile Top Status & Sticky Header with Hamburger Menu Button */}
              <div className="pt-2.5 pb-2 px-5 bg-[#121224] border-b border-white/10 flex items-center justify-between shrink-0 z-30">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-teal-400 to-cyan-500 flex items-center justify-center font-black text-slate-950 text-[10px]">
                    {draftSite.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-xs font-extrabold text-white truncate max-w-[160px]">
                    {draftSite.name}
                  </span>
                </div>

                {/* Mobile Hamburger Menu Button */}
                <button
                  type="button"
                  onClick={() => setMobileNavOpen((prev) => !prev)}
                  className="p-2 rounded-xl bg-white/10 hover:bg-teal-500/25 text-white border border-white/15 transition-colors cursor-pointer"
                  title="Toggle Mobile Navigation Menu"
                >
                  {mobileNavOpen ? <X className="w-4 h-4 text-teal-300" /> : <Menu className="w-4 h-4" />}
                </button>
              </div>

              {/* Hidden/Collapsible Mobile Hamburger Drawer Menu */}
              <AnimatePresence>
                {mobileNavOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-[#141428] border-b border-teal-500/30 px-5 py-3 space-y-1.5 shrink-0 z-20 shadow-xl"
                  >
                    <div className="text-[10px] font-bold uppercase tracking-wider text-teal-400 pb-1">
                      Navigation Menu
                    </div>
                    {activeSections.map((sec) => (
                      <a
                        key={sec.id}
                        href={`#mob-${sec.id}`}
                        onClick={() => setMobileNavOpen(false)}
                        className="block px-3 py-2 rounded-xl bg-white/5 hover:bg-teal-500/20 text-xs font-bold text-white transition-colors"
                      >
                        {sec.name}
                      </a>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Mobile Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-5 space-y-6 text-white">
                {activeSections.map((sec) => (
                  <div key={sec.id} id={`mob-${sec.id}`} className="space-y-2 pb-5 border-b border-white/10 last:border-b-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-teal-400">
                      {sec.name}
                    </span>
                    <h4 className="text-lg font-black leading-snug">{sec.headline}</h4>
                    <p className="text-xs text-slate-300 leading-relaxed">{sec.description}</p>
                    {sec.ctaText && (
                      <button className="w-full py-2.5 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-500 text-slate-950 font-extrabold text-xs mt-2">
                        {sec.ctaText}
                      </button>
                    )}
                    {sec.name.toLowerCase().includes('contact') && (
                      <div className="mt-2 p-3 rounded-xl bg-white/[0.04] border border-white/10 space-y-1.5 text-[11px] text-slate-300">
                        <div className="flex items-center gap-2">
                          <Mail className="w-3.5 h-3.5 text-teal-400" />
                          <span>{contactsInfo.email}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-teal-400" />
                          <span>{contactsInfo.phone}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-teal-400" />
                          <span>{contactsInfo.address}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {draftSite.importedImages.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Gallery</span>
                    {draftSite.importedImages.slice(0, 2).map((img) => (
                      <img
                        key={img.id}
                        src={img.url}
                        alt={img.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-28 object-cover rounded-xl border border-white/10"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================= */}
      {/* WEBSITE PUBLISHING & ADD DOMAIN MODAL                     */}
      {/* ========================================================= */}
      <AnimatePresence>
        {showPublishModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 12 }}
              className="w-full max-w-xl rounded-3xl bg-[#0E0E1F] border border-white/15 p-6 sm:p-7 shadow-2xl space-y-5 my-auto max-h-[92vh] overflow-y-auto"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-400 to-teal-500 text-slate-950 flex items-center justify-center shadow-lg">
                    <CloudUpload className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-black text-white">Publish Website</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPublishModal(false)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Website Address Input (without leading 'https://') + Free Domain Options ('reach.web', 'reach.free') */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300">Website Address</label>
                <div className="flex items-center rounded-2xl bg-black/50 border border-white/15 focus-within:border-teal-400 overflow-hidden">
                  <input
                    type="text"
                    value={suggestedSlug}
                    onChange={(e) => setSuggestedSlug(e.target.value)}
                    placeholder="suggested-website-name"
                    className="flex-1 min-w-0 px-3.5 py-3 bg-transparent text-white text-sm font-mono focus:outline-none"
                  />
                  <div className="border-l border-white/15 bg-white/[0.04] px-2 py-1.5 flex items-center shrink-0">
                    <span className="text-slate-400 font-mono text-sm mr-1">.</span>
                    <select
                      value={domainSuffix}
                      onChange={(e) => setDomainSuffix(e.target.value as 'reach.web' | 'reach.free')}
                      className="bg-[#16162B] text-teal-300 font-mono font-bold text-xs py-1.5 px-2.5 rounded-lg border border-teal-500/30 focus:outline-none cursor-pointer"
                    >
                      <option value="reach.web">reach.web</option>
                      <option value="reach.free">reach.free</option>
                    </select>
                  </div>
                </div>
                <div className="text-[11px] text-slate-400 flex items-center justify-between">
                  <span className="font-mono text-emerald-300 font-bold">
                    https://{suggestedSlug.toLowerCase().replace(/[^a-z0-9-]/g, '-') || 'site'}.{domainSuffix}
                  </span>
                  {draftSite.publishStatus === 'published' && (
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Published</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Brief Google Cloud Web Hosting Highlight (no outlined box) */}
              <div className="flex items-center gap-2 text-xs text-emerald-300 font-medium">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Powered by Google Cloud Web Hosting with automatic HTTPS:// protection.</span>
              </div>

              {/* Primary Publish Website Button (+ Unpublish if already published) */}
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={handlePublishConfirm}
                  disabled={isPublishingCloud}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-500 hover:brightness-110 text-slate-950 font-black text-sm shadow-lg shadow-teal-500/30 transition-all cursor-pointer disabled:opacity-60"
                >
                  {isPublishingCloud ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Publishing to Google Cloud...</span>
                    </>
                  ) : (
                    <>
                      <CloudUpload className="w-4 h-4" />
                      <span>{draftSite.publishStatus === 'published' ? 'Republish Updates' : 'Publish Website'}</span>
                    </>
                  )}
                </button>

                {draftSite.publishStatus === 'published' && (
                  <button
                    type="button"
                    onClick={() => setShowUnpublishConfirm(true)}
                    className="px-4 py-3.5 rounded-2xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 font-bold text-xs cursor-pointer"
                  >
                    Unpublish
                  </button>
                )}
              </div>

              {/* ========================================================= */}
              {/* BOTTOM OF PUBLISH BUTTON: ADD DOMAIN BUTTON & PANEL       */}
              {/* ========================================================= */}
              <div className="pt-3 border-t border-white/10 space-y-3">
                <button
                  type="button"
                  onClick={() => setShowAddDomainPanel((prev) => !prev)}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-white/[0.06] hover:bg-white/[0.1] text-xs font-bold text-white transition-all cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-cyan-400" />
                    <span>Add Domain</span>
                  </span>
                  <span className="text-[11px] text-cyan-300">
                    {showAddDomainPanel ? 'Hide ▲' : 'Open ▼'}
                  </span>
                </button>

                {showAddDomainPanel && (
                  <div className="pt-1 space-y-3 animate-in fade-in duration-200">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-300">
                        Add Domain Name
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={customDomainInput}
                          onChange={(e) => setCustomDomainInput(e.target.value)}
                          placeholder="www.website.example"
                          className="w-full px-3.5 py-2.5 pr-28 rounded-xl bg-white/[0.06] border border-white/15 text-white placeholder-slate-500 text-xs font-mono focus:outline-none focus:border-cyan-400"
                        />
                        {domainCheckStatus === 'checking' && (
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-cyan-300 flex items-center gap-1">
                            <RefreshCw className="w-3 h-3 animate-spin" />
                            Checking...
                          </span>
                        )}
                      </div>

                      {/* Automatic Checker Red Note: DNS check: Domain NOT available */}
                      {domainCheckStatus === 'unavailable' && (
                        <div className="pt-1 text-xs font-bold text-rose-400 flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                          <div>
                            <div>DNS check: Domain NOT available</div>
                            {domainStatusReason && (
                              <div className="text-[11px] font-normal text-rose-300/90 mt-0.5">
                                {domainStatusReason}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Waiting Period Progress */}
                      {domainCheckStatus === 'verifying-dns' && (
                        <div className="pt-1 text-cyan-300 text-xs flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2">
                            <RefreshCw className="w-4 h-4 text-cyan-400 animate-spin" />
                            <span>Checking DNS propagation &amp; SSL certificate...</span>
                          </span>
                          <span className="font-mono font-bold shrink-0">{waitSecondsLeft}s</span>
                        </div>
                      )}

                      {/* Green Valid & Available Note */}
                      {domainCheckStatus === 'valid' && (
                        <div className="pt-1 text-emerald-400 text-xs font-bold flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>{domainStatusMessage}</span>
                        </div>
                      )}
                    </div>

                    {/* Bottom Line: ONLY 'DNS Check' is clickable in strong green text */}
                    <div className="pt-2 border-t border-white/10 text-xs text-slate-300">
                      More on{' '}
                      <button
                        type="button"
                        onClick={() => setShowDnsCheckModal(true)}
                        className="font-extrabold text-emerald-400 hover:text-emerald-300 cursor-pointer underline-offset-4 hover:underline"
                      >
                        DNS Check
                      </button>{' '}
                      and Keys
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* DEDICATED DNS CHECK & KEYS MODAL (ZERO OUTLINED BOXES)    */}
      {/* ========================================================= */}
      <AnimatePresence>
        {showDnsCheckModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 12 }}
              className="w-full max-w-2xl rounded-3xl bg-[#0E0E1F] p-6 sm:p-8 shadow-2xl space-y-6 my-auto max-h-[92vh] overflow-y-auto"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white">DNS Check &amp; Domain Keys</h3>
                    <p className="text-xs text-slate-400">
                      Simplified DNS keys &amp; CNAME record automatically linked to your hosting configuration
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDnsCheckModal(false)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Group All Simplified DNS Keys & CNAME Together (Backend originals hidden; Host '@' for TXT keys, 'www' for CNAME) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>All DNS Keys &amp; CNAME Record</span>
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {dnsConfigurationRecords.length} Records Linked
                  </span>
                </div>

                <div className="divide-y divide-white/10 bg-white/[0.025] rounded-2xl px-4">
                  {dnsConfigurationRecords.map((rec) => {
                    const displayKey = rec.simplifiedKey || rec.value || rec.id;
                    return (
                      <div
                        key={rec.id}
                        className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono font-extrabold text-emerald-300 text-xs">
                              {displayKey}
                            </span>
                            <span className="text-[10px] font-mono font-bold text-teal-400 uppercase">
                              [{rec.type}]
                            </span>
                            <span className="text-white font-semibold">{rec.label}</span>
                          </div>
                          <div className="font-mono text-[11px] text-slate-400">
                            Host: <span className="text-slate-200 font-bold">{rec.host}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCopyRecord(rec.id, displayKey)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            {copiedRecordId === rec.id ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy {displayKey}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Clean Unboxed Instructions for Adding Domain & DNS Keys */}
              <div className="space-y-2.5 text-xs text-slate-300 leading-relaxed pt-1">
                <h4 className="text-sm font-extrabold text-white">
                  How to Add Your Domain &amp; Configure DNS Keys
                </h4>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-300">
                  <li>
                    Sign in to your domain registrar (e.g., Namecheap, GoDaddy, Cloudflare) and open{' '}
                    <strong className="text-white">DNS Management</strong>.
                  </li>
                  <li>
                    Add the 3 simplified TXT keys (<strong className="font-mono text-emerald-300">reach-site-1001</strong>,{' '}
                    <strong className="font-mono text-emerald-300">reach-site-1002</strong>, and{' '}
                    <strong className="font-mono text-emerald-300">reach-site-1003</strong>) with Host set to{' '}
                    <code className="text-cyan-300 font-bold">@</code>.
                  </li>
                  <li>
                    Add the CNAME record (<strong className="font-mono text-emerald-300">reach-cname-1001</strong>) with Host set to{' '}
                    <code className="text-cyan-300 font-bold">www</code>.
                  </li>
                  <li>
                    Save your DNS settings, wait briefly for propagation, then click{' '}
                    <strong className="text-emerald-400">Verify DNS Check</strong> below until the domain turns green and enforces{' '}
                    <strong className="text-emerald-400">https://</strong> automatically.
                  </li>
                </ol>
              </div>

              {/* Live DNS Check Trigger & Domain Status (Unboxed) */}
              <div className="pt-3 border-t border-white/10 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                  <input
                    type="text"
                    value={customDomainInput}
                    onChange={(e) => setCustomDomainInput(e.target.value)}
                    placeholder="www.website.example"
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/[0.06] text-white placeholder-slate-500 text-xs font-mono focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={!customDomainInput.trim() || domainCheckStatus === 'verifying-dns'}
                    onClick={() => {
                      const val = customDomainInput.trim().toLowerCase();
                      const validFormat = /^www\.[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(val) && val.length >= 8;
                      const isReserved = [
                        'www.google.com',
                        'www.facebook.com',
                        'www.apple.com',
                        'www.amazon.com',
                        'www.example.com',
                        'www.website.example',
                      ].includes(val);
                      if (!validFormat || isReserved) {
                        setDomainCheckStatus('unavailable');
                        setDomainStatusMessage('DNS check: Domain NOT available');
                        setDomainStatusReason(
                          isReserved
                            ? `"${val}" is reserved and cannot be verified.`
                            : 'Enter a valid domain starting with "www." before verifying.'
                        );
                        return;
                      }
                      setWaitSecondsLeft(3);
                      setDomainCheckStatus('verifying-dns');
                    }}
                    className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-extrabold text-xs cursor-pointer shrink-0"
                  >
                    {domainCheckStatus === 'verifying-dns'
                      ? `Verifying (${waitSecondsLeft}s)...`
                      : 'Verify DNS Check'}
                  </button>
                </div>

                {domainCheckStatus === 'unavailable' && (
                  <div className="text-xs font-bold text-rose-400 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>{domainStatusMessage}</span>
                  </div>
                )}

                {domainCheckStatus === 'valid' && (
                  <div className="text-xs font-bold text-emerald-400 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{domainStatusMessage}</span>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* UNPUBLISH CONFIRMATION DIALOG (In-UI Note)                */}
      {/* ========================================================= */}
      <AnimatePresence>
        {showUnpublishConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="w-full max-w-md rounded-3xl bg-[#121226] border border-rose-500/40 p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-white">Confirm Unpublish Website</h4>
                  <p className="text-xs text-slate-400">Take this site offline from public web hosting</p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-200 leading-relaxed">
                Are you sure you want to unpublish <strong>"{draftSite.name}"</strong>
                {draftSite.publishedUrl ? ` (${draftSite.publishedUrl})` : ''}? Visitors will no longer be able to load this URL until you publish it again.
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUnpublishConfirm(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer"
                >
                  Keep Published
                </button>
                <button
                  type="button"
                  onClick={handleConfirmUnpublish}
                  className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-extrabold cursor-pointer"
                >
                  Yes, Unpublish Website
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Code Viewer Modal */}
      <AnimatePresence>
        {showCodeModal && selectedFile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="w-full max-w-3xl rounded-3xl bg-[#0F0F1E] border border-white/15 p-6 shadow-2xl space-y-4 max-h-[85vh] flex flex-col"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Code className="w-5 h-5 text-teal-400" />
                  <span className="text-sm font-bold text-white font-mono">{selectedFile.path}</span>
                </div>
                <button
                  onClick={() => setShowCodeModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-auto rounded-xl bg-black/60 p-4 border border-white/10">
                <pre className="text-xs font-mono text-teal-200 leading-relaxed">
                  {selectedFile.content}
                </pre>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(selectedFile.content);
                    addToast('Copied', 'File contents copied to clipboard', 'info');
                  }}
                  className="px-4 py-2 rounded-xl bg-white/10 text-white text-xs font-bold hover:bg-white/15"
                >
                  Copy File Content
                </button>
                <button
                  onClick={() => setShowCodeModal(false)}
                  className="px-5 py-2 rounded-xl bg-teal-500 text-slate-950 font-extrabold text-xs hover:bg-teal-400"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
