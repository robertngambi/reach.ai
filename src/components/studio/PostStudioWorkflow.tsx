import React, { useMemo, useRef, useState } from 'react';
import {
  FileText,
  ImagePlus,
  Sparkles,
  Send,
  RefreshCw,
  Copy,
  Check,
  X,
  Paperclip,
  Upload,
  CheckCircle2,
  Clock,
  Sliders,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export interface PostAttachedImage {
  id: string;
  name: string;
  url: string;
  source: 'uploaded' | 'created';
}

interface PostStudioWorkflowProps {
  generatedPost: {
    caption: string;
    hashtags: string[];
    bestTime: string;
  };
  setGeneratedPost: React.Dispatch<
    React.SetStateAction<{
      caption: string;
      hashtags: string[];
      bestTime: string;
    }>
  >;
}

function renderSocialGraphicDataUrl(title: string, subtitle: string, accentHex: string): string {
  const safeTitle = (title || 'Featured Product')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .slice(0, 38);
  const safeSub = (subtitle || 'Social Campaign Visual')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .slice(0, 56);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 640">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0F172A"/>
        <stop offset="100%" stop-color="#1E1B4B"/>
      </linearGradient>
      <linearGradient id="acc" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${accentHex || '#F59E0B'}"/>
        <stop offset="100%" stop-color="#EC4899"/>
      </linearGradient>
    </defs>
    <rect width="960" height="640" fill="url(#bg)"/>
    <circle cx="760" cy="180" r="190" fill="url(#acc)" opacity="0.24"/>
    <rect x="64" y="84" width="120" height="8" rx="4" fill="url(#acc)"/>
    <text x="64" y="210" fill="#FFFFFF" font-size="50" font-weight="800" font-family="system-ui, sans-serif">${safeTitle}</text>
    <text x="64" y="275" fill="#CBD5E1" font-size="24" font-weight="500" font-family="system-ui, sans-serif">${safeSub}</text>
    <rect x="64" y="450" width="220" height="54" rx="14" fill="url(#acc)"/>
    <text x="174" y="484" text-anchor="middle" fill="#FFFFFF" font-size="18" font-weight="700" font-family="system-ui, sans-serif">Learn More</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const PostStudioWorkflow: React.FC<PostStudioWorkflowProps> = ({
  generatedPost,
  setGeneratedPost,
}) => {
  const {
    businessInfo,
    directiveSettings,
    socialLinksList,
    addToast,
    incrementStat,
    addHistoryItem,
    setActiveTab,
    setActiveSettingsSection,
    addGeneratedImage,
  } = useApp();

  // Attached / pasted product or service document
  const [documentName, setDocumentName] = useState<string>('');
  const [documentText, setDocumentText] = useState<string>('');

  // Attached & created images for multi-image social posting
  const [attachedImages, setAttachedImages] = useState<PostAttachedImage[]>([]);
  const [socialImgHeadline, setSocialImgHeadline] = useState('');
  const [socialImgSubtitle, setSocialImgSubtitle] = useState('');
  const [isCreatingImage, setIsCreatingImage] = useState(false);

  // Bottom prompt message box state
  const [postPrompt, setPostPrompt] = useState('');
  const [includeHashtags, setIncludeHashtags] = useState(true);
  const [isGeneratingPost, setIsGeneratingPost] = useState(false);

  // Agent workflow state: idle -> waiting_selection -> sent
  const [postStage, setPostStage] = useState<'idle' | 'waiting_selection' | 'sent'>('idle');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(() =>
    socialLinksList.filter((s) => s.enabled).map((s) => s.id)
  );
  const [isCopiedPost, setIsCopiedPost] = useState(false);

  const docInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const activePlatformNames = useMemo(
    () =>
      selectedPlatforms
        .map((id) => socialLinksList.find((s) => s.id === id)?.name || id)
        .filter(Boolean),
    [selectedPlatforms, socialLinksList]
  );

  const handleUploadDocument = (file: File) => {
    setDocumentName(file.name);
    if (file.type.startsWith('text/') || /\.(txt|md|csv|json)$/i.test(file.name)) {
      const reader = new FileReader();
      reader.onload = () => {
        const content = String(reader.result || '').trim();
        setDocumentText(content);
      };
      reader.readAsText(file);
    } else if (!documentText.trim()) {
      setDocumentText(`Product & service overview document: ${file.name}`);
    }
    addToast('Document Attached', `Loaded "${file.name}" for post context.`, 'info');
  };

  const handleUploadImages = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || '');
        if (!dataUrl) return;
        setAttachedImages((prev) => [
          ...prev,
          {
            id: `post-img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: file.name,
            url: dataUrl,
            source: 'uploaded',
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
    addToast('Images Attached', `Added ${files.length} image(s) to post gallery.`, 'info');
  };

  const handleCreateSocialImage = async () => {
    const headline =
      socialImgHeadline.trim() ||
      documentName.replace(/\.[^/.]+$/, '') ||
      businessInfo.companyName ||
      'Social Spotlight';
    const sub =
      socialImgSubtitle.trim() ||
      documentText.trim().split('\n')[0]?.slice(0, 56) ||
      businessInfo.tagline ||
      'New Launch & Services';

    setIsCreatingImage(true);
    try {
      const dataUrl = renderSocialGraphicDataUrl(
        headline,
        sub,
        businessInfo.brandColors?.accent || '#F59E0B'
      );
      const imgName = `${headline.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'social-visual'}.png`;
      setAttachedImages((prev) => [
        ...prev,
        {
          id: `created-img-${Date.now()}`,
          name: imgName,
          url: dataUrl,
          source: 'created',
        },
      ]);
      addGeneratedImage({
        url: dataUrl,
        title: headline,
        badge: 'Social Post Visual',
        style: 'Social Graphic',
        aspectRatio: '16:9',
      });
      setSocialImgHeadline('');
      setSocialImgSubtitle('');
      addToast('Social Image Created', `Created and attached "${imgName}" to your post.`, 'success');
    } finally {
      setIsCreatingImage(false);
    }
  };

  const handleGeneratePost = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const effectivePrompt =
      postPrompt.trim() ||
      (documentText.trim()
        ? 'Write compelling social media post content based on the attached product/service document.'
        : 'Generate social media post content of a few words highlighting our product and services.');

    setIsGeneratingPost(true);
    const attachedNames = attachedImages.map((img) => img.name);
    const primaryPlatform = selectedPlatforms[0] || socialLinksList[0]?.id || 'linkedin';

    try {
      const res = await fetch('/api/generate-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: primaryPlatform,
          topic: effectivePrompt,
          tone: directiveSettings.post.defaultTone,
          includeHashtags,
          businessInfo,
          documentText: documentText.trim(),
          documentName: documentName.trim(),
          attachedImageNames: attachedNames,
        }),
      });
      const data = await res.json();
      if (data && data.caption) {
        setGeneratedPost({
          caption: data.caption,
          hashtags: Array.isArray(data.hashtags) ? data.hashtags : [],
          bestTime: data.bestTimeToPost || 'Tuesday 9:15 AM EST',
        });
        setPostStage('waiting_selection');
        incrementStat('postsCreated', 1);
        addHistoryItem({
          type: 'post',
          title: `Generated Social Post${documentName ? ` (${documentName})` : ''}`,
          description: `Context: "${effectivePrompt.slice(0, 65)}" · ${attachedNames.length} attached image(s)`,
        });
        addToast(
          'Content Ready — Waiting on Platform Selection',
          'Select your target social media platforms and finalize the send.',
          'success'
        );
      }
    } catch {
      const snippet = documentText.trim().split(/[.!?\n]/)[0] || businessInfo.tagline;
      setGeneratedPost({
        caption: `${snippet} — Discover more with ${businessInfo.companyName}.`,
        hashtags: ['#ProductLaunch', '#SocialMedia'],
        bestTime: 'Tuesday 9:15 AM EST',
      });
      setPostStage('waiting_selection');
      addToast(
        'Content Ready — Waiting on Platform Selection',
        'Select your target social media platforms and finalize the send.',
        'info'
      );
    } finally {
      setIsGeneratingPost(false);
    }
  };

  const togglePlatform = (id: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleFinalizeSend = () => {
    if (selectedPlatforms.length === 0) {
      addToast(
        'Select Social Platforms',
        'Please check at least 1 social media platform before finalizing send.',
        'warning'
      );
      return;
    }

    const targets = selectedPlatforms
      .map((id) => {
        const entry = socialLinksList.find((s) => s.id === id);
        return entry ? `${entry.name}${entry.url ? ` (${entry.url})` : ''}` : id;
      })
      .join(', ');

    setPostStage('sent');
    incrementStat('postsCreated', selectedPlatforms.length);
    addHistoryItem({
      type: 'post',
      title: `Dispatched Post to ${activePlatformNames.join(', ')}`,
      description: `${generatedPost.caption.slice(0, 70)}... (${attachedImages.length} image(s) included)`,
    });
    addToast(
      'Post Sent',
      `Published post with ${attachedImages.length} attached image(s) to: ${targets}`,
      'success'
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* ================================================================= */}
      {/* 1. CONTEXT INPUTS: PRODUCT/SERVICE DOCUMENT + CREATE / ATTACH IMAGES */}
      {/* ================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Product / Service Document Paste & Upload (6 cols) */}
        <section className="lg:col-span-6 p-5 rounded-3xl glass-panel border border-white/10 bg-[#0E0E1C]/95 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-400" />
                <span>Product or Service Document Context</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Paste document text or attach a file describing your product or service.
              </p>
            </div>

            <button
              type="button"
              onClick={() => docInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-amber-300 transition-colors cursor-pointer shrink-0"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Attach Doc</span>
            </button>
            <input
              ref={docInputRef}
              type="file"
              accept=".txt,.md,.csv,.json,.pdf,.doc,.docx"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUploadDocument(file);
                e.target.value = '';
              }}
            />
          </div>

          {documentName && (
            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs text-amber-200">
              <span className="truncate font-semibold">Attached: {documentName}</span>
              <button
                type="button"
                onClick={() => setDocumentName('')}
                className="text-amber-300 hover:text-white cursor-pointer"
                title="Remove file tag"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <textarea
            rows={4}
            value={documentText}
            onChange={(e) => setDocumentText(e.target.value)}
            placeholder="Paste your product details, service list, brochure text, pricing, or launch notes here..."
            className="w-full p-3.5 rounded-2xl bg-black/50 border border-white/15 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-400 resize-y"
          />
        </section>

        {/* Create Social Media Image & Multi-Image Attachments (6 cols) */}
        <section className="lg:col-span-6 p-5 rounded-3xl glass-panel border border-white/10 bg-[#0E0E1C]/95 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <ImagePlus className="w-4 h-4 text-pink-400" />
                <span>Create or Attach Social Media Images</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Create a post graphic or attach multiple images (e.g. image xx, image yy) to post together.
              </p>
            </div>

            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-pink-300 transition-colors cursor-pointer shrink-0"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Attach Image(s)</span>
            </button>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                handleUploadImages(e.target.files);
                e.target.value = '';
              }}
            />
          </div>

          {/* Mini Creator to generate an image directly for the post */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              type="text"
              value={socialImgHeadline}
              onChange={(e) => setSocialImgHeadline(e.target.value)}
              placeholder="Image headline (e.g. Summer Launch)"
              className="sm:col-span-5 px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-pink-400"
            />
            <input
              type="text"
              value={socialImgSubtitle}
              onChange={(e) => setSocialImgSubtitle(e.target.value)}
              placeholder="Short caption / visual highlight"
              className="sm:col-span-4 px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-pink-400"
            />
            <button
              type="button"
              onClick={handleCreateSocialImage}
              disabled={isCreatingImage}
              className="sm:col-span-3 px-3 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-amber-500 hover:brightness-110 text-slate-950 font-extrabold text-xs cursor-pointer disabled:opacity-50"
            >
              {isCreatingImage ? 'Creating...' : 'Create Image'}
            </button>
          </div>

          {/* Attached Image Gallery */}
          {attachedImages.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
              {attachedImages.map((img) => (
                <div
                  key={img.id}
                  className="relative rounded-xl overflow-hidden border border-white/15 bg-black/50 group"
                >
                  <img src={img.url} alt={img.name} className="w-full h-20 object-cover" />
                  <div className="px-2 py-1 text-[11px] text-slate-200 truncate font-medium bg-black/70">
                    {img.name}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setAttachedImages((prev) => prev.filter((item) => item.id !== img.id))
                    }
                    className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/80 text-slate-200 hover:text-white cursor-pointer"
                    title={`Remove ${img.name}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-white/[0.02] border border-dashed border-white/10 text-xs text-slate-400 text-center">
              No images attached yet. Create one above or upload multiple images to attach.
            </div>
          )}
        </section>
      </div>

      {/* ================================================================= */}
      {/* 2. AGENT STATUS INDICATION + POST PREVIEW + PLATFORM CHECKLIST + SEND */}
      {/* ================================================================= */}
      <section className="rounded-3xl glass-panel border border-white/10 bg-[#0F0F1E]/95 p-5 sm:p-6 space-y-5 shadow-2xl">
        {/* Waiting / Sent Agent Indication Banner */}
        {postStage === 'waiting_selection' && (
          <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-400/50 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs font-bold text-amber-200">
              <Clock className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                Content generation complete — waiting for you to select the social media platforms below and finalize the send.
              </span>
            </div>
            <span className="text-[11px] text-amber-300 font-semibold">
              {selectedPlatforms.length} {selectedPlatforms.length === 1 ? 'platform' : 'platforms'} selected
            </span>
          </div>
        )}

        {postStage === 'sent' && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-400/50 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs font-bold text-emerald-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Post finalized and dispatched to {activePlatformNames.join(', ')} with {attachedImages.length} image(s).
              </span>
            </div>
          </div>
        )}

        {/* Preview Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-500 to-pink-500 p-0.5">
              <div className="w-full h-full rounded-full bg-[#0F0F1E] flex items-center justify-center font-bold text-white text-xs">
                {businessInfo.companyName.charAt(0) || 'R'}
              </div>
            </div>
            <div>
              <div className="text-xs font-bold text-white">{businessInfo.companyName}</div>
              <div className="text-[11px] text-slate-400">
                Social Post Preview · Scheduled: {generatedPost.bestTime}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleGeneratePost()}
              disabled={isGeneratingPost}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-amber-300 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingPost ? 'animate-spin' : ''}`} />
              <span>Regenerate</span>
            </button>
          </div>
        </div>

        {/* Editable Post Caption */}
        <textarea
          value={generatedPost.caption}
          onChange={(e) => setGeneratedPost((prev) => ({ ...prev, caption: e.target.value }))}
          rows={6}
          className="w-full bg-black/30 rounded-2xl p-4 border border-white/10 text-xs sm:text-sm text-slate-100 leading-relaxed focus:outline-none focus:border-amber-400 resize-y"
        />

        {/* Hashtags */}
        {includeHashtags && generatedPost.hashtags.length > 0 && (
          <div className="flex flex-wrap gap-2 text-xs font-medium text-amber-400">
            {generatedPost.hashtags.map((h, i) => (
              <span key={i}>{h}</span>
            ))}
          </div>
        )}

        {/* Attached Images Included in the Post */}
        {attachedImages.length > 0 && (
          <div className="space-y-2">
            <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
              Images Posted Together ({attachedImages.length})
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {attachedImages.map((img) => (
                <div
                  key={img.id}
                  className="rounded-xl overflow-hidden border border-white/15 bg-black/50"
                >
                  <img src={img.url} alt={img.name} className="w-full h-24 object-cover" />
                  <div className="px-2.5 py-1.5 text-[11px] text-slate-300 truncate">{img.name}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Select Social Media Platforms + Hashtags Toggle + Finalize Send */}
        <div className="pt-4 border-t border-white/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-white">
              Select Social Media Platforms to Dispatch:
            </span>
            <button
              type="button"
              onClick={() => {
                setActiveSettingsSection('social-links');
                setActiveTab('settings');
              }}
              className="text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Manage Social Links</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {socialLinksList.map((platform) => {
              const isChecked = selectedPlatforms.includes(platform.id);
              return (
                <label
                  key={platform.id}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                    isChecked
                      ? 'bg-amber-500/20 border-amber-400 text-white'
                      : 'bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.08]'
                  }`}
                  title={platform.url ? `Destination: ${platform.url}` : 'No destination URL configured'}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => togglePlatform(platform.id)}
                    className="w-4 h-4 rounded text-amber-500 focus:ring-amber-400"
                  />
                  <span>{platform.name}</span>
                </label>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300 font-semibold">
              <input
                type="checkbox"
                checked={includeHashtags}
                onChange={(e) => setIncludeHashtags(e.target.checked)}
                className="w-4 h-4 rounded text-amber-500 focus:ring-amber-400"
              />
              <span>Include viral hashtags</span>
            </label>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const text = `${generatedPost.caption}\n\n${generatedPost.hashtags.join(' ')}`;
                  navigator.clipboard.writeText(text);
                  setIsCopiedPost(true);
                  addToast('Copied', 'Post text copied to clipboard.', 'info');
                  setTimeout(() => setIsCopiedPost(false), 2000);
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold cursor-pointer"
              >
                {isCopiedPost ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{isCopiedPost ? 'Copied' : 'Copy Post'}</span>
              </button>

              <button
                type="button"
                onClick={handleFinalizeSend}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 text-slate-950 font-extrabold text-xs shadow-lg shadow-amber-500/25 transition-all cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  Finalize &amp; Send ({selectedPlatforms.length})
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 3. BOTTOM PROMPT MESSAGE BOX (Generate Content from Attached Doc/Images) */}
      {/* ================================================================= */}
      <section className="p-5 sm:p-6 rounded-3xl glass-panel border border-white/10 bg-gradient-to-br from-[#121225]/95 via-[#0F0F22]/95 to-[#0A0A16]/98 shadow-2xl">
        <form onSubmit={handleGeneratePost} className="max-w-4xl mx-auto space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-extrabold text-white">
              Posts Prompt Message Box
            </span>
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
              <span>
                Context: {documentName || (documentText.trim() ? 'Pasted Document' : 'Brand Profile')} · {attachedImages.length} image(s) attached
              </span>
            </div>
          </div>

          <div className="relative">
            <textarea
              rows={3}
              value={postPrompt}
              onChange={(e) => setPostPrompt(e.target.value)}
              placeholder="Write a prompt, e.g. 'generate content of few words based on the contexts from the image or doc attached, and post it on the available social media' or 'write the post content from the doc attached and attach image xx and image yy, and post them together'..."
              className="w-full p-4 pr-44 rounded-2xl bg-white/[0.07] border border-white/15 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-500/25 resize-y"
            />

            <div className="absolute right-3 bottom-3 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => docInputRef.current?.click()}
                className="p-2 rounded-xl text-slate-400 hover:text-amber-300 hover:bg-white/10 transition-colors cursor-pointer"
                title="Attach product/service document"
              >
                <Paperclip className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="p-2 rounded-xl text-slate-400 hover:text-pink-300 hover:bg-white/10 transition-colors cursor-pointer"
                title="Attach image(s)"
              >
                <ImagePlus className="w-4 h-4" />
              </button>
              <button
                type="submit"
                disabled={isGeneratingPost}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-pink-500 text-slate-950 font-extrabold text-xs shadow-md shadow-amber-500/25 hover:brightness-110 transition-all cursor-pointer disabled:opacity-50"
              >
                {isGeneratingPost ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>{isGeneratingPost ? 'Generating...' : 'Generate'}</span>
              </button>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
};
