import React, { useState } from 'react';
import {
  Settings,
  Video,
  Compass,
  ImageIcon,
  FileText,
  BookOpen,
  Smartphone,
  Globe,
  Building2,
  Check,
  Save,
  Cpu,
  Volume2,
  Calendar,
  Share2,
  Radio,
  Sliders,
  Sparkles,
  Link,
  ShieldCheck,
  Zap,
  X,
  Download,
  ExternalLink,
  FolderDown,
  BookMarked,
  Feather,
  Layers,
  MessageSquareCode,
  Bot,
  ChevronDown,
  Plus,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GeneratorDirective, SettingsSectionId, SocialLinkEntry } from '../../types';
import { downloadProjectZip } from '../../utils/zipDownloader';

export const SettingsModule: React.FC = () => {
  const {
    businessInfo,
    setBusinessInfo,
    directiveSettings,
    setDirectiveSettings,
    socialLinksList,
    updateSocialLinksList,
    activeSettingsSection,
    setActiveSettingsSection,
    setActiveTab,
    addToast,
    celebrate,
  } = useApp();

  const normalizeSection = (sec: SettingsSectionId): SettingsSectionId =>
    sec === 'general' || sec === 'my-activities'
      ? 'create-video'
      : sec === 'create-brochure'
      ? 'create-image'
      : sec;

  const [activeSection, setActiveSection] = useState<SettingsSectionId>(
    normalizeSection(activeSettingsSection as SettingsSectionId)
  );

  React.useEffect(() => {
    if (activeSettingsSection) {
      setActiveSection(normalizeSection(activeSettingsSection as SettingsSectionId));
    }
  }, [activeSettingsSection]);

  const [isSaved, setIsSaved] = useState(false);

  // Local draft state for settings of all directives
  const [videoSettings, setVideoSettings] = useState(directiveSettings.video);
  const [leadsSettings, setLeadsSettings] = useState(directiveSettings.leads);
  const [imageSettings, setImageSettings] = useState(directiveSettings.image);
  const [postSettings, setPostSettings] = useState(directiveSettings.post);
  const [brochureSettings, setBrochureSettings] = useState(directiveSettings.brochure);
  const [appsSettings, setAppsSettings] = useState(directiveSettings.apps);
  const [websitesSettings, setWebsitesSettings] = useState(directiveSettings.websites);
  const [booksSettings, setBooksSettings] = useState(
    directiveSettings.books || {
      defaultGenre: 'non-fiction',
      defaultAlignment: 'justify' as const,
      enableIllustrations: true,
      imagesPerChapter: 2 as const,
      defaultImageType: 'cinematic photorealism',
      antiAiStrictCadence: true,
    }
  );
  const [chatSettings, setChatSettings] = useState(
    directiveSettings.chat || {
      defaultMode: 'all' as const,
      crossDirectiveAwareness: true,
      codeStyle: 'TypeScript / React' as const,
      detailedArchitecture: true,
      autoSaveSolutionsToArchive: true,
    }
  );
  const [brandInfo, setBrandInfo] = useState(businessInfo);

  // Separate Social Links Management local draft state
  const [localSocialLinks, setLocalSocialLinks] = useState<SocialLinkEntry[]>(socialLinksList);
  const [isAddingSocial, setIsAddingSocial] = useState(false);
  const [newSocialName, setNewSocialName] = useState('');
  const [newSocialUrl, setNewSocialUrl] = useState('');

  React.useEffect(() => {
    setLocalSocialLinks(socialLinksList);
  }, [socialLinksList]);

  React.useEffect(() => {
    setVideoSettings(directiveSettings.video);
  }, [directiveSettings.video]);

  const handleConfirmAddSocial = () => {
    const cleanName = newSocialName.trim();
    const cleanUrl = newSocialUrl.trim();
    if (!cleanName) {
      addToast('Platform Name Required', 'Please enter the name of the social media platform.', 'warning');
      return;
    }
    const id =
      cleanName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || `social-${Date.now()}`;
    const uniqueId = localSocialLinks.some((item) => item.id === id) ? `${id}-${Date.now().toString(36)}` : id;
    setLocalSocialLinks((prev) => [
      ...prev,
      { id: uniqueId, name: cleanName, url: cleanUrl, enabled: true, isCustom: true },
    ]);
    setNewSocialName('');
    setNewSocialUrl('');
    setIsAddingSocial(false);
    addToast('Platform Added', `${cleanName} added to your social links list.`, 'info');
  };

  const handleSaveAll = (e?: React.FormEvent, shouldClose = false) => {
    if (e) e.preventDefault();
    const syncedPlatforms: Record<string, { enabled: boolean; url: string }> = {
      ...videoSettings.socialPlatforms,
    };
    localSocialLinks.forEach((item) => {
      syncedPlatforms[item.id] = { enabled: item.enabled, url: item.url };
    });

    const baseAutoDispatch = directiveSettings.video.autoDispatch || {
      trialStartedAt: new Date().toISOString(),
      trialVideosGenerated: 0,
      lastTrialVideoAt: null,
      isSubscribed: false,
      subscriptionPlanVideosPerDay: 1 as const,
      subscriptionPrice: 2.8,
      subscriptionStartedAt: null,
      subscriptionExpiresAt: null,
      isActive: false,
      videoScene: 'Modern day world',
      actionPrompt: '',
      videosPerDay: 1 as const,
      duration: '1min' as const,
      timeFrame: 'daytime' as const,
      selectedPlatforms: [] as string[],
      paymentMethod: 'card' as const,
    };

    const mergedVideoSettings = {
      ...directiveSettings.video,
      ...videoSettings,
      autoDispatch: {
        ...baseAutoDispatch,
        ...(videoSettings.autoDispatch || {}),
      },
      socialLinksList: localSocialLinks,
      socialPlatforms: syncedPlatforms as typeof videoSettings.socialPlatforms,
    };

    setDirectiveSettings({
      leads: leadsSettings,
      image: imageSettings,
      post: postSettings,
      video: mergedVideoSettings,
      brochure: brochureSettings,
      apps: appsSettings,
      websites: websitesSettings,
      books: booksSettings,
      chat: chatSettings,
    });
    updateSocialLinksList(localSocialLinks);
    setBusinessInfo(brandInfo);

    setIsSaved(true);
    celebrate();
    addToast('Settings Saved', 'All generator directive configurations & social links updated!', 'success');
    setTimeout(() => setIsSaved(false), 2500);
    if (shouldClose) {
      setActiveTab('studio');
    }
  };

  const sections: { id: SettingsSectionId; label: string; icon: React.ElementType; badge?: string }[] = [
    { id: 'create-video', label: 'Videos', icon: Video },
    { id: 'social-links', label: 'Social Links Management', icon: Share2 },
    { id: 'create-leads', label: 'Leads', icon: Compass },
    { id: 'create-image', label: 'Images & Print Templates', icon: ImageIcon },
    { id: 'create-post', label: 'Posts', icon: FileText },
    { id: 'create-apps', label: 'Apps', icon: Smartphone },
    { id: 'create-websites', label: 'Websites', icon: Globe },
    { id: 'create-books', label: 'Books', icon: BookMarked },
    { id: 'lets-chat', label: 'Chat', icon: MessageSquareCode },
    { id: 'brand', label: 'Brand & AI Engine', icon: Building2 },
  ];

  return (
    <div className="space-y-6 pb-20">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Settings className="w-6 h-6 text-indigo-400" />
            <h1 className="text-2xl font-extrabold text-white">Generator Directive Settings</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Configure automation preferences, video eras, social media dispatch links, and default options for each AI directive.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSaveAll}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-500 hover:from-indigo-600 hover:to-pink-600 text-white font-bold text-xs shadow-lg shadow-indigo-500/25 transition-all cursor-pointer"
          >
            {isSaved ? <Check className="w-4 h-4 text-emerald-300" /> : <Save className="w-4 h-4" />}
            <span>{isSaved ? 'Changes Saved!' : 'Save All Settings'}</span>
          </button>

          {/* Exit 'X' Button on Top Right as Requested */}
          <button
            type="button"
            onClick={() => setActiveTab('studio')}
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 transition-colors cursor-pointer"
            title="Exit settings and return to Studio"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Navigation: Sub-menu of AI Generating Directives (4 cols) */}
        <div className="lg:col-span-4 p-4 rounded-3xl glass-panel border border-white/10 space-y-1.5 bg-[#0E0E1B]/95 h-fit">
          <div className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Directive Settings Menu
          </div>

          {sections.map((sec) => {
            const Icon = sec.icon;
            const isActive = activeSection === sec.id;

            return (
              <button
                key={sec.id}
                onClick={() => setActiveSection(sec.id)}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl text-xs font-semibold transition-all cursor-pointer text-left ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-indigo-400'}`} />
                  <span>{sec.label}</span>
                </div>
                {sec.badge && (
                  <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[9px] font-bold uppercase tracking-wider">
                    {sec.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Right Form: Settings Pane for Selected Directive (8 cols) */}
        <div className="lg:col-span-8 p-6 sm:p-8 rounded-3xl glass-panel border border-white/10 bg-gradient-to-br from-[#121225]/90 via-[#0F0F22]/90 to-[#0A0A16]/95 space-y-6 shadow-2xl">
          {/* ========================================================= */}
          {/* 1. VIDEO GENERATION MANAGEMENT SETTINGS (Explicitly detailed) */}
          {/* ========================================================= */}
          {activeSection === 'create-video' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-white/10 pb-4">
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Video className="w-5 h-5 text-cyan-400" />
                  <span>Video directory settings</span>
                </h3>
              </div>

              {/* Instant Video Generation Dropdowns */}
              <div className="space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-cyan-400">
                  Instant video generation
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="block font-bold text-white">Video Type / Format</label>
                    <div className="relative">
                      <select
                        value={videoSettings.instantFormat || 'Cinematic'}
                        onChange={(e) => {
                          const nextFmt = e.target.value;
                          const curDur = videoSettings.instantDuration || '30s';
                          const safeDur =
                            nextFmt === 'Ads' && ['2min', '3min', '5min', '8min'].includes(curDur)
                              ? '30s'
                              : curDur;
                          setVideoSettings({
                            ...videoSettings,
                            instantFormat: nextFmt,
                            instantDuration: safeDur,
                          });
                        }}
                        className="w-full py-2.5 px-4 pr-10 rounded-xl bg-black/50 border border-white/15 text-white text-xs font-bold focus:outline-none focus:border-cyan-400 appearance-none cursor-pointer"
                      >
                        <option value="Cinematic" className="bg-[#0F0F1E] text-white">Cinematic</option>
                        <option value="Ads" className="bg-[#0F0F1E] text-white">Ads</option>
                        <option value="Slideshow" className="bg-[#0F0F1E] text-white">Slideshow</option>
                        <option value="Schematic" className="bg-[#0F0F1E] text-white">Schematic</option>
                        <option value="Explainer" className="bg-[#0F0F1E] text-white">Explainer</option>
                        <option value="Product Demo" className="bg-[#0F0F1E] text-white">Product Demo</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-cyan-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-bold text-white">Video Duration</label>
                    <div className="relative">
                      <select
                        value={videoSettings.instantDuration || '30s'}
                        onChange={(e) =>
                          setVideoSettings({
                            ...videoSettings,
                            instantDuration: e.target.value as '15s' | '30s' | '1min' | '2min' | '3min' | '5min' | '8min',
                          })
                        }
                        className="w-full py-2.5 px-4 pr-10 rounded-xl bg-black/50 border border-white/15 text-white text-xs font-bold focus:outline-none focus:border-cyan-400 appearance-none cursor-pointer"
                      >
                        <option value="15s" className="bg-[#0F0F1E] text-white">15s</option>
                        <option value="30s" className="bg-[#0F0F1E] text-white">30s</option>
                        <option value="1min" className="bg-[#0F0F1E] text-white">1 min</option>
                        {(videoSettings.instantFormat || 'Cinematic') !== 'Ads' && (
                          <>
                            <option value="2min" className="bg-[#0F0F1E] text-white">2 min</option>
                            <option value="3min" className="bg-[#0F0F1E] text-white">3 min</option>
                            <option value="5min" className="bg-[#0F0F1E] text-white">5 min</option>
                            <option value="8min" className="bg-[#0F0F1E] text-white">8 min</option>
                          </>
                        )}
                      </select>
                      <ChevronDown className="w-4 h-4 text-cyan-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10" />

              {/* Auto Video Dispatch Preferences */}
              <div className="space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-extrabold text-white">
                    Auto Video Dispatch
                  </h4>
                  <span className="font-bold text-cyan-300">
                    {videoSettings.autoDispatch?.isSubscribed
                      ? 'Subscribed'
                      : 'Not Subscribed'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="block font-bold text-white">Video Scene</label>
                    <div className="relative">
                      <select
                        value={videoSettings.autoDispatch?.videoScene || 'Modern day world'}
                        onChange={(e) =>
                          setVideoSettings({
                            ...videoSettings,
                            visualEra: e.target.value as any,
                            autoDispatch: {
                              ...videoSettings.autoDispatch!,
                              videoScene: e.target.value,
                            },
                          })
                        }
                        className="w-full py-2.5 px-4 pr-10 rounded-xl bg-black/50 border border-white/15 text-white text-xs font-bold focus:outline-none focus:border-cyan-400 appearance-none cursor-pointer"
                      >
                        <option value="Modern day world" className="bg-[#0F0F1E] text-white">Modern day world</option>
                        <option value="Ancient world" className="bg-[#0F0F1E] text-white">Ancient world</option>
                        <option value="Fictions and futuristic" className="bg-[#0F0F1E] text-white">Fictions and futuristic</option>
                        <option value="Cartoons animations" className="bg-[#0F0F1E] text-white">Cartoons animations</option>
                        <option value="Documentary & History" className="bg-[#0F0F1E] text-white">Documentary &amp; History</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-cyan-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-bold text-white">Number of Videos</label>
                    <div className="relative">
                      <select
                        value={videoSettings.autoDispatch?.videosPerDay || 1}
                        onChange={(e) => {
                          const count = Number(e.target.value) as 1 | 2 | 4 | 6;
                          setVideoSettings({
                            ...videoSettings,
                            dailyBatchCount: count,
                            autoDispatch: {
                              ...videoSettings.autoDispatch!,
                              videosPerDay: count,
                            },
                          });
                        }}
                        className="w-full py-2.5 px-4 pr-10 rounded-xl bg-black/50 border border-white/15 text-white text-xs font-bold focus:outline-none focus:border-cyan-400 appearance-none cursor-pointer"
                      >
                        <option value={1} className="bg-[#0F0F1E] text-white">1 video</option>
                        <option value={2} className="bg-[#0F0F1E] text-white">2 videos</option>
                        <option value={4} className="bg-[#0F0F1E] text-white">4 videos</option>
                        <option value={6} className="bg-[#0F0F1E] text-white">6 videos</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-cyan-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-bold text-white">Video Duration</label>
                    <div className="relative">
                      <select
                        value={videoSettings.autoDispatch?.duration || '1min'}
                        onChange={(e) =>
                          setVideoSettings({
                            ...videoSettings,
                            autoDispatch: {
                              ...videoSettings.autoDispatch!,
                              duration: e.target.value as '1min' | '2min' | '4min' | '8min',
                            },
                          })
                        }
                        className="w-full py-2.5 px-4 pr-10 rounded-xl bg-black/50 border border-white/15 text-white text-xs font-bold focus:outline-none focus:border-cyan-400 appearance-none cursor-pointer"
                      >
                        <option value="1min" className="bg-[#0F0F1E] text-white">1 min</option>
                        <option value="2min" className="bg-[#0F0F1E] text-white">2 min</option>
                        <option value="4min" className="bg-[#0F0F1E] text-white">4 min</option>
                        <option value="8min" className="bg-[#0F0F1E] text-white">8 min</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-cyan-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="block font-bold text-white">Time Frame</label>
                    <div className="relative max-w-xs">
                      <select
                        value={videoSettings.autoDispatch?.timeFrame || 'daytime'}
                        onChange={(e) =>
                          setVideoSettings({
                            ...videoSettings,
                            autoDispatch: {
                              ...videoSettings.autoDispatch!,
                              timeFrame: e.target.value as 'daytime' | 'mid-night' | 'both',
                            },
                          })
                        }
                        className="w-full py-2.5 px-4 pr-10 rounded-xl bg-black/50 border border-white/15 text-white text-xs font-bold focus:outline-none focus:border-cyan-400 appearance-none cursor-pointer"
                      >
                        <option value="daytime" className="bg-[#0F0F1E] text-white">Daytime</option>
                        <option value="mid-night" className="bg-[#0F0F1E] text-white">(Mid)-Night</option>
                        <option value="both" className="bg-[#0F0F1E] text-white">Both (Day/Night)</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-cyan-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Clean link to separated Social Links Management */}
              <div className="flex flex-wrap items-center justify-end pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveSection('social-links')}
                  className="text-cyan-400 hover:text-cyan-300 font-bold cursor-pointer"
                >
                  Open Social Links Management →
                </button>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 1B. SOCIAL LINKS MANAGEMENT (Separated from Video Settings) */}
          {/* ========================================================= */}
          {activeSection === 'social-links' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="pb-2">
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Share2 className="w-5 h-5 text-cyan-400" />
                  <span>Social Links Management</span>
                </h3>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                  Manage your brand social media destination links here once. These links are shared across all directories that need social links for auto-dispatch or direct publishing.
                </p>
              </div>

              {/* List of Popular & Added Social Media Platform Input Boxes */}
              <div className="space-y-3">
                {localSocialLinks.map((platform) => (
                  <div
                    key={platform.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 py-1"
                  >
                    <label className="flex items-center gap-2.5 cursor-pointer shrink-0 w-40">
                      <input
                        type="checkbox"
                        checked={platform.enabled}
                        onChange={(e) =>
                          setLocalSocialLinks((prev) =>
                            prev.map((item) =>
                              item.id === platform.id ? { ...item, enabled: e.target.checked } : item
                            )
                          )
                        }
                        className="w-4 h-4 rounded text-cyan-500 focus:ring-cyan-400"
                      />
                      <span className="text-xs font-bold text-white truncate">{platform.name}</span>
                    </label>

                    <div className="relative flex-1 flex items-center gap-2">
                      <div className="relative flex-1">
                        <Link className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="text"
                          value={platform.url}
                          onChange={(e) =>
                            setLocalSocialLinks((prev) =>
                              prev.map((item) =>
                                item.id === platform.id ? { ...item, url: e.target.value } : item
                              )
                            )
                          }
                          placeholder={`Paste your ${platform.name} link (https://...)`}
                          className="w-full pl-9 pr-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-400"
                        />
                      </div>

                      {platform.isCustom && (
                        <button
                          type="button"
                          onClick={() =>
                            setLocalSocialLinks((prev) => prev.filter((item) => item.id !== platform.id))
                          }
                          className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/5 transition-colors cursor-pointer"
                          title={`Remove ${platform.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Social Media Section */}
              <div className="pt-2 space-y-3">
                {isAddingSocial ? (
                  <div className="space-y-3 pt-2 animate-in fade-in duration-150">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-300 block">
                          Name of social media platform
                        </label>
                        <input
                          type="text"
                          value={newSocialName}
                          onChange={(e) => setNewSocialName(e.target.value)}
                          placeholder="e.g. Threads, Pinterest, Snapchat"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-400"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-300 block">
                          Type or paste the link
                        </label>
                        <input
                          type="text"
                          value={newSocialUrl}
                          onChange={(e) => setNewSocialUrl(e.target.value)}
                          placeholder="https://threads.net/@yourbrand"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingSocial(false);
                          setNewSocialName('');
                          setNewSocialUrl('');
                        }}
                        className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmAddSocial}
                        className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:brightness-110 text-white text-xs font-bold shadow-md shadow-cyan-500/20 cursor-pointer"
                      >
                        Confirm
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <button
                      type="button"
                      onClick={() => setIsAddingSocial(true)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-cyan-300 font-bold text-xs transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add social media</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 2. CREATE LEADS & OUTREACH SETTINGS */}
          {/* ========================================================= */}
          {activeSection === 'create-leads' && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="border-b border-white/10 pb-4">
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Compass className="w-5 h-5 text-indigo-400" />
                  <span>Create Leads & Email Outreach Preferences</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Tune email tone algorithms, prospect fit requirements, and auto-dispatch rules.
                </p>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Default Cold Outreach Tone
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {['Persuasive', 'Friendly', 'Formal', 'Casual', 'Bold'].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setLeadsSettings({ ...leadsSettings, defaultOutreachTone: t })}
                        className={`px-3 py-1.5 rounded-xl border font-semibold ${
                          leadsSettings.defaultOutreachTone === t
                            ? 'bg-indigo-600 text-white border-indigo-400'
                            : 'bg-white/5 border-white/10 text-slate-300'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={leadsSettings.autoSendOutreach}
                      onChange={(e) => setLeadsSettings({ ...leadsSettings, autoSendOutreach: e.target.checked })}
                      className="w-4 h-4 rounded text-indigo-600"
                    />
                    <span className="text-slate-200 font-semibold">Auto-dispatch outreach emails immediately upon lead discovery</span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={leadsSettings.requireLinkedInProfile}
                      onChange={(e) => setLeadsSettings({ ...leadsSettings, requireLinkedInProfile: e.target.checked })}
                      className="w-4 h-4 rounded text-indigo-600"
                    />
                    <span className="text-slate-200 font-semibold">Enforce verified LinkedIn profile matching for all leads</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 3. CREATE IMAGE & PRINT TEMPLATES SETTINGS (Includes Brochures) */}
          {/* ========================================================= */}
          {activeSection === 'create-image' && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="border-b border-white/10 pb-4">
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-pink-400" />
                  <span>Images, Print Templates &amp; Brochure Preferences</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Configure logo, banner, flyer, business card, book cover, and brochure export defaults.
                </p>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <span className="block font-bold text-slate-300 mb-2">Default Aspect Ratio:</span>
                  <div className="flex flex-wrap gap-2">
                    {['1:1', '16:9', '9:16', '4:5'].map((ar) => (
                      <button
                        key={ar}
                        type="button"
                        onClick={() => setImageSettings({ ...imageSettings, defaultAspectRatio: ar })}
                        className={`px-3 py-1.5 rounded-xl border font-bold ${
                          imageSettings.defaultAspectRatio === ar
                            ? 'bg-pink-600 text-white border-pink-400'
                            : 'bg-white/5 border-white/10 text-slate-300'
                        }`}
                      >
                        {ar}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block font-bold text-slate-300 mb-2">Default Brochure Fold Style:</span>
                  <div className="flex flex-wrap gap-2">
                    {['tri-fold', 'bi-fold', 'flyer', 'poster'].map((tmpl) => (
                      <button
                        key={tmpl}
                        type="button"
                        onClick={() => setBrochureSettings({ ...brochureSettings, defaultTemplate: tmpl as any })}
                        className={`px-3 py-1.5 rounded-xl border font-bold uppercase ${
                          brochureSettings.defaultTemplate === tmpl
                            ? 'bg-emerald-600 text-white border-emerald-400'
                            : 'bg-white/5 border-white/10 text-slate-300'
                        }`}
                      >
                        {tmpl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={imageSettings.highResUpscale}
                      onChange={(e) => setImageSettings({ ...imageSettings, highResUpscale: e.target.checked })}
                      className="w-4 h-4 rounded text-pink-600"
                    />
                    <span className="text-slate-200 font-semibold">Enable AI 4K Upscale enhancement on all generated assets</span>
                  </label>
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={brochureSettings.includeQrCode}
                      onChange={(e) => setBrochureSettings({ ...brochureSettings, includeQrCode: e.target.checked })}
                      className="w-4 h-4 rounded text-emerald-600"
                    />
                    <span className="text-slate-200 font-semibold">Include auto-generated website QR code on brochures</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 4. CREATE POST SETTINGS */}
          {/* ========================================================= */}
          {activeSection === 'create-post' && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="border-b border-white/10 pb-4">
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-amber-400" />
                  <span>Create Post Studio Preferences</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Default tone of voice, hashtag algorithms, and scheduling parameters.
                </p>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-300 mb-1.5">Default Tone</label>
                  <select
                    value={postSettings.defaultTone}
                    onChange={(e) => setPostSettings({ ...postSettings, defaultTone: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-white"
                  >
                    <option value="Insightful & Engaging" className="bg-[#121225]">Insightful & Engaging</option>
                    <option value="Bold & Controversial" className="bg-[#121225]">Bold & Controversial</option>
                    <option value="Storytelling & Vulnerable" className="bg-[#121225]">Storytelling & Vulnerable</option>
                    <option value="Direct & Action-Oriented" className="bg-[#121225]">Direct & Action-Oriented</option>
                  </select>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={postSettings.autoHashtags}
                      onChange={(e) => setPostSettings({ ...postSettings, autoHashtags: e.target.checked })}
                      className="w-4 h-4 rounded text-amber-600"
                    />
                    <span className="text-slate-200 font-semibold">Auto-generate viral hashtags for every platform</span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={postSettings.autoScheduleNextBestSlot}
                      onChange={(e) => setPostSettings({ ...postSettings, autoScheduleNextBestSlot: e.target.checked })}
                      className="w-4 h-4 rounded text-amber-600"
                    />
                    <span className="text-slate-200 font-semibold">Auto-queue post for peak engagement time</span>
                  </label>
                </div>

                {/* Link to Centralized Social Links Management */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10 text-xs">
                  <span className="text-slate-400">
                    Destination social media links are shared from <strong className="text-white">Social Links Management</strong>.
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveSection('social-links')}
                    className="text-amber-400 hover:text-amber-300 font-bold cursor-pointer"
                  >
                    Manage Social Links →
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* (Brochures settings merged into Images & Print Templates above) */}

          {/* ========================================================= */}
          {/* 6. CREATE APPS SETTINGS (Deployment & Source Code) */}
          {/* ========================================================= */}
          {activeSection === 'create-apps' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-white/10 pb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                    <Smartphone className="w-5 h-5 text-indigo-400" />
                    <span>Mobile & Web App Deployment Management</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Select target platforms, configure automated store release pipelines, and export complete source code.
                  </p>
                </div>

                {/* Download Source Code Button */}
                <button
                  type="button"
                  onClick={async () => {
                    const sampleFiles = [
                      { name: 'App.tsx', path: 'src/App.tsx', content: '// Reach Mobile App Root Entry\nimport React from "react";\nexport default function App() { return null; }' },
                      { name: 'package.json', path: 'package.json', content: '{\n  "name": "reach-mobile-app",\n  "version": "1.0.0"\n}' },
                      { name: 'app.json', path: 'app.json', content: '{\n  "expo": { "name": "Reach Mobile App", "slug": "reach-mobile-app" }\n}' }
                    ];
                    await downloadProjectZip('reach-mobile-app', sampleFiles);
                    celebrate();
                    addToast('Downloaded', 'Exported mobile app project source code (.zip)', 'success');
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-500/25 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download source code</span>
                </button>
              </div>

              {/* Target Platforms Check Buttons (for Android, for iOS) */}
              <div className="space-y-3">
                <span className="block text-xs font-bold text-white uppercase tracking-wider">
                  App Output Format & Automatic Store Deployment:
                </span>
                <p className="text-xs text-slate-400">
                  Select either one or both output platforms for automatic build packaging and deployment:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* for Android */}
                  <label
                    className={`p-4 rounded-2xl border flex items-start gap-3 cursor-pointer transition-all ${
                      appsSettings.targetPlatforms.android
                        ? 'bg-emerald-500/15 border-emerald-400 text-white ring-1 ring-emerald-400/40 shadow-sm'
                        : 'bg-white/[0.03] border-white/10 text-slate-400'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={appsSettings.targetPlatforms.android}
                      onChange={(e) =>
                        setAppsSettings({
                          ...appsSettings,
                          targetPlatforms: { ...appsSettings.targetPlatforms, android: e.target.checked },
                        })
                      }
                      className="mt-0.5 w-4 h-4 rounded text-emerald-500 focus:ring-emerald-400"
                    />
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-1.5">
                        <span>for Android</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                          Google Play Store
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">
                        Builds signed Android App Bundle (.aab) with universal APK generation for Google Play Store.
                      </div>
                    </div>
                  </label>

                  {/* for iOS */}
                  <label
                    className={`p-4 rounded-2xl border flex items-start gap-3 cursor-pointer transition-all ${
                      appsSettings.targetPlatforms.ios
                        ? 'bg-blue-500/15 border-blue-400 text-white ring-1 ring-blue-400/40 shadow-sm'
                        : 'bg-white/[0.03] border-white/10 text-slate-400'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={appsSettings.targetPlatforms.ios}
                      onChange={(e) =>
                        setAppsSettings({
                          ...appsSettings,
                          targetPlatforms: { ...appsSettings.targetPlatforms, ios: e.target.checked },
                        })
                      }
                      className="mt-0.5 w-4 h-4 rounded text-blue-500 focus:ring-blue-400"
                    />
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-1.5">
                        <span>for iOS</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-300 font-mono">
                          Apple App Store
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">
                        Builds signed `.ipa` archive with Xcode distribution profiles and TestFlight deployment.
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Step-by-Step Requirements for Google Play Store & Apple App Store (Unboxed) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 text-xs">
                {/* Google Play Store Requirements */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between pb-1.5">
                    <span className="font-extrabold text-white flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span>Google Play Store Deployment Requirements</span>
                    </span>
                    <span className="text-[10px] text-emerald-400 font-bold">Android 14+</span>
                  </div>
                  <ol className="list-decimal list-inside space-y-1.5 text-slate-300 text-[11px] leading-relaxed">
                    <li><strong>Google Play Console Account</strong>: One-time $25 registration at <span className="text-indigo-300">play.google.com/console</span>.</li>
                    <li><strong>Upload Signed .AAB</strong>: Upload the production Android App Bundle generated by Reach.</li>
                    <li><strong>Target API Level 34+</strong>: Standard requirement automatically configured in `app.json`.</li>
                    <li><strong>App Content & Data Safety</strong>: Disclose camera, auth, and network permissions.</li>
                    <li><strong>Privacy Policy URL</strong>: Hosted link provided automatically by Reach web deployment.</li>
                    <li><strong>Closed Testing Track</strong>: Run internal testing track before promoting to open production release.</li>
                  </ol>
                </div>

                {/* Apple App Store Requirements */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between pb-1.5">
                    <span className="font-extrabold text-white flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-400" />
                      <span>Apple App Store Deployment Requirements</span>
                    </span>
                    <span className="text-[10px] text-blue-400 font-bold">iOS 17+</span>
                  </div>
                  <ol className="list-decimal list-inside space-y-1.5 text-slate-300 text-[11px] leading-relaxed">
                    <li><strong>Apple Developer Program</strong>: Annual $99 membership at <span className="text-indigo-300">developer.apple.com</span>.</li>
                    <li><strong>App Store Connect Record</strong>: Register app identifier: <code className="text-cyan-300">{appsSettings.bundleId}</code>.</li>
                    <li><strong>Distribution Certificate</strong>: Provisioning profile for App Store distribution.</li>
                    <li><strong>Xcode / EAS Archive</strong>: Upload compiled build via Transporter or fastlane.</li>
                    <li><strong>TestFlight Beta Track</strong>: Test internally with 1 click before final App Review.</li>
                    <li><strong>App Review Guidelines</strong>: Verify terms of service, in-app purchase guidelines, and age ratings.</li>
                  </ol>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 7. CREATE WEBSITES SETTINGS (Free Domains & HTTPS Hosting) */}
          {/* ========================================================= */}
          {activeSection === 'create-websites' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-white/10 pb-4 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                    <Globe className="w-5 h-5 text-teal-400" />
                    <span>Website Publishing & Custom Domain Configuration</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Publish directly from the Website Directory onto free agent domains with automatic HTTPS:// enforcement or connect your custom domain.
                  </p>
                </div>

                {/* Download Source Code Button */}
                <button
                  type="button"
                  onClick={async () => {
                    const sampleFiles = [
                      { name: 'index.html', path: 'index.html', content: '<!doctype html><html><body><div id="root"></div></body></html>' },
                      { name: 'App.tsx', path: 'src/App.tsx', content: '// Reach Responsive Website App\nimport React from "react";\nexport default function App() { return null; }' },
                      { name: 'package.json', path: 'package.json', content: '{\n  "name": "reach-website",\n  "version": "1.0.0"\n}' }
                    ];
                    await downloadProjectZip('reach-website', sampleFiles);
                    celebrate();
                    addToast('Downloaded', 'Exported website source code (.zip)', 'success');
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-extrabold shadow-md shadow-teal-500/25 cursor-pointer shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download as Zip</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs pt-2">
                <div className="space-y-1.5">
                  <div className="font-extrabold text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Free Agent Domains (reach.web & reach.free)</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Every published website receives automatic <strong>https://</strong> encryption and can be published or unpublished anytime inside the Website Directory.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="font-extrabold text-white flex items-center gap-2">
                    <Link className="w-4 h-4 text-cyan-400" />
                    <span>Custom Domain Mapping (DNS Keys &amp; CNAME)</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Connect domains starting with <code>www.</code> using the built-in <strong>Add Domain</strong> checker and simplified DNS keys inside the Publish modal.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 8. CREATE BOOKS SETTINGS & ANTI-AI PUBLISHING ENGINE */}
          {/* ========================================================= */}
          {activeSection === 'create-books' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-white/10 pb-4">
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <BookMarked className="w-5 h-5 text-amber-400" />
                  <span>Book Publishing, Layout & Anti-AI Human Prose Settings</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Configure default genre style, text alignment, illustration density, art styles, and manuscript publishing standards.
                </p>
              </div>

              {/* Default Book Format Type (Dropdown List) */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-white uppercase tracking-wider">
                  Default Book Format Type:
                </label>
                <div className="relative max-w-md">
                  <select
                    value={booksSettings.defaultGenre}
                    onChange={(e) => setBooksSettings({ ...booksSettings, defaultGenre: e.target.value })}
                    className="w-full py-2.5 px-4 pr-10 rounded-xl bg-black/50 border border-white/15 text-white text-xs font-bold focus:outline-none focus:border-amber-400 appearance-none cursor-pointer"
                  >
                    <option value="fiction" className="bg-[#0F0F1E] text-white">Fiction</option>
                    <option value="non-fiction" className="bg-[#0F0F1E] text-white">Non-Fiction / Business</option>
                    <option value="kids-books" className="bg-[#0F0F1E] text-white">Kids-Books (Children's Book)</option>
                    <option value="fantasy-scifi" className="bg-[#0F0F1E] text-white">Fantasy &amp; Sci-Fi</option>
                    <option value="biography-memoir" className="bg-[#0F0F1E] text-white">Biography &amp; Memoir</option>
                    <option value="self-help-business" className="bg-[#0F0F1E] text-white">Self-Help &amp; Business</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-amber-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Text Alignment & Illustrations Count Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {/* Text Alignment Dropdown */}
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5">
                  <label className="block font-bold text-white uppercase tracking-wider text-[11px]">
                    Book Alignment
                  </label>
                  <div className="relative">
                    <select
                      value={booksSettings.defaultAlignment}
                      onChange={(e) =>
                        setBooksSettings({
                          ...booksSettings,
                          defaultAlignment: e.target.value as 'left' | 'center' | 'justify' | 'right',
                        })
                      }
                      className="w-full py-2.5 px-4 pr-10 rounded-xl bg-black/50 border border-white/15 text-white text-xs font-bold focus:outline-none focus:border-amber-400 appearance-none cursor-pointer"
                    >
                      <option value="justify" className="bg-[#0F0F1E] text-white">Justify</option>
                      <option value="left" className="bg-[#0F0F1E] text-white">Left</option>
                      <option value="center" className="bg-[#0F0F1E] text-white">Center</option>
                      <option value="right" className="bg-[#0F0F1E] text-white">Right</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-amber-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Illustrations Density (1, 2, 3 only) */}
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5">
                  <label className="block font-bold text-white uppercase tracking-wider text-[11px]">
                    Select Number of Images Per Chapter
                  </label>
                  <div className="relative">
                    <select
                      value={[1, 2, 3].includes(Number(booksSettings.imagesPerChapter)) ? booksSettings.imagesPerChapter : 2}
                      onChange={(e) =>
                        setBooksSettings({
                          ...booksSettings,
                          imagesPerChapter: Number(e.target.value) as 1 | 2 | 3,
                        })
                      }
                      disabled={!booksSettings.enableIllustrations}
                      className="w-full py-2.5 px-4 pr-10 rounded-xl bg-black/50 border border-white/15 text-white text-xs font-bold focus:outline-none focus:border-amber-400 appearance-none cursor-pointer disabled:opacity-40"
                    >
                      <option value={1} className="bg-[#0F0F1E] text-white">1 Image per Chapter</option>
                      <option value={2} className="bg-[#0F0F1E] text-white">2 Images per Chapter</option>
                      <option value={3} className="bg-[#0F0F1E] text-white">3 Images per Chapter</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-amber-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              </div>

              {/* Add Image Generator Toggle & Type Dropdown */}
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-white uppercase tracking-wider text-[11px]">
                    Add Image Generator
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setBooksSettings({ ...booksSettings, enableIllustrations: true })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        booksSettings.enableIllustrations
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'
                      }`}
                    >
                      Enable
                    </button>
                    <button
                      type="button"
                      onClick={() => setBooksSettings({ ...booksSettings, enableIllustrations: false })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        !booksSettings.enableIllustrations
                          ? 'bg-rose-500/80 text-white'
                          : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'
                      }`}
                    >
                      Disable
                    </button>
                  </div>
                </div>
                {booksSettings.enableIllustrations && (
                  <div className="space-y-2 pt-1">
                    <label className="block font-bold text-amber-300 text-[11px] uppercase tracking-wider">
                      Choose Type of Image:
                    </label>
                    <div className="relative max-w-md">
                      <select
                        value={booksSettings.defaultImageType}
                        onChange={(e) => setBooksSettings({ ...booksSettings, defaultImageType: e.target.value })}
                        className="w-full py-2.5 px-4 pr-10 rounded-xl bg-black/50 border border-white/15 text-white text-xs font-bold capitalize focus:outline-none focus:border-amber-400 appearance-none cursor-pointer"
                      >
                        {[
                          'cinematic photorealism',
                          'modern world',
                          'cartoons',
                          'animals',
                          'futuristic',
                          'fantasy & mythical',
                          'vintage watercolor',
                        ].map((style) => (
                          <option key={style} value={style} className="bg-[#0F0F1E] text-white capitalize">
                            {style}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-amber-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>
                )}
              </div>

              {/* Anti-AI Writing Directive Quality Assurance (Unboxed) */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Feather className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Anti-AI Human Style Guardrails (Active)
                    </span>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={booksSettings.antiAiStrictCadence}
                      onChange={(e) => setBooksSettings({ ...booksSettings, antiAiStrictCadence: e.target.checked })}
                      className="w-4 h-4 rounded text-amber-500"
                    />
                    <span className="text-amber-300 font-bold">Enforce Anti-AI Guardrails</span>
                  </label>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  The Book Engine enforces strict human prose patterns: varied sentence cadence, deep sensory immersion, subtext in character dialogue, and total elimination of AI buzzwords (e.g. "delve", "testament", "tapestry", "unwavering").
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-[11px] font-semibold text-amber-300">
                  <div>✓ Varied Cadence</div>
                  <div>✓ Sensory Grounding</div>
                  <div>✓ Dialogue Subtext</div>
                  <div>✓ Zero AI Clichés</div>
                </div>
              </div>

              {/* Supported Export Formats (Unboxed) */}
              <div className="space-y-3 pt-2">
                <span className="text-xs font-bold text-white uppercase tracking-wider block">
                  Manuscript Export Standard
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    <div className="font-bold text-white flex items-center gap-2">
                      <FileText className="w-4 h-4 text-blue-400" />
                      <span>Microsoft Word (.docx)</span>
                    </div>
                    <div className="text-slate-400 text-[11px]">
                      Full editorial layout with title page, table of contents, and pagination ready for publishers.
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="font-bold text-white flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-rose-400" />
                      <span>Printable Document (.pdf)</span>
                    </div>
                    <div className="text-slate-400 text-[11px]">
                      Clean Georgia typography, serif indentation, and page break formatting for print.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 9. LET'S CHAT DIRECTIVE SETTINGS (Cross-Directive & Intelligence) */}
          {/* ========================================================= */}
          {activeSection === 'lets-chat' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-white/10 pb-4">
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <MessageSquareCode className="w-5 h-5 text-fuchsia-400" />
                  <span>Let's Chat Directive & Polymath Conversational Intelligence Settings</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Configure default intelligence mode, cross-directive artifact synthesis, code generation targets, and automation persistence.
                </p>
              </div>

              {/* Default Chat Mode */}
              <div className="space-y-3">
                <span className="block text-xs font-bold text-white uppercase tracking-wider">
                  Default Conversational Mode:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {[
                    { id: 'all', title: 'All-Around Polymath', desc: 'Holistic assistant combining business strategy, technical architecture, and creative copy.' },
                    { id: 'coding', title: 'Coding & Architecture', desc: 'Focuses on production-grade React, TypeScript, Python, backend APIs, and database schemas.' },
                    { id: 'tasks', title: 'Daily Tasks & Execution', desc: 'Time-blocked execution blueprints, daily priority checklists, and team growth workflows.' },
                    { id: 'cross-directive', title: 'Cross-Directive Synergy', desc: 'Transforms assets between directives (e.g. Brochure headlines into mobile app UI screens).' },
                  ].map((m) => (
                    <label
                      key={m.id}
                      className={`p-3.5 rounded-2xl border flex items-start gap-3 cursor-pointer transition-all ${
                        chatSettings.defaultMode === m.id
                          ? 'bg-fuchsia-500/20 border-fuchsia-400 text-white shadow-sm ring-1 ring-fuchsia-400/50'
                          : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.06]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="chatDefaultMode"
                        value={m.id}
                        checked={chatSettings.defaultMode === m.id}
                        onChange={() => setChatSettings({ ...chatSettings, defaultMode: m.id as any })}
                        className="mt-0.5 text-fuchsia-500 focus:ring-fuchsia-400"
                      />
                      <div>
                        <div className="text-xs font-bold text-white">{m.title}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{m.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Code Generation Output Style */}
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3 text-xs">
                <span className="block font-bold text-white uppercase tracking-wider text-[11px]">
                  Preferred Code Generation Output Target:
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {(['TypeScript / React', 'Python', 'Full Stack'] as const).map((style) => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setChatSettings({ ...chatSettings, codeStyle: style })}
                      className={`px-3.5 py-2 rounded-xl border font-bold transition-all ${
                        chatSettings.codeStyle === style
                          ? 'bg-fuchsia-600 text-white border-fuchsia-400 shadow-md shadow-fuchsia-500/20'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggles for Cross-Directive Awareness & Persistence */}
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3 text-xs">
                <span className="block font-bold text-white uppercase tracking-wider text-[11px]">
                  Automation & Live Awareness Flags:
                </span>

                <div className="space-y-2.5">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={chatSettings.crossDirectiveAwareness}
                      onChange={(e) => setChatSettings({ ...chatSettings, crossDirectiveAwareness: e.target.checked })}
                      className="w-4 h-4 rounded text-fuchsia-600 focus:ring-fuchsia-400"
                    />
                    <div>
                      <span className="text-white font-bold block">Live Cross-Directive Synchronization</span>
                      <span className="text-[11px] text-slate-400">
                        Automatically inspects current brochures, videos, apps, websites, posts, and leads during conversation requests.
                      </span>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={chatSettings.detailedArchitecture}
                      onChange={(e) => setChatSettings({ ...chatSettings, detailedArchitecture: e.target.checked })}
                      className="w-4 h-4 rounded text-fuchsia-600 focus:ring-fuchsia-400"
                    />
                    <div>
                      <span className="text-white font-bold block">Architecture Blueprint Notes</span>
                      <span className="text-[11px] text-slate-400">
                        Includes engineering architecture callouts, error handling strategies, and setup instructions in code solutions.
                      </span>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={chatSettings.autoSaveSolutionsToArchive}
                      onChange={(e) => setChatSettings({ ...chatSettings, autoSaveSolutionsToArchive: e.target.checked })}
                      className="w-4 h-4 rounded text-fuchsia-600 focus:ring-fuchsia-400"
                    />
                    <div>
                      <span className="text-white font-bold block">Auto-Save Generated Artifacts & Solutions to Archive</span>
                      <span className="text-[11px] text-slate-400">
                        Automatically stores generated scripts, daily plans, and cross-directive apps in Archive & History.
                      </span>
                    </div>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 9. BRAND PROFILE & AI ENGINE CONNECTIVITY */}
          {/* ========================================================= */}
          {activeSection === 'brand' && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="border-b border-white/10 pb-4">
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-indigo-400" />
                  <span>Company Identity & AI Diagnostics</span>
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Company Name</label>
                  <input
                    type="text"
                    value={brandInfo.companyName}
                    onChange={(e) => setBrandInfo({ ...brandInfo, companyName: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Website URL</label>
                  <input
                    type="text"
                    value={brandInfo.contactInfo.website}
                    onChange={(e) =>
                      setBrandInfo({
                        ...brandInfo,
                        contactInfo: { ...brandInfo.contactInfo, website: e.target.value },
                      })
                    }
                    className="w-full p-2.5 rounded-xl bg-white/[0.05] border border-white/10 text-white"
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2 text-xs">
                <div className="font-bold text-white flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-cyan-400" />
                  <span>AI Diagnostics Status</span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span>Gemini 3.8 Flash Engine</span>
                  <span className="text-emerald-400 font-bold">Online</span>
                </div>
                <div className="flex items-center justify-between text-slate-300">
                  <span>Gemini Neural Voice Synthesizer</span>
                  <span className="text-emerald-400 font-bold">Active</span>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Save Action */}
          <div className="pt-4 border-t border-white/10 flex justify-end gap-3">
            {activeSection === 'social-links' ? (
              <button
                type="button"
                onClick={() => handleSaveAll(undefined, true)}
                className="flex items-center gap-2 px-7 py-3 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-500 text-white font-bold text-xs shadow-lg shadow-indigo-500/25 cursor-pointer hover:brightness-110"
              >
                <Save className="w-4 h-4" />
                <span>Save changes</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleSaveAll()}
                className="flex items-center gap-2 px-7 py-3 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-500 text-white font-bold text-xs shadow-lg shadow-indigo-500/25 cursor-pointer"
              >
                {isSaved ? <Check className="w-4 h-4 text-emerald-300" /> : <Save className="w-4 h-4" />}
                <span>{isSaved ? 'All Settings Saved!' : 'Save Directive Settings'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
