import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Sparkles,
  Image as ImageIcon,
  Megaphone,
  FileText,
  BookOpen,
  CreditCard,
  Layers,
  RefreshCw,
  Download,
  ChevronDown,
  Paperclip,
  X,
  Check,
  Sliders,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { exportSvgAsJpg, exportSvgAsPdf, exportSvgAsPng } from '../../utils/exportArtwork';

export type ImageDesignCategory =
  | 'logo'
  | 'ad-banner'
  | 'flyers'
  | 'book-cover'
  | 'business-cards'
  | 'brochures';

export type BrochureTypeId =
  | 'tri-fold'
  | 'bi-fold'
  | 'z-fold'
  | 'gate-fold'
  | 'service-sheet';

interface TemplateSpec {
  id: string;
  name: string;
  subtitle: string;
  palette: [string, string, string];
  layoutVariant: number;
}

const CATEGORY_ITEMS: {
  id: ImageDesignCategory;
  label: string;
  description: string;
  icon: React.ElementType;
}[] = [
  { id: 'logo', label: 'Logo Creation', description: 'Brand marks & monograms', icon: Sparkles },
  { id: 'ad-banner', label: 'Ad Banner', description: 'Campaign & social banners', icon: Megaphone },
  { id: 'flyers', label: 'Flyers', description: 'Event & promotional sheets', icon: FileText },
  { id: 'book-cover', label: 'Book Cover', description: 'Print & eBook jackets', icon: BookOpen },
  { id: 'business-cards', label: 'Business Cards', description: 'Executive identity cards', icon: CreditCard },
  { id: 'brochures', label: 'Brochures', description: 'Folded & multi-panel folios', icon: Layers },
];

const BROCHURE_TYPES: {
  id: BrochureTypeId;
  label: string;
  panels: string;
  description: string;
}[] = [
  { id: 'tri-fold', label: 'Tri-Fold Brochure', panels: '3 Panels', description: 'Classic 3-column folded product & services overview' },
  { id: 'bi-fold', label: 'Bi-Fold Brochure', panels: '2 Panels', description: 'Clean split-spread editorial and executive pitch' },
  { id: 'z-fold', label: 'Z-Fold Brochure', panels: '3 Step Panels', description: 'Step-by-step accordion layout for product journeys' },
  { id: 'gate-fold', label: 'Gate-Fold Brochure', panels: 'Center + 2 Wings', description: 'Symmetrical center spotlight with side feature wings' },
  { id: 'service-sheet', label: 'Executive Service Sheet', panels: 'Single Folio', description: 'Structured pricing tiers, deliverables, and CTA sheet' },
];

const CATEGORY_TEMPLATES: Record<Exclude<ImageDesignCategory, 'brochures'>, TemplateSpec[]> = {
  logo: [
    { id: 'logo-1', name: 'Apex Hexagon Monogram', subtitle: 'Geometric tech emblem', palette: ['#4F46E5', '#EC4899', '#0F172A'], layoutVariant: 0 },
    { id: 'logo-2', name: 'Orbit Minimalist Crest', subtitle: 'Clean circular halo mark', palette: ['#0EA5E9', '#22D3EE', '#090D16'], layoutVariant: 1 },
    { id: 'logo-3', name: 'Prism Split Wordmark', subtitle: 'Modern faceted diamond', palette: ['#F59E0B', '#EF4444', '#141118'], layoutVariant: 2 },
    { id: 'logo-4', name: 'Botanical Horizon Seal', subtitle: 'Editorial luxury badge', palette: ['#10B981', '#A7F3D0', '#0B1612'], layoutVariant: 3 },
    { id: 'logo-5', name: 'Monolith Kinetic Mark', subtitle: 'Bold architectural pillar', palette: ['#8B5CF6', '#38BDF8', '#11111F'], layoutVariant: 4 },
  ],
  'ad-banner': [
    { id: 'banner-1', name: 'Hero Split Conversion', subtitle: 'Bold offer + visual frame', palette: ['#6366F1', '#EC4899', '#0B0F1E'], layoutVariant: 0 },
    { id: 'banner-2', name: 'Editorial Dark Spotlight', subtitle: 'High-contrast luxury launch', palette: ['#F59E0B', '#FDE68A', '#111116'], layoutVariant: 1 },
    { id: 'banner-3', name: 'SaaS Metrics Showcase', subtitle: 'Product proof + KPI card', palette: ['#06B6D4', '#3B82F6', '#0A1525'], layoutVariant: 2 },
    { id: 'banner-4', name: 'Diagonal Energy Promo', subtitle: 'Dynamic campaign flash', palette: ['#F43F5E', '#FB923C', '#180B12'], layoutVariant: 3 },
    { id: 'banner-5', name: 'Clean Studio Showcase', subtitle: 'Minimal grid product frame', palette: ['#10B981', '#14B8A6', '#0B1815'], layoutVariant: 4 },
  ],
  flyers: [
    { id: 'flyer-1', name: 'Summit Keynote Poster', subtitle: 'Structured event & offer stack', palette: ['#6366F1', '#22D3EE', '#0D1021'], layoutVariant: 0 },
    { id: 'flyer-2', name: 'Service Spotlight Sheet', subtitle: '3-pillar highlight blocks', palette: ['#EC4899', '#F97316', '#170C18'], layoutVariant: 1 },
    { id: 'flyer-3', name: 'Corporate Executive One-Pager', subtitle: 'Clean light print folio', palette: ['#1E3A8A', '#0EA5E9', '#F8FAFC'], layoutVariant: 2 },
    { id: 'flyer-4', name: 'Grand Opening Announcement', subtitle: 'Framed bold typography', palette: ['#D97706', '#FBBF24', '#151009'], layoutVariant: 3 },
    { id: 'flyer-5', name: 'Studio Offer Checklist', subtitle: 'Benefits + bottom contact bar', palette: ['#059669', '#34D399', '#0A1713'], layoutVariant: 4 },
  ],
  'book-cover': [
    { id: 'cover-1', name: 'Obsidian Gold Edition', subtitle: 'Timeless literary serif coat', palette: ['#D97706', '#FDE68A', '#0E0D14'], layoutVariant: 0 },
    { id: 'cover-2', name: 'Nordic Horizon Hardcover', subtitle: 'Architectural sky geometry', palette: ['#0284C7', '#7DD3FC', '#08131E'], layoutVariant: 1 },
    { id: 'cover-3', name: 'Modern Bestseller Strip', subtitle: 'Bold typographic spine band', palette: ['#E11D48', '#FDA4AF', '#180A10'], layoutVariant: 2 },
    { id: 'cover-4', name: 'Ivory Classic Monograph', subtitle: 'Framed cream fine print', palette: ['#334155', '#6366F1', '#F8F7F3'], layoutVariant: 3 },
    { id: 'cover-5', name: 'Botanical Memoir Jacket', subtitle: 'Layered emerald crest', palette: ['#10B981', '#A7F3D0', '#0A1714'], layoutVariant: 4 },
  ],
  'business-cards': [
    { id: 'card-1', name: 'Matte Obsidian Executive', subtitle: 'Gold rule & monogram badge', palette: ['#F59E0B', '#FDE68A', '#0C0C12'], layoutVariant: 0 },
    { id: 'card-2', name: 'Minimalist Swiss Edge', subtitle: 'Crisp studio ivory & indigo', palette: ['#4F46E5', '#818CF8', '#F8FAFC'], layoutVariant: 1 },
    { id: 'card-3', name: 'Split Accent Horizon', subtitle: 'Side color bar + contact grid', palette: ['#06B6D4', '#3B82F6', '#0C1424'], layoutVariant: 2 },
    { id: 'card-4', name: 'Creative Director Stripe', subtitle: 'Bold geometric band', palette: ['#EC4899', '#8B5CF6', '#140C1C'], layoutVariant: 3 },
    { id: 'card-5', name: 'Emerald Corner Mark', subtitle: 'Subtle frame & clean bio', palette: ['#10B981', '#34D399', '#0B1612'], layoutVariant: 4 },
  ],
};

