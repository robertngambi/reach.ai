export type NavTab = 
  | 'studio'
  | 'dashboard'
  | 'find-customers'
  | 'email-outreach'
  | 'create-image'
  | 'create-post'
  | 'create-video'
  | 'create-brochure'
  | 'history'
  | 'settings';

export type GeneratorDirective = 
  | 'create-leads'
  | 'create-image'
  | 'create-post'
  | 'create-video'
  | 'create-brochure'
  | 'create-apps'
  | 'create-websites'
  | 'create-books'
  | 'lets-chat';

export interface Lead {
  id: string;
  name: string;
  role: string;
  company: string;
  email: string;
  linkedin: string;
  location?: string;
  fitScore: number;
  matchReason: string;
  suggestedAngle: string;
  status: 'New' | 'Selected' | 'Emailed' | 'Opened' | 'Replied';
}

export interface TargetSegment {
  name: string;
  description: string;
  matchScore: number;
  painPoints: string[];
}

export interface BusinessInfo {
  companyName: string;
  tagline: string;
  industry: string;
  summary: string;
  valueProposition: string;
  services: string[];
  contactInfo: {
    email: string;
    phone: string;
    address: string;
    website: string;
    twitter?: string;
    linkedin?: string;
    instagram?: string;
  };
  targetSegments: TargetSegment[];
  recommendedCampaign?: {
    angle: string;
    hook: string;
    primaryBenefit: string;
  };
  brandColors: {
    primary: string;
    accent: string;
    secondary: string;
  };
}

export interface ImageAsset {
  id: string;
  url: string;
  title: string;
  badge?: string;
  prompt: string;
  style: string;
  aspectRatio: string;
  createdAt: string;
}

export interface PostCampaign {
  id: string;
  platform: 'linkedin' | 'instagram' | 'twitter' | 'facebook' | 'tiktok';
  topic: string;
  hook: string;
  caption: string;
  hashtags: string[];
  bestTimeToPost: string;
  callToAction: string;
  imageUrl?: string;
  estimatedReachScore?: number;
  createdAt: string;
}

export interface VideoScene {
  id: number;
  timestamp: string;
  duration: number;
  title: string;
  visualDescription: string;
  voiceover: string;
  badge: string;
  gradient?: string;
  icon?: string;
}

export interface VideoProject {
  id: string;
  title: string;
  prompt: string;
  videoType: string;
  voiceName: string;
  duration: number;
  durationLabel?: string;
  fullScript: string;
  scenes: VideoScene[];
  audioUrl?: string | null;
  musicMood: string;
  createdAt: string;
}

export interface BrochureData {
  headline: string;
  subheadline: string;
  aboutText: string;
  keyFeatures: {
    title: string;
    description: string;
    icon: string;
  }[];
  stats: {
    value: string;
    label: string;
  }[];
  specialOffer: {
    title: string;
    description: string;
    badge: string;
  };
  testimonial: {
    quote: string;
    author: string;
    role: string;
  };
  contact: {
    phone: string;
    email: string;
    website: string;
    address: string;
  };
  brandColor?: string;
}

export interface SocialLinkEntry {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
  isCustom?: boolean;
}

export interface AutoVideoDispatchState {
  trialStartedAt: string;
  trialVideosGenerated: number;
  lastTrialVideoAt?: string | null;
  isSubscribed: boolean;
  subscriptionPlanVideosPerDay: 1 | 2 | 4 | 6;
  subscriptionPrice: number;
  subscriptionStartedAt?: string | null;
  subscriptionExpiresAt?: string | null;
  isActive: boolean;
  videoScene: string;
  actionPrompt: string;
  videosPerDay: 1 | 2 | 4 | 6;
  duration: '1min' | '2min' | '4min' | '8min';
  timeFrame: 'daytime' | 'mid-night' | 'both';
  selectedPlatforms: string[];
  paymentMethod?: 'card' | 'google-pay' | 'paypal';
}

