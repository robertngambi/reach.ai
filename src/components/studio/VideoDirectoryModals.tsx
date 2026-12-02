import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Sliders,
  ChevronDown,
  AlertTriangle,
  CreditCard,
  Play,
  Radio,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface VideoDirectoryModalsProps {
  isSettingsOpen: boolean;
  onCloseSettings: () => void;
  videoFormat: string;
  setVideoFormat: (val: string) => void;
  videoDuration: '15s' | '30s' | '1min' | '2min' | '3min' | '5min' | '8min';
  setVideoDuration: (val: '15s' | '30s' | '1min' | '2min' | '3min' | '5min' | '8min') => void;
}

const PLAN_OPTIONS: { count: 1 | 2 | 4 | 6; label: string; price: number }[] = [
  { count: 1, label: '1 video', price: 2.8 },
  { count: 2, label: '2 videos', price: 5.2 },
  { count: 4, label: '4 videos', price: 10.0 },
  { count: 6, label: '6 videos', price: 14.8 },
];

export const VideoDirectoryModals: React.FC<VideoDirectoryModalsProps> = ({
  isSettingsOpen,
  onCloseSettings,
  videoFormat,
  setVideoFormat,
  videoDuration,
  setVideoDuration,
}) => {
  const {
    directiveSettings,
    setDirectiveSettings,
    socialLinksList,
    updateVideoAutoDispatch,
    subscribeAutoVideoDispatch,
    setActiveSettingsSection,
    setActiveTab,
    addToast,
  } = useApp();

  const autoDispatch = directiveSettings.video.autoDispatch || {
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

  // Sub-modals state
  const [isAutoDispatchOpen, setIsAutoDispatchOpen] = useState(false);
  const [isStartConfirmOpen, setIsStartConfirmOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isUnsubscribedPopupOpen, setIsUnsubscribedPopupOpen] = useState(false);

  // Auto Video Dispatch setup fields
  const [scene, setScene] = useState(autoDispatch.videoScene || 'Modern day world');
  const [actionPrompt, setActionPrompt] = useState(autoDispatch.actionPrompt || '');
  const [videosPerDay, setVideosPerDay] = useState<1 | 2 | 4 | 6>(autoDispatch.videosPerDay || 1);
  const [autoDuration, setAutoDuration] = useState<'1min' | '2min' | '4min' | '8min'>(
    autoDispatch.duration || '1min'
  );
  const [timeFrame, setTimeFrame] = useState<'daytime' | 'mid-night' | 'both'>(
    autoDispatch.timeFrame || 'daytime'
  );
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(() =>
    (autoDispatch.selectedPlatforms || []).filter((id) => socialLinksList.some((s) => s.id === id))
  );

  // Payment modal fields
  const [selectedPlanCount, setSelectedPlanCount] = useState<1 | 2 | 4 | 6>(
    autoDispatch.subscriptionPlanVideosPerDay || 1
  );
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'google-pay' | 'paypal'>(
    autoDispatch.paymentMethod || 'card'
  );
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [googlePayEmail, setGooglePayEmail] = useState('');
  const [googlePayPhone, setGooglePayPhone] = useState('');
  const [paypalEmail, setPaypalEmail] = useState('');
  const [paypalName, setPaypalName] = useState('');

  useEffect(() => {
    setSelectedPlatforms((prev) => prev.filter((id) => socialLinksList.some((s) => s.id === id)));
  }, [socialLinksList]);

  useEffect(() => {
    if (isAutoDispatchOpen) {
      setScene(autoDispatch.videoScene || 'Modern day world');
      setActionPrompt(autoDispatch.actionPrompt || '');
      setVideosPerDay(autoDispatch.videosPerDay || 1);
      setAutoDuration(autoDispatch.duration || '1min');
      setTimeFrame(autoDispatch.timeFrame || 'daytime');
      setSelectedPlatforms(
        (autoDispatch.selectedPlatforms || []).filter((id) => socialLinksList.some((s) => s.id === id))
      );
    }
  }, [isAutoDispatchOpen]);

  // Compute Trial & Subscription status
  const nowMs = Date.now();
  const trialStartMs = new Date(autoDispatch.trialStartedAt || nowMs).getTime();
  const trialElapsedMs = Math.max(0, nowMs - trialStartMs);
  const trialTotalMs = 48 * 60 * 60 * 1000;
  const trialRemainingMs = Math.max(0, trialTotalMs - trialElapsedMs);
  const trialHoursRemaining = Math.ceil(trialRemainingMs / (60 * 60 * 1000));
  const trialDaysRemaining = Math.ceil(trialRemainingMs / (24 * 60 * 60 * 1000));
  const isTrialTimeEnded = trialElapsedMs >= trialTotalMs;
  const isTrialQuotaExhausted = (autoDispatch.trialVideosGenerated || 0) >= 2;
  const isTrialFinished = isTrialTimeEnded || isTrialQuotaExhausted;

  const subExpiresMs = autoDispatch.subscriptionExpiresAt
    ? new Date(autoDispatch.subscriptionExpiresAt).getTime()
    : 0;
  const subRemainingMs = Math.max(0, subExpiresMs - nowMs);
  const subDaysRemaining = Math.ceil(subRemainingMs / (24 * 60 * 60 * 1000));
  const isSubscriptionActive = Boolean(autoDispatch.isSubscribed && subRemainingMs > 0);

  // Stop generating videos automatically if free trial ends and user is not subscribed
  useEffect(() => {
    if (!isSubscriptionActive && isTrialFinished && autoDispatch.isActive) {
      updateVideoAutoDispatch({ isActive: false });
    }
  }, [isSubscriptionActive, isTrialFinished, autoDispatch.isActive]);

  // Cooldown check (1 video every 23 hours during 48h free trial)
  const lastTrialMs = autoDispatch.lastTrialVideoAt ? new Date(autoDispatch.lastTrialVideoAt).getTime() : 0;
  const hoursSinceLastTrial = lastTrialMs ? (nowMs - lastTrialMs) / (60 * 60 * 1000) : 999;
  const isTrialCooldownActive =
    !isSubscriptionActive && (autoDispatch.trialVideosGenerated || 0) === 1 && hoursSinceLastTrial < 23;
  const nextTrialVideoHours = Math.max(1, Math.ceil(23 - hoursSinceLastTrial));

  const selectedPlanPrice = PLAN_OPTIONS.find((p) => p.count === selectedPlanCount)?.price ?? 2.8;

  const handleInstantFormatChange = (nextFormat: string) => {
    setVideoFormat(nextFormat);
    let nextDur = videoDuration;
    if (
      nextFormat === 'Ads' &&
      (videoDuration === '2min' || videoDuration === '3min' || videoDuration === '5min' || videoDuration === '8min')
    ) {
      nextDur = '30s';
      setVideoDuration('30s');
    }
    setDirectiveSettings((prev) => ({
      ...prev,
      video: {
        ...prev.video,
        instantFormat: nextFormat,
        instantDuration: nextDur,
      },
    }));
  };

  const handleInstantDurationChange = (
    nextDur: '15s' | '30s' | '1min' | '2min' | '3min' | '5min' | '8min'
  ) => {
    setVideoDuration(nextDur);
    setDirectiveSettings((prev) => ({
      ...prev,
      video: {
        ...prev.video,
        instantDuration: nextDur,
      },
    }));
  };

  const toggleDispatchPlatform = (id: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Clicking 'Start Now' inside the Auto Video Dispatch modal
  const handleStartNowClick = () => {
    if (!isSubscriptionActive && isTrialFinished) {
      setIsUnsubscribedPopupOpen(true);
      return;
    }

    if (selectedPlatforms.length === 0) {
      addToast(
        'Select Social Platforms',
        'Please select at least one social media platform for Auto Video Dispatch.',
        'warning'
      );
      return;
    }

    if (isTrialCooldownActive) {
      addToast(
        '23-Hour Free Trial Interval',
        `Free trial allows 2 videos (each after 23 hours). Next trial video in ~${nextTrialVideoHours}h, or subscribe monthly.`,
        'warning'
      );
      return;
    }

    setIsStartConfirmOpen(true);
  };

  // Confirming the start of the autonomous system
  const handleConfirmStartAutonomous = async () => {
    const nextTrialCount = isSubscriptionActive
      ? autoDispatch.trialVideosGenerated
      : Math.min(2, (autoDispatch.trialVideosGenerated || 0) + 1);

    updateVideoAutoDispatch({
      isActive: true,
      videoScene: scene,
      actionPrompt,
      videosPerDay,
      duration: autoDuration,
      timeFrame,
      selectedPlatforms,
      trialVideosGenerated: nextTrialCount,
      lastTrialVideoAt: isSubscriptionActive ? autoDispatch.lastTrialVideoAt : new Date().toISOString(),
    });

    try {
      await fetch('/api/video-automation/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enabled: true,
          visualEra: scene,
          dailyBatchCount: videosPerDay,
          scheduleTime: timeFrame,
          duration: autoDuration,
          actionPrompt,
          platforms: selectedPlatforms,
        }),
      });
    } catch {
      // ignore network error in preview
    }

    setIsStartConfirmOpen(false);
    addToast(
      'Autonomous System Active',
      `Generating ${videosPerDay} ${scene} ${videosPerDay === 1 ? 'video' : 'videos'} (${autoDuration}) even when your digital devices are off.`,
      'success'
    );
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === 'card') {
      if (!cardHolder.trim() || !cardNumber.trim() || !cardExpiry.trim() || !cardCvv.trim()) {
        addToast('Payment Details Required', 'Please fill in all Credit / Master Card details.', 'warning');
        return;
      }
    } else if (paymentMethod === 'google-pay') {
      if (!googlePayEmail.trim()) {
        addToast('Google Pay Email Required', 'Please enter your Google Pay email address.', 'warning');
        return;
      }
    } else if (paymentMethod === 'paypal') {
      if (!paypalEmail.trim()) {
        addToast('PayPal Email Required', 'Please enter your PayPal email address.', 'warning');
        return;
      }
    }

    subscribeAutoVideoDispatch(selectedPlanCount, paymentMethod);
    setVideosPerDay(selectedPlanCount);
    setIsUnsubscribedPopupOpen(false);
    setIsPaymentOpen(false);
    addToast(
      'Subscription Active',
      `Monthly plan (${selectedPlanCount} ${selectedPlanCount === 1 ? 'video' : 'videos'} • $${selectedPlanPrice.toFixed(1)}/mo) is now active.`,
      'success'
    );
  };

  const selectedPlatformNames = socialLinksList
    .filter((p) => selectedPlatforms.includes(p.id))
    .map((p) => p.name);

  return (
    <>
      {/* ========================================================= */}
      {/* 1. VIDEO DIRECTORY SETTINGS MODAL (Instant Video Settings) */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isSettingsOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative max-w-xl w-full max-h-[90vh] overflow-y-auto rounded-3xl glass-panel border border-cyan-500/30 bg-[#0E0E1C] shadow-2xl p-6 sm:p-7 space-y-6"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                    <Sliders className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-extrabold text-white">Video directory settings</h3>
                </div>

                <button
                  type="button"
                  onClick={onCloseSettings}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Instant Video Generation */}
              <div className="space-y-4">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-cyan-400">
                  Instant video generation
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Video Type / Format Drop-Down Menu */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-white block">
                      Video Type / Format
                    </label>
                    <div className="relative">
                      <select
                        value={videoFormat}
                        onChange={(e) => handleInstantFormatChange(e.target.value)}
                        className="w-full py-2.5 px-4 pr-10 rounded-xl bg-white/[0.07] border border-white/15 text-white text-xs font-bold focus:outline-none focus:border-cyan-400 appearance-none cursor-pointer"
                      >
                        <option value="Cinematic" className="bg-slate-900 text-white">Cinematic</option>
                        <option value="Ads" className="bg-slate-900 text-white">Ads</option>
                        <option value="Slideshow" className="bg-slate-900 text-white">Slideshow</option>
                        <option value="Schematic" className="bg-slate-900 text-white">Schematic</option>
                        <option value="Explainer" className="bg-slate-900 text-white">Explainer</option>
                        <option value="Product Demo" className="bg-slate-900 text-white">Product Demo</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-cyan-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  {/* Video Duration Drop-Down Menu */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-white block">
                      Video Duration
                    </label>
                    <div className="relative">
                      <select
                        value={videoDuration}
                        onChange={(e) =>
                          handleInstantDurationChange(
                            e.target.value as '15s' | '30s' | '1min' | '2min' | '3min' | '5min' | '8min'
                          )
                        }
                        className="w-full py-2.5 px-4 pr-10 rounded-xl bg-white/[0.07] border border-white/15 text-white text-xs font-bold focus:outline-none focus:border-cyan-400 appearance-none cursor-pointer"
                      >
                        <option value="15s" className="bg-slate-900 text-white">15s</option>
                        <option value="30s" className="bg-slate-900 text-white">30s</option>
                        <option value="1min" className="bg-slate-900 text-white">1 min</option>
                        {videoFormat !== 'Ads' && (
                          <>
                            <option value="2min" className="bg-slate-900 text-white">2 min</option>
                            <option value="3min" className="bg-slate-900 text-white">3 min</option>
                            <option value="5min" className="bg-slate-900 text-white">5 min</option>
                            <option value="8min" className="bg-slate-900 text-white">8 min</option>
                          </>
                        )}
                      </select>
                      <ChevronDown className="w-4 h-4 text-cyan-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Button: Auto Video Dispatch (separate setup modal) */}
              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setIsAutoDispatchOpen(true)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 hover:brightness-110 text-white font-extrabold text-xs shadow-lg shadow-cyan-500/25 cursor-pointer transition-all"
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>Auto Video Dispatch</span>
                </button>

                <button
                  type="button"
                  onClick={onCloseSettings}
                  className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs cursor-pointer transition-colors"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 2. SEPARATE AUTO VIDEO DISPATCH MODAL (Intro + Setup + Start Now) */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isAutoDispatchOpen && (
          <div className="fixed inset-0 z-[55] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-3xl glass-panel border border-indigo-500/30 bg-[#0D0D1B] shadow-2xl p-6 sm:p-7 space-y-5"
            >
              {/* Header with top-right subscription/trial indicator */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-cyan-400 flex items-center justify-center">
                    <Radio className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-extrabold text-white">Auto Video Dispatch</h3>
                </div>

                <div className="flex items-center gap-3 ml-auto">
                  <div className="text-xs font-bold text-right">
                    {isSubscriptionActive ? (
                      <span className="text-emerald-400">
                        Subscribed • {subDaysRemaining} {subDaysRemaining === 1 ? 'day' : 'days'} remaining
                      </span>
                    ) : autoDispatch.isSubscribed && subDaysRemaining <= 0 ? (
                      <span className="text-rose-400">
                        0 days remaining (Waiting for payment)
                      </span>
                    ) : !isTrialFinished ? (
                      <span className="text-cyan-300">
                        Not Subscribed • Free Trial ({trialHoursRemaining}h / {trialDaysRemaining}d remaining)
                      </span>
                    ) : (
                      <span className="text-rose-400">
                        Not Subscribed • Trial Ended (Waiting for payment)
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsAutoDispatchOpen(false)}
                    className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Introductory Explanation + Subscribe now button (No outline border) */}
              <div className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
                <p>
                  This is a separate strictly monthly subscription system for automated cloud video creation and social media dispatching—running even when your digital devices are off. New users get a <strong className="text-white">48-hour free trial with 2 videos</strong> (1 video every 23 hours); generation automatically stops once the trial ends until you subscribe.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-0.5">
                  <button
                    type="button"
                    onClick={() => setIsPaymentOpen(true)}
                    className="px-4 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-black text-xs cursor-pointer transition-colors"
                  >
                    Subscribe now
                  </button>
                  <span className="text-[11px] text-slate-400">
                    Manage your monthly plan and payment method separately at any time.
                  </span>
                </div>
              </div>

              {/* Autonomous Setup Controls (Separated from Instant Video Settings) */}
              <div className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Video Scene Dropdown (No '200 episode' in options) */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-white block">Video Scene</label>
                  <div className="relative">
                    <select
                      value={scene}
                      onChange={(e) => setScene(e.target.value)}
                      className="w-full py-2.5 px-4 pr-10 rounded-xl bg-white/[0.07] border border-white/15 text-white text-xs font-bold focus:outline-none focus:border-cyan-400 appearance-none cursor-pointer"
                    >
                      <option value="Modern day world" className="bg-slate-900 text-white">
                        Modern day world
                      </option>
                      <option value="Ancient world" className="bg-slate-900 text-white">
                        Ancient world
                      </option>
                      <option value="Fictions and futuristic" className="bg-slate-900 text-white">
                        Fictions and futuristic
                      </option>
                      <option value="Cartoons animations" className="bg-slate-900 text-white">
                        Cartoons animations
                      </option>
                      <option value="Documentary & History" className="bg-slate-900 text-white">
                        Documentary &amp; History
                      </option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-cyan-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Action Directory Prompt Input Box */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-white block">
                    Action Directory Prompt
                  </label>
                  <textarea
                    rows={2}
                    value={actionPrompt}
                    onChange={(e) => setActionPrompt(e.target.value)}
                    placeholder="e.g. I want war cinematic actions of ancient Greece vs Netherlands (200 episodes)..."
                    className="w-full p-3 rounded-xl bg-black/50 border border-white/15 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-400 resize-y"
                  />
                </div>

                {/* Number of Videos Dropdown (No 'daily') */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-white block">
                    Number of Videos
                  </label>
                  <div className="relative">
                    <select
                      value={videosPerDay}
                      onChange={(e) => setVideosPerDay(Number(e.target.value) as 1 | 2 | 4 | 6)}
                      className="w-full py-2.5 px-4 pr-10 rounded-xl bg-white/[0.07] border border-white/15 text-white text-xs font-bold focus:outline-none focus:border-cyan-400 appearance-none cursor-pointer"
                    >
                      <option value={1} className="bg-slate-900 text-white">1 video</option>
                      <option value={2} className="bg-slate-900 text-white">2 videos</option>
                      <option value={4} className="bg-slate-900 text-white">4 videos</option>
                      <option value={6} className="bg-slate-900 text-white">6 videos</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-cyan-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Video Duration Dropdown */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-white block">
                    Video Duration
                  </label>
                  <div className="relative">
                    <select
                      value={autoDuration}
                      onChange={(e) => setAutoDuration(e.target.value as '1min' | '2min' | '4min' | '8min')}
                      className="w-full py-2.5 px-4 pr-10 rounded-xl bg-white/[0.07] border border-white/15 text-white text-xs font-bold focus:outline-none focus:border-cyan-400 appearance-none cursor-pointer"
                    >
                      <option value="1min" className="bg-slate-900 text-white">1 min</option>
                      <option value="2min" className="bg-slate-900 text-white">2 min</option>
                      <option value="4min" className="bg-slate-900 text-white">4 min</option>
                      <option value="8min" className="bg-slate-900 text-white">8 min</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-cyan-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Time Frame Dropdown */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-bold text-white block">
                    Time Frame
                  </label>
                  <div className="relative max-w-xs">
                    <select
                      value={timeFrame}
                      onChange={(e) => setTimeFrame(e.target.value as 'daytime' | 'mid-night' | 'both')}
                      className="w-full py-2.5 px-4 pr-10 rounded-xl bg-white/[0.07] border border-white/15 text-white text-xs font-bold focus:outline-none focus:border-cyan-400 appearance-none cursor-pointer"
                    >
                      <option value="daytime" className="bg-slate-900 text-white">Daytime</option>
                      <option value="mid-night" className="bg-slate-900 text-white">(Mid)-Night</option>
                      <option value="both" className="bg-slate-900 text-white">Both (Day/Night)</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-cyan-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              </div>

              {/* Choose Social Media Platforms Checklist */}
              <div className="space-y-2.5 pt-2 border-t border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-extrabold text-white">
                    Choose social media platforms for auto dispatch
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAutoDispatchOpen(false);
                      onCloseSettings();
                      setActiveSettingsSection('social-links');
                      setActiveTab('settings');
                    }}
                    className="text-[11px] font-bold text-cyan-400 hover:text-cyan-300 cursor-pointer"
                  >
                    Social Links →
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {socialLinksList.map((platform) => {
                    const checked = selectedPlatforms.includes(platform.id);
                    return (
                      <label
                        key={platform.id}
                        className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl cursor-pointer transition-all text-xs ${
                          checked
                            ? 'bg-cyan-500/20 text-white font-bold'
                            : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleDispatchPlatform(platform.id)}
                            className="w-4 h-4 rounded text-cyan-500 focus:ring-cyan-400"
                          />
                          <span className="truncate">{platform.name}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 truncate max-w-[120px]">
                          {platform.url ? 'Linked' : 'No link'}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Active Status Color Note */}
              {autoDispatch.isActive && (isSubscriptionActive || !isTrialFinished) && (
                <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-400 pt-1">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>
                    System is now active — generating videos and auto-dispatching even when your digital devices are off.
                  </span>
                </div>
              )}

              {/* Bottom Start Now Button */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setIsAutoDispatchOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={handleStartNowClick}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/25 transition-all cursor-pointer hover:brightness-110"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Start Now</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 3. CONFIRM START AUTONOMOUS SYSTEM DIALOG */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isStartConfirmOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative max-w-md w-full rounded-3xl glass-panel border border-emerald-500/40 bg-[#0E101E] shadow-2xl p-6 space-y-5"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="space-y-1.5">
                  <h4 className="text-sm font-extrabold text-white">Start Autonomous System</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Confirm to start generating{' '}
                    <strong className="text-white">
                      {videosPerDay} {videosPerDay === 1 ? 'video' : 'videos'}
                    </strong>{' '}
                    ({autoDuration}, <strong className="text-white">{scene}</strong>,{' '}
                    <strong className="text-white">
                      {timeFrame === 'daytime'
                        ? 'Daytime'
                        : timeFrame === 'mid-night'
                          ? '(Mid)-Night'
                          : 'Both (Day/Night)'}
                    </strong>
                    ) and dispatching to{' '}
                    <strong className="text-cyan-300">
                      {selectedPlatformNames.join(', ')}
                    </strong>
                    .
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsStartConfirmOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmStartAutonomous}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-500 hover:brightness-110 text-slate-950 font-black text-xs shadow-md cursor-pointer"
                >
                  Confirm &amp; Start
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 4. UNSUBSCRIBED & TRIAL ENDED POP-UP BOX */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isUnsubscribedPopupOpen && (
          <div className="fixed inset-0 z-[65] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative max-w-md w-full rounded-3xl glass-panel border border-rose-500/40 bg-[#100F1E] shadow-2xl p-6 space-y-5"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-extrabold text-white">Subscription Required</h4>
                  <p className="text-xs font-semibold text-rose-300">
                    You are not subscribed. Please do it now and enjoy
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsUnsubscribedPopupOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 font-bold text-xs cursor-pointer"
                >
                  Not now
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsUnsubscribedPopupOpen(false);
                    setIsPaymentOpen(true);
                  }}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-500 hover:brightness-110 text-slate-950 font-black text-xs shadow-md cursor-pointer"
                >
                  Continue
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* 5. SEPARATE 'AUTO VIDEO DISPATCH' MONTHLY PAYMENT MODAL */}
      {/* ========================================================= */}
      <AnimatePresence>
        {isPaymentOpen && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative max-w-lg w-full max-h-[90vh] overflow-y-auto rounded-3xl glass-panel border border-emerald-500/30 bg-[#0D0E1B] shadow-2xl p-6 sm:p-7 space-y-5"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div>
                  <h3 className="text-lg font-black text-white">Auto video dispatch</h3>
                  <p className="text-xs text-emerald-400 font-semibold">Monthly Subscription</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPaymentOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Plan Selection Optional Buttons */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-white block">
                  Videos (1 Month):
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PLAN_OPTIONS.map((plan) => {
                    const active = selectedPlanCount === plan.count;
                    return (
                      <button
                        key={plan.count}
                        type="button"
                        onClick={() => setSelectedPlanCount(plan.count)}
                        className={`py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                          active
                            ? 'bg-gradient-to-r from-emerald-400 to-cyan-500 text-slate-950 shadow-md shadow-emerald-500/25'
                            : 'bg-white/[0.06] text-slate-300 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {plan.label}
                      </button>
                    );
                  })}
                </div>

                {/* Big Strong Price Display on the Bottom Right */}
                <div className="flex items-baseline justify-end pt-2">
                  <div className="text-right">
                    <span className="text-3xl font-black text-emerald-400">
                      ${selectedPlanPrice.toFixed(1)}
                    </span>
                    <span className="text-xs font-bold text-slate-400 ml-1">/ mo</span>
                  </div>
                </div>
              </div>

              {/* Payment Methods in ONE ROW */}
              <form onSubmit={handleConfirmPayment} className="space-y-4 pt-2 border-t border-white/10">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white block">Payment Method</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'card' as const, label: 'Credit / Master Card' },
                      { id: 'google-pay' as const, label: 'Google Pay' },
                      { id: 'paypal' as const, label: 'PayPal' },
                    ].map((method) => {
                      const active = paymentMethod === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() => setPaymentMethod(method.id)}
                          className={`py-2.5 px-2 rounded-xl text-[11px] font-bold transition-all cursor-pointer text-center ${
                            active
                              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                              : 'bg-white/[0.05] text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          {method.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Required Details Boxes */}
                {paymentMethod === 'card' && (
                  <div className="space-y-2.5 text-xs">
                    <input
                      type="text"
                      required
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      placeholder="Cardholder Name"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                    />
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="Card Number (Credit / MasterCard)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 font-mono"
                    />
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        required
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="MM / YY"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 font-mono"
                      />
                      <input
                        type="text"
                        required
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        placeholder="CVV"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 font-mono"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === 'google-pay' && (
                  <div className="space-y-2.5 text-xs">
                    <input
                      type="email"
                      required
                      value={googlePayEmail}
                      onChange={(e) => setGooglePayEmail(e.target.value)}
                      placeholder="Google Pay Account Email"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                    />
                    <input
                      type="text"
                      value={googlePayPhone}
                      onChange={(e) => setGooglePayPhone(e.target.value)}
                      placeholder="Phone Number / Wallet ID"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                )}

                {paymentMethod === 'paypal' && (
                  <div className="space-y-2.5 text-xs">
                    <input
                      type="email"
                      required
                      value={paypalEmail}
                      onChange={(e) => setPaypalEmail(e.target.value)}
                      placeholder="PayPal Account Email"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                    />
                    <input
                      type="text"
                      value={paypalName}
                      onChange={(e) => setPaypalName(e.target.value)}
                      placeholder="Account Holder Full Name"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-500 hover:brightness-110 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/25 cursor-pointer transition-all"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Continue with Payment (${selectedPlanPrice.toFixed(1)})</span>
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
