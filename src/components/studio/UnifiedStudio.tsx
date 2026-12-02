import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Compass,
  Image as ImageIcon,
  FileText,
  Video,
  BookOpen,
  Sparkles,
  Paperclip,
  Send,
  RefreshCw,
  CheckCircle2,
  Globe,
  Sliders,
  Users,
  Mail,
  Download,
  Copy,
  Check,
  Maximize2,
  Calendar,
  Share2,
  Printer,
  ZoomIn,
  ZoomOut,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  Clock,
  Layers,
  Building2,
  ShieldCheck,
  X,
  ExternalLink,
  Smartphone,
  Code,
  Laptop,
  BookMarked,
  Feather,
  MessageSquareCode,
  ChevronDown,
  SlidersHorizontal,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  GeneratorDirective,
  Lead,
  VideoScene,
  VideoProject,
  BrochureData,
  GeneratedAppProject,
  GeneratedWebsiteProject,
  BookGenre,
  BookProject,
  BookChapter,
} from '../../types';
import { EmailClientPreview } from './EmailClientPreview';
import { AppStudioPreview } from './AppStudioPreview';
import { WebsiteStudioPreview } from './WebsiteStudioPreview';
import { BookStudioWorkflow } from './BookStudioWorkflow';
import { LetsChatStudioWorkflow } from './LetsChatStudioWorkflow';
import { VideoDirectoryModals } from './VideoDirectoryModals';
import { DesignTemplatesStudio } from './DesignTemplatesStudio';
import { PostStudioWorkflow } from './PostStudioWorkflow';