export interface VideoAutomationSettings {
  visualEra: 'Ancient style' | '20th century' | 'Modern world' | 'Cartoons' | 'Cyberpunk';
  instantFormat?: string;
  instantDuration?: '15s' | '30s' | '1min' | '2min' | '3min' | '5min' | '8min';
  autoGenerateEnabled: boolean;
  dailyBatchCount: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  scheduleTime: 'Day' | 'Night' | 'Both (24/7)';
  socialPlatforms: {
    facebook: { enabled: boolean; url: string };
    instagram: { enabled: boolean; url: string };
    tiktok: { enabled: boolean; url: string };
    youtube: { enabled: boolean; url: string };
    linkedin: { enabled: boolean; url: string };
    twitter: { enabled: boolean; url: string };
    [key: string]: { enabled: boolean; url: string };
  };
  socialLinksList?: SocialLinkEntry[];
  autoDispatch?: AutoVideoDispatchState;
}

export interface DirectiveSettings {
  leads: {
    defaultOutreachTone: string;
    autoSendOutreach: boolean;
    requireLinkedInProfile: boolean;
    minimumFitScore: number;
  };
  image: {
    defaultAspectRatio: string;
    highResUpscale: boolean;
    includeWatermark: boolean;
  };
  post: {
    defaultTone: string;
    autoHashtags: boolean;
    autoScheduleNextBestSlot: boolean;
  };
  video: VideoAutomationSettings;
  brochure: {
    defaultTemplate: 'tri-fold' | 'bi-fold' | 'flyer' | 'poster';
    includeQrCode: boolean;
    highResPrintBleed: boolean;
  };
  apps: {
    targetPlatforms: {
      android: boolean;
      ios: boolean;
    };
    framework: 'React Native (Expo)' | 'Flutter' | 'Capacitor PWA';
    bundleId: string;
    googlePlayReady: boolean;
    appStoreReady: boolean;
    authMethod: 'Google OAuth & Email' | 'Biometric' | 'Guest Only';
  };
  websites: {
    deploymentTarget: 'Google Cloud Run' | 'Firebase Hosting' | 'Vercel';
    seoOptimized: boolean;
    responsiveMode: 'desktop-first' | 'mobile-first';
    enableImageOptimization: boolean;
    domainMapping: string;
  };
  books: {
    defaultGenre: string;
    defaultAlignment: 'left' | 'center' | 'justify' | 'right';
    enableIllustrations: boolean;
    imagesPerChapter: 1 | 2 | 3;
    defaultImageType: string;
    antiAiStrictCadence: boolean;
  };
  chat: {
    defaultMode: 'all' | 'coding' | 'tasks' | 'cross-directive';
    crossDirectiveAwareness: boolean;
    codeStyle: 'TypeScript / React' | 'Python' | 'Full Stack';
    detailedArchitecture: boolean;
    autoSaveSolutionsToArchive: boolean;
  };
}

export interface GeneratedFile {
  name: string;
  path: string;
  language: string;
  content: string;
  size?: string;
  status: 'queued' | 'writing' | 'completed';
}

export interface AppFeature {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  icon: string;
  badge?: string;
}

export interface GeneratedAppProject {
  id: string;
  name: string;
  tagline: string;
  category: string;
  prompt: string;
  previewMode: 'mobile' | 'web';
  themeColor: string;
  files: GeneratedFile[];
  features: AppFeature[];
  screens: {
    id: string;
    title: string;
    subtitle?: string;
    icon?: string;
    components: string[];
  }[];
  activeScreenId: string;
  sourceCodeZipName: string;
  createdAt: string;
}

export interface WebsiteDnsRecord {
  id: string;
  simplifiedKey?: string;
  label: string;
  type: 'TXT' | 'CNAME';
  host: string;
  value: string;
}

export interface WebsiteHiddenModal {
  id: string;
  name: string;
  title: string;
  body: string;
  ctaText: string;
}

export interface GeneratedWebsiteProject {
  id: string;
  name: string;
  tagline: string;
  prompt: string;
  creationMode?: 'prompts' | 'credentials';
  websiteType?: string;
  briefDetails?: string;
  previewMode: 'mobile' | 'web';
  heroImage: string;
  importedImages: { id: string; url: string; label: string }[];
  themeColor: string;
  files: GeneratedFile[];
  features: AppFeature[];
  sections: {
    id: string;
    name: string;
    headline: string;
    description: string;
    ctaText?: string;
  }[];
  headerCtaText?: string;
  servicesList?: string[];
  hiddenModals?: WebsiteHiddenModal[];
  footerText?: string;
  contactDetails?: {
    email: string;
    phone: string;
    address: string;
  };
  publishStatus?: 'published' | 'unpublished';
  subdomain?: string;
  domainSuffix?: 'reach.web' | 'reach.free';
  publishedUrl?: string;
  customDomain?: string;
  customDomainStatus?: 'idle' | 'checking' | 'unavailable' | 'pending-dns' | 'valid';
  dnsRecords?: WebsiteDnsRecord[];
  sourceCodeZipName: string;
  createdAt: string;
}

