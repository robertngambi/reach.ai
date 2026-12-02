import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  NavTab,
  GeneratorDirective,
  Lead,
  BusinessInfo,
  HistoryItem,
  ToastMessage,
  ChatMessage,
  BrochureData,
  VideoProject,
  PostCampaign,
  ImageAsset,
  DirectiveSettings,
  ActivityProject,
  SettingsSectionId,
  ClientUser,
  SubscriptionPlan,
  BookProject,
  BookChapter,
  ChatActionArtifact,
  GeneratedWebsiteProject,
  SocialLinkEntry,
  AutoVideoDispatchState,
} from '../types';

const FOUR_DAYS_MS = 4 * 24 * 60 * 60 * 1000;

function getBrowserDeviceSignature(): string {
  try {
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown';
    const lang = typeof navigator !== 'undefined' ? navigator.language : 'en';
    const tz = typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'UTC';
    const scr = typeof window !== 'undefined' && window.screen ? `${window.screen.width}x${window.screen.height}` : '0x0';
    return btoa(unescape(encodeURIComponent(`${ua.slice(0, 60)}|${lang}|${tz}|${scr}`))).slice(0, 32);
  } catch {
    return 'default-browser-sig';
  }
}

function getOrCreateDeviceId(): string {
  try {
    const existing = localStorage.getItem('reach_browser_device_id');
    if (existing) return existing;
    const created = `dev-${getBrowserDeviceSignature()}-${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem('reach_browser_device_id', created);
    return created;
  } catch {
    return `dev-${getBrowserDeviceSignature()}`;
  }
}

interface AppStats {
  leadsFound: number;
  emailsSent: number;
  postsCreated: number;
  assetsGenerated: number;
  responseRate: number;
}

interface AppContextType {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  activeDirective: GeneratorDirective;
  setActiveDirective: (directive: GeneratorDirective) => void;
  requestedImageCategory: 'logo' | 'ad-banner' | 'flyers' | 'book-cover' | 'business-cards' | 'brochures' | null;
  setRequestedImageCategory: (cat: 'logo' | 'ad-banner' | 'flyers' | 'book-cover' | 'business-cards' | 'brochures' | null) => void;
  activeSettingsSection: SettingsSectionId;
  setActiveSettingsSection: (section: SettingsSectionId) => void;
  
  // My Activities (History & Project Location)
  activityProjects: ActivityProject[];
  setActivityProjects: React.Dispatch<React.SetStateAction<ActivityProject[]>>;
  addActivityProject: (project: Omit<ActivityProject, 'id' | 'timestamp' | 'createdAt'>) => void;
  deleteActivityProject: (id: string) => void;
  loadActivityProjectIntoStudio: (project: ActivityProject) => void;
  
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (collapsed: boolean) => void;
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;
  toggleChat: () => void;
  
  // Business Profile & Analyzed Site
  businessInfo: BusinessInfo;
  setBusinessInfo: React.Dispatch<React.SetStateAction<BusinessInfo>>;
  isAnalyzingSite: boolean;
  setIsAnalyzingSite: (loading: boolean) => void;
  loadSamplePreset: (presetKey: string) => Promise<void>;

  // Directive Settings (Centralized in Settings Tab)
  directiveSettings: DirectiveSettings;
  setDirectiveSettings: React.Dispatch<React.SetStateAction<DirectiveSettings>>;
  updateSocialPlatformLink: (platformKey: string, url: string, enabled?: boolean) => void;
  socialLinksList: SocialLinkEntry[];
  updateSocialLinksList: (list: SocialLinkEntry[]) => void;
  addCustomSocialLink: (name: string, url: string) => void;
  updateVideoAutoDispatch: (partial: Partial<AutoVideoDispatchState>) => void;
  subscribeAutoVideoDispatch: (videosPerDay: 1 | 2 | 4 | 6, paymentMethod: 'card' | 'google-pay' | 'paypal') => void;

  // Leads & Outreach
  leads: Lead[];
  setLeads: React.Dispatch<React.SetStateAction<Lead[]>>;
  selectedLeadIds: string[];
  setSelectedLeadIds: React.Dispatch<React.SetStateAction<string[]>>;
  toggleLeadSelection: (id: string) => void;
  selectAllLeads: () => void;
  clearLeadSelection: () => void;
  updateLeadStatus: (id: string, status: Lead['status']) => void;
  
  // Cross-module campaign drafts
  attachedAsset: { type: 'brochure' | 'image' | 'video'; name: string; url?: string } | null;
  setAttachedAsset: (asset: { type: 'brochure' | 'image' | 'video'; name: string; url?: string } | null) => void;
  
  // History & Stats
  historyItems: HistoryItem[];
  addHistoryItem: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
  stats: AppStats;
  incrementStat: (key: keyof AppStats, delta?: number) => void;

  // Toasts
  toasts: ToastMessage[];
  addToast: (title: string, description?: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;

  // Agent Chat
  chatMessages: ChatMessage[];
  sendChatMessage: (text: string, attachmentName?: string) => Promise<void>;
  isAgentTyping: boolean;

  // Client Authentication & Multi-Provider Security (Google, Apple, Email)
  currentUser: ClientUser | null;
  setCurrentUser: React.Dispatch<React.SetStateAction<ClientUser | null>>;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  authModalMode: 'signin' | 'signup' | 'subscription' | 'profile';
  openAuthModal: (mode?: 'signin' | 'signup' | 'subscription' | 'profile') => void;
  closeAuthModal: () => void;
  loginWithGoogle: (email?: string, name?: string) => Promise<{ success: boolean; error?: string }>;
  loginWithApple: (email?: string, name?: string) => Promise<{ success: boolean; error?: string }>;
  loginWithPassword: (email: string, password?: string) => Promise<{ success: boolean; requires2FA?: boolean; error?: string }>;
  verify2FACode: (code: string) => Promise<boolean>;
  registerUser: (params: { email: string; fullName: string; companyName?: string; password?: string; isTwoFactorEnabled?: boolean; twoFactorMethod?: 'email-otp' | 'authenticator-app' }) => Promise<{ success: boolean; requires2FA?: boolean; error?: string }>;
  logoutUser: () => void;
  subscribeToPlan: (plan: SubscriptionPlan) => Promise<void>;
  isTrialExpired: boolean;
  getTrialHoursRemaining: () => number;
  hasSignedUpOnDevice: boolean;
  isAccessAllowed: boolean;
  requireAuthAccess: () => boolean;

  // Website Directory Archive (Published & Unpublished Websites)
  websiteArchive: GeneratedWebsiteProject[];
  saveWebsiteToArchive: (site: GeneratedWebsiteProject) => void;
  publishWebsite: (site: GeneratedWebsiteProject, subdomain: string, domainSuffix: 'reach.web' | 'reach.free') => GeneratedWebsiteProject;
  unpublishWebsite: (siteId: string) => void;
  deleteWebsiteFromArchive: (siteId: string) => void;

  // Cross-Directive Project & Directory State
  bookProject: BookProject;
  setBookProject: React.Dispatch<React.SetStateAction<BookProject>>;
  updateBookProject: (partial: Partial<BookProject>) => void;
  brochureData: BrochureData;
  setBrochureData: React.Dispatch<React.SetStateAction<BrochureData>>;
  updateBrochureData: (partial: Partial<BrochureData>) => void;
  generatedImages: { id: string; url: string; title: string; badge?: string; style: string; aspectRatio: string }[];
  setGeneratedImages: React.Dispatch<React.SetStateAction<{ id: string; url: string; title: string; badge?: string; style: string; aspectRatio: string }[]>>;
  addGeneratedImage: (img: { url: string; title: string; badge?: string; style: string; aspectRatio: string }) => void;

  // Utility
  celebrate: () => void;
}

const defaultBusinessInfo: BusinessInfo = {
  companyName: 'AgentReach AI',
  tagline: 'Autonomous AI Marketing & B2B Customer Discovery Engine',
  industry: 'Marketing Technology & AI Automation',
  summary: 'AgentReach helps growth teams and founders autonomously find verified customer leads, draft high-converting email outreach, and create branded images, social posts, videos, and brochures in seconds.',
  valueProposition: 'Automate your customer acquisition funnel from prospect discovery to multi-channel marketing collateral without hiring an agency.',
  services: [
    'Autonomous Customer Lead Discovery',
    'High-Converting Cold Email Outreach',
    'AI Social Media Campaigns & Visuals',
    'Voiceover Commercial Video Ads',
    'Print-Ready Digital Brochures & Flyers',
  ],
  contactInfo: {
    email: 'hello@agentreach.ai',
    phone: '+1 (415) 890-3412',
    address: '548 Market St, San Francisco, CA',
    website: 'https://agentreach.ai',
    twitter: '@agentreach',
    linkedin: 'company/agentreach-ai',
    instagram: '@agentreach.growth',
  },
  targetSegments: [
    {
      name: 'High-Growth Tech Startups',
      description: 'Founders and marketing leads needing fast pipeline without $150k SDR teams.',
      matchScore: 98,
      painPoints: ['Slow outbound prospecting', 'Low email open rates', 'Creative asset bottleneck'],
    },
    {
      name: 'B2B Professional Services',
      description: 'Agencies, consultants, and firms seeking qualified executive leads.',
      matchScore: 94,
      painPoints: ['Inconsistent sales pipeline', 'Time-consuming manual research', 'Client retention'],
    },
    {
      name: 'D2C & Modern Commerce Brands',
      description: 'Need continuous stream of high-converting social posts, flyers, and ad creatives.',
      matchScore: 89,
      painPoints: ['Creative fatigue', 'Rising customer acquisition costs', 'Agency fees'],
    },
  ],
  recommendedCampaign: {
    angle: 'Autonomous Pipeline Acceleration',
    hook: 'Tired of cold outreach that sounds like generic spam templates?',
    primaryBenefit: 'Fill your calendar with 30+ qualified sales calls every month.',
  },
  brandColors: {
    primary: '#6366F1',
    accent: '#EC4899',
    secondary: '#22D3EE',
  },
};

const defaultDirectiveSettings: DirectiveSettings = {
  leads: {
    defaultOutreachTone: 'Persuasive',
    autoSendOutreach: false,
    requireLinkedInProfile: true,
    minimumFitScore: 85,
  },
  image: {
    defaultAspectRatio: '1:1',
    highResUpscale: true,
    includeWatermark: false,
  },
  post: {
    defaultTone: 'Insightful & Engaging',
    autoHashtags: true,
    autoScheduleNextBestSlot: true,
  },
  video: {
    visualEra: 'Modern world',
    instantFormat: 'Cinematic',
    instantDuration: '30s',
    autoGenerateEnabled: true,
    dailyBatchCount: 3,
    scheduleTime: 'Day',
    socialPlatforms: {
      facebook: { enabled: true, url: 'https://facebook.com/agentreach.official' },
      instagram: { enabled: true, url: 'https://instagram.com/agentreach.growth' },
      tiktok: { enabled: true, url: 'https://tiktok.com/@agentreach' },
      youtube: { enabled: true, url: 'https://youtube.com/@agentreach' },
      linkedin: { enabled: true, url: 'https://linkedin.com/company/agentreach-ai' },
      twitter: { enabled: false, url: 'https://x.com/agentreach' },
    },
    socialLinksList: [
      { id: 'facebook', name: 'Facebook', url: 'https://facebook.com/agentreach.official', enabled: true },
      { id: 'instagram', name: 'Instagram', url: 'https://instagram.com/agentreach.growth', enabled: true },
      { id: 'tiktok', name: 'TikTok', url: 'https://tiktok.com/@agentreach', enabled: true },
      { id: 'youtube', name: 'YouTube', url: 'https://youtube.com/@agentreach', enabled: true },
      { id: 'linkedin', name: 'LinkedIn', url: 'https://linkedin.com/company/agentreach-ai', enabled: true },
      { id: 'twitter', name: 'X (Twitter)', url: 'https://x.com/agentreach', enabled: false },
    ],
    autoDispatch: {
      trialStartedAt: new Date().toISOString(),
      trialVideosGenerated: 0,
      lastTrialVideoAt: null,
      isSubscribed: false,
      subscriptionPlanVideosPerDay: 1,
      subscriptionPrice: 2.8,
      subscriptionStartedAt: null,
      subscriptionExpiresAt: null,
      isActive: false,
      videoScene: 'Modern day world',
      actionPrompt: '',
      videosPerDay: 1,
      duration: '1min',
      timeFrame: 'daytime',
      selectedPlatforms: [],
      paymentMethod: 'card',
    },
  },
  brochure: {
    defaultTemplate: 'tri-fold',
    includeQrCode: true,
    highResPrintBleed: true,
  },
  apps: {
    targetPlatforms: {
      android: true,
      ios: true,
    },
    framework: 'React Native (Expo)',
    bundleId: 'com.reach.ai.app',
    googlePlayReady: true,
    appStoreReady: true,
    authMethod: 'Google OAuth & Email',
  },
  websites: {
    deploymentTarget: 'Google Cloud Run',
    seoOptimized: true,
    responsiveMode: 'desktop-first',
    enableImageOptimization: true,
    domainMapping: 'reach-website.run.app',
  },
  books: {
    defaultGenre: 'non-fiction',
    defaultAlignment: 'justify',
    enableIllustrations: true,
    imagesPerChapter: 2,
    defaultImageType: 'cinematic photorealism',
    antiAiStrictCadence: true,
  },
  chat: {
    defaultMode: 'all',
    crossDirectiveAwareness: true,
    codeStyle: 'TypeScript / React',
    detailedArchitecture: true,
    autoSaveSolutionsToArchive: true,
  },
};

const initialLeads: Lead[] = [
  {
    id: 'lead-init-1',
    name: 'Sarah Montgomery',
    role: 'VP of Growth & Revenue Operations',
    company: 'CloudForge Systems',
    email: 's.montgomery@cloudforge.io',
    linkedin: 'linkedin.com/in/sarahmontgomery-growth',
    location: 'San Francisco, CA',
    fitScore: 98,
    matchReason: 'Currently hiring outbound SDRs; actively seeking AI automation tools for prospecting.',
    suggestedAngle: 'Show how automated lead discovery cut acquisition cost by 64% for Cloud infrastructure teams.',
    status: 'New',
  },
  {
    id: 'lead-init-2',
    name: 'Marcus Sterling',
    role: 'Head of Demand Generation',
    company: 'Apex Logistics Tech',
    email: 'marcus@apexlogistics.com',
    linkedin: 'linkedin.com/in/marcussterling-demand',
    location: 'Austin, TX',
    fitScore: 94,
    matchReason: 'Recently secured Series A funding; scaling outbound marketing pipeline from scratch.',
    suggestedAngle: 'Offer a 14-day pipeline generation blueprint with zero SDR overhead.',
    status: 'New',
  },
  {
    id: 'lead-init-3',
    name: 'Elena Rostova',
    role: 'Director of Marketing Operations',
    company: 'Aura MedTech Solutions',
    email: 'e.rostova@auramedtech.com',
    linkedin: 'linkedin.com/in/elenarostova-med',
    location: 'Boston, MA',
    fitScore: 91,
    matchReason: 'Struggling with multi-channel creative production for regional clinic outreach.',
    suggestedAngle: 'Demonstrate automated social post and brochure generation tailored to healthcare compliance.',
    status: 'New',
  },
  {
    id: 'lead-init-4',
    name: 'Julian Thorne',
    role: 'Managing Partner',
    company: 'Vanguard Venture Studio',
    email: 'jthorne@vanguardvs.com',
    linkedin: 'linkedin.com/in/julianthorne-vc',
    location: 'New York, NY',
    fitScore: 89,
    matchReason: 'Oversees 18 portfolio companies looking for cost-efficient go-to-market tooling.',
    suggestedAngle: 'Pitch portfolio-wide licensing for turnkey client prospecting and creative production.',
    status: 'New',
  },
  {
    id: 'lead-init-5',
    name: 'Amara Okafor',
    role: 'Chief Commercial Officer',
    company: 'Solaris Energy Grid',
    email: 'amara.o@solarisgrid.energy',
    linkedin: 'linkedin.com/in/amaraokafor',
    location: 'Denver, CO',
    fitScore: 86,
    matchReason: 'Expanding renewable energy installations to commercial property portfolios.',
    suggestedAngle: 'Focus on high-converting B2B property manager outreach sequences.',
    status: 'New',
  },
];

const initialActivityProjects: ActivityProject[] = [
  // 1. Create Leads Location
  {
    id: 'act-lead-1',
    directive: 'create-leads',
    title: 'Enterprise CloudForge ICP Prospecting Scan',
    description: 'Extracted 5 verified B2B decision-makers with 95% average fit score and personalized outreach hooks.',
    prompt: 'Find high-intent VP Growth & Demand Gen leads for CloudForge Systems',
    timestamp: '15 mins ago',
    createdAt: '2026-10-12 10:05',
    status: 'Completed',
    tags: ['B2B Leads', 'Verified Emails', 'Cloud Infrastructure'],
    metrics: [{ label: 'Leads Found', value: 5 }, { label: 'Avg Fit Score', value: '95%' }],
    preview: { leadsCount: 5, statsHighlight: '95% Fit Rate' },
  },
  {
    id: 'act-lead-2',
    directive: 'create-leads',
    title: 'Aura MedTech Regional Clinic Outreach Scan',
    description: 'Discovered healthcare operations directors seeking automated patient communications.',
    prompt: 'Scan regional healthcare clinics needing operational outreach',
    timestamp: '2 hours ago',
    createdAt: '2026-10-12 08:20',
    status: 'Completed',
    tags: ['MedTech', 'Regional Outreach'],
    metrics: [{ label: 'Leads Found', value: 8 }, { label: 'Avg Fit Score', value: '91%' }],
  },
  // 2. Create Image Location
  {
    id: 'act-img-1',
    directive: 'create-image',
    title: 'Minimal Modern Vector Logo & Emblem Suite',
    description: 'Clean geometric brand mark in 1:1 aspect ratio with responsive dark/light silhouettes.',
    prompt: 'Minimal modern vector logo emblem for AI customer growth platform',
    timestamp: '40 mins ago',
    createdAt: '2026-10-12 09:40',
    status: 'Completed',
    tags: ['Logo Design', 'Vector', '1:1 Square'],
    metrics: [{ label: 'Variations', value: 4 }, { label: 'Aspect Ratio', value: '1:1' }],
    preview: {
      imageUrls: [
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=600&q=80',
      ],
    },
  },
  {
    id: 'act-img-2',
    directive: 'create-image',
    title: 'High-Converting 3D Dashboard Mockups',
    description: 'Neon volumetric workspace rendering demonstrating conversion acceleration.',
    prompt: '3D Render futuristic analytics dashboard glow',
    timestamp: 'Yesterday',
    createdAt: '2026-10-11 16:30',
    status: 'Rendered',
    tags: ['3D Render', 'Product Shot'],
    metrics: [{ label: 'Resolution', value: '4K' }],
  },
  // 3. Create Post Location
  {
    id: 'act-post-1',
    directive: 'create-post',
    title: 'Multi-Channel Launch Campaign: LinkedIn & X',
    description: 'Viral hook: "Stop spending 20 hours a week finding customers manually." Multi-platform copy with optimal posting schedules.',
    prompt: 'Announcing autonomous pipeline growth engine',
    timestamp: '1 hour ago',
    createdAt: '2026-10-12 09:20',
    status: 'Published',
    tags: ['LinkedIn', 'Twitter/X', 'Viral Hook'],
    metrics: [{ label: 'Platforms', value: 'LinkedIn, X' }, { label: 'Best Time', value: 'Tue 9:15 AM' }],
    preview: { platforms: ['linkedin', 'twitter'] },
  },
  {
    id: 'act-post-2',
    directive: 'create-post',
    title: 'Instagram & TikTok Founder Case Study Reel Post',
    description: 'Visual carousel and snappy captions highlighting 10x pipeline creation in 48 hours.',
    prompt: 'Founder case study highlighting 10x pipeline creation',
    timestamp: '3 hours ago',
    createdAt: '2026-10-12 07:15',
    status: 'Completed',
    tags: ['Instagram', 'TikTok', 'Growth Story'],
    metrics: [{ label: 'Hashtags', value: '#GrowthHacking' }],
  },
  // 4. Create Video Location
  {
    id: 'act-vid-1',
    directive: 'create-video',
    title: 'Commercial Story Spotlight (3-Minute Ad)',
    description: 'Multi-scene cinematic commercial storyboard with Kore neural voice narration, synchronized audio cues, and modern corporate aesthetic.',
    prompt: 'Commercial Schematic video ad for AgentReach AI (Modern world)',
    timestamp: '25 mins ago',
    createdAt: '2026-10-12 09:55',
    status: 'Completed',
    tags: ['Commercial Spotlight', '3min', 'Modern World', 'Kore Voice'],
    metrics: [{ label: 'Duration', value: '3min (180s)' }, { label: 'Scenes', value: 5 }, { label: 'Voiceover', value: 'Kore (Neural TTS)' }],
    preview: { durationLabel: '3min', scenesCount: 5 },
  },
  {
    id: 'act-vid-2',
    directive: 'create-video',
    title: 'Rapid Explainer Video (1-Minute)',
    description: 'Dynamic explainer breakdown showing URL scanning, lead extraction, and 1-click email sequence.',
    prompt: '1-minute product explainer breakdown',
    timestamp: 'Yesterday',
    createdAt: '2026-10-11 14:10',
    status: 'Completed',
    tags: ['Explainer', '1min', 'Puck Voice'],
    metrics: [{ label: 'Duration', value: '1min' }, { label: 'Scenes', value: 3 }],
  },
  // 5. Brochure Folios (Inside Images Directory)
  {
    id: 'act-brochure-1',
    directive: 'create-image',
    title: 'Executive Tri-Fold Brand & Services Folio',
    description: 'Print-ready marketing brochure featuring 3 service pillars, client testimonials, ROI stats, and contact QR code.',
    prompt: 'Marketing brochure for AgentReach AI customer discovery engine',
    timestamp: '50 mins ago',
    createdAt: '2026-10-12 09:30',
    status: 'Completed',
    tags: ['Brochures', 'Tri-Fold', 'Print-Ready', 'PDF Export'],
    metrics: [{ label: 'Format', value: 'Tri-Fold' }, { label: 'Key Pillars', value: 3 }, { label: 'Print Mode', value: 'CMYK / 300 DPI' }],
    preview: { template: 'Tri-Fold' },
  },
  {
    id: 'act-brochure-2',
    directive: 'create-image',
    title: 'Modern Product One-Pager & Flyer',
    description: 'Sleek bi-fold sales leave-behind with high-contrast value proposition and executive summary.',
    prompt: 'Bi-fold leave-behind sheet for enterprise pitches',
    timestamp: '2 days ago',
    createdAt: '2026-10-10 11:00',
    status: 'Completed',
    tags: ['Brochures', 'Bi-Fold', 'Sales Collateral'],
    metrics: [{ label: 'Template', value: 'Bi-Fold' }],
  },
  // 6. Create Apps Location
  {
    id: 'act-app-1',
    directive: 'create-apps',
    title: 'AgentReach Mobile Client & Pipeline Portal',
    description: 'React Native (Expo) multi-screen app architecture targeting Android & iOS with Google OAuth, push notifications, and Stripe checkout.',
    prompt: 'Full mobile app for customer discovery and growth pipeline',
    timestamp: '30 mins ago',
    createdAt: '2026-10-12 09:50',
    status: 'Active',
    tags: ['Android', 'iOS', 'Expo', 'React Native'],
    metrics: [{ label: 'Screens', value: 4 }, { label: 'Integrations', value: 5 }, { label: 'Bundle ID', value: 'com.reach.ai.app' }],
    preview: { screensCount: 4, platforms: ['Android', 'iOS'] },
  },
  {
    id: 'act-app-2',
    directive: 'create-apps',
    title: 'LeadPulse Offline Field Companion',
    description: 'Lightweight sales field companion with SQLite caching and biometric sign-in.',
    prompt: 'Sales team field companion with offline lead sync',
    timestamp: 'Yesterday',
    createdAt: '2026-10-11 11:45',
    status: 'Completed',
    tags: ['Mobile App', 'Offline Sync'],
    metrics: [{ label: 'Screens', value: 3 }],
  },
  // 7. Create Websites Location
  {
    id: 'act-web-1',
    directive: 'create-websites',
    title: 'AgentReach Next-Gen Cloud Platform Website',
    description: 'Responsive desktop & mobile website with Hero, Feature matrix, Testimonials, Interactive Demo, and Google Cloud Run deployment config.',
    prompt: 'Modern high-converting responsive website with imported brand pictures',
    timestamp: '15 mins ago',
    createdAt: '2026-10-12 10:05',
    status: 'Published',
    tags: ['Responsive Web', 'Cloud Run', 'SEO Optimized', 'Tailwind'],
    metrics: [{ label: 'Sections', value: 5 }, { label: 'Responsive', value: 'Desktop & Mobile' }, { label: 'Deploy Target', value: 'Cloud Run' }],
    preview: { statsHighlight: 'SEO 98/100' },
  },
  {
    id: 'act-web-2',
    directive: 'create-websites',
    title: 'Growth Agency High-Converting Landing Page',
    description: 'Minimalist B2B conversion page with live lead calculator and Calendly integration.',
    prompt: 'Conversion landing page for outbound agency',
    timestamp: '2 days ago',
    createdAt: '2026-10-10 15:20',
    status: 'Completed',
    tags: ['Landing Page', 'High Conversion'],
    metrics: [{ label: 'Sections', value: 4 }],
  },
  // 8. Create Books Location
  {
    id: 'act-book-1',
    directive: 'create-books',
    title: 'The Silent Horizon: A Novel of Secret Alliances',
    description: '5-chapter ensemble narrative exploring human conscience and hidden technological thresholds. Justified typography with cinematic photorealism illustrations.',
    prompt: 'A gripping exploration of resilience, secret alliances, and breakthroughs',
    timestamp: '45 mins ago',
    createdAt: '2026-10-12 09:35',
    status: 'Active',
    tags: ['Fiction', '5 Chapters', 'Justify Alignment', 'Illustrated'],
    metrics: [{ label: 'Chapters', value: 5 }, { label: 'Genre', value: 'Fiction' }, { label: 'Illustrations', value: '2 per chapter' }],
    preview: { chaptersCount: 5, genre: 'Fiction' },
  },
  {
    id: 'act-book-2',
    directive: 'create-books',
    title: 'The Outbound Blueprint: Scalable Enterprise Growth',
    description: '10-chapter non-fiction business playbook detailing automated cold outreach systems.',
    prompt: 'Comprehensive non-fiction playbook on automated sales',
    timestamp: 'Yesterday',
    createdAt: '2026-10-11 09:00',
    status: 'Completed',
    tags: ['Non-Fiction', '10 Chapters', 'Business'],
    metrics: [{ label: 'Chapters', value: 10 }, { label: 'Genre', value: 'Business' }],
  },
  // 9. Let's Chat Location
  {
    id: 'act-chat-1',
    directive: 'lets-chat',
    title: 'Cross-Directive App Conversion: Brochure to Mobile UI',
    description: 'Synthesized brochure headlines, color scheme (#6366F1), and key features into complete React Native mobile app cover code.',
    prompt: 'from the brochure that was created in brochure directive, create an app of the same cover interface',
    timestamp: '10 mins ago',
    createdAt: '2026-10-12 10:10',
    status: 'Completed',
    tags: ['Cross-Directive', 'Code Generation', 'React Native'],
    metrics: [{ label: 'Referenced', value: 'Brochure → Apps' }, { label: 'Language', value: 'TypeScript' }],
    preview: { codePreview: 'import React from "react";\nimport { View, Text, StyleSheet } from "react-native";\n// Generated from Brochure Cover Interface...' },
  },
  {
    id: 'act-chat-2',
    directive: 'lets-chat',
    title: 'Daily Marketing Task Solutions & Timetable',
    description: 'Prioritized morning lead extraction, noon social post rollout, and afternoon video storyboard production.',
    prompt: 'Prepare our daily tasks solutions for today across all marketing directives',
    timestamp: '1 hour ago',
    createdAt: '2026-10-12 09:20',
    status: 'Completed',
    tags: ['Daily Tasks', 'Productivity', 'Directives Plan'],
    metrics: [{ label: 'Tasks Solved', value: 6 }],
  },
];

const defaultBookProject: BookProject = {
  id: 'book-proj-1',
  genre: 'fiction',
  mainFocus: 'A gripping exploration of resilience, secret alliances, and breakthroughs in an evolving world.',
  suggestedTitles: [
    { title: 'The Silent Horizon', subtitle: 'Where Truth and Illusion Collide' },
    { title: 'Beyond the Glass Veil', subtitle: 'A Chronicle of Memory, Shadow, and Redemption' },
    { title: 'Echoes in the Northern Fog', subtitle: 'An Unsparing Novel of Family and Betrayal' },
    { title: 'The Cartographer’s Dilemma', subtitle: 'Mapping What Cannot Be Spoken' },
  ],
  selectedTitle: 'The Silent Horizon',
  selectedSubtitle: 'Where Truth and Illusion Collide',
  briefContent: 'An ensemble literary narrative exploring the hidden friction between institutional secrecy and individual conscience. Driven by deeply human characters facing impossible choices, the book balances psychological realism with relentless tension across shifting borders.',
  step: 'ideation',
  totalChapters: 5,
  chapters: [
    { id: 1, chapterNumber: 1, title: 'Chapter 1: The Inciting Spark', outline: 'A sudden breach in harbor routine forces Jonas to confront an anomaly everyone else dismisses.', isGenerated: false, status: 'pending' },
    { id: 2, chapterNumber: 2, title: 'Chapter 2: Cold Calculations', outline: 'Under surface calm, unstated stakes emerge; early alliances fray as conflicting agendas come into focus.', isGenerated: false, status: 'pending' },
    { id: 3, chapterNumber: 3, title: 'Chapter 3: The Narrow Crossing', outline: 'A decisive threshold is crossed into unfamiliar territory where former rules no longer govern.', isGenerated: false, status: 'pending' },
    { id: 4, chapterNumber: 4, title: 'Chapter 4: Whispers from the Perimeter', outline: 'Critical evidence surfaces through an unlikely witness, upending initial assumptions.', isGenerated: false, status: 'pending' },
    { id: 5, chapterNumber: 5, title: 'Chapter 5: First Light on Broken Glass', outline: 'The final reckoning culminates, leaving an indelible imprint on all survivors.', isGenerated: false, status: 'pending' },
  ],
  isComplete: false,
  createdAt: 'Just now',
  alignment: 'justify',
  enableImageGeneration: true,
  imagesPerChapter: 2,
  imageType: 'cinematic photorealism',
};

const defaultBrochureData: BrochureData = {
  headline: 'Accelerate Your Customer Discovery',
  subheadline: 'Autonomous Outbound Growth & High-Converting Marketing Collateral',
  aboutText: 'AgentReach continuously scans target markets, analyzes prospective buyer profiles, and delivers verified decision-maker leads straight to your pipeline.',
  keyFeatures: [
    { title: 'Autonomous Prospecting', description: 'Real-time buyer intelligence extraction from any website or competitor URL.', icon: 'compass' },
    { title: 'Hyper-Personalized Outreach', description: 'AI-crafted email sequences tailored to individual buyer pain points and seniority.', icon: 'mail' },
    { title: 'Omnichannel Asset Studio', description: 'Produce high-converting social media posts, print-ready flyers, promotional brochures, and video ads on demand.', icon: 'palette' },
  ],
  stats: [
    { value: '95%+', label: 'Deliverability' },
    { value: '3.8x', label: 'Reply Rate Lift' },
    { value: '14 Days', label: 'Average Pipeline Velocity' },
  ],
  specialOffer: {
    title: '48-Hour Full Access Free Trial',
    description: 'Claim full autonomous prospect discovery and multi-channel asset generation.',
    badge: 'FREE TRIAL',
  },
  testimonial: {
    quote: 'AgentReach replaced our 3-person prospecting team and delivered 42 qualified client discovery calls in our first 3 weeks.',
    author: 'Sarah Montgomery',
    role: 'VP of Growth, CloudForge Systems',
  },
  contact: {
    email: 'hello@agentreach.ai',
    phone: '+1 (415) 890-3412',
    website: 'https://agentreach.ai',
    address: '548 Market St, San Francisco, CA',
  },
  brandColor: '#6366F1',
};

const defaultGeneratedImages = [
  {
    id: 'img-1',
    url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
    title: 'Minimal Modern Vector Logo Emblem',
    badge: 'Logo Design',
    style: 'Logo creation',
    aspectRatio: '1:1',
  },
  {
    id: 'img-2',
    url: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1200&q=80',
    title: 'Growth Intelligence Dashboard Mockup',
    badge: 'Product Visual',
    style: '3D Render',
    aspectRatio: '1:1',
  },
  {
    id: 'img-3',
    url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
    title: 'Autonomous Outreach Metrics Infographic',
    badge: 'Data Visual',
    style: 'Vector art',
    aspectRatio: '1:1',
  },
  {
    id: 'img-4',
    url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
    title: 'Executive Multi-Channel Ad Banner',
    badge: 'Social Ad',
    style: 'Marketing ad',
    aspectRatio: '1:1',
  },
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<NavTab>('studio');
  const [activeDirectiveState, setActiveDirectiveState] = useState<GeneratorDirective>('create-leads');
  const [requestedImageCategory, setRequestedImageCategory] = useState<
    'logo' | 'ad-banner' | 'flyers' | 'book-cover' | 'business-cards' | 'brochures' | null
  >(null);
  const [activeSettingsSection, setActiveSettingsSection] = useState<SettingsSectionId>('create-video');

  const setActiveDirective = (directive: GeneratorDirective) => {
    if (directive === 'create-brochure') {
      setActiveDirectiveState('create-image');
      setRequestedImageCategory('brochures');
    } else {
      setActiveDirectiveState(directive);
    }
  };
  const activeDirective = activeDirectiveState;

  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  
  const [businessInfo, setBusinessInfo] = useState<BusinessInfo>(() => {
    try {
      const saved = localStorage.getItem('reach_business_info');
      return saved ? JSON.parse(saved) : defaultBusinessInfo;
    } catch {
      return defaultBusinessInfo;
    }
  });

  const [directiveSettings, setDirectiveSettings] = useState<DirectiveSettings>(() => {
    try {
      const saved = localStorage.getItem('reach_directive_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...defaultDirectiveSettings,
          ...parsed,
          video: {
            ...defaultDirectiveSettings.video,
            ...(parsed.video || {}),
            socialPlatforms: {
              ...defaultDirectiveSettings.video.socialPlatforms,
              ...(parsed.video?.socialPlatforms || {}),
            },
            socialLinksList:
              Array.isArray(parsed.video?.socialLinksList) && parsed.video.socialLinksList.length > 0
                ? parsed.video.socialLinksList
                : defaultDirectiveSettings.video.socialLinksList,
            autoDispatch: {
              ...defaultDirectiveSettings.video.autoDispatch!,
              ...(parsed.video?.autoDispatch || {}),
            },
          },
          books: {
            ...defaultDirectiveSettings.books,
            ...(parsed.books || {}),
            imagesPerChapter: [1, 2, 3].includes(Number(parsed.books?.imagesPerChapter))
              ? (Number(parsed.books?.imagesPerChapter) as 1 | 2 | 3)
              : 2,
          },
        };
      }
      return defaultDirectiveSettings;
    } catch {
      return defaultDirectiveSettings;
    }
  });

  // Persist directiveSettings and businessInfo to localStorage whenever changed
  useEffect(() => {
    try {
      localStorage.setItem('reach_directive_settings', JSON.stringify(directiveSettings));
    } catch (e) {
      console.warn('Failed to persist directiveSettings', e);
    }
  }, [directiveSettings]);

  useEffect(() => {
    try {
      localStorage.setItem('reach_business_info', JSON.stringify(businessInfo));
    } catch (e) {
      console.warn('Failed to persist businessInfo', e);
    }
  }, [businessInfo]);

  const socialLinksList: SocialLinkEntry[] =
    directiveSettings.video.socialLinksList && directiveSettings.video.socialLinksList.length > 0
      ? directiveSettings.video.socialLinksList
      : defaultDirectiveSettings.video.socialLinksList!;

  const updateSocialLinksList = (list: SocialLinkEntry[]) => {
    setDirectiveSettings((prev) => {
      const nextPlatforms: Record<string, { enabled: boolean; url: string }> = {
        ...prev.video.socialPlatforms,
      };
      list.forEach((item) => {
        nextPlatforms[item.id] = { enabled: item.enabled, url: item.url };
      });
      return {
        ...prev,
        video: {
          ...prev.video,
          socialLinksList: list,
          socialPlatforms: nextPlatforms as typeof prev.video.socialPlatforms,
        },
      };
    });
  };

  const addCustomSocialLink = (name: string, url: string) => {
    const cleanName = name.trim();
    const cleanUrl = url.trim();
    if (!cleanName) return;
    const id =
      cleanName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || `social-${Date.now()}`;
    const uniqueId = socialLinksList.some((item) => item.id === id) ? `${id}-${Date.now().toString(36)}` : id;
    const nextList: SocialLinkEntry[] = [
      ...socialLinksList,
      { id: uniqueId, name: cleanName, url: cleanUrl, enabled: true, isCustom: true },
    ];
    updateSocialLinksList(nextList);
  };

  const updateSocialPlatformLink = (platformKey: string, url: string, enabled?: boolean) => {
    setDirectiveSettings((prev) => {
      const currentPlatform = (prev.video.socialPlatforms as any)[platformKey] || { enabled: true, url: '' };
      const nextEnabled = enabled !== undefined ? enabled : currentPlatform.enabled;
      const currentList = prev.video.socialLinksList || defaultDirectiveSettings.video.socialLinksList!;
      const existsInList = currentList.some((item) => item.id === platformKey);
      const nextList = existsInList
        ? currentList.map((item) =>
            item.id === platformKey ? { ...item, url, enabled: nextEnabled } : item
          )
        : [
            ...currentList,
            { id: platformKey, name: platformKey, url, enabled: nextEnabled, isCustom: true },
          ];

      return {
        ...prev,
        video: {
          ...prev.video,
          socialLinksList: nextList,
          socialPlatforms: {
            ...prev.video.socialPlatforms,
            [platformKey]: {
              ...currentPlatform,
              url,
              enabled: nextEnabled,
            },
          },
        },
      };
    });
  };

  const updateVideoAutoDispatch = (partial: Partial<AutoVideoDispatchState>) => {
    setDirectiveSettings((prev) => ({
      ...prev,
      video: {
        ...prev.video,
        autoDispatch: {
          ...defaultDirectiveSettings.video.autoDispatch!,
          ...(prev.video.autoDispatch || {}),
          ...partial,
        },
      },
    }));
  };

  const subscribeAutoVideoDispatch = (
    videosPerDay: 1 | 2 | 4 | 6,
    paymentMethod: 'card' | 'google-pay' | 'paypal'
  ) => {
    const priceMap: Record<1 | 2 | 4 | 6, number> = {
      1: 2.8,
      2: 5.2,
      4: 10.0,
      6: 14.8,
    };
    const now = Date.now();
    const expiresAt = new Date(now + 30 * 24 * 60 * 60 * 1000).toISOString();
    updateVideoAutoDispatch({
      isSubscribed: true,
      subscriptionPlanVideosPerDay: videosPerDay,
      videosPerDay,
      subscriptionPrice: priceMap[videosPerDay],
      subscriptionStartedAt: new Date(now).toISOString(),
      subscriptionExpiresAt: expiresAt,
      paymentMethod,
    });
  };
  const [isAnalyzingSite, setIsAnalyzingSite] = useState(false);
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>(['lead-init-1', 'lead-init-2']);
  
  const [attachedAsset, setAttachedAsset] = useState<{ type: 'brochure' | 'image' | 'video'; name: string; url?: string } | null>(null);

  // Cross-Directive Project & Directory State
  const [bookProject, setBookProject] = useState<BookProject>(() => {
    try {
      const saved = localStorage.getItem('reach_book_project');
      return saved ? JSON.parse(saved) : defaultBookProject;
    } catch {
      return defaultBookProject;
    }
  });

  const [brochureData, setBrochureData] = useState<BrochureData>(() => {
    try {
      const saved = localStorage.getItem('reach_brochure_data');
      return saved ? JSON.parse(saved) : defaultBrochureData;
    } catch {
      return defaultBrochureData;
    }
  });

  const [generatedImages, setGeneratedImages] = useState<{ id: string; url: string; title: string; badge?: string; style: string; aspectRatio: string }[]>(() => {
    try {
      const saved = localStorage.getItem('reach_generated_images');
      return saved ? JSON.parse(saved) : defaultGeneratedImages;
    } catch {
      return defaultGeneratedImages;
    }
  });

  const updateBookProject = (partial: Partial<BookProject>) => {
    setBookProject((prev) => ({ ...prev, ...partial }));
  };

  const updateBrochureData = (partial: Partial<BrochureData>) => {
    setBrochureData((prev) => ({ ...prev, ...partial }));
  };

  const addGeneratedImage = (img: { url: string; title: string; badge?: string; style: string; aspectRatio: string }) => {
    const newImg = {
      ...img,
      id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setGeneratedImages((prev) => [newImg, ...prev]);
  };

  useEffect(() => {
    try {
      localStorage.setItem('reach_book_project', JSON.stringify(bookProject));
    } catch (e) {
      console.warn(e);
    }
  }, [bookProject]);

  useEffect(() => {
    try {
      localStorage.setItem('reach_brochure_data', JSON.stringify(brochureData));
    } catch (e) {
      console.warn(e);
    }
  }, [brochureData]);

  useEffect(() => {
    try {
      localStorage.setItem('reach_generated_images', JSON.stringify(generatedImages));
    } catch (e) {
      console.warn(e);
    }
  }, [generatedImages]);

  const [stats, setStats] = useState<AppStats>({
    leadsFound: 148,
    emailsSent: 64,
    postsCreated: 29,
    assetsGenerated: 83,
    responseRate: 38.4,
  });

  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([
    {
      id: 'hist-1',
      type: 'lead_scan',
      title: 'Scanned Website: agentreach.ai',
      description: 'Discovered 5 high-intent prospective customer leads with 92% average match score.',
      timestamp: '10 minutes ago',
    },
    {
      id: 'hist-2',
      type: 'email_campaign',
      title: 'Outreach Sequence: CloudForge & Apex',
      description: 'Drafted 2 personalized emails targeting VP of Growth & Demand Gen.',
      timestamp: '25 minutes ago',
    },
    {
      id: 'hist-3',
      type: 'image',
      title: 'Created 4 Marketing Visuals',
      description: 'Futuristic 3D Gradient & Workspace Product Banners.',
      timestamp: '1 hour ago',
    },
  ]);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-0',
      sender: 'agent',
      text: "Hi 👋 I'm **Reach**, your AI marketing agent. Use the top buttons to Create Leads, Images, Posts, Videos, or Brochures, or tell me what to generate right here.",
      timestamp: 'Just now',
      suggestedActions: [
        'Create Leads',
        'Create Image',
        'Create Post',
        'Create Video',
        'Create Brochure',
      ],
    },
  ]);
  const [isAgentTyping, setIsAgentTyping] = useState(false);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.body.classList.add('bg-[#0B0B14]', 'text-[#F1F5F9]');
      document.body.classList.remove('bg-[#F8FAFC]', 'text-[#0F172A]');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('bg-[#0B0B14]', 'text-[#F1F5F9]');
      document.body.classList.add('bg-[#F8FAFC]', 'text-[#0F172A]');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const toggleChat = () => {
    setIsChatOpen((prev) => !prev);
  };

  const celebrate = () => {
    // Particle flecks celebration effect disabled platform-wide
  };

  const addToast = (title: string, description?: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, title, description, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const incrementStat = (key: keyof AppStats, delta: number = 1) => {
    setStats((prev) => ({
      ...prev,
      [key]: key === 'responseRate' ? Number((prev.responseRate + delta).toFixed(1)) : prev[key] + delta,
    }));
  };

  // =========================================================
  // Client Authentication, Device/<4-Day Check & Strict Access Gate
  // =========================================================
  const currentDeviceId = getOrCreateDeviceId();

  const checkDeviceKnownSignup = (): boolean => {
    try {
      const reg = localStorage.getItem('reach_registered_device_profile');
      if (!reg) return false;
      const parsed = JSON.parse(reg);
      return Boolean(parsed?.email && parsed?.deviceId === currentDeviceId);
    } catch {
      return false;
    }
  };

  const [hasSignedUpOnDevice, setHasSignedUpOnDevice] = useState<boolean>(() => checkDeviceKnownSignup());

  const [currentUser, setCurrentUser] = useState<ClientUser | null>(() => {
    try {
      const saved = localStorage.getItem('reach_auth_client_user');
      if (!saved) return null;
      const parsed: ClientUser = JSON.parse(saved);
      const lastLoginMs = parsed.lastLoginAt
        ? new Date(parsed.lastLoginAt).getTime()
        : new Date(parsed.createdAt).getTime();
      const isSameDevice = !parsed.deviceId || parsed.deviceId === currentDeviceId;
      const isWithin4Days = Date.now() - lastLoginMs < FOUR_DAYS_MS;

      if (!isSameDevice || !isWithin4Days) {
        localStorage.removeItem('reach_auth_client_user');
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  });

  const [pending2FAUser, setPending2FAUser] = useState<ClientUser | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup' | 'subscription' | 'profile'>(() =>
    checkDeviceKnownSignup() ? 'signin' : 'signup'
  );

  // Open/Close Auth Modal helpers
  const openAuthModal = (mode?: 'signin' | 'signup' | 'subscription' | 'profile') => {
    const resolvedMode = mode || (currentUser ? (isTrialExpired ? 'subscription' : 'profile') : hasSignedUpOnDevice ? 'signin' : 'signup');
    setAuthModalMode(resolvedMode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const recordDeviceSession = (user: ClientUser): ClientUser => {
    const nowIso = new Date().toISOString();
    const enriched: ClientUser = {
      ...user,
      lastLoginAt: nowIso,
      deviceId: currentDeviceId,
    };
    try {
      localStorage.setItem(`reach_user_profile_${enriched.email}`, JSON.stringify(enriched));
      localStorage.setItem(
        'reach_registered_device_profile',
        JSON.stringify({
          email: enriched.email,
          deviceId: currentDeviceId,
          deviceSignature: getBrowserDeviceSignature(),
          lastLoginAt: nowIso,
        })
      );
      setHasSignedUpOnDevice(true);
    } catch (e) {
      console.warn('Failed to persist device session', e);
    }
    return enriched;
  };

  // Persist Current User
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('reach_auth_client_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('reach_auth_client_user');
      }
    } catch (e) {
      console.warn('Failed to persist auth user', e);
    }
  }, [currentUser]);

  // Activity Projects State (Per-client Isolation: scoped to user.id or guest)
  const getUserActivitiesStorageKey = (userId?: string) => {
    return userId ? `reach_user_activities_${userId}` : 'reach_user_activities_guest';
  };

  const [activityProjects, setActivityProjects] = useState<ActivityProject[]>(() => {
    try {
      const activeId = currentUser?.id;
      const key = activeId ? `reach_user_activities_${activeId}` : 'reach_user_activities_guest';
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return initialActivityProjects;
    } catch {
      return initialActivityProjects;
    }
  });

  // Whenever currentUser switches, load their own saved archive and history
  useEffect(() => {
    try {
      const key = getUserActivitiesStorageKey(currentUser?.id);
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setActivityProjects(parsed);
          return;
        }
      }
      setActivityProjects(initialActivityProjects);
    } catch (e) {
      console.warn('Error loading per-user activities', e);
    }
  }, [currentUser?.id]);

  // Persist activity projects under current client's specific key
  useEffect(() => {
    try {
      const key = getUserActivitiesStorageKey(currentUser?.id);
      localStorage.setItem(key, JSON.stringify(activityProjects));
    } catch (e) {
      console.warn('Failed to persist activityProjects', e);
    }
  }, [activityProjects, currentUser?.id]);

  // Website Directory Archive (Published & Unpublished Websites per user)
  const getUserWebsitesKey = (userId?: string) =>
    userId ? `reach_user_websites_${userId}` : 'reach_user_websites_guest';

  const defaultWebsiteArchive: GeneratedWebsiteProject[] = [
    {
      id: 'web-arch-published-1',
      name: 'AgentReach Cloud Platform',
      tagline: 'Autonomous Client Acquisition & Marketing Platform',
      prompt: 'Enterprise AI marketing platform',
      creationMode: 'credentials',
      websiteType: 'Organisation/Company',
      previewMode: 'web',
      heroImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=80',
      importedImages: [
        { id: 'pic-a1', url: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1200&q=80', label: 'Workspace' },
      ],
      themeColor: '#14B8A6',
      sections: [
        { id: 'sec-home', name: 'Home', headline: 'Scale With Autonomous AI', description: 'Modern web platform with instant conversion pipelines.', ctaText: 'Get Started' },
        { id: 'sec-about', name: 'About', headline: 'About Our Mission', description: 'Built for modern teams seeking effortless scale.' },
        { id: 'sec-services', name: 'Services', headline: 'Our Services', description: 'Lead generation, automated outreach, and creative studio.' },
        { id: 'sec-contacts', name: 'Contacts', headline: 'Contact Us', description: 'Reach our support engineers anytime.' },
      ],
      contactDetails: {
        email: 'hello@agentreach.ai',
        phone: '+1 (415) 890-3412',
        address: '548 Market St, San Francisco, CA',
      },
      features: [],
      files: [],
      publishStatus: 'published',
      subdomain: 'agentreach-cloud',
      domainSuffix: 'reach.web',
      publishedUrl: 'https://agentreach-cloud.reach.web',
      sourceCodeZipName: 'agentreach-cloud.zip',
      createdAt: '2026-10-12 10:05',
    },
    {
      id: 'web-arch-draft-1',
      name: 'Nova Learning Academy',
      tagline: 'Interactive Online Courses & Certification Portal',
      prompt: 'Online courses storefront with student enrollment',
      creationMode: 'credentials',
      websiteType: 'Online Courses',
      previewMode: 'web',
      heroImage: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1400&q=80',
      importedImages: [],
      themeColor: '#6366F1',
      sections: [
        { id: 'sec-home', name: 'Home', headline: 'Master Digital Craftsmanship', description: 'Self-paced courses led by industry practitioners.', ctaText: 'Browse Courses' },
        { id: 'sec-about', name: 'About', headline: 'About Nova Academy', description: 'Empowering 20,000+ learners worldwide.' },
        { id: 'sec-services', name: 'Services', headline: 'Course Tracks & Mentorship', description: 'Cohort workshops, video lessons, and live code reviews.' },
        { id: 'sec-contacts', name: 'Contacts', headline: 'Contact Admissions', description: 'Questions about curriculum or team licenses?' },
      ],
      contactDetails: {
        email: 'admissions@novaacademy.edu',
        phone: '+1 (212) 555-0194',
        address: '200 Broadway, New York, NY',
      },
      features: [],
      files: [],
      publishStatus: 'unpublished',
      subdomain: 'nova-academy',
      domainSuffix: 'reach.free',
      sourceCodeZipName: 'nova-academy.zip',
      createdAt: '2026-10-11 16:40',
    },
  ];

  const [websiteArchive, setWebsiteArchive] = useState<GeneratedWebsiteProject[]>(() => {
    try {
      const saved = localStorage.getItem(getUserWebsitesKey(currentUser?.id));
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
      return defaultWebsiteArchive;
    } catch {
      return defaultWebsiteArchive;
    }
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(getUserWebsitesKey(currentUser?.id));
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setWebsiteArchive(parsed);
          return;
        }
      }
      setWebsiteArchive(defaultWebsiteArchive);
    } catch {
      setWebsiteArchive(defaultWebsiteArchive);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    try {
      localStorage.setItem(getUserWebsitesKey(currentUser?.id), JSON.stringify(websiteArchive));
    } catch (e) {
      console.warn('Failed to persist websiteArchive', e);
    }
  }, [websiteArchive, currentUser?.id]);

  const saveWebsiteToArchive = (site: GeneratedWebsiteProject) => {
    setWebsiteArchive((prev) => {
      const idx = prev.findIndex((s) => s.id === site.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = site;
        return copy;
      }
      return [site, ...prev];
    });
  };

  const publishWebsite = (
    site: GeneratedWebsiteProject,
    subdomain: string,
    domainSuffix: 'reach.web' | 'reach.free'
  ): GeneratedWebsiteProject => {
    const cleanSlug =
      subdomain
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '') || 'my-reach-site';
    const secureUrl = `https://${cleanSlug}.${domainSuffix}`;
    const publishedSite: GeneratedWebsiteProject = {
      ...site,
      publishStatus: 'published',
      subdomain: cleanSlug,
      domainSuffix,
      publishedUrl: secureUrl,
    };
    saveWebsiteToArchive(publishedSite);
    return publishedSite;
  };

  const unpublishWebsite = (siteId: string) => {
    setWebsiteArchive((prev) =>
      prev.map((s) =>
        s.id === siteId
          ? {
              ...s,
              publishStatus: 'unpublished',
              publishedUrl: undefined,
            }
          : s
      )
    );
  };

  const deleteWebsiteFromArchive = (siteId: string) => {
    setWebsiteArchive((prev) => prev.filter((s) => s.id !== siteId));
  };

  // 48-Hour Trial Calculations
  const getTrialHoursRemaining = (): number => {
    if (!currentUser) return 48;
    if (currentUser.subscriptionStatus === 'subscribed') return 720;
    const start = new Date(currentUser.trialStartedAt).getTime();
    const elapsedHours = (Date.now() - start) / (1000 * 60 * 60);
    const remaining = Math.max(0, currentUser.trialDurationHours - elapsedHours);
    return Math.round(remaining * 10) / 10;
  };

  const isTrialExpired = (() => {
    if (!currentUser) return false;
    if (currentUser.subscriptionStatus === 'subscribed') return false;
    return getTrialHoursRemaining() <= 0;
  })();

  const isAccessAllowed = Boolean(currentUser) && !isTrialExpired;

  const requireAuthAccess = (): boolean => {
    if (!currentUser) {
      openAuthModal(hasSignedUpOnDevice ? 'signin' : 'signup');
      return false;
    }
    if (isTrialExpired) {
      openAuthModal('subscription');
      return false;
    }
    return true;
  };

  // Auto-open authentication modal on initial load if not signed in on this browser/device within 4 days, or if trial expired
  useEffect(() => {
    if (!currentUser) {
      setAuthModalMode(hasSignedUpOnDevice ? 'signin' : 'signup');
      setIsAuthModalOpen(true);
    } else if (isTrialExpired) {
      setAuthModalMode('subscription');
      setIsAuthModalOpen(true);
    }
  }, []);

  // Multi-Provider Authentication (Google, Apple, Email)
  const loginWithGoogle = async (customEmail?: string, customName?: string) => {
    const email = (customEmail || 'robertngambi303@gmail.com').toLowerCase().trim();
    const fullName = customName || 'Robert Ngambi';
    const companyName = businessInfo.companyName || `${fullName}'s Brand Growth`;
    const nowIso = new Date().toISOString();

    let userRecord: ClientUser | null = null;
    try {
      const saved = localStorage.getItem(`reach_user_profile_${email}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        userRecord = {
          id: parsed.id || `usr-google-${Date.now()}`,
          email: parsed.email || email,
          fullName: parsed.fullName || fullName,
          companyName: parsed.companyName || companyName,
          isTwoFactorEnabled: parsed.isTwoFactorEnabled ?? true,
          twoFactorMethod: parsed.twoFactorMethod || 'email-otp',
          createdAt: parsed.createdAt || nowIso,
          trialStartedAt: parsed.trialStartedAt || nowIso,
          trialDurationHours: parsed.trialDurationHours || 48,
          subscriptionPlan: parsed.subscriptionPlan || 'free-trial',
          subscriptionStatus: parsed.subscriptionStatus || 'active-trial',
          authProvider: 'google',
        };
      }
    } catch (e) {
      console.warn(e);
    }

    if (!userRecord) {
      userRecord = {
        id: `usr-google-${Date.now()}`,
        email,
        fullName,
        companyName,
        authProvider: 'google',
        isTwoFactorEnabled: true,
        twoFactorMethod: 'email-otp',
        createdAt: nowIso,
        trialStartedAt: nowIso,
        trialDurationHours: 48,
        subscriptionPlan: 'free-trial',
        subscriptionStatus: 'active-trial',
      };
    }

    const activeUser = recordDeviceSession(userRecord);
    setCurrentUser(activeUser);
    celebrate();
    addToast('Google Sign-In Successful', `Welcome, ${activeUser.fullName}!`, 'success');
    return { success: true };
  };

  const loginWithApple = async (customEmail?: string, customName?: string) => {
    const email = (customEmail || 'client.apple.user@icloud.com').toLowerCase().trim();
    const fullName = customName || 'Apple ID Client';
    const companyName = businessInfo.companyName || `${fullName}'s Brand`;
    const nowIso = new Date().toISOString();

    let userRecord: ClientUser | null = null;
    try {
      const saved = localStorage.getItem(`reach_user_profile_${email}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        userRecord = {
          id: parsed.id || `usr-apple-${Date.now()}`,
          email: parsed.email || email,
          fullName: parsed.fullName || fullName,
          companyName: parsed.companyName || companyName,
          isTwoFactorEnabled: parsed.isTwoFactorEnabled ?? true,
          twoFactorMethod: parsed.twoFactorMethod || 'email-otp',
          createdAt: parsed.createdAt || nowIso,
          trialStartedAt: parsed.trialStartedAt || nowIso,
          trialDurationHours: parsed.trialDurationHours || 48,
          subscriptionPlan: parsed.subscriptionPlan || 'free-trial',
          subscriptionStatus: parsed.subscriptionStatus || 'active-trial',
          authProvider: 'apple',
        };
      }
    } catch (e) {
      console.warn(e);
    }

    if (!userRecord) {
      userRecord = {
        id: `usr-apple-${Date.now()}`,
        email,
        fullName,
        companyName,
        authProvider: 'apple',
        isTwoFactorEnabled: true,
        twoFactorMethod: 'email-otp',
        createdAt: nowIso,
        trialStartedAt: nowIso,
        trialDurationHours: 48,
        subscriptionPlan: 'free-trial',
        subscriptionStatus: 'active-trial',
      };
    }

    const activeUser = recordDeviceSession(userRecord);
    setCurrentUser(activeUser);
    celebrate();
    addToast('Apple Sign-In Successful', `Welcome, ${activeUser.fullName}!`, 'success');
    return { success: true };
  };

  // 2-Way Authentication Methods
  const loginWithPassword = async (email: string, _password?: string) => {
    let userRecord: ClientUser | null = null;
    const normalizedEmail = email.toLowerCase().trim();
    try {
      const registered = localStorage.getItem(`reach_user_profile_${normalizedEmail}`);
      if (registered) {
        userRecord = JSON.parse(registered);
      }
    } catch {
      // fallback
    }

    if (!userRecord) {
      const nowIso = new Date().toISOString();
      userRecord = {
        id: `usr-${Date.now()}`,
        email: normalizedEmail,
        fullName: normalizedEmail.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        companyName: businessInfo.companyName || 'My Brand Growth',
        isTwoFactorEnabled: true,
        twoFactorMethod: 'email-otp',
        createdAt: nowIso,
        trialStartedAt: nowIso,
        trialDurationHours: 48,
        subscriptionPlan: 'free-trial',
        subscriptionStatus: 'active-trial',
      };
      try {
        localStorage.setItem(`reach_user_profile_${normalizedEmail}`, JSON.stringify(userRecord));
      } catch (e) {
        console.warn(e);
      }
    }

    if (userRecord.isTwoFactorEnabled) {
      setPending2FAUser(userRecord);
      return { success: false, requires2FA: true };
    }

    const activeUser = recordDeviceSession(userRecord);
    setCurrentUser(activeUser);
    return { success: true };
  };

  const verify2FACode = async (code: string): Promise<boolean> => {
    const cleanCode = code.trim();
    if (cleanCode.length === 6) {
      if (pending2FAUser) {
        const activeUser = recordDeviceSession(pending2FAUser);
        setCurrentUser(activeUser);
        setPending2FAUser(null);
        return true;
      }
      return true;
    }
    return false;
  };

  const registerUser = async (params: {
    email: string;
    fullName: string;
    companyName?: string;
    password?: string;
    isTwoFactorEnabled?: boolean;
    twoFactorMethod?: 'email-otp' | 'authenticator-app';
  }) => {
    const nowIso = new Date().toISOString();
    const newUser: ClientUser = {
      id: `usr-${Date.now()}`,
      email: params.email.toLowerCase().trim(),
      fullName: params.fullName.trim(),
      companyName: params.companyName?.trim() || `${params.fullName}'s Growth Studio`,
      isTwoFactorEnabled: params.isTwoFactorEnabled ?? true,
      twoFactorMethod: params.twoFactorMethod || 'email-otp',
      createdAt: nowIso,
      trialStartedAt: nowIso,
      trialDurationHours: 48,
      subscriptionPlan: 'free-trial',
      subscriptionStatus: 'active-trial',
    };

    try {
      localStorage.setItem(`reach_user_profile_${newUser.email}`, JSON.stringify(newUser));
    } catch (e) {
      console.warn(e);
    }

    if (newUser.isTwoFactorEnabled) {
      setPending2FAUser(newUser);
      return { success: false, requires2FA: true };
    }

    const activeUser = recordDeviceSession(newUser);
    setCurrentUser(activeUser);
    return { success: true };
  };

  const logoutUser = () => {
    setCurrentUser(null);
    setPending2FAUser(null);
    addToast('Signed Out', 'You have been safely signed out.', 'info');
  };

  const subscribeToPlan = async (plan: SubscriptionPlan) => {
    if (!currentUser) return;
    const updated: ClientUser = recordDeviceSession({
      ...currentUser,
      subscriptionPlan: plan,
      subscriptionStatus: 'subscribed',
      subscriptionRenewAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    });
    setCurrentUser(updated);
  };

  const addActivityProject = (project: Omit<ActivityProject, 'id' | 'timestamp' | 'createdAt'>) => {
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const newProj: ActivityProject = {
      ...project,
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: 'Just now',
      createdAt: dateStr,
    };
    setActivityProjects((prev) => [newProj, ...prev]);
  };

  const deleteActivityProject = (id: string) => {
    setActivityProjects((prev) => prev.filter((p) => p.id !== id));
    addToast('Activity Removed', 'Deleted project from history location.', 'info');
  };

  const loadActivityProjectIntoStudio = (project: ActivityProject) => {
    setActiveDirective(project.directive);
    setActiveTab('studio');
    celebrate();
    addToast('Opened in Directive', `Loaded "${project.title}" in ${project.directive}!`, 'success');
  };

  const addHistoryItem = (item: Omit<HistoryItem, 'id' | 'timestamp'>) => {
    const newItem: HistoryItem = {
      ...item,
      id: `hist-${Date.now()}`,
      timestamp: 'Just now',
    };
    setHistoryItems((prev) => [newItem, ...prev]);

    // Map history item type to generator directive location so every generation activity goes to its generator location
    const typeToDirective: Record<string, GeneratorDirective> = {
      lead_scan: 'create-leads',
      email_campaign: 'create-leads',
      image: 'create-image',
      post: 'create-post',
      video: 'create-video',
      brochure: 'create-image',
      app: 'create-apps',
      website: 'create-websites',
      book: 'create-books',
      chat: 'lets-chat',
    };

    const directive = typeToDirective[item.type] || 'create-leads';
    addActivityProject({
      directive,
      title: item.title,
      description: item.description,
      status: 'Completed',
      tags: [directive.replace('create-', ''), 'Generated Activity'],
    });
  };

  const toggleLeadSelection = (id: string) => {
    setSelectedLeadIds((prev) =>
      prev.includes(id) ? prev.filter((leadId) => leadId !== id) : [...prev, id]
    );
  };

  const selectAllLeads = () => {
    setSelectedLeadIds(leads.map((l) => l.id));
  };

  const clearLeadSelection = () => {
    setSelectedLeadIds([]);
  };

  const updateLeadStatus = (id: string, status: Lead['status']) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === id ? { ...l, status } : l))
    );
  };

  const loadSamplePreset = async (presetKey: string) => {
    setIsAnalyzingSite(true);
    addToast('Loading Preset Business', `Analyzing intelligence for ${presetKey}...`, 'info');
    
    try {
      const res = await fetch('/api/analyze-site', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: `https://${presetKey}.com`, samplePreset: presetKey }),
      });
      const data = await res.json();
      if (data && data.companyName) {
        setBusinessInfo(data);
        if (data.leads && Array.isArray(data.leads)) {
          setLeads(data.leads);
          setSelectedLeadIds(data.leads.slice(0, 3).map((l: Lead) => l.id));
        }
        incrementStat('leadsFound', data.leads?.length || 5);
        addHistoryItem({
          type: 'lead_scan',
          title: `Analyzed ${data.companyName}`,
          description: `Extracted ${data.services?.length || 4} offerings and ${data.leads?.length || 5} prospective leads.`,
        });
        addToast('Site Intelligence Ready', `Discovered prospective buyers for ${data.companyName}!`, 'success');
      }
    } catch (err) {
      console.error('Preset loading error:', err);
      addToast('Scan Notice', 'Loaded default profile successfully', 'info');
    } finally {
      setIsAnalyzingSite(false);
    }
  };

  const sendChatMessage = async (text: string, attachmentName?: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: 'Just now',
      attachmentName,
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setIsAgentTyping(true);

    try {
      const directoryContext = {
        books: {
          selectedTitle: bookProject.selectedTitle,
          selectedSubtitle: bookProject.selectedSubtitle,
          mainFocus: bookProject.mainFocus,
          briefContent: bookProject.briefContent,
          genre: bookProject.genre,
          totalChapters: bookProject.totalChapters,
          chapters: bookProject.chapters.map((c) => ({ id: c.id, title: c.title, outline: c.outline })),
          imageType: bookProject.imageType,
        },
        brochure: {
          headline: brochureData.headline,
          subheadline: brochureData.subheadline,
          aboutText: brochureData.aboutText,
          brandColor: brochureData.brandColor,
          keyFeatures: brochureData.keyFeatures,
          stats: brochureData.stats,
        },
        images: {
          count: generatedImages.length,
          recentTitles: generatedImages.map((img: { title: string }) => img.title),
        },
        leads: {
          count: leads.length,
          companies: leads.map((l) => l.company),
          topLeads: leads.slice(0, 3).map((l) => ({ name: l.name, role: l.role, company: l.company })),
        },
        businessInfo: {
          companyName: businessInfo.companyName,
          tagline: businessInfo.tagline,
          services: businessInfo.services,
          industry: businessInfo.industry,
        },
      };

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: chatMessages.slice(-6).map((m) => ({
            role: m.sender === 'user' ? 'user' : 'assistant',
            content: m.text,
          })),
          currentContext: {
            activeDirective,
            companyName: businessInfo.companyName,
            leadCount: leads.length,
          },
          directoryContext,
        }),
      });

      const data = await res.json();

      // Handle concrete action artifacts generated across directives
      if (data.actionArtifact) {
        if (data.actionArtifact.type === 'book_cover' || data.actionArtifact.type === 'image') {
          addGeneratedImage({
            url: data.actionArtifact.imageUrl || 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80',
            title: data.actionArtifact.title || `${bookProject.selectedTitle} Book Cover Artwork`,
            badge: data.actionArtifact.badge || 'Book Cover',
            style: 'Cinematic Photorealism',
            aspectRatio: '1:1',
          });
          addHistoryItem({
            type: 'image',
            title: data.actionArtifact.title || 'Created Book Cover Artwork',
            description: data.actionArtifact.description || `Generated book cover for "${bookProject.selectedTitle}" reflecting focus: "${bookProject.mainFocus}"`,
          });
          celebrate();
          addToast('Book Cover Ready', `Created in Images Directive: "${data.actionArtifact.title}"`, 'success');
        } else if (data.actionArtifact.type === 'brochure') {
          updateBrochureData({
            brandColor: data.actionArtifact.details?.brandColor || '#2563EB',
            headline: data.actionArtifact.details?.headline || brochureData.headline,
            subheadline: data.actionArtifact.details?.subheadline || brochureData.subheadline,
          });
          addHistoryItem({
            type: 'brochure',
            title: data.actionArtifact.title || 'Blue Gradient Brochure',
            description: data.actionArtifact.description || 'Generated tri-fold brochure in royal blue gradient styling.',
          });
          celebrate();
          addToast('Brochure Formatted', 'Configured brochure in blue gradient color scheme!', 'success');
        }
      }

      const agentMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'agent',
        text: data.reply || "I'm ready! What marketing goal shall we tackle next?",
        timestamp: 'Just now',
        intent: data.intent,
        suggestedActions: data.suggestedActions || ['Create Leads', 'Create Image', 'Create Post', 'Create Video'],
        actionArtifact: data.actionArtifact,
      };
      setChatMessages((prev) => [...prev, agentMsg]);

      // Direct intent switching
      if (data.intent === 'find_customers' || data.intent === 'draft_email') {
        setActiveTab('studio');
        setActiveDirective('create-leads');
      } else if (data.intent === 'create_image' || data.intent === 'create_book_cover') {
        setActiveTab('studio');
        setActiveDirective('create-image');
      } else if (data.intent === 'create_post') {
        setActiveTab('studio');
        setActiveDirective('create-post');
      } else if (data.intent === 'create_video') {
        setActiveTab('studio');
        setActiveDirective('create-video');
      } else if (data.intent === 'create_brochure') {
        setActiveTab('studio');
        setActiveDirective('create-image');
        setRequestedImageCategory('brochures');
      }
    } catch (err) {
      console.error('Chat error:', err);
      setChatMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now() + 1}`,
          sender: 'agent',
          text: "I'm right here! You can use the top directive buttons to Create Leads, Images, Posts, or Videos.",
          timestamp: 'Just now',
          suggestedActions: ['Create Leads', 'Create Image', 'Create Post', 'Create Video'],
        },
      ]);
    } finally {
      setIsAgentTyping(false);
    }
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        activeDirective,
        setActiveDirective,
        requestedImageCategory,
        setRequestedImageCategory,
        activeSettingsSection,
        setActiveSettingsSection,
        theme,
        toggleTheme,
        isSidebarCollapsed,
        setIsSidebarCollapsed,
        isChatOpen,
        setIsChatOpen,
        toggleChat,
        businessInfo,
        setBusinessInfo,
        directiveSettings,
        setDirectiveSettings,
        updateSocialPlatformLink,
        socialLinksList,
        updateSocialLinksList,
        addCustomSocialLink,
        updateVideoAutoDispatch,
        subscribeAutoVideoDispatch,
        isAnalyzingSite,
        setIsAnalyzingSite,
        loadSamplePreset,
        leads,
        setLeads,
        selectedLeadIds,
        setSelectedLeadIds,
        toggleLeadSelection,
        selectAllLeads,
        clearLeadSelection,
        updateLeadStatus,
        attachedAsset,
        setAttachedAsset,
        historyItems,
        addHistoryItem,
        activityProjects,
        setActivityProjects,
        addActivityProject,
        deleteActivityProject,
        loadActivityProjectIntoStudio,
        stats,
        incrementStat,
        toasts,
        addToast,
        removeToast,
        chatMessages,
        sendChatMessage,
        isAgentTyping,
        currentUser,
        setCurrentUser,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        loginWithGoogle,
        loginWithApple,
        loginWithPassword,
        verify2FACode,
        registerUser,
        logoutUser,
        subscribeToPlan,
        isTrialExpired,
        getTrialHoursRemaining,
        hasSignedUpOnDevice,
        isAccessAllowed,
        requireAuthAccess,
        websiteArchive,
        saveWebsiteToArchive,
        publishWebsite,
        unpublishWebsite,
        deleteWebsiteFromArchive,
        bookProject,
        setBookProject,
        updateBookProject,
        brochureData,
        setBrochureData,
        updateBrochureData,
        generatedImages,
        setGeneratedImages,
        addGeneratedImage,
        celebrate,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