const BROCHURE_TEMPLATES_BY_TYPE: Record<BrochureTypeId, TemplateSpec[]> = {
  'tri-fold': [
    { id: 'tri-1', name: 'Corporate Growth Folio', subtitle: 'Navy & cyan 3-panel spread', palette: ['#0EA5E9', '#6366F1', '#0B1220'], layoutVariant: 0 },
    { id: 'tri-2', name: 'Emerald Wellness Guide', subtitle: 'Crisp light paper 3-column', palette: ['#059669', '#10B981', '#F8FAFC'], layoutVariant: 1 },
    { id: 'tri-3', name: 'Amber Architectural Brief', subtitle: 'Warm obsidian 3-panel', palette: ['#D97706', '#FBBF24', '#14100C'], layoutVariant: 2 },
    { id: 'tri-4', name: 'Crimson Studio Showcase', subtitle: 'High-contrast panel triad', palette: ['#E11D48', '#FB7185', '#170B10'], layoutVariant: 3 },
    { id: 'tri-5', name: 'Slate SaaS Solutions', subtitle: 'Clean comparison columns', palette: ['#4F46E5', '#22D3EE', '#0F172A'], layoutVariant: 4 },
  ],
  'bi-fold': [
    { id: 'bi-1', name: 'Editorial Twin Spread', subtitle: 'Cover + services showcase', palette: ['#6366F1', '#EC4899', '#0F1020'], layoutVariant: 0 },
    { id: 'bi-2', name: 'Minimalist Whitepaper Fold', subtitle: 'Gallery cream split', palette: ['#1D4ED8', '#60A5FA', '#F8FAFC'], layoutVariant: 1 },
    { id: 'bi-3', name: 'Executive Pitch Booklet', subtitle: 'Structured metrics half-fold', palette: ['#0D9488', '#2DD4BF', '#0A1918'], layoutVariant: 2 },
    { id: 'bi-4', name: 'Luxury Portfolio Spread', subtitle: 'Gold foil & dark slate', palette: ['#F59E0B', '#FDE68A', '#12100E'], layoutVariant: 3 },
    { id: 'bi-5', name: 'Modern Retail Catalog', subtitle: 'Bold product highlight spread', palette: ['#EF4444', '#FB923C', '#180D0D'], layoutVariant: 4 },
  ],
  'z-fold': [
    { id: 'z-1', name: 'Three-Step Journey Map', subtitle: 'Sequential accordion flow', palette: ['#06B6D4', '#818CF8', '#0A1322'], layoutVariant: 0 },
    { id: 'z-2', name: 'Onboarding Playbook Z', subtitle: 'Clean step headers', palette: ['#10B981', '#38BDF8', '#F8FAFC'], layoutVariant: 1 },
    { id: 'z-3', name: 'Conference Program Strip', subtitle: 'Agenda & keynote columns', palette: ['#8B5CF6', '#EC4899', '#130D21'], layoutVariant: 2 },
    { id: 'z-4', name: 'Industrial Spec Accordion', subtitle: 'Technical blueprint bands', palette: ['#F97316', '#FACC15', '#15110C'], layoutVariant: 3 },
    { id: 'z-5', name: 'Hospitality Experience Z', subtitle: 'Refined emerald highlights', palette: ['#14B8A6', '#A7F3D0', '#0B1816'], layoutVariant: 4 },
  ],
  'gate-fold': [
    { id: 'gate-1', name: 'Center Stage Reveal', subtitle: 'Twin wings + wide centerpiece', palette: ['#6366F1', '#A855F7', '#0E0D1D'], layoutVariant: 0 },
    { id: 'gate-2', name: 'Real Estate Estate Gate', subtitle: 'Symmetrical ivory wings', palette: ['#0F766E', '#14B8A6', '#F8FAFC'], layoutVariant: 1 },
    { id: 'gate-3', name: 'Annual Impact Reveal', subtitle: 'Stats wings + mission center', palette: ['#2563EB', '#38BDF8', '#091426'], layoutVariant: 2 },
    { id: 'gate-4', name: 'Boutique Brand Dossier', subtitle: 'Rose-gold centerpiece fold', palette: ['#EC4899', '#F472B6', '#190C14'], layoutVariant: 3 },
    { id: 'gate-5', name: 'Prestige Enterprise Gate', subtitle: 'Amber accents on obsidian', palette: ['#D97706', '#FCD34D', '#12100B'], layoutVariant: 4 },
  ],
  'service-sheet': [
    { id: 'sheet-1', name: 'Tiered Package Matrix', subtitle: 'Hero + 3 service tiers', palette: ['#4F46E5', '#22D3EE', '#0B1120'], layoutVariant: 0 },
    { id: 'sheet-2', name: 'Clinical & Advisory Sheet', subtitle: 'Light structured crisp grid', palette: ['#0369A1', '#0EA5E9', '#FFFFFF'], layoutVariant: 1 },
    { id: 'sheet-3', name: 'Agency Retainer Prospectus', subtitle: 'Deliverables + contact strip', palette: ['#10B981', '#34D399', '#0B1713'], layoutVariant: 2 },
    { id: 'sheet-4', name: 'Signature Launch Sheet', subtitle: 'Bold spotlight header bar', palette: ['#E11D48', '#FB923C', '#160B0F'], layoutVariant: 3 },
    { id: 'sheet-5', name: 'Minimalist Capability One-Pager', subtitle: 'Clean editorial columns', palette: ['#8B5CF6', '#C084FC', '#110E1E'], layoutVariant: 4 },
  ],
};

function isLightColor(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 155;
}