export interface ChapterImage {
  id: string;
  url: string;
  caption: string;
  prompt: string;
  placement: string;
}

export interface BookChapter {
  id: number;
  chapterNumber: number;
  title: string;
  subtitle?: string;
  outline: string;
  userPromptNotes?: string;
  content?: string;
  wordCount?: number;
  isGenerated: boolean;
  status: 'pending' | 'generating' | 'completed';
  images?: ChapterImage[];
}

export type BookGenre = 'fiction' | 'non-fiction' | 'kids-books' | 'fantasy-scifi' | 'biography-memoir' | 'self-help-business' | string;

export type TextAlignment = 'left' | 'center' | 'justify' | 'right';

export type BookImageType =
  | 'cartoons'
  | 'animals'
  | 'futuristic'
  | 'modern world'
  | 'fantasy & mythical'
  | 'vintage watercolor'
  | 'cinematic photorealism';

export interface BookProject {
  id: string;
  genre: BookGenre;
  mainFocus: string;
  suggestedTitles: { title: string; subtitle: string }[];
  selectedTitle: string;
  selectedSubtitle: string;
  briefContent: string;
  step: 'ideation' | 'layout' | 'chapters';
  totalChapters: 5 | 10 | 15 | 20 | 25 | 30;
  chapters: BookChapter[];
  isComplete: boolean;
  createdAt: string;

  // Book Settings
  alignment: TextAlignment;
  enableImageGeneration: boolean;
  imagesPerChapter: 1 | 2 | 3;
  imageType: BookImageType;
}

export interface HistoryItem {
  id: string;
  type: 'lead_scan' | 'email_campaign' | 'image' | 'post' | 'video' | 'brochure' | 'app' | 'website' | 'book' | 'chat';
  title: string;
  description: string;
  timestamp: string;
  meta?: any;
}

export type SettingsSectionId = GeneratorDirective | 'social-links' | 'general' | 'brand' | 'my-activities';

export interface ActivityProject {
  id: string;
  directive: GeneratorDirective;
  title: string;
  description: string;
  prompt?: string;
  timestamp: string;
  createdAt: string;
  status: 'Completed' | 'Published' | 'Draft' | 'Active' | 'Rendered';
  tags: string[];
  metrics?: { label: string; value: string | number }[];
  preview?: {
    imageUrls?: string[];
    thumbnail?: string;
    durationLabel?: string;
    scenesCount?: number;
    codePreview?: string;
    screensCount?: number;
    platforms?: string[];
    leadsCount?: number;
    chaptersCount?: number;
    genre?: string;
    template?: string;
    statsHighlight?: string;
  };
  payload?: any;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

export interface ChatActionArtifact {
  type: 'book_cover' | 'brochure' | 'image' | 'code' | 'lead_campaign' | 'directive_jump';
  title: string;
  description: string;
  directiveTarget?: GeneratorDirective;
  imageUrl?: string;
  badge?: string;
  details?: Record<string, any>;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
  intent?: string;
  suggestedActions?: string[];
  attachmentName?: string;
  actionArtifact?: ChatActionArtifact;
}

export type SubscriptionPlan = 'free-trial' | 'starter-growth' | 'scale-pro' | 'enterprise';

export interface ClientUser {
  id: string;
  email: string;
  fullName: string;
  companyName: string;
  avatarUrl?: string;
  authProvider?: 'google' | 'apple' | 'email';
  isTwoFactorEnabled: boolean;
  twoFactorMethod: 'email-otp' | 'authenticator-app';
  createdAt: string; // ISO date string
  lastLoginAt?: string; // ISO date string
  deviceId?: string;
  trialStartedAt: string; // ISO date string
  trialDurationHours: number; // 48
  subscriptionPlan: SubscriptionPlan;
  subscriptionStatus: 'active-trial' | 'trial-expired' | 'subscribed' | 'pending-payment';
  subscriptionRenewAt?: string;
}