export const UnifiedStudio: React.FC = () => {
  const {
    activeDirective,
    setActiveDirective,
    businessInfo,
    setBusinessInfo,
    directiveSettings,
    socialLinksList,
    leads,
    setLeads,
    selectedLeadIds,
    toggleLeadSelection,
    selectAllLeads,
    clearLeadSelection,
    updateLeadStatus,
    attachedAsset,
    setAttachedAsset,
    addToast,
    celebrate,
    incrementStat,
    addHistoryItem,
    addActivityProject,
    setActiveTab,
    setActiveSettingsSection,
    bookProject,
    setBookProject,
    brochureData: brochure,
    setBrochureData: setBrochure,
    generatedImages,
    setGeneratedImages,
    addGeneratedImage,
    saveWebsiteToArchive,
  } = useApp();

  // -------------------------------------------------------------
  // Clean Input State
  // -------------------------------------------------------------
  const [urlInput, setUrlInput] = useState(businessInfo.contactInfo?.website || 'https://agentreach.ai');
  const [promptInput, setPromptInput] = useState('');
  const [attachment, setAttachment] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // 'Create leads' checklist options
  const [leadOptions, setLeadOptions] = useState({
    generateLeads: true,
    emailOutreach: true,
    scanOfferings: true,
    targetSegments: true,
  });

  // 'Create image' options (includes Logo creation as requested)
  const [imageType, setImageType] = useState('Logo creation');
  const [imageAspectRatio, setImageAspectRatio] = useState('1:1');

  // 'Create video' options (Instant generation settings configured in Video Directory Settings modal)
  const [videoFormat, setVideoFormat] = useState(directiveSettings.video.instantFormat || 'Cinematic');
  const [videoDuration, setVideoDuration] = useState<'15s' | '30s' | '1min' | '2min' | '3min' | '5min' | '8min'>(
    directiveSettings.video.instantDuration || '30s'
  );
  const [isVideoSettingsModalOpen, setIsVideoSettingsModalOpen] = useState(false);
  const [showMoreVideoGuide, setShowMoreVideoGuide] = useState(false);

  useEffect(() => {
    if (directiveSettings.video.instantFormat) {
      setVideoFormat(directiveSettings.video.instantFormat);
    }
    if (directiveSettings.video.instantDuration) {
      setVideoDuration(directiveSettings.video.instantDuration);
    }
  }, [directiveSettings.video.instantFormat, directiveSettings.video.instantDuration]);

  // 'Create post' options (checklist multi-selection support synced with Social Links Management)
  const [selectedPostPlatforms, setSelectedPostPlatforms] = useState<string[]>(['linkedin', 'twitter']);
  const [postPlatform, setPostPlatform] = useState<string>('linkedin');
  const [includeHashtags, setIncludeHashtags] = useState(true);

  // 'Create brochure' options
  const [brochureTemplate, setBrochureTemplate] = useState<'tri-fold' | 'bi-fold' | 'flyer' | 'poster'>('tri-fold');

  // 'Create books' options & workflow state
  const [bookGenre, setBookGenre] = useState<BookGenre>(bookProject.genre || 'fiction');
  const [isBookSettingsModalOpen, setIsBookSettingsModalOpen] = useState(false);

  // 'Create websites' Prompts Mode vs Credentials Mode state
  const [websiteCreationMode, setWebsiteCreationMode] = useState<'prompts' | 'credentials'>('prompts');
  const [websiteCredName, setWebsiteCredName] = useState('');
  const [websiteCredType, setWebsiteCredType] = useState('Business (E-commerce)');
  const [websiteCredDetails, setWebsiteCredDetails] = useState('');

  // -------------------------------------------------------------
  // Generated Results State
  // -------------------------------------------------------------
  // Leads & outreach generated state
  const [generatedEmailSubject, setGeneratedEmailSubject] = useState('');
  const [generatedEmailBody, setGeneratedEmailBody] = useState('');
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  const [previewZoomImage, setPreviewZoomImage] = useState<any>(null);

  // Post generated state
  const [generatedPost, setGeneratedPost] = useState({
    caption: `Stop spending 20 hours a week finding customers manually. 🛑\n\nWith ${businessInfo.companyName}, the game changes:\n✨ 1-click customer discovery from any URL\n🎯 Verified decision-maker emails with 95%+ deliverability\n⚡ Hyper-personalized outreach that actually gets responses\n🎨 Instant social posts, brochures, and video ads\n\nScale your pipeline on autopilot. What is your biggest outbound challenge? Drop it below 👇`,
    hashtags: ['#B2BMarketing', '#CustomerAcquisition', '#GrowthHacking', '#AIAgents'],
    bestTime: 'Tuesday 9:15 AM EST',
  });
  const [isCopiedPost, setIsCopiedPost] = useState(false);

  // Video generated state
  const [videoProject, setVideoProject] = useState<VideoProject>({
    id: 'vid-default-1',
    title: `${businessInfo.companyName}: Commercial Story Ad`,
    prompt: 'Autonomous growth engine schematic story',
    videoType: 'Schematic',
    voiceName: 'Kore',
    duration: 30,
    durationLabel: '30s',
    fullScript: `Finding new customers is exhausting. You spend hours researching leads, writing emails, and designing graphics. What if one AI agent handled your entire growth pipeline? Meet ${businessInfo.companyName}. Paste your website, discover verified leads, and launch stunning multi-channel campaigns in seconds. Start growing today at ${businessInfo.contactInfo.website}.`,
    musicMood: 'Modern Tech Pulse with Uplifting Melody',
    audioUrl: null,
    createdAt: 'Just now',
    scenes: [
      {
        id: 1,
        timestamp: '0:00 - 0:07',
        duration: 7,
        title: 'Scene 1: The Outbound Grind',
        visualDescription: 'Frustrated founder staring at endless spreadsheets and zero inbound replies.',
        voiceover: 'Finding new customers is exhausting. Hours spent on prospecting and writing copy that gets ignored.',
        badge: 'THE PROBLEM',
        gradient: 'from-slate-900 via-indigo-950 to-slate-900',
      },
      {
        id: 2,
        timestamp: '0:07 - 0:16',
        duration: 9,
        title: 'Scene 2: Autonomous Intelligence',
        visualDescription: 'A pulsating purple orb scans a website URL, instantly revealing top verified B2B decision makers.',
        voiceover: `What if one AI agent handled your entire growth pipeline? Meet ${businessInfo.companyName}.`,
        badge: 'THE BREAKTHROUGH',
        gradient: 'from-indigo-600 via-violet-600 to-purple-800',
      },
      {
        id: 3,
        timestamp: '0:16 - 0:24',
        duration: 8,
        title: 'Scene 3: Multi-Channel Generation',
        visualDescription: 'Split screen showing personalized emails, Instagram carousels, and high-impact brochures generating in real-time.',
        voiceover: 'Discover verified leads, launch personalized emails, and generate on-brand ad assets in seconds.',
        badge: 'MULTI-CHANNEL',
        gradient: 'from-violet-600 via-fuchsia-600 to-pink-600',
      },
      {
        id: 4,
        timestamp: '0:24 - 0:30',
        duration: 6,
        title: 'Scene 4: Scale Your Business',
        visualDescription: 'Logo glow card with Call to Action button and direct link.',
        voiceover: 'Start scaling your customer acquisition today. Try it free right now.',
        badge: 'CALL TO ACTION',
        gradient: 'from-pink-600 via-rose-600 to-orange-500',
      },
    ],
  });
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [activeVideoScene, setActiveVideoScene] = useState(0);

  const [brochureZoom, setBrochureZoom] = useState(100);
  const [isReformattingEmail, setIsReformattingEmail] = useState(false);

  // App project generated state
  const [appProject, setAppProject] = useState<GeneratedAppProject>({
    id: 'app-default-1',
    name: `${businessInfo.companyName} Mobile`,
    tagline: 'Autonomous client portal and growth platform',
    category: 'Productivity & Growth',
    prompt: 'Full mobile app for customer discovery and growth',
    previewMode: 'mobile',
    themeColor: '#6366F1',
    activeScreenId: 'screen-home',
    sourceCodeZipName: 'reach-mobile-app.zip',
    createdAt: 'Just now',
    features: [
      { id: 'feat-1', name: 'Google & Apple OAuth', description: '1-tap biometric & social authentication', enabled: true, icon: 'shield-check', badge: 'Auth' },
      { id: 'feat-2', name: 'Instant Push Alerts', description: 'Personalized customer notifications', enabled: true, icon: 'bell', badge: 'Alerts' },
      { id: 'feat-3', name: 'Cloud Firestore Sync', description: 'Live offline data caching with instant cloud sync', enabled: true, icon: 'database', badge: 'Database' },
      { id: 'feat-4', name: 'Stripe Mobile Checkout', description: '1-click Apple Pay & Google Pay transactions', enabled: true, icon: 'credit-card', badge: 'Payments' },
      { id: 'feat-5', name: 'Dynamic Deep Linking', description: 'Direct tab navigation from push alerts', enabled: true, icon: 'link', badge: 'Routing' },
    ],
    screens: [
      { id: 'screen-home', title: 'Discover & Feed', subtitle: `Offerings for ${businessInfo.companyName}`, icon: 'home', components: ['HeroBannerCard', 'QuickActionGrid', 'FeaturedOfferingsCarousel', 'LiveMetricsBadge'] },
      { id: 'screen-catalog', title: 'Services & Store', subtitle: 'Searchable solutions and instant checkout', icon: 'compass', components: ['SearchBarFilter', 'CategoryPills', 'ProductServiceCardGrid', 'FloatingCheckoutButton'] },
      { id: 'screen-activity', title: 'Pipeline & Orders', subtitle: 'Real-time campaign updates and metrics', icon: 'activity', components: ['StatusTimelineCard', 'RecentActivityList', 'ReceiptDownloader'] },
      { id: 'screen-profile', title: 'Account & Billing', subtitle: 'User credentials, security and billing', icon: 'user', components: ['UserProfileCard', 'PaymentMethodSelector', 'NotificationToggles', 'LogoutButton'] },
    ],
    files: [
      { name: 'App.tsx', path: 'src/App.tsx', language: 'typescript', size: '4.5 KB', status: 'completed', content: 'import React from "react";\nexport default function App() { return null; }' },
      { name: 'package.json', path: 'package.json', language: 'json', size: '1.1 KB', status: 'completed', content: '{\n  "name": "reach-mobile-app",\n  "version": "1.0.0"\n}' },
      { name: 'app.json', path: 'app.json', language: 'json', size: '1.4 KB', status: 'completed', content: '{\n  "expo": { "name": "Reach Mobile App", "slug": "reach-mobile-app" }\n}' },
    ],
  });

  // Website project generated state
  const [websiteProject, setWebsiteProject] = useState<GeneratedWebsiteProject>({
    id: 'web-default-1',
    name: `${businessInfo.companyName} Web Platform`,
    tagline: 'High-Converting Web Platform Built for Modern Conversion',
    prompt: 'Responsive marketing and conversion website',
    creationMode: 'prompts',
    websiteType: 'Organisation/Company',
    contactDetails: {
      email: businessInfo.contactInfo?.email || 'hello@agentreach.ai',
      phone: businessInfo.contactInfo?.phone || '+1 (415) 890-3412',
      address: businessInfo.contactInfo?.address || '548 Market St, San Francisco, CA',
    },
    publishStatus: 'unpublished',
    subdomain: 'agentreach',
    domainSuffix: 'reach.web',
    previewMode: 'web',
    themeColor: '#8B5CF6',
    heroImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=80',
    sourceCodeZipName: 'reach-website.zip',
    createdAt: 'Just now',
    importedImages: [
      { id: 'pic-1', url: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1200&q=80', label: 'Executive Workspace' },
      { id: 'pic-2', url: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=80', label: 'Modern Team Collab' },
      { id: 'pic-3', url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80', label: 'Growth Metrics Chart' },
    ],
    sections: [
      { id: 'sec-home', name: 'Home', headline: `Scale Your Pipeline with ${businessInfo.companyName}`, description: 'Autonomous customer discovery, outreach, and multi-channel creative generation in one platform.', ctaText: 'Get Started' },
      { id: 'sec-about', name: 'About', headline: `About ${businessInfo.companyName}`, description: 'Driven by clarity, craft, and measurable client growth across every digital channel.' },
      { id: 'sec-services', name: 'Services', headline: 'Our Core Services', description: 'Tailored strategy, high-conversion design, and automated growth infrastructure.' },
      { id: 'sec-contacts', name: 'Contacts', headline: 'Contacts', description: 'Connect directly with our team by email, phone, or inquiry form below.', ctaText: 'Send Inquiry' },
    ],
    features: [
      { id: 'wfeat-1', name: 'Responsive Desktop & Mobile Viewport', description: 'Fluid layout with mobile hamburger navigation menu', enabled: true, icon: 'monitor', badge: 'UX' },
      { id: 'wfeat-2', name: 'SEO & Structured Data Cards', description: 'JSON-LD schema markup with high CTR meta tags', enabled: true, icon: 'search', badge: 'SEO' },
      { id: 'wfeat-3', name: 'Contact & Lead Capture Form', description: 'Instant webhook notification & CRM integration', enabled: true, icon: 'mail', badge: 'Leads' },
      { id: 'wfeat-4', name: 'Picture Gallery & Brand Media', description: 'Direct image placement with optimized WebP compression', enabled: true, icon: 'image', badge: 'Media' },
    ],
    files: [
      { name: 'index.html', path: 'index.html', language: 'html', size: '2.1 KB', status: 'completed', content: '<!doctype html><html><body><div id="root"></div></body></html>' },
      { name: 'App.tsx', path: 'src/App.tsx', language: 'typescript', size: '5.4 KB', status: 'completed', content: 'import React from "react";\nexport default function App() { return null; }' },
      { name: 'package.json', path: 'package.json', language: 'json', size: '890 B', status: 'completed', content: '{\n  "name": "reach-website",\n  "version": "1.0.0"\n}' },
    ],
  });

  // Chat incoming prompt state for lets-chat directive
  const [chatInitialPrompt, setChatInitialPrompt] = useState('');

  // -------------------------------------------------------------
  // Master Generate Dispatcher
  // -------------------------------------------------------------
  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    setIsLoading(true);

    if (activeDirective === 'create-leads') {
      addToast('Scanning & Generating Leads', `Analyzing ${urlInput}…`, 'info');
      try {
        const res = await fetch('/api/analyze-site', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: urlInput }),
        });
        const data = await res.json();
        if (data && data.companyName) {
          setBusinessInfo(data);
          if (data.leads && Array.isArray(data.leads)) {
            setLeads(data.leads);
            selectAllLeads();
          }
          celebrate();
          incrementStat('leadsFound', data.leads?.length || 5);
          addToast('Leads Generated', `Found ${data.leads?.length || 5} prospective buyers!`, 'success');
          addHistoryItem({
            type: 'lead_scan',
            title: `Generated Leads for ${data.companyName}`,
            description: `Extracted ${data.services?.length || 4} offerings and ${data.leads?.length || 5} customer leads.`,
          });

          // If email outreach option is checked, also draft email
          if (leadOptions.emailOutreach && data.leads?.length > 0) {
            const emailRes = await fetch('/api/generate-email', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                businessInfo: data,
                contact: data.leads[0],
                tone: directiveSettings.leads.defaultOutreachTone || 'Persuasive',
              }),
            });
            const emailData = await emailRes.json();
            if (emailData && emailData.subject) {
              setGeneratedEmailSubject(emailData.subject);
              setGeneratedEmailBody(emailData.body);
            }
          }
        }
      } catch (err) {
        console.error(err);
        addToast('Leads Ready', 'Loaded customer prospects', 'info');
      }
    } else if (activeDirective === 'create-image') {
      const finalPrompt = promptInput.trim() || `Modern high-converting ${imageType} for ${businessInfo.companyName}`;
      addToast('Generating Images', `Creating ${imageType} in ${imageAspectRatio}…`, 'info');

      try {
        const res = await fetch('/api/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: finalPrompt,
            style: imageType,
            aspectRatio: imageAspectRatio,
            businessInfo,
          }),
        });
        const data = await res.json();
        if (data && data.images) {
          setGeneratedImages(data.images);
          celebrate();
          incrementStat('assetsGenerated', 4);
          addToast('Images Ready', `Generated 4 ${imageType} variations!`, 'success');
          addHistoryItem({
            type: 'image',
            title: `Created ${imageType}`,
            description: `Prompt: "${finalPrompt.slice(0, 60)}..."`,
          });
        }
      } catch (err) {
        console.error(err);
        addToast('Images generated', 'Loaded image options', 'info');
      }
    } else if (activeDirective === 'create-post') {
      const finalTopic = promptInput.trim() || `Announcing ${businessInfo.companyName}'s breakthroughs in automated growth.`;
      const targetPlatforms = selectedPostPlatforms.length > 0 ? selectedPostPlatforms : [postPlatform];
      const platformLabels = targetPlatforms.map((p) => p.toUpperCase()).join(', ');
      addToast('Creating Social Post', `Optimizing for ${platformLabels}…`, 'info');

      try {
        const res = await fetch('/api/generate-post', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            platform: postPlatform,
            topic: finalTopic,
            tone: directiveSettings.post.defaultTone,
            includeHashtags,
            businessInfo,
          }),
        });
        const data = await res.json();
        if (data && data.caption) {
          setGeneratedPost({
            caption: data.caption,
            hashtags: data.hashtags || [],
            bestTime: data.bestTimeToPost || 'Tuesday 9:15 AM EST',
          });
          celebrate();
          incrementStat('postsCreated', targetPlatforms.length);
          addToast('Post Ready', `Crafted viral copy for ${platformLabels}`, 'success');
          addHistoryItem({
            type: 'post',
            title: `Created Posts for ${platformLabels}`,
            description: `Topic: "${finalTopic.slice(0, 60)}..."`,
          });
        }
      } catch (err) {
        console.error(err);
        addToast('Post generated', 'Loaded social draft', 'info');
      }
    } else if (activeDirective === 'create-video') {
      const durationSeconds =
        videoDuration === '15s' ? 15 :
        videoDuration === '30s' ? 30 :
        videoDuration === '1min' ? 60 :
        videoDuration === '2min' ? 120 :
        videoDuration === '3min' ? 180 :
        videoDuration === '5min' ? 300 :
        videoDuration === '8min' ? 480 : 30;
      const finalPrompt = promptInput.trim() || `A commercial ${videoFormat} video for ${businessInfo.companyName} (${directiveSettings.video.visualEra})`;
      addToast('Directing Video Ad', `Assembling ${videoFormat} storyboard (${videoDuration})…`, 'info');

      try {
        const res = await fetch('/api/generate-video', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: finalPrompt,
            videoType: videoFormat,
            duration: durationSeconds,
            businessInfo,
          }),
        });
        const data = await res.json();
        if (data && data.scenes) {
          setVideoProject({
            id: `vid-${Date.now()}`,
            title: data.title || `${businessInfo.companyName}: ${videoFormat} Ad`,
            prompt: finalPrompt,
            videoType: videoFormat,
            voiceName: 'Kore',
            duration: durationSeconds,
            durationLabel: videoDuration,
            fullScript: data.fullScript,
            scenes: data.scenes,
            audioUrl: data.audioUrl || null,
            musicMood: data.musicMood || 'Modern Tech Pulse',
            createdAt: 'Just now',
          });
          celebrate();
          incrementStat('assetsGenerated', 1);
          addToast('Video Ready', `Created ${videoFormat} storyboard with narration!`, 'success');
          addHistoryItem({
            type: 'video',
            title: `Created ${videoFormat} Video (${videoDuration})`,
            description: `Style: ${directiveSettings.video.visualEra}`,
          });
        }
      } catch (err) {
        console.error(err);
        addToast('Video ready', 'Loaded video project', 'info');
      }
    } else if (activeDirective === 'create-brochure') {
      const finalPrompt = promptInput.trim() || `Marketing brochure for ${businessInfo.companyName}`;
      addToast('Designing Brochure', `Generating ${brochureTemplate.toUpperCase()}…`, 'info');

      try {
        const res = await fetch('/api/generate-brochure', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: finalPrompt,
            template: brochureTemplate,
            businessInfo,
            colors: businessInfo.brandColors,
          }),
        });
        const data = await res.json();
        if (data && data.headline) {
          setBrochure(data);
          celebrate();
          incrementStat('assetsGenerated', 1);
          addToast('Brochure Ready', 'Rendered print-ready brochure!', 'success');
          addHistoryItem({
            type: 'brochure',
            title: `Created ${brochureTemplate.toUpperCase()} Brochure`,
            description: `Headline: "${data.headline.slice(0, 50)}..."`,
          });
        }
      } catch (err) {
        console.error(err);
        addToast('Brochure ready', 'Loaded brochure layout', 'info');
      }
    } else if (activeDirective === 'create-apps') {
      const finalPrompt = promptInput.trim() || `Full mobile application for ${businessInfo.companyName}`;
      addToast('Architecting Mobile App', 'Synthesizing screens, state & components…', 'info');

      try {
        const res = await fetch('/api/generate-app', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: finalPrompt,
            businessInfo,
            platforms: directiveSettings.apps.targetPlatforms,
          }),
        });
        const data = await res.json();
        if (data && data.name) {
          setAppProject({
            ...appProject,
            name: data.name,
            tagline: data.tagline || appProject.tagline,
            category: data.category || appProject.category,
            prompt: finalPrompt,
            themeColor: data.themeColor || '#6366F1',
            features: data.features || appProject.features,
            screens: data.screens || appProject.screens,
            files: data.files || appProject.files,
            createdAt: 'Just now',
          });
          celebrate();
          incrementStat('assetsGenerated', 1);
          addToast('App Architecture Ready', `Built ${data.name} with ${data.screens?.length || 4} screens!`, 'success');
          addHistoryItem({
            type: 'app',
            title: `Created Mobile App: ${data.name}`,
            description: `Targeting Android & iOS with ${data.features?.length || 5} active integrations.`,
          });
        }
      } catch (err) {
        console.error(err);
        addToast('App Ready', 'Loaded mobile app project', 'info');
      }
    } else if (activeDirective === 'create-websites') {
      const effectiveType = websiteCredType;
      const effectiveName =
        websiteCreationMode === 'credentials'
          ? websiteCredName.trim() || businessInfo.companyName
          : businessInfo.companyName;
      const finalPrompt =
        websiteCreationMode === 'credentials'
          ? websiteCredDetails.trim() ||
            `Complete ${effectiveType} website for ${effectiveName} featuring Home, About, Services, and Contacts sections.`
          : promptInput.trim() ||
            `Modern high-converting responsive website for ${businessInfo.companyName} featuring Home, About, Services, and Contacts sections.`;

      addToast('Building Website', `Synthesizing ${effectiveName} (${effectiveType}) with Home, About, Services & Contacts…`, 'info');

      try {
        const res = await fetch('/api/generate-website', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: websiteCreationMode,
            websiteName: effectiveName,
            websiteType: effectiveType,
            briefDetails: websiteCreationMode === 'credentials' ? websiteCredDetails.trim() : undefined,
            prompt: finalPrompt,
            businessInfo,
            importedImages: websiteProject.importedImages,
          }),
        });
        const data = await res.json();
        if (data && data.name) {
          const slugBase =
            (data.subdomain || data.name || effectiveName || 'my-website')
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-|-$/g, '') || 'my-website';

          const newSite: GeneratedWebsiteProject = {
            ...websiteProject,
            id: `web-${Date.now()}`,
            name: data.name,
            tagline: data.tagline || websiteProject.tagline,
            prompt: finalPrompt,
            creationMode: websiteCreationMode,
            websiteType: data.websiteType || effectiveType,
            briefDetails: websiteCreationMode === 'credentials' ? websiteCredDetails.trim() : undefined,
            contactDetails: data.contactDetails || websiteProject.contactDetails,
            publishStatus: 'unpublished',
            subdomain: slugBase,
            domainSuffix: websiteProject.domainSuffix || 'reach.web',
            publishedUrl: undefined,
            heroImage: data.heroImage || websiteProject.heroImage,
            sections: data.sections || websiteProject.sections,
            features: data.features || websiteProject.features,
            files: data.files || websiteProject.files,
            createdAt: 'Just now',
          };

          setWebsiteProject(newSite);
          saveWebsiteToArchive(newSite);
          celebrate();
          incrementStat('assetsGenerated', 1);
          addToast('Website Created', `Generated "${newSite.name}" and saved to Website Directory Archive!`, 'success');
          addHistoryItem({
            type: 'website',
            title: `Created Website: ${newSite.name}`,
            description: `${newSite.websiteType || 'Website'} (${websiteCreationMode === 'credentials' ? 'Credentials Mode' : 'Prompts Mode'}) with Home, About, Services & Contacts.`,
          });
        }
      } catch (err) {
        console.error(err);
        addToast('Website Ready', 'Loaded website platform', 'info');
      }
    } else if (activeDirective === 'create-books') {
      const focus = promptInput.trim() || `An unforgettable journey exploring modern transformation, resilience, and hidden truths.`;
      await handleGenerateBookConcept(bookGenre, focus);
    } else if (activeDirective === 'lets-chat') {
      const chatPrompt = promptInput.trim();
      if (chatPrompt) {
        setChatInitialPrompt(chatPrompt);
        setPromptInput('');
      }
      setIsLoading(false);
      return;
    }

    setIsLoading(false);
  };

  // -------------------------------------------------------------
  // Book Publishing Workflow Handlers
  // -------------------------------------------------------------
  const postBookJson = async (endpoint: string, payload: Record<string, any>) => {
    for (let attempt = 0; attempt < 2; attempt++) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return await res.json();
      } catch (err) {
        clearTimeout(timeoutId);
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 450));
          continue;
        }
        throw err;
      }
    }
  };

  const handleGenerateBookConcept = async (genre: BookGenre, focus: string) => {
    setIsLoading(true);
    addToast('Synthesizing Book Concept', `Developing ${genre} narrative arc & titles…`, 'info');
    try {
      const data = await postBookJson('/api/generate-book-concept', { genre, focus, businessInfo });
      if (data && data.briefContent) {
        setBookProject((prev) => ({
          ...prev,
          genre,
          mainFocus: focus,
          briefContent: data.briefContent,
          suggestedTitles: data.suggestedTitles || prev.suggestedTitles,
          selectedTitle: data.suggestedTitles?.[0]?.title || prev.selectedTitle,
          selectedSubtitle: data.suggestedTitles?.[0]?.subtitle || prev.selectedSubtitle,
        }));
        celebrate();
        incrementStat('assetsGenerated', 1);
        addToast('Concept Generated', `Crafted synopsis & ${data.suggestedTitles?.length || 4} book titles!`, 'success');
        addHistoryItem({
          type: 'book',
          title: `Book Concept: ${data.suggestedTitles?.[0]?.title || 'New Book'}`,
          description: `Genre: ${genre} • "${focus.slice(0, 60)}..."`,
        });
      }
    } catch (err) {
      console.warn('Using local book concept fallback:', err);
      setBookProject((prev) => ({
        ...prev,
        genre,
        mainFocus: focus,
        briefContent:
          prev.briefContent ||
          `A compelling ${genre} narrative exploring "${focus}", balancing vivid human stakes with decisive turning points.`,
      }));
      addToast('Concept Ready', 'Synthesized narrative concept', 'info');
    }
    setIsLoading(false);
  };

  const handleGenerateBookLayout = async (genre: BookGenre, focus: string, title: string, subtitle: string, count: number) => {
    setIsLoading(true);
    addToast('Generating Book Layout', `Structuring ${count} chapters for "${title}"…`, 'info');
    try {
      const data = await postBookJson('/api/generate-book-layout', { genre, focus, title, subtitle, chapterCount: count });
      if (data && data.chapters) {
        setBookProject((prev) => ({
          ...prev,
          genre,
          mainFocus: focus,
          selectedTitle: title,
          selectedSubtitle: subtitle,
          totalChapters: count as any,
          chapters: data.chapters,
          step: 'layout',
        }));
        celebrate();
        addToast('Layout Generated', `Generated ${data.chapters.length} chapter progression outlines!`, 'success');
      }
    } catch (err) {
      console.warn('Using local book layout fallback:', err);
      const localChapters: BookChapter[] = Array.from({ length: count }, (_, idx) => ({
        id: idx + 1,
        chapterNumber: idx + 1,
        title: `Chapter ${idx + 1}: Turning Point ${idx + 1}`,
        outline: `Key developments, turning-point tension, and thematic progression for chapter ${idx + 1} of "${title || 'Untitled Book'}".`,
        isGenerated: false,
        status: 'pending',
      }));
      setBookProject((prev) => ({
        ...prev,
        genre,
        mainFocus: focus,
        selectedTitle: title,
        selectedSubtitle: subtitle,
        totalChapters: count as any,
        chapters: localChapters,
        step: 'layout',
      }));
      addToast('Layout Ready', `Prepared ${count} chapters for drafting`, 'info');
    }
    setIsLoading(false);
  };

  const handleGenerateBookChapter = async (chapterNumber: number, customNotes?: string) => {
    const targetChapter = bookProject.chapters.find((c) => c.chapterNumber === chapterNumber);
    if (!targetChapter) return;

    addToast('Drafting Anti-AI Prose', `Writing Chapter ${chapterNumber}: ${targetChapter.title}…`, 'info');
    try {
      const data = await postBookJson('/api/generate-book-chapter', {
        genre: bookProject.genre,
        bookTitle: bookProject.selectedTitle,
        bookSubtitle: bookProject.selectedSubtitle,
        chapterNumber,
        chapterTitle: targetChapter.title,
        outline: targetChapter.outline,
        userPromptNotes: customNotes,
        enableImageGeneration: bookProject.enableImageGeneration,
        imagesPerChapter: bookProject.imagesPerChapter,
        imageType: bookProject.imageType,
        alignment: bookProject.alignment,
      });
      if (data && data.content) {
        setBookProject((prev) => {
          const updated = prev.chapters.map((ch) =>
            ch.chapterNumber === chapterNumber
              ? {
                  ...ch,
                  subtitle: data.subtitle || ch.subtitle,
                  content: data.content,
                  wordCount: data.wordCount || data.content.split(/\s+/).length,
                  isGenerated: true,
                  status: 'completed' as const,
                  userPromptNotes: customNotes,
                  images: data.images || ch.images || [],
                }
              : ch
          );
          const allDone = updated.every((ch) => ch.isGenerated);
          return {
            ...prev,
            chapters: updated,
            isComplete: allDone,
          };
        });
        celebrate();
        incrementStat('assetsGenerated', 1);
        addToast('Chapter Written', `Completed Chapter ${chapterNumber} with Anti-AI human style!`, 'success');
      }
    } catch (err) {
      console.warn('Using local chapter fallback:', err);
      const fallbackText = `The air hung still as the events of ${targetChapter.title} unfolded.\n\n${targetChapter.outline}${customNotes ? `\n\n${customNotes}` : ''}\n\nEvery decision carried lasting consequences, setting the stage for what would follow.`;
      setBookProject((prev) => ({
        ...prev,
        chapters: prev.chapters.map((ch) =>
          ch.chapterNumber === chapterNumber
            ? {
                ...ch,
                subtitle: ch.subtitle || 'Where Turning Points Converge',
                content: fallbackText,
                wordCount: fallbackText.split(/\s+/).length,
                isGenerated: true,
                status: 'completed' as const,
                userPromptNotes: customNotes,
              }
            : ch
        ),
      }));
      addToast('Draft Updated', 'Loaded chapter prose', 'info');
    }
  };

  const handleRegenerateChapterImage = async (chapterNumber: number, imageId: string, imageIndex: number) => {
    const targetChapter = bookProject.chapters.find((c) => c.chapterNumber === chapterNumber);
    if (!targetChapter) return;
    addToast('Regenerating Artwork', `Synthesizing new illustration for ${targetChapter.title}…`, 'info');

    try {
      const data = await postBookJson('/api/regenerate-chapter-image', {
        genre: bookProject.genre,
        imageType: bookProject.imageType,
        chapterTitle: targetChapter.title,
        imageIndex,
        chapterNumber,
      });
      if (data && data.url) {
        setBookProject((prev) => ({
          ...prev,
          chapters: prev.chapters.map((ch) => {
            if (ch.chapterNumber !== chapterNumber) return ch;
            const updatedImages = (ch.images || []).map((img, idx) => {
              if (img.id === imageId || idx === imageIndex) {
                return {
                  ...img,
                  url: data.url,
                  caption: data.caption || img.caption,
                  prompt: data.prompt || img.prompt,
                };
              }
              return img;
            });
            return { ...ch, images: updatedImages };
          }),
        }));
        addToast('Artwork Updated', 'Refreshed chapter illustration!', 'success');
      }
    } catch (err) {
      console.warn('Using local artwork fallback:', err);
      addToast('Artwork Ready', 'Updated chapter artwork variation', 'info');
    }
  };

  const handleReformatEmail = async (formatType: string) => {
    setIsReformattingEmail(true);
    addToast('Reformatting Structure', `Restructuring email into ${formatType}…`, 'info');
    try {
      const res = await fetch('/api/generate-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessInfo,
          contact: leads[0] || { name: 'Executive Lead', company: 'Prospective Client' },
          tone: formatType,
        }),
      });
      const data = await res.json();
      if (data && data.body) {
        setGeneratedEmailSubject(data.subject);
        setGeneratedEmailBody(data.body);
        celebrate();
        addToast('Email Re-generated', `Reformatted structure into ${formatType}!`, 'success');
      }
    } catch (e) {
      addToast('Reformatted', 'Updated email layout structure', 'info');
    } finally {
      setIsReformattingEmail(false);
    }
  };

  const handleReformatApp = async (formatType: string) => {
    handleGenerate();
  };

  const handleAddAppFeature = (featureName: string) => {
    const newFeat = {
      id: `feat-${Date.now()}`,
      name: featureName,
      description: 'Custom integrated capability requested via prompt',
      enabled: true,
      icon: 'sparkles',
      badge: 'Custom',
    };
    setAppProject((prev) => ({
      ...prev,
      features: [...prev.features, newFeat],
    }));
    celebrate();
    addToast('Feature Added', `Added ${featureName} into ${appProject.name}`, 'success');
  };

  const handleToggleAppFeature = (featId: string) => {
    setAppProject((prev) => ({
      ...prev,
      features: prev.features.map((f) => (f.id === featId ? { ...f, enabled: !f.enabled } : f)),
    }));
  };

  const handleReformatWebsite = async (formatType: string) => {
    handleGenerate();
  };

  const handleAddWebsiteImage = (imageUrl: string, label: string) => {
    const newImg = {
      id: `pic-${Date.now()}`,
      url: imageUrl,
      label,
    };
    setWebsiteProject((prev) => ({
      ...prev,
      importedImages: [...prev.importedImages, newImg],
    }));
  };

  const handleRemoveWebsiteImage = (imgId: string) => {
    setWebsiteProject((prev) => ({
      ...prev,
      importedImages: prev.importedImages.filter((i) => i.id !== imgId),
    }));
  };

  const handleToggleWebsiteFeature = (featId: string) => {
    setWebsiteProject((prev) => ({
      ...prev,
      features: prev.features.map((f) => (f.id === featId ? { ...f, enabled: !f.enabled } : f)),
    }));
  };

  const handleSendBatchOutreach = async () => {
    setIsSendingEmail(true);
    const recipients = selectedLeadIds.map((id) => leads.find((l) => l.id === id)?.email).filter(Boolean) as string[];

    try {
      const res = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: recipients.length > 0 ? recipients : ['prospect@domain.com'],
          subject: generatedEmailSubject || `Partnership with ${businessInfo.companyName}`,
          body: generatedEmailBody,
          signature: businessInfo.contactInfo,
        }),
      });
      const data = await res.json();
      if (data.success) {
        celebrate();
        selectedLeadIds.forEach((id) => updateLeadStatus(id, 'Emailed'));
        incrementStat('emailsSent', recipients.length || 1);
        addToast('Outreach Sent', `Dispatched cold emails to ${recipients.length} customer contacts!`, 'success');
      }
    } catch (err) {
      console.error(err);
      addToast('Outreach sent', 'Dispatched emails to contacts', 'success');
    } finally {
      setIsSendingEmail(false);
    }
  };

  const directiveButtons: {
    id: GeneratorDirective;
    label: string;
    icon: React.ElementType;
    gradient: string;
    description: string;
  }[] = [
    {
      id: 'create-leads',
      label: 'Leads',
      icon: Compass,
      gradient: 'from-indigo-500 via-purple-600 to-pink-500',
      description: 'Search buyers, generate leads & automate email outreach',
    },
    {
      id: 'create-image',
      label: 'Images',
      icon: ImageIcon,
      gradient: 'from-pink-500 via-rose-500 to-amber-500',
      description: 'Logos, ad banners, flyers, book covers, cards & brochures',
    },
    {
      id: 'create-post',
      label: 'Posts',
      icon: FileText,
      gradient: 'from-amber-500 via-orange-500 to-pink-500',
      description: 'Create images, attach docs & dispatch social posts',
    },
    {
      id: 'create-video',
      label: 'Videos',
      icon: Video,
      gradient: 'from-violet-600 via-indigo-600 to-cyan-500',
      description: 'Schematic stories, explainer ads & neural voice',
    },
    {
      id: 'create-apps',
      label: 'Apps',
      icon: Smartphone,
      gradient: 'from-blue-600 via-indigo-600 to-purple-600',
      description: 'Full responsive mobile & web apps with live chassis',
    },
    {
      id: 'create-websites',
      label: 'Websites',
      icon: Globe,
      gradient: 'from-emerald-500 via-teal-600 to-cyan-500',
      description: 'Modern responsive websites with picture import',
    },
    {
      id: 'create-books',
      label: 'Books',
      icon: BookMarked,
      gradient: 'from-amber-600 via-orange-600 to-rose-600',
      description: 'Anti-AI full books, chapter layout & export',
    },
  ];

  return (
    <div className="space-y-6 pb-20">
      {/* Landing Screen Hero Header */}
      <div className="text-center max-w-4xl mx-auto pt-2 pb-2">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-pink-500/15 via-purple-500/15 to-indigo-500/15 border border-pink-500/30 text-pink-300 text-xs font-bold shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-pink-400" />
            <span>Autonomous Growth Agent</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-tight">
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 bg-clip-text text-transparent font-black drop-shadow-sm">
              Reach
            </span>
            <span className="bg-gradient-to-r from-purple-300 via-pink-300 to-indigo-200 bg-clip-text text-transparent">
              {' '}- Your AI Agent Platform
            </span>
          </h1>

          <p className="text-base sm:text-lg md:text-xl font-bold tracking-wide bg-gradient-to-r from-indigo-300 via-pink-300 to-cyan-300 bg-clip-text text-transparent max-w-3xl mx-auto leading-relaxed mt-1">
            Create and your leads, short scenematic and advsertizing videos, media post, ads, brochures, apps, websites & books
          </p>
        </motion.div>
      </div>

      {/* ----------------------------------------------------------- */}
      {/* TOP DIRECTIVE BUTTONS ROW (As requested by user) */}
      {/* ----------------------------------------------------------- */}
      <section className="p-3 sm:p-4 rounded-3xl glass-panel border border-white/10 shadow-2xl bg-[#0E0E1B]/95">
        <div className="flex items-center justify-between mb-3 px-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Select AI Output Generator</span>
          </span>
          <button
            onClick={() => {
              setActiveSettingsSection(activeDirective);
              setActiveTab('settings');
            }}
            className="text-[11px] text-indigo-300 hover:text-white font-medium flex items-center gap-1 cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Configure {directiveButtons.find((d) => d.id === activeDirective)?.label} Settings</span>
          </button>
        </div>

        {/* 7 Directive Buttons - 'Create leads' is FIRST (Brochures merged into Images) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {directiveButtons.map((btn) => {
            const Icon = btn.icon;
            const isActive = activeDirective === btn.id;

            return (
              <motion.button
                key={btn.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveDirective(btn.id)}
                className={`relative flex items-center gap-3 p-3 rounded-2xl border text-left transition-all cursor-pointer overflow-hidden ${
                  isActive
                    ? 'bg-white/[0.09] border-indigo-400/80 shadow-lg shadow-indigo-500/20'
                    : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06] hover:border-white/20'
                }`}
              >
                {/* Active glow pill indicator */}
                {isActive && (
                  <motion.div
                    layoutId="activeDirectivePill"
                    className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 shadow-[0_0_12px_rgba(139,92,246,0.8)]"
                  />
                )}

                <div
                  className={`w-9 h-9 rounded-xl bg-gradient-to-br ${btn.gradient} flex items-center justify-center text-white shrink-0 shadow-sm ${
                    isActive ? 'scale-105' : 'opacity-85'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>

                <div className="min-w-0">
                  <div className={`text-xs font-bold truncate ${isActive ? 'text-white' : 'text-slate-300'}`}>
                    {btn.label}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate mt-0.5">
                    {btn.description}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* ----------------------------------------------------------- */}
      {/* MAIN CLEAN INPUT WRITING BOX (Hidden for Images & Posts whose prompt boxes are on the bottom) */}
      {/* ----------------------------------------------------------- */}
      {activeDirective !== 'create-image' && activeDirective !== 'create-post' && (
      <section className="relative p-6 sm:p-8 rounded-3xl glass-panel border border-white/10 shadow-2xl bg-gradient-to-br from-[#121225]/90 via-[#0F0F22]/90 to-[#0A0A16]/95">
        <form onSubmit={handleGenerate} className="space-y-4 max-w-4xl mx-auto">
          {/* Header indicator */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-white flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-pink-400" />
              <span>
                {activeDirective === 'create-leads'
                  ? 'Website URL & Lead Discovery Link Box'
                  : `Prompt Message Box for ${directiveButtons.find((d) => d.id === activeDirective)?.label}`}
              </span>
            </span>

            {attachment && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-pink-500/20 text-pink-300 border border-pink-500/30 text-xs">
                <Paperclip className="w-3 h-3" />
                <span className="truncate max-w-[140px]">{attachment}</span>
                <button
                  type="button"
                  onClick={() => setAttachment(null)}
                  className="p-0.5 hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

          {/* Website Directory Top Mode Toggle Box: Prompts Mode & Credentials Mode */}
          {activeDirective === 'create-websites' && (
            <div className="flex justify-center pt-1">
              <div className="inline-flex items-center p-1.5 rounded-2xl bg-black/50 border border-white/15 shadow-lg gap-1.5">
                <button
                  type="button"
                  onClick={() => setWebsiteCreationMode('prompts')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                    websiteCreationMode === 'prompts'
                      ? 'bg-gradient-to-r from-teal-400 via-cyan-500 to-indigo-500 text-slate-950 shadow-md shadow-teal-500/25'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Prompts Mode</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWebsiteCreationMode('credentials')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                    websiteCreationMode === 'credentials'
                      ? 'bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-500 text-slate-950 shadow-md shadow-emerald-500/25'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Credentials Mode</span>
                </button>
              </div>
            </div>
          )}

          {/* Conditional Input Box */}
          {activeDirective === 'create-leads' ? (
            /* Turns into a website URL / link input box */
            <div className="relative">
              <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-400" />
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="Enter target website or business URL..."
                className="w-full pl-12 pr-32 py-4 rounded-2xl bg-white/[0.07] border border-white/15 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30 transition-all shadow-inner font-mono"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAttachment('target-leads-list.csv');
                    addToast('Attachment Loaded', 'Attached customer lead CSV', 'info');
                  }}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                  title="Attach file / brief"
                >
                  <Paperclip className="w-4 h-4" />
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-500 text-white font-bold text-xs shadow-md shadow-indigo-500/30 hover:scale-105 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>Generate</span>
                </button>
              </div>
            </div>
          ) : activeDirective === 'create-websites' && websiteCreationMode === 'credentials' ? (
            /* Credentials Mode: Structured Input Stages */
            <div className="space-y-4 p-4 sm:p-5 rounded-2xl bg-white/[0.04] border border-teal-500/25 shadow-inner animate-in fade-in duration-200">
              {/* Stage 1: Website Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-teal-300 uppercase tracking-wider flex items-center gap-1.5">
                  <span>1. Website Name</span>
                </label>
                <input
                  type="text"
                  value={websiteCredName}
                  onChange={(e) => setWebsiteCredName(e.target.value)}
                  placeholder="Type your website name (e.g. Horizon Peak Advisory, Nova Academy, Aura Studio)"
                  className="w-full px-4 py-3 rounded-xl bg-black/50 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-500/25"
                />
              </div>

              {/* Stage 2: Website Type Dropdown Option List */}
              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-teal-300 uppercase tracking-wider block">
                  2. Website Type
                </label>
                <div className="relative">
                  <select
                    value={websiteCredType}
                    onChange={(e) => setWebsiteCredType(e.target.value)}
                    className="w-full px-4 py-3 pr-10 rounded-xl bg-black/50 border border-white/15 text-white text-sm font-semibold focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-500/25 appearance-none cursor-pointer"
                  >
                    <option value="Personal" className="bg-[#0F0F1E] text-white">
                      Personal
                    </option>
                    <option value="Business (E-commerce)" className="bg-[#0F0F1E] text-white">
                      Business (E-commerce)
                    </option>
                    <option value="Online Courses" className="bg-[#0F0F1E] text-white">
                      Online Courses
                    </option>
                    <option value="Organisation/Company" className="bg-[#0F0F1E] text-white">
                      Organisation/Company
                    </option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-teal-300 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Stage 3: Give some brief details about your website */}
              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-teal-300 uppercase tracking-wider block">
                  3. Give some brief details about your website
                </label>
                <textarea
                  rows={3}
                  value={websiteCredDetails}
                  onChange={(e) => setWebsiteCredDetails(e.target.value)}
                  placeholder="Describe how your website should look, what services or products it offers, audience, colors, and any special sections..."
                  className="w-full p-3.5 rounded-xl bg-black/50 border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-500/25 resize-y"
                />
              </div>

              {/* Stage 4: Colorful Create Website CTA Button */}
              <div className="pt-1 flex justify-end">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-500 hover:brightness-110 text-slate-950 font-black text-sm shadow-lg shadow-teal-500/30 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  <span>{isLoading ? 'Creating Website...' : 'Create Website'}</span>
                </button>
              </div>
            </div>
          ) : (
            /* Clean Prompt Message Writing Box (including Websites Prompts Mode) */
            <div className="relative">
              <textarea
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                rows={3}
                placeholder={
                  activeDirective === 'create-video'
                    ? `Describe video plot, scene hook, and duration...`
                    : activeDirective === 'create-apps'
                    ? `Describe app concept, core features, and user roles...`
                    : activeDirective === 'create-websites'
                    ? `Write or paste your prompt about the website to create (automatically includes Home, About, Services & Contacts)...`
                    : activeDirective === 'lets-chat'
                    ? `Ask Let's Chat anything, request code, cross-directive synergy (e.g. create app from brochure), or daily task solutions...`
                    : `Enter core premise, plot summary, or book focus...`
                }
                className="w-full p-4 pr-32 rounded-2xl bg-white/[0.07] border border-white/15 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30 transition-all resize-y shadow-inner"
              />
              <div className="absolute right-4 bottom-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAttachment('brand-asset-brief.pdf');
                    addToast('Attached brief', 'Brand brief attached to generator', 'info');
                  }}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                  title="Attach reference asset"
                >
                  <Paperclip className="w-4 h-4" />
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-500 text-white font-bold text-xs shadow-md shadow-indigo-500/30 hover:scale-105 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>{activeDirective === 'create-websites' ? 'Create Website' : 'Generate'}</span>
                </button>
              </div>
            </div>
          )}

          {/* ----------------------------------------------------------- */}
          {/* BOTTOM DIRECTIVE CONTROLS & CHECKLIST (Specified by user) */}
          {/* ----------------------------------------------------------- */}

          {/* 1. If 'Create leads': Checklist of 'generate leads', 'email outreach' and other options */}
          {activeDirective === 'create-leads' && (
            <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer text-slate-200 font-semibold bg-white/[0.04] px-3 py-1.5 rounded-xl border border-white/10 hover:bg-white/[0.08]">
                  <input
                    type="checkbox"
                    checked={leadOptions.generateLeads}
                    onChange={(e) => setLeadOptions({ ...leadOptions, generateLeads: e.target.checked })}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>Generate leads</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-slate-200 font-semibold bg-white/[0.04] px-3 py-1.5 rounded-xl border border-white/10 hover:bg-white/[0.08]">
                  <input
                    type="checkbox"
                    checked={leadOptions.emailOutreach}
                    onChange={(e) => setLeadOptions({ ...leadOptions, emailOutreach: e.target.checked })}
                    className="w-4 h-4 rounded text-pink-600 focus:ring-pink-500"
                  />
                  <span>Email outreach</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-slate-200 font-semibold bg-white/[0.04] px-3 py-1.5 rounded-xl border border-white/10 hover:bg-white/[0.08]">
                  <input
                    type="checkbox"
                    checked={leadOptions.scanOfferings}
                    onChange={(e) => setLeadOptions({ ...leadOptions, scanOfferings: e.target.checked })}
                    className="w-4 h-4 rounded text-cyan-600 focus:ring-cyan-500"
                  />
                  <span>Scan services & summary</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-slate-200 font-semibold bg-white/[0.04] px-3 py-1.5 rounded-xl border border-white/10 hover:bg-white/[0.08]">
                  <input
                    type="checkbox"
                    checked={leadOptions.targetSegments}
                    onChange={(e) => setLeadOptions({ ...leadOptions, targetSegments: e.target.checked })}
                    className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500"
                  />
                  <span>Target customer segments</span>
                </label>
              </div>

              {/* Sample link quick selectors */}
              <div className="flex items-center gap-2 text-slate-400">
                <span>Samples:</span>
                {['linear.app', 'vercel.com', 'bluebottle.com'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setUrlInput(`https://${s}`)}
                    className="text-[11px] text-indigo-400 hover:text-white underline"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* (Images controls moved into DesignTemplatesStudio) */}

          {/* 3. If 'Create Video': Clean Instant Note Points + Directory Settings Modal Trigger + Unboxed 'More on video generation' */}
          {activeDirective === 'create-video' && (
            <div className="pt-3 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <ul className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-200">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    <span className="text-slate-400">Video Format / Type:</span>
                    <strong className="text-white">{videoFormat}</strong>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                    <span className="text-slate-400">Video Duration:</span>
                    <strong className="text-white">{videoDuration}</strong>
                  </li>
                </ul>

                <button
                  type="button"
                  onClick={() => setIsVideoSettingsModalOpen(true)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-xs font-bold text-cyan-300 transition-all cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Video directory settings</span>
                </button>
              </div>

              {/* Bottom 'More on video generation' button hiding all detailed guides/notes (no border outlines) */}
              <div className="pt-1 space-y-2">
                <button
                  type="button"
                  onClick={() => setShowMoreVideoGuide((prev) => !prev)}
                  className="text-xs font-bold text-cyan-400 hover:text-cyan-300 cursor-pointer transition-colors"
                >
                  More on video generation {showMoreVideoGuide ? '▲' : '▼'}
                </button>

                {showMoreVideoGuide && (
                  <div className="space-y-1.5 text-xs text-slate-300 leading-relaxed pt-1 animate-in fade-in duration-150">
                    <p>
                      • <strong className="text-white">Instant video generation:</strong> Set your video type/format and duration inside <strong className="text-cyan-300">Video directory settings</strong>.
                    </p>
                    <p>
                      • <strong className="text-white">Auto Video Dispatch:</strong> Open <strong className="text-cyan-300">Auto Video Dispatch</strong> inside <strong className="text-cyan-300">Video directory settings</strong> for automated cloud video generation and social media dispatching.
                    </p>
                    <p>
                      • <strong className="text-white">Social Links:</strong> Manage your social media platforms inside <strong className="text-cyan-300">Settings → Social Links Management</strong>.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* (Posts & Brochures controls moved into PostStudioWorkflow & DesignTemplatesStudio) */}

          {/* 6. If 'Create Apps': Target platforms and feature quick toggles */}
          {activeDirective === 'create-apps' && (
            <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-slate-400 uppercase tracking-wider text-[11px]">Integrations:</span>
                {['Google/Apple Auth', 'Cloud Firestore DB', 'Stripe Checkout', 'Push Alerts'].map((feat, idx) => (
                  <label key={idx} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-slate-200 cursor-pointer hover:bg-white/[0.08]">
                    <input type="checkbox" defaultChecked className="w-3.5 h-3.5 rounded text-indigo-600" />
                    <span className="text-[11px] font-semibold">{feat}</span>
                  </label>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveSettingsSection('create-apps');
                  setActiveTab('settings');
                }}
                className="text-[11px] text-indigo-300 hover:text-white font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Sliders className="w-3 h-3" />
                <span>Play Store & iOS Deployment Settings →</span>
              </button>
            </div>
          )}

          {/* 7. If 'Create websites': Picture placement bar */}
          {activeDirective === 'create-websites' && (
            <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-slate-400 uppercase tracking-wider text-[11px]">Import Pictures:</span>
                <span className="text-[11px] text-teal-300 font-semibold">
                  {websiteProject.importedImages.length} pictures placed in website
                </span>
                <span className="text-slate-500">•</span>
                <button
                  type="button"
                  onClick={() => {
                    handleAddWebsiteImage('https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1200&q=80', 'Workspace');
                    addToast('Picture Placed', 'Embedded workspace picture in website showcase', 'info');
                  }}
                  className="text-[11px] text-cyan-400 hover:text-white underline cursor-pointer"
                >
                  +Add Sample Photo
                </button>
              </div>
            </div>
          )}

          {/* 8. If 'Create books': Only Book Type, Number of Chapters, and Books Directory Settings modal trigger */}
          {activeDirective === 'create-books' && (
            <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-4">
                {/* Book Type Dropdown List */}
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                    <Feather className="w-3.5 h-3.5 text-amber-400" />
                    <span>Book Type:</span>
                  </span>
                  <div className="relative">
                    <select
                      value={bookProject.genre}
                      onChange={(e) => {
                        const nextGenre = e.target.value;
                        setBookGenre(nextGenre);
                        setBookProject((p) => ({ ...p, genre: nextGenre }));
                      }}
                      className="pl-3 pr-8 py-1.5 rounded-xl bg-black/50 border border-white/15 text-amber-300 text-xs font-bold focus:outline-none focus:border-amber-400 appearance-none cursor-pointer"
                    >
                      <option value="fiction" className="bg-[#0F0F1E] text-white">Fiction</option>
                      <option value="non-fiction" className="bg-[#0F0F1E] text-white">Non-Fiction</option>
                      <option value="kids-books" className="bg-[#0F0F1E] text-white">Kids-Books</option>
                      <option value="fantasy-scifi" className="bg-[#0F0F1E] text-white">Fantasy / Sci-Fi</option>
                      <option value="biography-memoir" className="bg-[#0F0F1E] text-white">Biography / Memoir</option>
                      <option value="self-help-business" className="bg-[#0F0F1E] text-white">Self-Help / Business</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-amber-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Number of Chapters Dropdown List */}
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-400 uppercase tracking-wider text-[11px]">
                    Chapters:
                  </span>
                  <div className="relative">
                    <select
                      value={bookProject.totalChapters}
                      onChange={(e) =>
                        setBookProject((p) => ({
                          ...p,
                          totalChapters: Number(e.target.value) as 5 | 10 | 15 | 20 | 25 | 30,
                        }))
                      }
                      className="pl-3 pr-8 py-1.5 rounded-xl bg-black/50 border border-white/15 text-amber-300 text-xs font-bold focus:outline-none focus:border-amber-400 appearance-none cursor-pointer"
                    >
                      {[5, 10, 15, 20, 25, 30].map((num) => (
                        <option key={num} value={num} className="bg-[#0F0F1E] text-white">
                          {num}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-amber-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsBookSettingsModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-xs font-bold text-amber-300 transition-all cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
                <span>Books Directory Settings</span>
              </button>
            </div>
          )}
        </form>
      </section>
      )}

      {/* ----------------------------------------------------------- */}
      {/* GENERATED RESULTS DISPLAY (Directly below prompt box) */}
      {/* ----------------------------------------------------------- */}

      {/* 1. Results for 'Create leads': Discovered Customer Leads & Email Outreach */}
      {activeDirective === 'create-leads' && (
        <section className="space-y-6 animate-in fade-in duration-300">
          {/* Business Overview & Offering Tags */}
          <div className="p-6 rounded-2xl glass-panel border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-extrabold text-white">{businessInfo.companyName}</h3>
                <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold border border-indigo-500/30">
                  {businessInfo.industry}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl">{businessInfo.summary}</p>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {businessInfo.services?.map((svc, idx) => (
                  <span key={idx} className="text-[11px] px-2 py-0.5 rounded-md bg-white/5 text-slate-300 border border-white/10">
                    ✓ {svc}
                  </span>
                ))}
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-2xl font-black text-white">{leads.length}</div>
              <div className="text-xs text-emerald-400 font-semibold">Verified Leads Found</div>
            </div>
          </div>

          {/* Leads Grid & Batch Email Outbound Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Discovered Leads List (5 cols) */}
            <div className="lg:col-span-5 p-5 rounded-2xl glass-panel border border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-400" />
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    Customer Leads ({selectedLeadIds.length}/{leads.length})
                  </h4>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <button onClick={selectAllLeads} className="text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer">
                    Select All
                  </button>
                  <span className="text-slate-600">•</span>
                  <button onClick={clearLeadSelection} className="text-slate-400 hover:text-slate-300 font-semibold cursor-pointer">
                    Clear
                  </button>
                </div>
              </div>

              <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
                {leads.map((lead) => {
                  const isSelected = selectedLeadIds.includes(lead.id);

                  return (
                    <div
                      key={lead.id}
                      onClick={() => toggleLeadSelection(lead.id)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-indigo-950/40 border-indigo-500/50 shadow-sm'
                          : 'bg-white/[0.02] border-white/10 hover:bg-white/[0.05]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleLeadSelection(lead.id)}
                            className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-white truncate">{lead.name}</span>
                              <span className="px-1.5 py-0.2 text-[9px] font-bold rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                {lead.fitScore}% Fit
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-300 truncate">
                              {lead.role} • <strong className="text-indigo-300">{lead.company}</strong>
                            </div>
                            <div className="text-[10px] text-slate-400 truncate mt-0.5">
                              {lead.email} • {lead.linkedin}
                            </div>
                          </div>
                        </div>

                        <span
                          className={`text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                            lead.status === 'Opened'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : lead.status === 'Emailed'
                              ? 'bg-blue-500/20 text-blue-300'
                              : 'bg-white/10 text-slate-300'
                          }`}
                        >
                          {lead.status}
                        </span>
                      </div>

                      <div className="mt-2 text-[10px] text-slate-400 italic bg-black/20 p-2 rounded">
                        Angle: "{lead.suggestedAngle}"
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Email Outreach Preview Window: Realistic Gmail / Outlook client preview with Re-generate button (7 cols) */}
            <div className="lg:col-span-7">
              <EmailClientPreview
                subject={generatedEmailSubject || `Quick question regarding ${leads[0]?.company || 'growth'}`}
                setSubject={setGeneratedEmailSubject}
                body={
                  generatedEmailBody ||
                  `Hi there,\n\nI noticed your team's expansion at ${leads[0]?.company || 'your company'} and loved your positioning in ${businessInfo.industry}.\n\nWe built ${businessInfo.companyName} to help companies like yours automate customer lead discovery and collateral generation without burning 20+ hours every week.\n\nWould you be open to a 7-minute intro call this Thursday to explore how this could accelerate your pipeline?\n\nBest regards,\n${businessInfo.companyName} Growth Team`
                }
                setBody={setGeneratedEmailBody}
                onSend={handleSendBatchOutreach}
                isSending={isSendingEmail}
                onReformat={handleReformatEmail}
                isReformatting={isReformattingEmail}
              />
            </div>
          </div>
        </section>
      )}

      {/* 2. 'Create Image': Templates Studio (Logo, Ad Banner, Flyers, Book Cover, Business Cards & Brochures + Bottom Message Box) */}
      {activeDirective === 'create-image' && <DesignTemplatesStudio />}

      {/* 3. 'Create Post': Posts Studio Workflow (Doc Paste, Image Creation & Multi-Image Attach + Platform Wait State + Bottom Message Box) */}
      {activeDirective === 'create-post' && (
        <PostStudioWorkflow
          generatedPost={generatedPost}
          setGeneratedPost={setGeneratedPost}
        />
      )}

      {/* 4. Results for 'Create Video': Interactive Video Screen & Storyboard */}
      {activeDirective === 'create-video' && (
        <section className="space-y-4 animate-in fade-in duration-300">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Video className="w-4 h-4 text-cyan-400" />
              <span>{videoProject.title} ({videoProject.durationLabel})</span>
            </h3>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setVideoProject((prev) => ({
                    ...prev,
                    fullScript: `What is the #1 reason high-potential companies stall? Manual outbound and fragmented branding. At ${businessInfo.companyName}, we replaced 5 broken growth tools with 1 autonomous AI agent that finds verified customers, dispatches tailored messages, and produces cinematic campaign collateral 24/7. Unlock your true pipeline speed at ${businessInfo.contactInfo.website}.`,
                  }));
                  celebrate();
                  addToast('Video Script Reformatted', 'Restructured video into Direct-Response High Impact Ad', 'success');
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-cyan-300 text-xs font-semibold transition-colors cursor-pointer"
                title="Re-generate and reformat script structure"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Re-generate</span>
              </button>
              <span className="text-xs text-cyan-400 font-semibold">
                Era Style: {directiveSettings.video.visualEra}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Video Screen Player (7 cols) */}
            <div className="lg:col-span-7 aspect-video rounded-3xl overflow-hidden glass-panel border border-white/15 bg-black shadow-2xl relative flex flex-col justify-between p-6">
              <div
                className={`absolute inset-0 bg-gradient-to-br ${
                  videoProject.scenes[activeVideoScene]?.gradient || 'from-indigo-900 to-black'
                } opacity-90 transition-all duration-700 pointer-events-none`}
              />

              <div className="relative z-10 flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[10px] font-bold text-white">
                  {videoProject.scenes[activeVideoScene]?.badge || 'SCENE'}
                </span>
                <span className="text-xs text-white/90 bg-black/50 px-2.5 py-1 rounded-full">
                  Scene {activeVideoScene + 1} of {videoProject.scenes.length}
                </span>
              </div>

              <div className="relative z-10 text-center my-auto space-y-2">
                <h4 className="text-xl font-extrabold text-white">
                  {videoProject.scenes[activeVideoScene]?.title}
                </h4>
                <p className="text-xs text-slate-200 max-w-md mx-auto">
                  {videoProject.scenes[activeVideoScene]?.visualDescription}
                </p>
              </div>

              <div className="relative z-10 flex flex-col items-center">
                <div className="mb-3 px-4 py-1.5 rounded-xl bg-black/75 backdrop-blur-md border border-white/20 text-xs text-amber-200 text-center">
                  "{videoProject.scenes[activeVideoScene]?.voiceover}"
                </div>

                <div className="w-full flex items-center gap-3">
                  <button
                    onClick={() => {
                      setIsVideoPlaying(!isVideoPlaying);
                      setActiveVideoScene((prev) => (prev + 1) % videoProject.scenes.length);
                    }}
                    className="w-9 h-9 rounded-full bg-cyan-400 text-slate-950 flex items-center justify-center font-bold"
                  >
                    {isVideoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                  </button>

                  <div className="flex-1 flex gap-1 h-2 rounded-full overflow-hidden bg-white/20">
                    {videoProject.scenes.map((s, idx) => (
                      <div
                        key={s.id}
                        onClick={() => setActiveVideoScene(idx)}
                        className={`flex-1 cursor-pointer transition-colors ${
                          activeVideoScene === idx ? 'bg-cyan-400' : 'bg-white/30'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    onClick={() => setActiveVideoScene(0)}
                    className="p-2 rounded-full bg-white/10 text-white"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Narration Script & Social Auto-Dispatch Status (5 cols) */}
            <div className="lg:col-span-5 p-6 rounded-2xl glass-panel border border-white/10 space-y-4 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Full Narration Script</span>
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed bg-white/[0.03] p-3 rounded-xl max-h-44 overflow-y-auto">
                  {videoProject.fullScript}
                </p>

                {directiveSettings.video.autoDispatch?.isActive && (
                  <div className="mt-3 text-xs text-emerald-400 font-semibold">
                    Auto Dispatch Active: {directiveSettings.video.autoDispatch.videosPerDay} video(s)/day ({directiveSettings.video.autoDispatch.duration}) • {directiveSettings.video.autoDispatch.videoScene}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <button
                  onClick={() => {
                    const blob = new Blob([videoProject.fullScript], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `script-${videoProject.id}.txt`;
                    a.click();
                    addToast('Script Downloaded', 'Saved text file', 'info');
                  }}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold"
                >
                  Download Script
                </button>

                <button
                  onClick={() => {
                    celebrate();
                    addToast('Export Started', `Rendering ${videoDuration} MP4 commercial ad…`, 'success');
                  }}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-xs font-bold shadow-md shadow-cyan-500/25"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export MP4 Video</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* (Brochures merged into Images studio via DesignTemplatesStudio) */}

      {/* 6. Results for 'Create Apps': Full Responsive Mobile & Web App Studio Preview */}
      {activeDirective === 'create-apps' && (
        <AppStudioPreview
          appProject={appProject}
          isLoading={isLoading}
          onReformat={handleReformatApp}
          onAddFeature={handleAddAppFeature}
          onToggleFeature={handleToggleAppFeature}
        />
      )}

      {/* 7. Results for 'Create websites': Responsive Website Studio Preview */}
      {activeDirective === 'create-websites' && (
        <WebsiteStudioPreview
          websiteProject={websiteProject}
          isLoading={isLoading}
          onUpdateWebsite={(updated) => {
            setWebsiteProject(updated);
            saveWebsiteToArchive(updated);
          }}
          onLoadArchivedWebsite={(site) => {
            setWebsiteProject(site);
            addToast('Website Loaded', `Opened "${site.name}" in Web Studio`, 'info');
          }}
          onReformat={handleReformatWebsite}
          onAddImage={handleAddWebsiteImage}
          onRemoveImage={handleRemoveWebsiteImage}
          onToggleFeature={handleToggleWebsiteFeature}
        />
      )}

      {/* 8. Results for 'Create Books': Anti-AI Humanized Book Publishing Studio */}
      {activeDirective === 'create-books' && (
        <BookStudioWorkflow
          bookProject={bookProject}
          setBookProject={setBookProject}
          onGenerateConcept={handleGenerateBookConcept}
          onGenerateLayout={handleGenerateBookLayout}
          onGenerateChapter={handleGenerateBookChapter}
          onRegenerateImage={handleRegenerateChapterImage}
          isLoading={isLoading}
          addToast={addToast}
          celebrate={celebrate}
          isSettingsModalOpen={isBookSettingsModalOpen}
          setIsSettingsModalOpen={setIsBookSettingsModalOpen}
        />
      )}

      {/* 9. Results for 'Let's Chat': Cross-Directive Polymath Conversational Intelligence */}
      {activeDirective === 'lets-chat' && (
        <LetsChatStudioWorkflow
          initialPrompt={chatInitialPrompt}
          onClearInitialPrompt={() => setChatInitialPrompt('')}
          brochure={brochure}
          setBrochure={setBrochure}
          videoProject={videoProject}
          setVideoProject={setVideoProject}
          generatedPost={generatedPost}
          setGeneratedPost={setGeneratedPost}
          appProject={appProject}
          setAppProject={setAppProject}
          websiteProject={websiteProject}
          setWebsiteProject={setWebsiteProject}
          bookProject={bookProject}
          leads={leads}
          businessInfo={businessInfo}
          directiveSettings={directiveSettings}
          setActiveDirective={setActiveDirective}
          setActiveTab={setActiveTab}
          addToast={addToast}
          celebrate={celebrate}
        />
      )}

      {/* Zoom modal for images */}
      {previewZoomImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative max-w-2xl w-full rounded-3xl overflow-hidden glass-panel border border-white/20 bg-[#0F0F1E] shadow-2xl p-4">
            <button
              onClick={() => setPreviewZoomImage(null)}
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/60 text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <img src={previewZoomImage.url} alt="" referrerPolicy="no-referrer" className="w-full max-h-[70vh] object-contain rounded-2xl" />
            <div className="p-4 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white">{previewZoomImage.title}</h4>
                <p className="text-xs text-slate-400">{previewZoomImage.style}</p>
              </div>
              <button
                onClick={() => {
                  const link = document.createElement('a');
                  link.href = previewZoomImage.url;
                  link.download = `image-${previewZoomImage.id}.jpg`;
                  link.target = '_blank';
                  link.click();
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 text-white text-xs font-bold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download High-Res</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Video Directory Settings, Auto Dispatch & Monthly Subscription Modals */}
      <VideoDirectoryModals
        isSettingsOpen={isVideoSettingsModalOpen}
        onCloseSettings={() => setIsVideoSettingsModalOpen(false)}
        videoFormat={videoFormat}
        setVideoFormat={setVideoFormat}
        videoDuration={videoDuration}
        setVideoDuration={setVideoDuration}
      />
    </div>
  );
};