function wrapText(text: string, maxChars: number, maxLines = 3): string[] {
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length <= maxChars) {
      current = (current + ' ' + w).trim();
    } else {
      if (current) lines.push(current);
      current = w;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

interface ArtworkSvgProps {
  category: ImageDesignCategory;
  brochureType: BrochureTypeId;
  template: TemplateSpec;
  title: string;
  subtitle: string;
  author: string;
  servicesText: string;
  companyEmail: string;
  companyWebsite: string;
  variationSeed: number;
  svgRef?: React.RefObject<SVGSVGElement | null>;
  className?: string;
}

const ArtworkSvg: React.FC<ArtworkSvgProps> = ({
  category,
  brochureType,
  template,
  title,
  subtitle,
  author,
  servicesText,
  companyEmail,
  companyWebsite,
  variationSeed,
  svgRef,
  className = 'w-full h-full',
}) => {
  const [c1, c2, bg] = template.palette;
  const lightBg = isLightColor(bg);
  const fg = lightBg ? '#0F172A' : '#F8FAFC';
  const mutedFg = lightBg ? '#475569' : '#CBD5E1';
  const cardBg = lightBg ? '#FFFFFF' : 'rgba(255,255,255,0.06)';
  const cardStroke = lightBg ? '#CBD5E1' : 'rgba(255,255,255,0.14)';

  // Deterministic variation tweaks on Regenerate
  const accent1 = variationSeed % 2 === 0 ? c1 : c2;
  const accent2 = variationSeed % 2 === 0 ? c2 : c1;
  const uid = `${template.id}-${variationSeed}`.replace(/[^a-zA-Z0-9_-]/g, '');

  const safeTitle = title.trim() || 'Reach Studio';
  const safeSub = subtitle.trim();
  const safeAuthor = author.trim() || 'Editorial Author';
  const serviceLines = wrapText(
    servicesText.trim() || 'Strategic Growth · Precision Execution · Brand Excellence',
    36,
    3
  );

  // Dimensions tuned cleanly to each format
  const dims =
    category === 'logo'
      ? { w: 720, h: 720 }
      : category === 'ad-banner'
      ? { w: 1000, h: 520 }
      : category === 'business-cards'
      ? { w: 900, h: 520 }
      : category === 'book-cover'
      ? { w: 640, h: 900 }
      : category === 'flyers'
      ? { w: 680, h: 900 }
      : { w: 1050, h: 700 }; // brochures wide spread

  const { w, h } = dims;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${w} ${h}`}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={`${safeTitle} ${category} preview`}
    >
      <defs>
        <linearGradient id={`grad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={accent1} />
          <stop offset="100%" stopColor={accent2} />
        </linearGradient>
        <radialGradient id={`glow-${uid}`} cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor={accent1} stopOpacity="0.28" />
          <stop offset="100%" stopColor={bg} stopOpacity="0" />
        </radialGradient>
        <pattern id={`grid-${uid}`} width="40" height="40" patternUnits="userSpaceOnUse">
          <path
            d="M 40 0 L 0 0 0 40"
            fill="none"
            stroke={lightBg ? 'rgba(15,23,42,0.05)' : 'rgba(255,255,255,0.04)'}
            strokeWidth="1"
          />
        </pattern>
      </defs>

      {/* Base Canvas */}
      <rect width={w} height={h} fill={bg} />
      <rect width={w} height={h} fill={`url(#grid-${uid})`} />
      <rect width={w} height={h} fill={`url(#glow-${uid})`} />

      {/* ================================================================= */}
      {/* 1. LOGO CREATION (5 Distinct Geometric Brand Marks) */}
      {/* ================================================================= */}
      {category === 'logo' && (
        <g>
          {/* Decorative corner coordinates */}
          <rect x="28" y="28" width={w - 56} height={h - 56} rx="32" fill="none" stroke={cardStroke} strokeWidth="2" />

          {template.layoutVariant === 0 && (
            <g transform={`translate(${w / 2}, ${h / 2 - 55})`}>
              <polygon
                points="0,-135 117,-67 117,67 0,135 -117,67 -117,-67"
                fill="none"
                stroke={`url(#grad-${uid})`}
                strokeWidth="18"
              />
              <polygon
                points="0,-82 71,-41 71,41 0,82 -71,41 -71,-41"
                fill={`url(#grad-${uid})`}
                opacity="0.9"
              />
              <circle cx="0" cy="0" r="24" fill={bg} />
            </g>
          )}

          {template.layoutVariant === 1 && (
            <g transform={`translate(${w / 2}, ${h / 2 - 55})`}>
              <circle cx="0" cy="0" r="128" fill="none" stroke={`url(#grad-${uid})`} strokeWidth="16" strokeDasharray="560 95" />
              <circle cx="0" cy="0" r="82" fill="none" stroke={accent2} strokeWidth="8" opacity="0.7" />
              <circle cx="0" cy="0" r="38" fill={`url(#grad-${uid})`} />
              <circle cx="98" cy="-84" r="16" fill={accent2} />
            </g>
          )}

          {template.layoutVariant === 2 && (
            <g transform={`translate(${w / 2}, ${h / 2 - 55})`}>
              <polygon points="0,-135 125,0 0,135 -125,0" fill={`url(#grad-${uid})`} opacity="0.22" stroke={`url(#grad-${uid})`} strokeWidth="10" />
              <polygon points="0,-135 125,0 0,0" fill={accent1} opacity="0.9" />
              <polygon points="0,135 -125,0 0,0" fill={accent2} opacity="0.85" />
            </g>
          )}

          {template.layoutVariant === 3 && (
            <g transform={`translate(${w / 2}, ${h / 2 - 55})`}>
              <circle cx="0" cy="0" r="125" fill="none" stroke={accent1} strokeWidth="6" />
              <path d="M-85,40 C-40,-85 40,-85 85,40" fill="none" stroke={`url(#grad-${uid})`} strokeWidth="18" strokeLinecap="round" />
              <path d="M-90,48 L90,48" stroke={accent2} strokeWidth="8" strokeLinecap="round" />
              <circle cx="0" cy="-24" r="22" fill={accent2} />
            </g>
          )}

          {template.layoutVariant === 4 && (
            <g transform={`translate(${w / 2}, ${h / 2 - 55})`}>
              <rect x="-110" y="-110" width="64" height="220" rx="16" fill={accent1} />
              <rect x="-26" y="-110" width="64" height="150" rx="16" fill={`url(#grad-${uid})`} />
              <rect x="58" y="-50" width="64" height="160" rx="16" fill={accent2} opacity="0.85" />
            </g>
          )}

          {/* Brand Wordmark */}
          <text
            x={w / 2}
            y={h - 148}
            textAnchor="middle"
            fill={fg}
            fontSize="52"
            fontWeight="800"
            fontFamily="system-ui, -apple-system, sans-serif"
            letterSpacing="2"
          >
            {safeTitle.slice(0, 22)}
          </text>
          {safeSub && (
            <text
              x={w / 2}
              y={h - 94}
              textAnchor="middle"
              fill={accent2}
              fontSize="22"
              fontWeight="600"
              fontFamily="system-ui, -apple-system, sans-serif"
              letterSpacing="5"
            >
              {safeSub.toUpperCase().slice(0, 34)}
            </text>
          )}
        </g>
      )}

      {/* ================================================================= */}
      {/* 2. AD BANNER (5 Distinct Campaign Banner Layouts) */}
      {/* ================================================================= */}
      {category === 'ad-banner' && (
        <g>
          {template.layoutVariant === 0 && (
            <>
              <rect x="580" y="0" width="420" height={h} fill={`url(#grad-${uid})`} opacity="0.22" />
              <circle cx="800" cy={h / 2} r="170" fill={`url(#grad-${uid})`} opacity="0.85" />
              <circle cx="800" cy={h / 2} r="110" fill={bg} opacity="0.8" />
              <text x="800" y={h / 2 + 12} textAnchor="middle" fill="#FFFFFF" fontSize="34" fontWeight="800" fontFamily="system-ui, sans-serif">
                {safeTitle.slice(0, 10).toUpperCase()}
              </text>
            </>
          )}

          {template.layoutVariant === 1 && (
            <>
              <rect x="0" y="0" width={w} height="12" fill={`url(#grad-${uid})`} />
              <rect x="0" y={h - 12} width={w} height="12" fill={`url(#grad-${uid})`} />
              <circle cx="840" cy="140" r="240" fill={accent1} opacity="0.16" />
              <rect x="640" y="90" width="290" height="340" rx="28" fill={cardBg} stroke={accent1} strokeWidth="2" />
              <text x="785" y="230" textAnchor="middle" fill={accent2} fontSize="54" fontWeight="900" fontFamily="system-ui, sans-serif">
                PRO
              </text>
              <text x="785" y="275" textAnchor="middle" fill={mutedFg} fontSize="18" fontWeight="600" fontFamily="system-ui, sans-serif">
                CAMPAIGN EDITION
              </text>
            </>
          )}

          {template.layoutVariant === 2 && (
            <>
              <rect x="620" y="65" width="320" height="390" rx="24" fill={cardBg} stroke={cardStroke} strokeWidth="2" />
              <rect x="655" y="110" width="250" height="18" rx="9" fill={accent1} opacity="0.8" />
              <rect x="655" y="150" width="180" height="14" rx="7" fill={mutedFg} opacity="0.4" />
              <rect x="655" y="220" width="70" height="150" rx="10" fill={accent1} />
              <rect x="745" y="185" width="70" height="185" rx="10" fill={accent2} />
              <rect x="835" y="145" width="70" height="225" rx="10" fill={`url(#grad-${uid})`} />
            </>
          )}

          {template.layoutVariant === 3 && (
            <>
              <polygon points="560,0 1000,0 1000,520 420,520" fill={`url(#grad-${uid})`} opacity="0.25" />
              <polygon points="720,0 1000,0 1000,520 600,520" fill={`url(#grad-${uid})`} opacity="0.65" />
              <circle cx="810" cy="260" r="95" fill={bg} stroke="#FFFFFF" strokeWidth="4" />
              <text x="810" y="270" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="800" fontFamily="system-ui, sans-serif">
                NOW LIVE
              </text>
            </>
          )}

          {template.layoutVariant === 4 && (
            <>
              <rect x="610" y="70" width="330" height="175" rx="20" fill={cardBg} stroke={accent1} strokeWidth="2" />
              <rect x="610" y="270" width="330" height="175" rx="20" fill={cardBg} stroke={accent2} strokeWidth="2" />
              <text x="645" y="150" fill={accent1} fontSize="34" fontWeight="800" fontFamily="system-ui, sans-serif">3.8x</text>
              <text x="645" y="185" fill={mutedFg} fontSize="18" fontFamily="system-ui, sans-serif">Campaign Reach Lift</text>
              <text x="645" y="350" fill={accent2} fontSize="34" fontWeight="800" fontFamily="system-ui, sans-serif">24/7</text>
              <text x="645" y="385" fill={mutedFg} fontSize="18" fontFamily="system-ui, sans-serif">Brand Visibility</text>
            </>
          )}

          {/* Left Typography Content Block */}
          <rect x="56" y="70" width="130" height="8" rx="4" fill={`url(#grad-${uid})`} />
          {wrapText(safeTitle, 20, 2).map((line, i) => (
            <text
              key={i}
              x="56"
              y={155 + i * 62}
              fill={fg}
              fontSize="50"
              fontWeight="900"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              {line}
            </text>
          ))}
          {safeSub && (
            <text
              x="56"
              y={290}
              fill={accent2}
              fontSize="24"
              fontWeight="600"
              fontFamily="system-ui, sans-serif"
            >
              {safeSub.slice(0, 42)}
            </text>
          )}
          {serviceLines.slice(0, 2).map((ln, idx) => (
            <text key={idx} x="56" y={340 + idx * 28} fill={mutedFg} fontSize="17" fontFamily="system-ui, sans-serif">
              {ln}
            </text>
          ))}
          <rect x="56" y="415" width="210" height="54" rx="14" fill={`url(#grad-${uid})`} />
          <text x="161" y="449" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="800" fontFamily="system-ui, sans-serif">
            Get Started →
          </text>
        </g>
      )}

      {/* ================================================================= */}
      {/* 3. FLYERS (5 Distinct Promotional Poster & Flyer Layouts) */}
      {/* ================================================================= */}
      {category === 'flyers' && (
        <g>
          {/* Header Accent Band */}
          {template.layoutVariant === 0 && (
            <rect x="0" y="0" width={w} height="280" fill={`url(#grad-${uid})`} opacity="0.22" />
          )}
          {template.layoutVariant === 1 && (
            <polygon points={`0,0 ${w},0 ${w},240 0,320`} fill={`url(#grad-${uid})`} opacity="0.88" />
          )}
          {template.layoutVariant === 2 && (
            <>
              <rect x="36" y="36" width={w - 72} height={h - 72} rx="18" fill="none" stroke={accent1} strokeWidth="4" />
              <rect x="36" y="36" width={w - 72} height="220" rx="18" fill={accent1} />
            </>
          )}
          {template.layoutVariant === 3 && (
            <>
              <circle cx={w / 2} cy="210" r="220" fill={`url(#grad-${uid})`} opacity="0.2" />
              <rect x="0" y="0" width="22" height={h} fill={`url(#grad-${uid})`} />
            </>
          )}
          {template.layoutVariant === 4 && (
            <rect x="0" y="0" width={w} height="22" fill={`url(#grad-${uid})`} />
          )}

          {/* Main Headline Block */}
          <text
            x="64"
            y="100"
            fill={template.layoutVariant === 1 || template.layoutVariant === 2 ? '#FFFFFF' : accent2}
            fontSize="16"
            fontWeight="800"
            letterSpacing="3"
            fontFamily="system-ui, sans-serif"
          >
            FEATURED OFFERING
          </text>
          {wrapText(safeTitle, 20, 2).map((line, i) => (
            <text
              key={i}
              x="64"
              y={160 + i * 56}
              fill={template.layoutVariant === 1 || template.layoutVariant === 2 ? '#FFFFFF' : fg}
              fontSize="46"
              fontWeight="900"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              {line}
            </text>
          ))}
          {safeSub && (
            <text
              x="64"
              y={275}
              fill={template.layoutVariant === 1 || template.layoutVariant === 2 ? '#F1F5F9' : accent1}
              fontSize="22"
              fontWeight="700"
              fontFamily="system-ui, sans-serif"
            >
              {safeSub.slice(0, 44)}
            </text>
          )}

          {/* Highlighted Feature Cards */}
          {[
            { num: '01', label: 'Core Offering', desc: serviceLines[0] || 'Tailored client solutions delivered fast' },
            { num: '02', label: 'Key Advantage', desc: serviceLines[1] || 'Measurable outcomes and dedicated support' },
            { num: '03', label: 'Action Step', desc: serviceLines[2] || 'Book a consultation or claim trial today' },
          ].map((item, idx) => (
            <g key={item.num} transform={`translate(64, ${360 + idx * 130})`}>
              <rect width={w - 128} height="106" rx="18" fill={cardBg} stroke={cardStroke} strokeWidth="2" />
              <rect x="22" y="24" width="56" height="56" rx="14" fill={`url(#grad-${uid})`} />
              <text x="50" y="60" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="800" fontFamily="system-ui, sans-serif">
                {item.num}
              </text>
              <text x="100" y="48" fill={fg} fontSize="22" fontWeight="800" fontFamily="system-ui, sans-serif">
                {item.label}
              </text>
              <text x="100" y="78" fill={mutedFg} fontSize="16" fontFamily="system-ui, sans-serif">
                {item.desc.slice(0, 44)}
              </text>
            </g>
          ))}

          {/* Bottom Contact Strip */}
          <rect x="64" y={h - 115} width={w - 128} height="70" rx="16" fill={`url(#grad-${uid})`} opacity="0.92" />
          <text x="92" y={h - 74} fill="#FFFFFF" fontSize="18" fontWeight="700" fontFamily="system-ui, sans-serif">
            {companyWebsite} · {companyEmail}
          </text>
        </g>
      )}

      {/* ================================================================= */}
      {/* 4. BOOK COVER (5 Distinct Hardcover Jackets w/ Author Name!) */}
      {/* ================================================================= */}
      {category === 'book-cover' && (
        <g>
          {/* Left Book Spine Crease */}
          <rect x="0" y="0" width="28" height={h} fill={accent1} opacity="0.35" />
          <line x1="28" y1="0" x2="28" y2={h} stroke={cardStroke} strokeWidth="2" />

          {template.layoutVariant === 0 && (
            <>
              <rect x="58" y="44" width={w - 94} height={h - 88} rx="8" fill="none" stroke={accent1} strokeWidth="3" />
              <circle cx={w / 2 + 10} cy="485" r="145" fill="none" stroke={`url(#grad-${uid})`} strokeWidth="8" />
              <polygon points={`${w / 2 + 10},370 ${w / 2 + 105},545 ${w / 2 - 85},545`} fill={`url(#grad-${uid})`} opacity="0.85" />
            </>
          )}

          {template.layoutVariant === 1 && (
            <>
              <path d={`M28,480 Q${w / 2},360 ${w},460 L${w},${h} L28,${h} Z`} fill={`url(#grad-${uid})`} opacity="0.35" />
              <path d={`M28,560 Q${w / 2 + 40},470 ${w},550 L${w},${h} L28,${h} Z`} fill={accent1} opacity="0.55" />
              <circle cx={w - 135} cy="370" r="52" fill={accent2} opacity="0.9" />
            </>
          )}

          {template.layoutVariant === 2 && (
            <>
              <rect x="28" y="110" width={w - 28} height="330" fill={`url(#grad-${uid})`} />
              <rect x="28" y="455" width={w - 28} height="16" fill={accent2} opacity="0.7" />
            </>
          )}

          {template.layoutVariant === 3 && (
            <>
              <rect x="64" y="64" width={w - 98} height={h - 128} fill="none" stroke={accent2} strokeWidth="4" />
              <rect x="82" y="82" width={w - 134} height={h - 164} fill="none" stroke={accent1} strokeWidth="1.5" />
              <circle cx={w / 2 + 14} cy="520" r="88" fill={`url(#grad-${uid})`} opacity="0.18" stroke={accent2} strokeWidth="3" />
            </>
          )}

          {template.layoutVariant === 4 && (
            <>
              <rect x="28" y="0" width={w - 28} height={h} fill={bg} />
              <ellipse cx={w / 2 + 14} cy="500" rx="135" ry="185" fill="none" stroke={`url(#grad-${uid})`} strokeWidth="5" />
              <path d={`M${w / 2 + 14},360 C${w / 2 + 80},430 ${w / 2 + 80},570 ${w / 2 + 14},640 C${w / 2 - 52},570 ${w / 2 - 52},430 ${w / 2 + 14},360 Z`} fill={`url(#grad-${uid})`} opacity="0.75" />
            </>
          )}

          {/* Book Title Typography */}
          {wrapText(safeTitle, 16, 3).map((line, i) => (
            <text
              key={i}
              x={w / 2 + 12}
              y={190 + i * 62}
              textAnchor="middle"
              fill={template.layoutVariant === 2 ? '#FFFFFF' : fg}
              fontSize="52"
              fontWeight="900"
              fontFamily="Georgia, Cambria, serif"
            >
              {line}
            </text>
          ))}

          {/* Subtitle / Highlight */}
          {safeSub && (
            <text
              x={w / 2 + 12}
              y={380}
              textAnchor="middle"
              fill={template.layoutVariant === 2 ? '#F8FAFC' : accent2}
              fontSize="21"
              fontWeight="600"
              fontFamily="system-ui, sans-serif"
              letterSpacing="1.5"
            >
              {safeSub.slice(0, 38)}
            </text>
          )}

          {/* Author Name on Bottom */}
          <line x1={w / 2 - 90} y1={h - 140} x2={w / 2 + 115} y2={h - 140} stroke={accent1} strokeWidth="2.5" />
          <text
            x={w / 2 + 12}
            y={h - 92}
            textAnchor="middle"
            fill={fg}
            fontSize="26"
            fontWeight="700"
            letterSpacing="3"
            fontFamily="system-ui, sans-serif"
          >
            {safeAuthor.toUpperCase().slice(0, 28)}
          </text>
        </g>
      )}

      {/* ================================================================= */}
      {/* 5. BUSINESS CARDS (5 Distinct Executive Identity Card Layouts) */}
      {/* ================================================================= */}
      {category === 'business-cards' && (
        <g>
          <rect x="24" y="24" width={w - 48} height={h - 48} rx="24" fill="none" stroke={cardStroke} strokeWidth="2" />

          {template.layoutVariant === 0 && (
            <>
              <rect x="64" y="64" width="120" height="8" rx="4" fill={`url(#grad-${uid})`} />
              <circle cx={w - 135} cy="145" r="54" fill="none" stroke={accent1} strokeWidth="5" />
              <text x={w - 135} y="159" textAnchor="middle" fill={accent2} fontSize="42" fontWeight="900" fontFamily="system-ui, sans-serif">
                {safeTitle.charAt(0).toUpperCase()}
              </text>
            </>
          )}

          {template.layoutVariant === 1 && (
            <>
              <rect x="24" y="24" width="220" height={h - 48} rx="24" fill={`url(#grad-${uid})`} />
              <circle cx="134" cy={h / 2} r="52" fill="#FFFFFF" opacity="0.2" />
              <text x="134" y={h / 2 + 14} textAnchor="middle" fill="#FFFFFF" fontSize="42" fontWeight="900" fontFamily="system-ui, sans-serif">
                {safeTitle.slice(0, 2).toUpperCase()}
              </text>
            </>
          )}

          {template.layoutVariant === 2 && (
            <>
              <rect x="24" y={h - 145} width={w - 48} height="121" rx="20" fill={`url(#grad-${uid})`} opacity="0.92" />
            </>
          )}

          {template.layoutVariant === 3 && (
            <polygon points={`${w - 280},24 ${w - 24},24 ${w - 24},${h - 24} ${w - 420},${h - 24}`} fill={`url(#grad-${uid})`} opacity="0.28" />
          )}

          {template.layoutVariant === 4 && (
            <>
              <rect x="52" y="52" width="14" height={h - 104} rx="7" fill={`url(#grad-${uid})`} />
            </>
          )}

          {/* Identity Copy */}
          <text
            x={template.layoutVariant === 1 ? 290 : 88}
            y="185"
            fill={fg}
            fontSize="44"
            fontWeight="900"
            fontFamily="system-ui, -apple-system, sans-serif"
          >
            {safeTitle.slice(0, 24)}
          </text>
          {safeSub && (
            <text
              x={template.layoutVariant === 1 ? 290 : 88}
              y="232"
              fill={accent2}
              fontSize="22"
              fontWeight="700"
              fontFamily="system-ui, sans-serif"
            >
              {safeSub.slice(0, 38)}
            </text>
          )}

          {/* Contact Lines */}
          <text
            x={template.layoutVariant === 1 ? 290 : 88}
            y={template.layoutVariant === 2 ? h - 85 : h - 125}
            fill={template.layoutVariant === 2 ? '#FFFFFF' : mutedFg}
            fontSize="19"
            fontWeight="600"
            fontFamily="system-ui, sans-serif"
          >
            {companyEmail} · {companyWebsite}
          </text>
          <text
            x={template.layoutVariant === 1 ? 290 : 88}
            y={template.layoutVariant === 2 ? h - 55 : h - 92}
            fill={template.layoutVariant === 2 ? '#F1F5F9' : mutedFg}
            fontSize="16"
            fontFamily="system-ui, sans-serif"
          >
            {serviceLines[0] || 'Advisory & Client Solutions'}
          </text>
        </g>
      )}

      {/* ================================================================= */}
      {/* 6. BROCHURES (Tri-Fold, Bi-Fold, Z-Fold, Gate-Fold, Service Sheet) */}
      {/* ================================================================= */}
      {category === 'brochures' && (
        <g>
          {/* Top Brand Bar */}
          <rect x="0" y="0" width={w} height="16" fill={`url(#grad-${uid})`} />

          {/* Panel Layout Framing by Brochure Type */}
          {(brochureType === 'tri-fold' || brochureType === 'z-fold') && (
            <>
              <line x1={w / 3} y1="36" x2={w / 3} y2={h - 36} stroke={cardStroke} strokeDasharray="8 6" strokeWidth="2" />
              <line x1={(w * 2) / 3} y1="36" x2={(w * 2) / 3} y2={h - 36} stroke={cardStroke} strokeDasharray="8 6" strokeWidth="2" />
              {[0, 1, 2].map((panel) => {
                const px = panel * (w / 3) + 28;
                const pw = w / 3 - 56;
                const isHighlight = (brochureType === 'tri-fold' && panel === 2) || (brochureType === 'z-fold' && panel === 0);
                return (
                  <g key={panel}>
                    <rect
                      x={px}
                      y="48"
                      width={pw}
                      height={h - 96}
                      rx="18"
                      fill={isHighlight ? `url(#grad-${uid})` : cardBg}
                      fillOpacity={isHighlight ? 0.92 : 1}
                      stroke={cardStroke}
                      strokeWidth="1.5"
                    />
                    <text
                      x={px + 24}
                      y="100"
                      fill={isHighlight ? '#FFFFFF' : accent2}
                      fontSize="14"
                      fontWeight="800"
                      letterSpacing="2"
                      fontFamily="system-ui, sans-serif"
                    >
                      {brochureType === 'z-fold' ? `STEP 0${panel + 1}` : panel === 0 ? 'ABOUT US' : panel === 1 ? 'SERVICES' : 'COVER PANEL'}
                    </text>

                    {panel === (brochureType === 'z-fold' ? 0 : 2) ? (
                      <>
                        {wrapText(safeTitle, 14, 3).map((ln, idx) => (
                          <text key={idx} x={px + 24} y={170 + idx * 42} fill="#FFFFFF" fontSize="34" fontWeight="900" fontFamily="system-ui, sans-serif">
                            {ln}
                          </text>
                        ))}
                        {safeSub && (
                          <text x={px + 24} y={335} fill="#F1F5F9" fontSize="17" fontWeight="600" fontFamily="system-ui, sans-serif">
                            {safeSub.slice(0, 28)}
                          </text>
                        )}
                        <rect x={px + 24} y={h - 140} width={pw - 48} height="48" rx="12" fill="rgba(0,0,0,0.28)" />
                        <text x={px + pw / 2} y={h - 110} textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="700" fontFamily="system-ui, sans-serif">
                          {companyWebsite.slice(0, 26)}
                        </text>
                      </>
                    ) : (
                      <>
                        <rect x={px + 24} y="135" width={pw - 48} height="110" rx="12" fill={accent1} opacity="0.22" />
                        <text x={px + 24} y="290" fill={fg} fontSize="22" fontWeight="800" fontFamily="system-ui, sans-serif">
                          {panel === 0 ? safeTitle.slice(0, 20) : 'Core Deliverables'}
                        </text>
                        {(serviceLines.length > 0 ? serviceLines : ['Tailored strategy & implementation']).map((ln, idx) => (
                          <text key={idx} x={px + 24} y={330 + idx * 28} fill={mutedFg} fontSize="15" fontFamily="system-ui, sans-serif">
                            • {ln.slice(0, 28)}
                          </text>
                        ))}
                        <rect x={px + 24} y={h - 135} width={pw - 48} height="2" fill={cardStroke} />
                        <text x={px + 24} y={h - 95} fill={mutedFg} fontSize="14" fontFamily="system-ui, sans-serif">
                          {companyEmail}
                        </text>
                      </>
                    )}
                  </g>
                );
              })}
            </>
          )}

          {brochureType === 'bi-fold' && (
            <>
              <line x1={w / 2} y1="36" x2={w / 2} y2={h - 36} stroke={cardStroke} strokeDasharray="8 6" strokeWidth="2" />
              <rect x="36" y="48" width={w / 2 - 64} height={h - 96} rx="20" fill={cardBg} stroke={cardStroke} strokeWidth="1.5" />
              <rect x={w / 2 + 28} y="48" width={w / 2 - 64} height={h - 96} rx="20" fill={`url(#grad-${uid})`} fillOpacity="0.9" />

              <text x="68" y="110" fill={accent2} fontSize="15" fontWeight="800" letterSpacing="2" fontFamily="system-ui, sans-serif">
                SERVICES & SOLUTIONS
              </text>
              <text x="68" y="160" fill={fg} fontSize="28" fontWeight="800" fontFamily="system-ui, sans-serif">
                Why Choose {safeTitle.slice(0, 14)}
              </text>
              {serviceLines.map((ln, idx) => (
                <text key={idx} x="68" y={220 + idx * 34} fill={mutedFg} fontSize="17" fontFamily="system-ui, sans-serif">
                  ✓ {ln.slice(0, 34)}
                </text>
              ))}
              <rect x="68" y={h - 165} width={w / 2 - 128} height="80" rx="14" fill={accent1} opacity="0.16" />
              <text x="90" y={h - 120} fill={fg} fontSize="16" fontWeight="700" fontFamily="system-ui, sans-serif">
                Contact: {companyEmail}
              </text>

              {wrapText(safeTitle, 16, 3).map((ln, idx) => (
                <text key={idx} x={w / 2 + 64} y={200 + idx * 50} fill="#FFFFFF" fontSize="42" fontWeight="900" fontFamily="system-ui, sans-serif">
                  {ln}
                </text>
              ))}
              {safeSub && (
                <text x={w / 2 + 64} y={390} fill="#F1F5F9" fontSize="20" fontWeight="600" fontFamily="system-ui, sans-serif">
                  {safeSub.slice(0, 32)}
                </text>
              )}
              <text x={w / 2 + 64} y={h - 95} fill="#FFFFFF" fontSize="16" fontWeight="700" fontFamily="system-ui, sans-serif">
                {companyWebsite}
              </text>
            </>
          )}

          {brochureType === 'gate-fold' && (
            <>
              <line x1={w * 0.25} y1="36" x2={w * 0.25} y2={h - 36} stroke={cardStroke} strokeDasharray="8 6" strokeWidth="2" />
              <line x1={w * 0.75} y1="36" x2={w * 0.75} y2={h - 36} stroke={cardStroke} strokeDasharray="8 6" strokeWidth="2" />
              <rect x="28" y="48" width={w * 0.25 - 48} height={h - 96} rx="18" fill={cardBg} stroke={cardStroke} />
              <rect x={w * 0.25 + 16} y="48" width={w * 0.5 - 32} height={h - 96} rx="20" fill={`url(#grad-${uid})`} fillOpacity="0.92" />
              <rect x={w * 0.75 + 20} y="48" width={w * 0.25 - 48} height={h - 96} rx="18" fill={cardBg} stroke={cardStroke} />

              <text x="48" y="110" fill={accent1} fontSize="14" fontWeight="800" fontFamily="system-ui, sans-serif">LEFT WING</text>
              <text x="48" y="155" fill={fg} fontSize="18" fontWeight="700" fontFamily="system-ui, sans-serif">Highlights</text>
              <text x="48" y="200" fill={mutedFg} fontSize="14" fontFamily="system-ui, sans-serif">{(serviceLines[0] || '').slice(0, 22)}</text>

              {wrapText(safeTitle, 18, 3).map((ln, idx) => (
                <text key={idx} x={w / 2} y={210 + idx * 52} textAnchor="middle" fill="#FFFFFF" fontSize="44" fontWeight="900" fontFamily="system-ui, sans-serif">
                  {ln}
                </text>
              ))}
              {safeSub && (
                <text x={w / 2} y={405} textAnchor="middle" fill="#F1F5F9" fontSize="20" fontWeight="600" fontFamily="system-ui, sans-serif">
                  {safeSub.slice(0, 36)}
                </text>
              )}

              <text x={w * 0.75 + 40} y="110" fill={accent2} fontSize="14" fontWeight="800" fontFamily="system-ui, sans-serif">RIGHT WING</text>
              <text x={w * 0.75 + 40} y="155" fill={fg} fontSize="18" fontWeight="700" fontFamily="system-ui, sans-serif">Connect</text>
              <text x={w * 0.75 + 40} y="200" fill={mutedFg} fontSize="14" fontFamily="system-ui, sans-serif">{companyEmail.slice(0, 22)}</text>
            </>
          )}

          {brochureType === 'service-sheet' && (
            <>
              <rect x="44" y="44" width={w - 88} height="185" rx="22" fill={`url(#grad-${uid})`} />
              <text x="80" y="128" fill="#FFFFFF" fontSize="44" fontWeight="900" fontFamily="system-ui, sans-serif">
                {safeTitle.slice(0, 26)}
              </text>
              {safeSub && (
                <text x="80" y="176" fill="#F1F5F9" fontSize="21" fontWeight="600" fontFamily="system-ui, sans-serif">
                  {safeSub.slice(0, 48)}
                </text>
              )}
              {[0, 1, 2].map((col) => (
                <g key={col} transform={`translate(${44 + col * ((w - 128) / 3 + 20)}, 260)`}>
                  <rect width={(w - 128) / 3} height={h - 320} rx="18" fill={cardBg} stroke={cardStroke} strokeWidth="2" />
                  <text x="24" y="54" fill={accent2} fontSize="15" fontWeight="800" fontFamily="system-ui, sans-serif">
                    PACKAGE 0{col + 1}
                  </text>
                  <text x="24" y="96" fill={fg} fontSize="24" fontWeight="800" fontFamily="system-ui, sans-serif">
                    {col === 0 ? 'Starter' : col === 1 ? 'Growth' : 'Enterprise'}
                  </text>
                  <text x="24" y="140" fill={mutedFg} fontSize="15" fontFamily="system-ui, sans-serif">
                    {(serviceLines[col] || serviceLines[0] || 'Full consultation & support').slice(0, 26)}
                  </text>
                </g>
              ))}
            </>
          )}
        </g>
      )}
    </svg>
  );
};

export const DesignTemplatesStudio: React.FC = () => {
  const {
    businessInfo,
    brochureData,
    setBrochureData,
    addToast,
    incrementStat,
    addHistoryItem,
    addGeneratedImage,
    setActiveTab,
    setActiveSettingsSection,
    requestedImageCategory,
    setRequestedImageCategory,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<ImageDesignCategory>('logo');
  const [selectedBrochureType, setSelectedBrochureType] = useState<BrochureTypeId | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('logo-1');
  const [hasLaunchedBrochureFormat, setHasLaunchedBrochureFormat] = useState(false);

  // Structured user input fields below templates
  const [mainTitle, setMainTitle] = useState(businessInfo.companyName || 'AgentReach Studio');
  const [bottomSubtitle, setBottomSubtitle] = useState(businessInfo.tagline || '');
  const [authorName, setAuthorName] = useState('Elena Vance');
  const [servicesPrompt, setServicesPrompt] = useState('');
  const [attachedBriefName, setAttachedBriefName] = useState<string | null>(null);

  const [variationSeed, setVariationSeed] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);

  const previewSvgRef = useRef<SVGSVGElement | null>(null);
  const exportMenuRef = useRef<HTMLDivElement | null>(null);

  // Sync if routed from legacy brochure jumper
  useEffect(() => {
    if (requestedImageCategory) {
      setSelectedCategory(requestedImageCategory);
      if (requestedImageCategory === 'brochures') {
        setSelectedBrochureType('tri-fold');
        setSelectedTemplateId('tri-1');
        setHasLaunchedBrochureFormat(true);
      }
      setRequestedImageCategory(null);
    }
  }, [requestedImageCategory, setRequestedImageCategory]);

  // Close export dropdown on outside click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setIsExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const currentTemplates: TemplateSpec[] = useMemo(() => {
    if (selectedCategory === 'brochures') {
      return selectedBrochureType ? BROCHURE_TEMPLATES_BY_TYPE[selectedBrochureType] : [];
    }
    return CATEGORY_TEMPLATES[selectedCategory];
  }, [selectedCategory, selectedBrochureType]);

  const activeTemplate: TemplateSpec = useMemo(() => {
    const found = currentTemplates.find((t) => t.id === selectedTemplateId);
    if (found) return found;
    if (currentTemplates.length > 0) return currentTemplates[0];
    return BROCHURE_TEMPLATES_BY_TYPE['tri-fold'][0];
  }, [currentTemplates, selectedTemplateId]);

  const handleSelectCategory = (cat: ImageDesignCategory) => {
    setSelectedCategory(cat);
    if (cat === 'brochures') {
      // First show the list of brochure types before drilling into 5 templates
      setSelectedBrochureType(null);
      setHasLaunchedBrochureFormat(false);
    } else {
      const first = CATEGORY_TEMPLATES[cat][0];
      setSelectedTemplateId(first.id);
    }
  };

  const handleSelectBrochureType = (typeId: BrochureTypeId) => {
    setSelectedBrochureType(typeId);
    const first = BROCHURE_TEMPLATES_BY_TYPE[typeId][0];
    setSelectedTemplateId(first.id);
    setHasLaunchedBrochureFormat(false);
  };

  const handleRegenerate = async () => {
    setIsGenerating(true);
    setVariationSeed((v) => v + 1);
    const activeCatLabel = CATEGORY_ITEMS.find((c) => c.id === selectedCategory)?.label || selectedCategory;
    const effectivePrompt =
      servicesPrompt.trim() ||
      `${activeCatLabel} design titled "${mainTitle}"${bottomSubtitle ? ` — ${bottomSubtitle}` : ''}`;

    try {
      if (selectedCategory === 'brochures') {
        const res = await fetch('/api/generate-brochure', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: effectivePrompt,
            template: selectedBrochureType || 'tri-fold',
            businessInfo: { ...businessInfo, companyName: mainTitle || businessInfo.companyName },
            colors: businessInfo.brandColors,
          }),
        });
        const data = await res.json();
        if (data && data.headline) {
          setBrochureData(data);
        }
      } else {
        const res = await fetch('/api/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: effectivePrompt,
            style: activeCatLabel,
            aspectRatio: selectedCategory === 'logo' ? '1:1' : '16:9',
            businessInfo,
          }),
        });
        const data = await res.json();
        if (data?.images?.[0]?.url) {
          addGeneratedImage(data.images[0]);
        }
      }
      incrementStat('assetsGenerated', 1);
      addHistoryItem({
        type: selectedCategory === 'brochures' ? 'brochure' : 'image',
        title: `Generated ${activeCatLabel}: ${mainTitle || activeTemplate.name}`,
        description: `Template: ${activeTemplate.name}${bottomSubtitle ? ` · ${bottomSubtitle}` : ''}`,
      });
      addToast('Preview Updated', `Refreshed ${activeTemplate.name} design variation`, 'success');
    } catch {
      addToast('Preview Updated', `Refreshed ${activeTemplate.name} design variation`, 'info');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExport = async (format: 'png' | 'jpg' | 'pdf') => {
    setIsExportMenuOpen(false);
    const svg = previewSvgRef.current;
    if (!svg) {
      addToast('Preview Not Ready', 'Select a template to preview before exporting.', 'warning');
      return;
    }

    const baseName = `${(mainTitle || 'reach-design').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${activeTemplate.id}`;
    const dims =
      selectedCategory === 'logo'
        ? { w: 1200, h: 1200 }
        : selectedCategory === 'ad-banner'
        ? { w: 1600, h: 832 }
        : selectedCategory === 'business-cards'
        ? { w: 1440, h: 832 }
        : selectedCategory === 'book-cover'
        ? { w: 1024, h: 1440 }
        : selectedCategory === 'flyers'
        ? { w: 1088, h: 1440 }
        : { w: 1680, h: 1120 };

    try {
      if (format === 'png') {
        await exportSvgAsPng(svg, baseName, dims.w, dims.h);
      } else if (format === 'jpg') {
        await exportSvgAsJpg(svg, baseName, dims.w, dims.h);
      } else {
        await exportSvgAsPdf(svg, baseName, dims.w, dims.h);
      }
      addToast('Export Complete', `Downloaded ${baseName}.${format}`, 'success');
    } catch (err) {
      console.warn('Export failed:', err);
      addToast('Export Failed', 'Could not render export file. Try again.', 'error');
    }
  };

  const showPreviewAndInputs =
    selectedCategory !== 'brochures' || (selectedBrochureType !== null && hasLaunchedBrochureFormat);

  const isBookCover = selectedCategory === 'book-cover';
  const showShortTwoFieldsOnly = selectedCategory === 'logo' || selectedCategory === 'ad-banner';

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* ================================================================= */}
      {/* 1. DESIGN CATEGORY PICKER (Logo, Ad Banner, Flyers, Book Cover, Business Cards, Brochures) */}
      {/* ================================================================= */}
      <section className="p-5 sm:p-6 rounded-3xl glass-panel border border-white/10 bg-[#0E0E1C]/95 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-pink-400" />
              <span>Images, Brand Identity &amp; Print Templates</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Choose a format below to explore ready-made templates and customize your preview.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveSettingsSection('create-image');
              setActiveTab('settings');
            }}
            className="text-xs text-pink-300 hover:text-white font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Image &amp; Print Settings</span>
          </button>
        </div>

        {/* 6 Categories */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {CATEGORY_ITEMS.map((cat) => {
            const Icon = cat.icon;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col gap-1.5 ${
                  active
                    ? 'bg-gradient-to-br from-pink-500/20 to-indigo-600/20 border-pink-400 text-white shadow-lg shadow-pink-500/15'
                    : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07] hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Icon className={`w-4 h-4 ${active ? 'text-pink-300' : 'text-slate-400'}`} />
                  {active && <Check className="w-3.5 h-3.5 text-pink-400" />}
                </div>
                <div className="text-xs font-bold text-white">{cat.label}</div>
                <div className="text-[11px] text-slate-400 line-clamp-1">{cat.description}</div>
              </button>
            );
          })}
        </div>

        {/* ================================================================= */}
        {/* 2. BROCHURES STEP 1: LIST OF BROCHURE TYPES */}
        {/* ================================================================= */}
        {selectedCategory === 'brochures' && (
          <div className="pt-3 border-t border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                Step 1 · Select Brochure Type
              </span>
              {selectedBrochureType && (
                <span className="text-xs text-slate-400">
                  Selected: <strong className="text-white">{BROCHURE_TYPES.find((b) => b.id === selectedBrochureType)?.label}</strong>
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {BROCHURE_TYPES.map((bt) => {
                const isSelected = selectedBrochureType === bt.id;
                return (
                  <button
                    key={bt.id}
                    type="button"
                    onClick={() => handleSelectBrochureType(bt.id)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-500/20 border-emerald-400 text-white shadow-md shadow-emerald-500/15'
                        : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">{bt.label}</span>
                      <span className="text-[10px] font-semibold text-emerald-300">{bt.panels}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{bt.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* 3. 5 TEMPLATE CARDS FOR THE CHOSEN CATEGORY OR CHOSEN BROCHURE TYPE */}
        {/* ================================================================= */}
        {(selectedCategory !== 'brochures' || selectedBrochureType !== null) && (
          <div className="pt-3 border-t border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                {selectedCategory === 'brochures'
                  ? `Step 2 · Choose a ${BROCHURE_TYPES.find((b) => b.id === selectedBrochureType)?.label} Template (Click to Launch)`
                  : `Choose a ${CATEGORY_ITEMS.find((c) => c.id === selectedCategory)?.label} Template (5 Formats)`}
              </span>
              <span className="text-[11px] text-slate-400">Click any choice to preview &amp; customize</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {currentTemplates.map((tmpl) => {
                const isSelected =
                  activeTemplate.id === tmpl.id &&
                  (selectedCategory !== 'brochures' || hasLaunchedBrochureFormat);

                return (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => {
                      setSelectedTemplateId(tmpl.id);
                      if (selectedCategory === 'brochures') {
                        setHasLaunchedBrochureFormat(true);
                      }
                    }}
                    className={`group rounded-2xl border p-2.5 text-left transition-all cursor-pointer flex flex-col gap-2.5 ${
                      isSelected
                        ? 'bg-white/10 border-pink-400 ring-1 ring-pink-400/50 shadow-lg'
                        : 'bg-black/40 border-white/10 hover:bg-white/[0.06] hover:border-white/25'
                    }`}
                  >
                    <div className="w-full h-28 rounded-xl overflow-hidden bg-[#080812] border border-white/5 flex items-center justify-center p-1">
                      <ArtworkSvg
                        category={selectedCategory}
                        brochureType={selectedBrochureType || 'tri-fold'}
                        template={tmpl}
                        title={mainTitle}
                        subtitle={bottomSubtitle}
                        author={authorName}
                        servicesText={servicesPrompt}
                        companyEmail={businessInfo.contactInfo?.email || 'hello@brand.com'}
                        companyWebsite={businessInfo.contactInfo?.website || 'brand.com'}
                        variationSeed={variationSeed}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white truncate group-hover:text-pink-300 transition-colors">
                        {tmpl.name}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">{tmpl.subtitle}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* ================================================================= */}
      {/* 4. CUSTOMIZATION INPUT BOXES + LIVE PREVIEW + EXPORT DROPDOWN */}
      {/* ================================================================= */}
      {showPreviewAndInputs && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Structured Typography Inputs (4 cols) */}
          <div className="lg:col-span-4 p-5 rounded-3xl glass-panel border border-white/10 bg-[#0E0E1C]/95 space-y-4">
            <div>
              <h3 className="text-sm font-extrabold text-white">Template Text &amp; Details</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {showShortTwoFieldsOnly
                  ? 'Enter your main title and optional bottom highlight.'
                  : isBookCover
                  ? 'Customize your book title, highlight, and author name.'
                  : 'Update headline, subtitle, and brochure/flyer details.'}
              </p>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-200">
                  {selectedCategory === 'logo'
                    ? 'Main Logo Title Name'
                    : selectedCategory === 'ad-banner'
                    ? 'Main Banner Title Name'
                    : isBookCover
                    ? 'Book Cover Title'
                    : 'Main Title / Headline'}
                </label>
                <input
                  type="text"
                  value={mainTitle}
                  onChange={(e) => setMainTitle(e.target.value)}
                  placeholder="Enter main title name..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-pink-400"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-slate-200">
                  Bottom Subtitle or Highlight <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={bottomSubtitle}
                  onChange={(e) => setBottomSubtitle(e.target.value)}
                  placeholder="Optional tagline, offer, or highlight..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-pink-400"
                />
              </div>

              {isBookCover && (
                <div className="space-y-1.5">
                  <label className="block font-bold text-slate-200">Author Name</label>
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Enter author full name..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-pink-400"
                  />
                </div>
              )}

              {selectedCategory === 'brochures' && brochureData?.keyFeatures?.length > 0 && (
                <div className="pt-2 border-t border-white/10 space-y-1.5">
                  <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider">
                    Loaded Brand Context
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {brochureData.keyFeatures.slice(0, 3).map((f) => f.title).join(' · ')}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Live High-Res Preview + Regenerate + Export Dropdown (8 cols) */}
          <div className="lg:col-span-8 p-5 sm:p-6 rounded-3xl glass-panel border border-white/10 bg-[#0A0A14]/95 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-extrabold text-white">{activeTemplate.name}</h3>
                <p className="text-xs text-slate-400">{activeTemplate.subtitle}</p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleRegenerate}
                  disabled={isGenerating}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-100 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                  <span>{isGenerating ? 'Regenerating...' : 'Regenerate'}</span>
                </button>

                {/* Export Dropdown Menu: Download as PNG, JPG, PDF */}
                <div className="relative" ref={exportMenuRef}>
                  <button
                    type="button"
                    onClick={() => setIsExportMenuOpen((open) => !open)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 via-rose-500 to-indigo-600 hover:brightness-110 text-white text-xs font-bold shadow-lg shadow-pink-500/20 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>

                  {isExportMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-[#141428] border border-white/15 shadow-2xl py-1.5 z-30">
                      <button
                        type="button"
                        onClick={() => handleExport('png')}
                        className="w-full px-4 py-2.5 text-left text-xs font-semibold text-slate-200 hover:bg-white/10 hover:text-white flex items-center justify-between cursor-pointer"
                      >
                        <span>Download as PNG</span>
                        <span className="text-[10px] text-slate-400 font-mono">.png</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExport('jpg')}
                        className="w-full px-4 py-2.5 text-left text-xs font-semibold text-slate-200 hover:bg-white/10 hover:text-white flex items-center justify-between cursor-pointer"
                      >
                        <span>Download as JPG</span>
                        <span className="text-[10px] text-slate-400 font-mono">.jpg</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExport('pdf')}
                        className="w-full px-4 py-2.5 text-left text-xs font-semibold text-slate-200 hover:bg-white/10 hover:text-white flex items-center justify-between cursor-pointer"
                      >
                        <span>Download as PDF</span>
                        <span className="text-[10px] text-slate-400 font-mono">.pdf</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Live Preview Stage */}
            <div className="w-full rounded-2xl bg-[#05050B] border border-white/10 p-4 sm:p-6 flex items-center justify-center min-h-[360px] max-h-[540px]">
              <div className="w-full h-full max-h-[480px] flex items-center justify-center">
                <ArtworkSvg
                  svgRef={previewSvgRef}
                  category={selectedCategory}
                  brochureType={selectedBrochureType || 'tri-fold'}
                  template={activeTemplate}
                  title={mainTitle}
                  subtitle={bottomSubtitle}
                  author={authorName}
                  servicesText={servicesPrompt}
                  companyEmail={businessInfo.contactInfo?.email || 'hello@agentreach.ai'}
                  companyWebsite={businessInfo.contactInfo?.website || 'agentreach.ai'}
                  variationSeed={variationSeed}
                  className="max-w-full max-h-[460px] w-auto h-auto rounded-xl shadow-2xl"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* 5. BOTTOM MESSAGE BOX (Instruction Prompts & Pasted Services Content) */}
      {/* ================================================================= */}
      <section className="p-5 sm:p-6 rounded-3xl glass-panel border border-white/10 bg-gradient-to-br from-[#121225]/95 via-[#0F0F22]/95 to-[#0A0A16]/98 shadow-2xl">
        <div className="max-w-4xl mx-auto space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-white">
              Design Instruction &amp; Services Content Box
            </span>
            {attachedBriefName && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-pink-500/20 text-pink-200 text-xs">
                <Paperclip className="w-3 h-3" />
                <span className="truncate max-w-[160px]">{attachedBriefName}</span>
                <button
                  type="button"
                  onClick={() => setAttachedBriefName(null)}
                  className="hover:text-white cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

          <div className="relative">
            <textarea
              rows={3}
              value={servicesPrompt}
              onChange={(e) => setServicesPrompt(e.target.value)}
              placeholder="Paste instruction prompts, service offerings, or product copy to apply directly into your selected design..."
              className="w-full p-4 pr-36 rounded-2xl bg-white/[0.06] border border-white/15 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-500/25 resize-y"
            />
            <div className="absolute right-3 bottom-3 flex items-center gap-2">
              <label
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                title="Attach product/service brief"
              >
                <Paperclip className="w-4 h-4" />
                <input
                  type="file"
                  accept=".txt,.md,.csv,.pdf,.doc,.docx"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setAttachedBriefName(f.name);
                    if (f.type.startsWith('text/') || /\.(txt|md|csv)$/i.test(f.name)) {
                      const reader = new FileReader();
                      reader.onload = () => {
                        const text = String(reader.result || '').trim();
                        if (text) setServicesPrompt((prev) => (prev ? `${prev}\n${text}` : text));
                      };
                      reader.readAsText(f);
                    }
                    addToast('Document Attached', `Loaded ${f.name} into design brief`, 'info');
                  }}
                />
              </label>

              <button
                type="button"
                onClick={handleRegenerate}
                disabled={isGenerating}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 via-rose-500 to-indigo-600 text-white text-xs font-bold shadow-md shadow-pink-500/25 hover:brightness-110 transition-all cursor-pointer disabled:opacity-50"
              >
                {isGenerating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>Generate</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
