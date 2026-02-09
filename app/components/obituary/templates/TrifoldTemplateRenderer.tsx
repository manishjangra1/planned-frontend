/**
 * Trifold Template Renderer
 * Following SOLID principles:
 * - Open/Closed: Open for extension (new templates), closed for modification
 * - Dependency Inversion: Depends on abstractions (template config), not concrete implementations
 */

'use client';

import React from 'react';
import Image from 'next/image';
import QRCode from 'react-qr-code';
import { TrifoldTemplateType, TRIFOLD_TEMPLATES, TrifoldTemplateConfig } from './trifoldTemplates';
import { urlService } from '@/app/utils/urlService';
import {
  ClassicLayout,
  ElegantLayout,
  ModernLayout,
  TraditionalLayout,
  MinimalistLayout,
  FloralLayout,
  PatternLayout,
  RedLayout,
  PinkLayout,
  LightGoldLayout
} from './layouts';
import { CustomTemplateData } from '@/app/components/admin/TemplateBuilder/types';
import CustomTemplateRenderer from './CustomTemplateRenderer';

const sanitizeHex = (hex: string): string => {
  if (!hex) return '000000';
  let cleaned = hex.trim().replace('#', '');
  if (cleaned.length === 3) {
    cleaned = cleaned.split('').map((char) => `${char}${char}`).join('');
  }
  if (cleaned.length !== 6) {
    return '000000';
  }
  return cleaned.toUpperCase();
};

const toHex = (value: number): string => value.toString(16).padStart(2, '0');

const adjustColorChannel = (channel: number, amount: number, lighten: boolean): number => {
  const ratio = Math.max(0, Math.min(1, amount));
  if (lighten) {
    return Math.min(255, Math.round(channel + (255 - channel) * ratio));
  }
  return Math.max(0, Math.round(channel * (1 - ratio)));
};

const adjustHexColor = (hex: string, amount: number, lighten: boolean): string => {
  const sanitized = sanitizeHex(hex);
  const r = parseInt(sanitized.slice(0, 2), 16);
  const g = parseInt(sanitized.slice(2, 4), 16);
  const b = parseInt(sanitized.slice(4, 6), 16);

  const newR = adjustColorChannel(Number.isNaN(r) ? 0 : r, amount, lighten);
  const newG = adjustColorChannel(Number.isNaN(g) ? 0 : g, amount, lighten);
  const newB = adjustColorChannel(Number.isNaN(b) ? 0 : b, amount, lighten);

  return `#${toHex(newR)}${toHex(newG)}${toHex(newB)}`;
};

const lightenColor = (hex: string, amount = 0.1): string => adjustHexColor(hex, amount, true);

const darkenColor = (hex: string, amount = 0.1): string => adjustHexColor(hex, amount, false);

// Generate pattern background SVG data URL
export const getPatternBackground = (patternType: 'floral' | 'geometric' | 'ornamental', style: string): string => {
  const patterns: Record<string, string> = {
    'floral-roses': `data:image/svg+xml,${encodeURIComponent(`
      <svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="roses" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
            <circle cx="20" cy="20" r="8" fill="rgba(200,92,142,0.15)"/>
            <circle cx="50" cy="30" r="6" fill="rgba(184,134,11,0.15)"/>
            <circle cx="80" cy="20" r="7" fill="rgba(255,182,193,0.15)"/>
            <path d="M 20 20 Q 30 10 40 20 Q 30 30 20 20" fill="rgba(200,92,142,0.1)"/>
            <path d="M 50 30 Q 60 20 70 30 Q 60 40 50 30" fill="rgba(184,134,11,0.1)"/>
          </pattern>
        </defs>
        <rect width="100" height="100" fill="url(#roses)"/>
      </svg>
    `)}`,
    'floral-vines': `data:image/svg+xml,${encodeURIComponent(`
      <svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="vines" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
            <path d="M 10 50 Q 30 30 50 50 T 90 50" stroke="rgba(107,142,107,0.2)" stroke-width="2" fill="none"/>
            <circle cx="30" cy="40" r="3" fill="rgba(107,142,107,0.25)"/>
            <circle cx="70" cy="60" r="3" fill="rgba(107,142,107,0.25)"/>
            <path d="M 20 50 Q 25 45 30 50" stroke="rgba(144,238,144,0.2)" stroke-width="1.5" fill="none"/>
          </pattern>
        </defs>
        <rect width="100" height="100" fill="url(#vines)"/>
      </svg>
    `)}`,
    'geometric-circles': `data:image/svg+xml,${encodeURIComponent(`
      <svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="circles" x="0" y="0" width="50" height="50" patternUnits="userSpaceOnUse">
            <circle cx="25" cy="25" r="15" fill="none" stroke="rgba(44,62,80,0.15)" stroke-width="2"/>
            <circle cx="25" cy="25" r="8" fill="rgba(52,73,94,0.1)"/>
          </pattern>
        </defs>
        <rect width="100" height="100" fill="url(#circles)"/>
      </svg>
    `)}`,
    'geometric-diamonds': `data:image/svg+xml,${encodeURIComponent(`
      <svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="diamonds" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 40 20 L 20 40 L 0 20 Z" fill="none" stroke="rgba(26,26,46,0.15)" stroke-width="1.5"/>
            <circle cx="20" cy="20" r="3" fill="rgba(123,104,238,0.15)"/>
          </pattern>
        </defs>
        <rect width="100" height="100" fill="url(#diamonds)"/>
      </svg>
    `)}`,
    'ornamental-scrolls': `data:image/svg+xml,${encodeURIComponent(`
      <svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="scrolls" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M 20 40 Q 10 30 20 20 Q 30 10 40 20" stroke="rgba(139,69,19,0.2)" stroke-width="2" fill="none"/>
            <path d="M 60 40 Q 50 30 60 20 Q 70 10 80 20" stroke="rgba(101,67,33,0.2)" stroke-width="2" fill="none"/>
            <circle cx="30" cy="30" r="2" fill="rgba(210,105,30,0.25)"/>
            <circle cx="70" cy="30" r="2" fill="rgba(210,105,30,0.25)"/>
          </pattern>
        </defs>
        <rect width="100" height="100" fill="url(#scrolls)"/>
      </svg>
    `)}`,
    'ornamental-leaves': `data:image/svg+xml,${encodeURIComponent(`
      <svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="leaves" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 30 10 Q 20 20 30 30 Q 40 20 30 10" fill="rgba(85,107,47,0.15)"/>
            <path d="M 30 30 Q 25 35 30 40 Q 35 35 30 30" fill="rgba(107,142,35,0.15)"/>
            <circle cx="30" cy="25" r="2" fill="rgba(154,205,50,0.2)"/>
          </pattern>
        </defs>
        <rect width="100" height="100" fill="url(#leaves)"/>
      </svg>
    `)}`,
  };

  const key = `${patternType}-${style}`;
  return patterns[key] || '';
};

const createThemedColors = (scheme?: {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
}) => {
  const fallback = {
    primary: '#3E2723',
    secondary: '#654321',
    accent: '#D2691E',
    background: '#FAF0E6',
    text: '#3E2723',
  };

  const colors = {
    primary: scheme?.primary || fallback.primary,
    secondary: scheme?.secondary || fallback.secondary,
    accent: scheme?.accent || fallback.accent,
    background: scheme?.background || fallback.background,
    text: scheme?.text || fallback.text,
  };

  return {
    cream: lightenColor(colors.background, 0.05),
    creamLight: lightenColor(colors.background, 0.1),
    creamOffWhite: lightenColor(colors.background, 0.18),
    brownDark: colors.primary,
    brownMedium: colors.secondary,
    brownLight: lightenColor(colors.secondary, 0.18),
    brownAccent: colors.accent,
    textDark: colors.text,
    textMedium: lightenColor(colors.text, 0.35),
  };
};

const TRIFOLD_GLOBAL_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Open+Sans:wght@300;400;600&display=swap');

  .print-container {
    width: 100%;
    height: 100%;
    margin: 0 auto;
    box-sizing: border-box;
    position: relative;
    overflow: visible;
  }

  .trifold-responsive {
    width: 100%;
    max-width: 11in;
    aspect-ratio: 11 / 8.5;
    margin: 0 auto 2rem;
    box-sizing: border-box;
    position: relative;
  }

  .trifold-outside-panel,
  .trifold-inside-panel {
    width: 100%;
    height: 100%;
    overflow: hidden;
  }

  .trifold-grid {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    height: 100%;
    width: 100%;
  }

  .trifold-panel {
    height: 100%;
    min-height: 100%;
  }

  @media (max-width: 767px) {
    .trifold-responsive {
      width: 100% !important;
      max-width: 100vw !important;
      aspect-ratio: auto;
      height: auto !important;
      margin: 0 !important;
      padding: 0 !important;
    }

    .trifold-panel {
      height: auto !important;
      min-height: 60vh !important;
      margin-bottom: 1rem !important;
    }

    .trifold-grid {
      display: block !important;
    }
  }

  @media (min-width: 768px) and (max-width: 1023px) {
    .trifold-responsive {
      width: 90% !important;
      max-width: 800px !important;
      aspect-ratio: auto;
      height: auto !important;
    }

    .trifold-panel {
      height: auto !important;
      min-height: 50vh !important;
      margin-bottom: 1.5rem !important;
    }

    .trifold-grid {
      display: block !important;
    }
  }

  @media (min-width: 1024px) {
    .trifold-responsive {
      width: 1098px !important;
      height: 850px !important;
      min-width: 1098px !important;
      min-height: 850px !important;
      overflow: hidden !important;
    }

    .trifold-panel {
      height: 850px !important;
      min-height: 850px !important;
      overflow: hidden !important;
    }

    .trifold-grid {
      display: grid !important;
      grid-template-columns: 366px 366px 366px !important;
      height: 850px !important;
      width: 1098px !important;
    }
  }

  @media print {
    @page {
      size: 11in 8.5in landscape;
      margin: 0;
    }

    body {
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .no-print {
      display: none !important;
    }

    .print-container,
    .trifold-outside-panel,
    .trifold-inside-panel {
      width: 11in !important;
      height: 8.5in !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow: hidden !important;
      page-break-inside: avoid !important;
      break-inside: avoid !important;
      transform: none !important;
    }

    .trifold-grid,
    .trifold-panel,
    h1,
    h2,
    h3,
    h4,
    h5,
    h6,
    p,
    img {
      page-break-inside: avoid !important;
      break-inside: avoid !important;
    }
  }
`;

export const TrifoldGlobalStyles = React.memo(() => (
  <style jsx global>{TRIFOLD_GLOBAL_STYLES}</style>
));

interface TrifoldContent {
  page1: {
    section1: {
      // Back Cover (Outside Left Panel) - Final Resting Place & Reception
      intermentTitle?: string;
      intermentLocationName?: string;
      intermentAddress?: string;
      receptionDetails?: string;
      finalMessage?: string;
    };
    section2: {
      // Order of Service (Inside Left Panel) & Family Info
      heading: string;
      date: string;
      visitation: string;
      service: string;
      location: string;
      eventList: { label: string; description: string }[];
      pallbearers?: string[];
      survivedBy?: string;
      precededBy?: string;
      acknowledgement: string;
    };
    section3: {
      // Front Cover (Outside Right Panel)
      name: string;
      bibleVerse?: string;
      bibleVerseReference?: string;
      bgImg?: string;
      DOB: string;
      DOD: string;
    };
  };
  page2: {
    section1: {
      // Life Story / Obituary (Inside Center Panel)
      heading: string;
      description: string;
      bgImg1?: string;
      bgImg2?: string;
    };
    section2: {
      // Family Acknowledgments (Inside Right Panel)
      heading: string;
      description: string;
      bgImg?: string;
      bgImg2?: string;  // Optional second photo
    };
    section3: {
      // Poem / Scripture (Outside Center Panel - Back Middle)
      title?: string;
      content?: string;
      author?: string;
    };
  };
}

interface TrifoldTemplateRendererProps {
  template: TrifoldTemplateType | string; // Allow string for custom template IDs
  content: TrifoldContent;
  publicSlug?: string;
  type?: string;
  showPage?: 'outside' | 'inside' | 'both'; // For mobile/tablet navigation
  backgroundColor?: string; // Optional background color override
  customTemplateConfig?: TrifoldTemplateConfig; // Optional custom template config (for backward compatibility)
  customTemplateData?: CustomTemplateData; // Optional raw custom template data (preferred for custom templates)
}

const TrifoldTemplateRenderer: React.FC<TrifoldTemplateRendererProps> = ({
  template,
  content,
  publicSlug,
  type = 'trifold',
  showPage = 'both',
  backgroundColor,
  customTemplateConfig,
  customTemplateData,
}) => {
  console.log('🔵 [RENDERER] TrifoldTemplateRenderer called with:', {
    template,
    type,
    showPage,
    hasContent: !!content,
    publicSlug,
    backgroundColor: backgroundColor,
    backgroundColorType: typeof backgroundColor,
    hasCustomConfig: !!customTemplateConfig,
    hasCustomData: !!customTemplateData
  });

  // If customTemplateData is provided and has valid panels structure, use CustomTemplateRenderer directly
  if (customTemplateData && customTemplateData.panels) {
    console.log('🔵 [RENDERER] Using CustomTemplateRenderer for custom template:', customTemplateData.name);
    return (
      <>
        <TrifoldGlobalStyles />
        <CustomTemplateRenderer
          template={customTemplateData}
          content={content}
          showPage={showPage}
          backgroundColor={backgroundColor}
        />
      </>
    );
  }

  // Use custom template config if provided, otherwise look up in TRIFOLD_TEMPLATES
  const config = customTemplateConfig || (template in TRIFOLD_TEMPLATES ? TRIFOLD_TEMPLATES[template as TrifoldTemplateType] : TRIFOLD_TEMPLATES.classic);
  console.log('🔵 [RENDERER] Template config:', config?.name, config?.id);

  // Override background color if provided
  const finalConfig = backgroundColor ? {
    ...config,
    colorScheme: {
      ...config.colorScheme,
      background: backgroundColor,
    }
  } : config;

  const generateMemorialUrl = () => {
    if (publicSlug && type) {
      return urlService.getObituaryUrl(publicSlug, type);
    }
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://mylifemystory.com';
    return `${baseUrl}/public/obituary/${publicSlug || 'sample-slug'}`;
  };

  const memorialUrl = generateMemorialUrl();

  const templateProps = {
    content,
    config: finalConfig,
    memorialUrl,
    showPage,
    backgroundColor,
  };

  let templateComponent: React.ReactElement;

  // If custom template config is provided, use ClassicLayout with custom config
  // (This is for backward compatibility - customTemplateData is preferred)
  if (customTemplateConfig) {
    console.log('🔵 [RENDERER] Rendering custom template with ClassicLayout (legacy mode)');
    templateComponent = <ClassicLayout {...templateProps} />;
  } else {
    // Render based on template type using new layout components
    console.log('🔵 [RENDERER] Selecting template component for:', template);
    switch (template) {
      case 'classic':
        templateComponent = <ClassicLayout {...templateProps} />;
        break;
      case 'elegant':
        console.log('🔵 [RENDERER] Rendering ElegantLayout');
        templateComponent = <ElegantLayout {...templateProps} />;
        break;
      case 'modern':
        console.log('🔵 [RENDERER] Rendering ModernLayout');
        templateComponent = <ModernLayout {...templateProps} />;
        break;
      case 'traditional':
        templateComponent = <TraditionalLayout {...templateProps} />;
        break;
      case 'minimalist':
        templateComponent = <MinimalistLayout {...templateProps} />;
        break;
      case 'floral':
        templateComponent = <FloralLayout {...templateProps} />;
        break;
      case 'red':
        templateComponent = <RedLayout {...templateProps} />;
        break;
      case 'pink':
        templateComponent = <PinkLayout {...templateProps} />;
        break;
      case 'lavender':
        templateComponent = <ElegantLayout {...templateProps} />;
        break;
      case 'light-gold':
        templateComponent = <LightGoldLayout {...templateProps} />;
        break;
      // Graphics templates with patterns
      case 'floral-roses':
      case 'floral-vines':
      case 'geometric-circles':
      case 'geometric-diamonds':
      case 'ornamental-scrolls':
      case 'ornamental-leaves':
        templateComponent = <PatternLayout {...templateProps} template={template} />;
        break;
      default:
        console.log('🔵 [RENDERER] Using default ClassicLayout for template:', template);
        templateComponent = <ClassicLayout {...templateProps} />;
        break;
    }
  }

  const componentName = templateComponent?.type && typeof templateComponent.type !== 'string' && 'name' in templateComponent.type
    ? (templateComponent.type as { name?: string }).name
    : typeof templateComponent?.type === 'string'
      ? templateComponent.type
      : 'Unknown';
  console.log('🔵 [RENDERER] Returning template component:', componentName);

  // Apply background color to the main container if provided
  const containerStyle = backgroundColor ? { backgroundColor } : {};

  return (
    <>
      <TrifoldGlobalStyles />
      <div style={containerStyle}>
        {templateComponent}
      </div>
    </>
  );
};

// Classic Template Component - Elegant Cream/Brown Design
const ClassicTemplate: React.FC<{
  content: TrifoldContent;
  config: any;
  memorialUrl: string;
  showPage?: 'outside' | 'inside' | 'both';
}> = ({ content, config, memorialUrl, showPage = 'both' }) => {
  const showOutside = showPage === 'both' || showPage === 'outside';
  const showInside = showPage === 'both' || showPage === 'inside';

  const elegantColors = React.useMemo(() => createThemedColors(config?.colorScheme), [config]);
  const headingFont = config?.fonts?.heading || "'Playfair Display', serif";
  const bodyFont = config?.fonts?.body || "'Open Sans', sans-serif";

  return (
    <>
      {/* OUTSIDE PANELS */}
      {showOutside && (
        <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl">
          <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
            {/* Panel 1 - Left (Back Cover) - Final Resting Place & Reception */}
            <div className="trifold-panel" style={{ padding: '0.5in 0.4in', backgroundColor: elegantColors.creamLight, borderRight: '1px solid #E0D5C0' }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  {content.page1.section1.intermentTitle && (
                    <h3 style={{ fontFamily: headingFont, fontSize: '18pt', color: elegantColors.brownDark, marginBottom: '0.2in', textAlign: 'center', fontWeight: '600', letterSpacing: '0.5px' }}>
                      {content.page1.section1.intermentTitle}
                    </h3>
                  )}
                  {content.page1.section1.intermentLocationName && (
                    <p style={{ fontSize: '11pt', lineHeight: '1.6', color: elegantColors.textDark, textAlign: 'center', marginBottom: '0.1in', fontFamily: headingFont, fontWeight: '600' }}>
                      {content.page1.section1.intermentLocationName}
                    </p>
                  )}
                  {content.page1.section1.intermentAddress && (
                    <p style={{ fontSize: '9pt', lineHeight: '1.5', color: elegantColors.textMedium, textAlign: 'center', marginBottom: '0.2in', fontFamily: bodyFont }}>
                      {content.page1.section1.intermentAddress}
                    </p>
                  )}
                  {content.page1.section1.receptionDetails && (
                    <div style={{ backgroundColor: elegantColors.creamOffWhite, padding: '0.15in', borderRadius: '4px', marginBottom: '0.15in', border: `1px solid ${elegantColors.brownAccent}40` }}>
                      <p style={{ fontSize: '9pt', color: elegantColors.textDark, textAlign: 'center', lineHeight: '1.5', fontFamily: bodyFont }}>
                        {content.page1.section1.receptionDetails}
                      </p>
                    </div>
                  )}
                  {content.page1.section1.finalMessage && (
                    <p style={{ fontSize: '10pt', fontStyle: 'italic', color: elegantColors.brownMedium, textAlign: 'center', marginBottom: '0.15in', fontFamily: headingFont, lineHeight: '1.6' }}>
                      "{content.page1.section1.finalMessage}"
                    </p>
                  )}
                </div>
                <div style={{ backgroundColor: elegantColors.creamOffWhite, padding: '0.15in', borderRadius: '4px', marginBottom: '0.1in', border: `1px solid ${elegantColors.brownAccent}40`, textAlign: 'center' }}>
                  <p style={{ fontSize: '9pt', color: elegantColors.brownDark, fontWeight: '600', marginBottom: '0.05in', fontFamily: headingFont }}>View Online Memorial</p>
                  <div style={{ width: '1.2in', height: '1.2in', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'white', padding: '0.05in', borderRadius: '4px', border: `1px solid ${elegantColors.brownAccent}40` }}>
                    <QRCode value={memorialUrl} size={96} style={{ height: "auto", maxWidth: "100%", width: "100%" }} viewBox={`0 0 256 256`} fgColor={elegantColors.brownDark} bgColor="#FFFFFF" />
                  </div>
                  <p style={{ fontSize: '7pt', color: elegantColors.textMedium, marginTop: '0.05in', fontFamily: bodyFont }}>Scan to view online</p>
                </div>
                <div style={{ textAlign: 'center', paddingTop: '0.1in', borderTop: `1px solid ${elegantColors.brownAccent}40` }}>
                  <Image src="/img/logo-new.png" alt="My Life, My Story" width={50} height={25} style={{ objectFit: 'contain', margin: '0 auto' }} />
                  <p style={{ fontSize: '6pt', color: elegantColors.textMedium, marginTop: '2pt', fontFamily: bodyFont }}>Created with My Life, My Story</p>
                </div>
              </div>
            </div>
            {/* Panel 2 - Center (Order of Service - Back Center Panel) */}
            <div
              className="trifold-panel"
              style={{
                padding: '0.5in 0.4in',
                borderRight: '1px solid #E0D5C0',
                backgroundColor: elegantColors.creamOffWhite
              }}
            >
              <div style={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-start'
              }}>
                <h3 style={{
                  fontSize: '20pt',
                  color: elegantColors.brownDark,
                  marginBottom: '0.2in',
                  fontFamily: headingFont,
                  fontWeight: '600',
                  letterSpacing: '0.5px',
                  textAlign: 'center'
                }}>
                  {content.page1.section2.heading || 'Order of Service'}
                </h3>

                <div style={{ backgroundColor: elegantColors.cream, padding: '0.25in', borderRadius: '4px', border: `1px solid ${elegantColors.brownAccent}40`, marginBottom: '0.2in' }}>
                  <p style={{ fontSize: '10pt', marginBottom: '6pt', fontFamily: bodyFont }}>
                    <strong style={{ color: elegantColors.brownDark, fontFamily: headingFont }}>Date:</strong> {content.page1.section2.date}
                  </p>
                  <p style={{ fontSize: '10pt', marginBottom: '6pt', fontFamily: bodyFont }}>
                    <strong style={{ color: elegantColors.brownDark, fontFamily: headingFont }}>Visitation:</strong> {content.page1.section2.visitation}
                  </p>
                  <p style={{ fontSize: '10pt', marginBottom: '6pt', fontFamily: bodyFont }}>
                    <strong style={{ color: elegantColors.brownDark, fontFamily: headingFont }}>Service:</strong> {content.page1.section2.service}
                  </p>
                  <p style={{ fontSize: '10pt', fontFamily: bodyFont }}>
                    <strong style={{ color: elegantColors.brownDark, fontFamily: headingFont }}>Location:</strong><br />{content.page1.section2.location}
                  </p>
                </div>

                {content.page1.section2.eventList?.length > 0 && (
                  <div>
                    <h4 style={{ fontSize: '14pt', color: elegantColors.brownDark, marginBottom: '0.125in', textAlign: 'center', fontFamily: headingFont, fontWeight: '600' }}>Program</h4>
                    {content.page1.section2.eventList.map((item: any, index: number) => (
                      <div key={index} style={{
                        marginBottom: '0.125in',
                        padding: '8pt',
                        backgroundColor: index % 2 === 0 ? elegantColors.cream : elegantColors.creamOffWhite,
                        borderRadius: '4px',
                        borderLeft: `3px solid ${elegantColors.brownAccent}60`
                      }}>
                        <p style={{ fontSize: '11pt', fontWeight: '600', color: elegantColors.brownDark, marginBottom: '2pt', fontFamily: headingFont }}>{item.label}</p>
                        <p style={{ fontSize: '9pt', color: elegantColors.textMedium, paddingLeft: '0.125in', fontFamily: bodyFont, lineHeight: '1.4' }}>{item.description}</p>
                      </div>
                    ))}
                  </div>
                )}

                {content.page1.section2.pallbearers && content.page1.section2.pallbearers.length > 0 && content.page1.section2.pallbearers.some(p => p.trim()) && (
                  <div style={{ marginTop: '0.2in', backgroundColor: elegantColors.cream, padding: '0.15in', borderRadius: '4px', border: `1px solid ${elegantColors.brownAccent}30` }}>
                    <p style={{ fontSize: '10pt', fontWeight: '600', color: elegantColors.brownDark, marginBottom: '0.1in', textAlign: 'center', fontFamily: headingFont }}>Pallbearers</p>
                    <p style={{ fontSize: '9pt', color: elegantColors.textMedium, textAlign: 'center', lineHeight: '1.5', fontFamily: bodyFont }}>
                      {content.page1.section2.pallbearers.filter(p => p.trim()).join(', ')}
                    </p>
                  </div>
                )}
              </div>
            </div>
            {/* Panel 3 - Right (Front Cover) */}
            <div className="trifold-panel" style={{ padding: '0.5in 0.4in', background: `linear-gradient(180deg, ${elegantColors.brownMedium} 0%, ${elegantColors.brownDark} 100%)`, color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
              <p style={{ fontSize: '10pt', letterSpacing: '3px', marginBottom: '0.15in', opacity: 0.95, fontFamily: headingFont, fontWeight: '300' }}>IN LOVING MEMORY OF</p>
              <div style={{ width: '2.5in', height: '2.5in', borderRadius: '4px', overflow: 'hidden', border: `3px solid ${elegantColors.creamOffWhite}80`, marginBottom: '0.15in', boxShadow: '0 10px 30px rgba(0,0,0,0.4)' }}>
                <Image src={content.page1.section3.bgImg || "https://placehold.co/250x250/png"} alt={content.page1.section3.name} width={250} height={250} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <h1 style={{ fontFamily: headingFont, fontSize: '24pt', marginBottom: '0.1in', textAlign: 'center', textShadow: '2px 2px 4px rgba(0,0,0,0.5)', fontWeight: '600', letterSpacing: '0.5px' }}>
                {content.page1.section3.name}
              </h1>
              <div style={{ fontSize: '11pt', marginBottom: '0.15in', textAlign: 'center', letterSpacing: '1px', fontFamily: bodyFont }}>
                <p style={{ margin: 0, opacity: 0.95 }}>Sunrise: {content.page1.section3.DOB}</p>
                <p style={{ margin: '4pt 0', fontSize: '16pt', opacity: 0.9 }}>✦</p>
                <p style={{ margin: 0, opacity: 0.95 }}>Sunset: {content.page1.section3.DOD}</p>
              </div>
              {content.page1.section3.bibleVerse && (
                <div style={{ marginTop: '0.15in', padding: '0.15in', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '4px', border: `1px solid ${elegantColors.creamOffWhite}40` }}>
                  <p style={{ fontSize: '10pt', fontStyle: 'italic', lineHeight: '1.6', textAlign: 'center', fontFamily: headingFont, marginBottom: '4pt' }}>
                    "{content.page1.section3.bibleVerse}"
                  </p>
                  {content.page1.section3.bibleVerseReference && (
                    <p style={{ fontSize: '9pt', textAlign: 'center', fontFamily: bodyFont, opacity: 0.9 }}>
                      — {content.page1.section3.bibleVerseReference}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* INSIDE PANELS */}
      {showInside && (
        <div className="print-container trifold-inside-panel trifold-responsive bg-white mx-auto shadow-xl" style={{ pageBreakBefore: 'always' }}>
          <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
            {/* Panel 1 - Left (Obituary / Life Story) */}
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: elegantColors.creamLight, borderRight: '1px solid #E0D5C0' }}>
              <h2 style={{ fontFamily: headingFont, fontSize: '22pt', color: elegantColors.brownDark, marginBottom: '0.25in', textAlign: 'center', fontWeight: '600', letterSpacing: '0.5px' }}>
                {content.page2.section1.heading || 'Obituary'}
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.125in', marginBottom: '0.25in' }}>
                {content.page2.section1.bgImg1 && (
                  <div style={{ border: `3px solid ${elegantColors.creamLight}`, borderRadius: '0', overflow: 'hidden', height: '1.25in', boxShadow: '0 2px 4px rgba(62, 39, 35, 0.15)' }}>
                    <Image src={content.page2.section1.bgImg1} alt="Memory" width={150} height={150} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                )}
                {content.page2.section1.bgImg2 && (
                  <div style={{ border: `3px solid ${elegantColors.creamLight}`, borderRadius: '0', overflow: 'hidden', height: '1.25in', boxShadow: '0 2px 4px rgba(62, 39, 35, 0.15)' }}>
                    <Image src={content.page2.section1.bgImg2} alt="Memory" width={150} height={150} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                )}
              </div>
              <p style={{ fontSize: '10pt', lineHeight: '1.6', textAlign: 'justify', color: elegantColors.textDark, marginBottom: '0.25in', fontFamily: bodyFont }}>
                {content.page2.section1.description}
              </p>
            </div>
            {/* Panel 2 - Center (Poem / Scripture) */}
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: elegantColors.creamOffWhite, borderRight: '1px solid #E0D5C0' }}>
              <div style={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                textAlign: 'center'
              }}>
                {content.page2.section3.title && (
                  <h3 style={{
                    fontSize: '20pt',
                    color: elegantColors.brownDark,
                    marginBottom: '0.2in',
                    fontFamily: headingFont,
                    fontWeight: '600',
                    letterSpacing: '0.5px'
                  }}>
                    {content.page2.section3.title}
                  </h3>
                )}
                {content.page2.section3.content && (
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <p style={{
                      fontSize: '10pt',
                      lineHeight: '1.8',
                      color: elegantColors.textDark,
                      fontFamily: bodyFont,
                      whiteSpace: 'pre-line',
                      marginBottom: '0.15in'
                    }}>
                      {content.page2.section3.content}
                    </p>
                    {content.page2.section3.author && (
                      <p style={{
                        fontSize: '9pt',
                        color: elegantColors.textMedium,
                        fontStyle: 'italic',
                        fontFamily: headingFont,
                        marginTop: '0.1in'
                      }}>
                        — {content.page2.section3.author}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
            {/* Panel 3 - Right (Family Acknowledgments) */}
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: elegantColors.creamLight }}>
              <h2 style={{ fontFamily: headingFont, fontSize: '22pt', color: elegantColors.brownDark, marginBottom: '0.25in', textAlign: 'center', fontWeight: '600', letterSpacing: '0.5px' }}>
                {content.page2.section2.heading || 'Acknowledgments'}
              </h2>
              {content.page2.section2.description && (
                <p style={{ fontSize: '10pt', fontStyle: 'italic', textAlign: 'center', color: elegantColors.textMedium, marginBottom: '0.25in', padding: '0 0.25in', fontFamily: headingFont, lineHeight: '1.6' }}>
                  {content.page2.section2.description}
                </p>
              )}
              {content.page2.section2.bgImg && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.125in', marginBottom: '0.25in' }}>
                  <div style={{ width: '2.5in', height: '2in', margin: '0 auto', borderRadius: '0', overflow: 'hidden', boxShadow: '0 4px 6px rgba(62, 39, 35, 0.2)', border: `2px solid ${elegantColors.brownAccent}60` }}>
                    <Image src={content.page2.section2.bgImg} alt="Family" width={250} height={200} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                </div>
              )}
              {content.page1.section2.acknowledgement && (
                <div style={{ backgroundColor: elegantColors.creamOffWhite, padding: '0.2in', borderRadius: '0', marginBottom: '0.2in', border: `1px solid ${elegantColors.brownAccent}40` }}>
                  <p style={{ fontSize: '9pt', lineHeight: '1.6', color: elegantColors.textDark, textAlign: 'center', fontFamily: bodyFont }}>
                    {content.page1.section2.acknowledgement}
                  </p>
                </div>
              )}
              {content.page1.section2.survivedBy && (
                <div style={{ backgroundColor: elegantColors.creamOffWhite, padding: '0.2in', borderRadius: '0', marginBottom: '0.2in', border: `1px solid ${elegantColors.brownAccent}40` }}>
                  <h3 style={{ fontSize: '14pt', color: elegantColors.brownDark, marginBottom: '0.125in', textAlign: 'center', fontFamily: headingFont, fontWeight: '600' }}>Survived By</h3>
                  <p style={{ fontSize: '9pt', lineHeight: '1.5', color: elegantColors.textDark, textAlign: 'center', fontFamily: bodyFont }}>
                    {content.page1.section2.survivedBy}
                  </p>
                </div>
              )}
              {content.page1.section2.precededBy && (
                <div style={{ backgroundColor: elegantColors.creamOffWhite, padding: '0.2in', borderRadius: '0', marginTop: '0.2in', border: `1px solid ${elegantColors.brownAccent}40` }}>
                  <h3 style={{ fontSize: '14pt', color: elegantColors.brownDark, marginBottom: '0.125in', textAlign: 'center', fontFamily: headingFont, fontWeight: '600' }}>Preceded in Death By</h3>
                  <p style={{ fontSize: '9pt', lineHeight: '1.5', color: elegantColors.textDark, textAlign: 'center', fontFamily: bodyFont }}>
                    {content.page1.section2.precededBy}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Elegant Template - Similar structure but with different styling
const ElegantTemplate: React.FC<{
  content: TrifoldContent;
  config: any;
  memorialUrl: string;
  showPage?: 'outside' | 'inside' | 'both';
}> = ({ content, config, memorialUrl, showPage = 'both' }) => {
  const showOutside = showPage === 'both' || showPage === 'outside';
  const showInside = showPage === 'both' || showPage === 'inside';
  const elegantColors = React.useMemo(() => createThemedColors(config?.colorScheme), [config]);
  const headingFont = config?.fonts?.heading || "'Playfair Display', serif";
  const bodyFont = config?.fonts?.body || "'Open Sans', sans-serif";
  return (
    <>
      {showOutside && (
        <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl">
          <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
            <div className="trifold-panel" style={{ padding: '0.5in 0.4in', background: `linear-gradient(135deg, ${config.colorScheme.background} 0%, #E8E8E8 100%)`, borderRight: '1px solid #E0E0E0' }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  {content.page1.section1.intermentTitle && (
                    <h3 style={{ fontFamily: headingFont, fontSize: '18pt', color: config.colorScheme.primary, marginBottom: '0.2in', textAlign: 'center', fontWeight: '300', letterSpacing: '2px' }}>
                      {content.page1.section1.intermentTitle}
                    </h3>
                  )}
                  {content.page1.section1.intermentLocationName && (
                    <p style={{ fontSize: '11pt', lineHeight: '1.6', color: config.colorScheme.text, textAlign: 'center', marginBottom: '0.1in', fontFamily: headingFont, fontWeight: '300' }}>
                      {content.page1.section1.intermentLocationName}
                    </p>
                  )}
                  {content.page1.section1.intermentAddress && (
                    <p style={{ fontSize: '9pt', lineHeight: '1.5', color: config.colorScheme.text, textAlign: 'center', marginBottom: '0.2in', fontFamily: bodyFont }}>
                      {content.page1.section1.intermentAddress}
                    </p>
                  )}
                  {content.page1.section1.receptionDetails && (
                    <div style={{ backgroundColor: 'white', padding: '0.15in', borderRadius: '0', marginBottom: '0.15in', border: `1px solid ${config.colorScheme.accent}` }}>
                      <p style={{ fontSize: '9pt', color: config.colorScheme.text, textAlign: 'center', lineHeight: '1.5', fontFamily: bodyFont }}>
                        {content.page1.section1.receptionDetails}
                      </p>
                    </div>
                  )}
                  {content.page1.section1.finalMessage && (
                    <p style={{ fontSize: '10pt', fontStyle: 'italic', color: config.colorScheme.primary, textAlign: 'center', marginBottom: '0.15in', fontFamily: headingFont, lineHeight: '1.6' }}>
                      "{content.page1.section1.finalMessage}"
                    </p>
                  )}
                </div>
                <div style={{ backgroundColor: 'white', padding: '0.2in', borderRadius: '0', border: `1px solid ${config.colorScheme.accent}`, marginBottom: '0.1in', textAlign: 'center' }}>
                  <p style={{ fontSize: '9pt', color: config.colorScheme.primary, fontWeight: '300', marginBottom: '0.05in', fontFamily: headingFont, letterSpacing: '1px' }}>View Online Memorial</p>
                  <div style={{ width: '1.2in', height: '1.2in', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'white', padding: '0.05in' }}>
                    <QRCode value={memorialUrl} size={96} style={{ height: "auto", maxWidth: "100%", width: "100%" }} viewBox={`0 0 256 256`} fgColor={config.colorScheme.primary} bgColor="#FFFFFF" />
                  </div>
                  <p style={{ fontSize: '7pt', color: config.colorScheme.text, marginTop: '0.05in', fontFamily: bodyFont }}>Scan to view online</p>
                </div>
                <div style={{ textAlign: 'center', paddingTop: '0.15in', borderTop: `1px solid ${config.colorScheme.accent}` }}>
                  <Image src="/img/logo-new.png" alt="My Life, My Story" width={50} height={25} style={{ objectFit: 'contain', margin: '0 auto' }} />
                  <p style={{ fontSize: '6pt', color: '#999', marginTop: '4pt', fontFamily: bodyFont }}>Created with My Life, My Story</p>
                </div>
              </div>
            </div>
            {/* Panel 2 - Center (Order of Service - Back Center Panel) */}
            <div
              className="trifold-panel"
              style={{
                padding: '0.5in 0.4in',
                borderRight: '1px solid #E0E0E0',
                backgroundColor: config.colorScheme.background
              }}
            >
              <div style={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-start'
              }}>
                <h3 style={{
                  fontSize: '20pt',
                  color: config.colorScheme.primary,
                  marginBottom: '0.2in',
                  fontFamily: headingFont,
                  fontWeight: '300',
                  letterSpacing: '1px',
                  textAlign: 'center'
                }}>
                  {content.page1.section2.heading || 'Order of Service'}
                </h3>
                <div style={{ backgroundColor: '#FFFFFF', padding: '0.25in', borderRadius: '0', border: `1px solid ${config.colorScheme.accent}`, marginBottom: '0.2in' }}>
                  <p style={{ fontSize: '10pt', marginBottom: '6pt', fontFamily: bodyFont }}><strong style={{ color: config.colorScheme.primary, fontFamily: headingFont, fontWeight: '300' }}>Date:</strong> {content.page1.section2.date}</p>
                  <p style={{ fontSize: '10pt', marginBottom: '6pt', fontFamily: bodyFont }}><strong style={{ color: config.colorScheme.primary, fontFamily: headingFont, fontWeight: '300' }}>Visitation:</strong> {content.page1.section2.visitation}</p>
                  <p style={{ fontSize: '10pt', marginBottom: '6pt', fontFamily: bodyFont }}><strong style={{ color: config.colorScheme.primary, fontFamily: headingFont, fontWeight: '300' }}>Service:</strong> {content.page1.section2.service}</p>
                  <p style={{ fontSize: '10pt', fontFamily: bodyFont }}><strong style={{ color: config.colorScheme.primary, fontFamily: headingFont, fontWeight: '300' }}>Location:</strong><br />{content.page1.section2.location}</p>
                </div>
                {content.page1.section2.eventList?.length > 0 && (
                  <div>
                    <h4 style={{ fontSize: '14pt', color: config.colorScheme.primary, marginBottom: '0.15in', textAlign: 'center', fontFamily: headingFont, fontWeight: '300', letterSpacing: '1px' }}>Program</h4>
                    {content.page1.section2.eventList.map((item: any, index: number) => (
                      <div key={index} style={{ marginBottom: '0.125in', padding: '8pt', backgroundColor: index % 2 === 0 ? 'white' : config.colorScheme.background, borderRadius: '0', borderLeft: `3px solid ${config.colorScheme.accent}` }}>
                        <p style={{ fontSize: '11pt', fontWeight: '300', color: config.colorScheme.primary, marginBottom: '4pt', fontFamily: headingFont }}>{item.label}</p>
                        <p style={{ fontSize: '9pt', color: config.colorScheme.text, paddingLeft: '0.125in', fontFamily: bodyFont, lineHeight: '1.4' }}>{item.description}</p>
                      </div>
                    ))}
                  </div>
                )}
                {content.page1.section2.pallbearers && content.page1.section2.pallbearers.length > 0 && content.page1.section2.pallbearers.some(p => p.trim()) && (
                  <div style={{ marginTop: '0.2in', backgroundColor: '#FFFFFF', padding: '0.15in', borderRadius: '0', border: `1px solid ${config.colorScheme.accent}` }}>
                    <p style={{ fontSize: '10pt', fontWeight: '300', color: config.colorScheme.primary, marginBottom: '0.1in', textAlign: 'center', fontFamily: headingFont, letterSpacing: '1px' }}>Pallbearers</p>
                    <p style={{ fontSize: '9pt', color: config.colorScheme.text, textAlign: 'center', fontFamily: bodyFont, lineHeight: '1.5' }}>
                      {content.page1.section2.pallbearers.filter(p => p.trim()).join(', ')}
                    </p>
                  </div>
                )}
              </div>
            </div>
            <div className="trifold-panel" style={{ padding: '0.5in 0.4in', background: `linear-gradient(180deg, ${config.colorScheme.primary} 0%, ${config.colorScheme.secondary} 100%)`, color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: '0.2in', right: '0.2in', width: '60px', height: '60px', border: `2px solid rgba(255,255,255,0.2)`, borderRadius: '50%' }}></div>
              <div style={{ position: 'absolute', bottom: '0.2in', left: '0.2in', width: '40px', height: '40px', border: `2px solid rgba(255,255,255,0.2)`, borderRadius: '50%' }}></div>
              <p style={{ fontSize: '9pt', letterSpacing: '4px', marginBottom: '0.2in', opacity: 0.9, fontFamily: headingFont, fontWeight: '300' }}>IN LOVING MEMORY OF</p>
              <div style={{ width: '2.5in', height: '2.5in', borderRadius: '0', overflow: 'hidden', border: `4px solid ${config.colorScheme.accent}`, marginBottom: '0.2in', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}>
                <Image src={content.page1.section3.bgImg || "https://placehold.co/250x250/png"} alt={content.page1.section3.name} width={250} height={250} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <h1 style={{ fontFamily: headingFont, fontSize: '24pt', marginBottom: '0.15in', textAlign: 'center', textShadow: '2px 2px 4px rgba(0,0,0,0.3)', fontWeight: '300', letterSpacing: '1px' }}>
                {content.page1.section3.name}
              </h1>
              <div style={{ fontSize: '11pt', marginBottom: '0.2in', textAlign: 'center', letterSpacing: '2px', fontFamily: bodyFont }}>
                <p style={{ margin: 0 }}>Sunrise: {content.page1.section3.DOB}</p>
                <p style={{ margin: '4pt 0', fontSize: '16pt', color: config.colorScheme.accent }}>—</p>
                <p style={{ margin: 0 }}>Sunset: {content.page1.section3.DOD}</p>
              </div>
              {content.page1.section3.bibleVerse && (
                <div style={{ marginTop: '0.15in', padding: '0.15in', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '4px', border: `1px solid rgba(255,255,255,0.2)` }}>
                  <p style={{ fontSize: '10pt', fontStyle: 'italic', lineHeight: '1.6', textAlign: 'center', fontFamily: headingFont, marginBottom: '4pt' }}>
                    "{content.page1.section3.bibleVerse}"
                  </p>
                  {content.page1.section3.bibleVerseReference && (
                    <p style={{ fontSize: '9pt', textAlign: 'center', fontFamily: bodyFont, opacity: 0.9 }}>
                      — {content.page1.section3.bibleVerseReference}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* INSIDE - Similar structure with elegant styling */}
      {showInside && (
        <div className="print-container trifold-inside-panel trifold-responsive bg-white mx-auto shadow-xl" style={{ pageBreakBefore: 'always' }}>
          <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: 'white', borderRight: '1px solid #E0E0E0' }}>
              <h2 style={{ fontFamily: headingFont, fontSize: '24pt', color: config.colorScheme.primary, marginBottom: '0.3in', textAlign: 'center', fontWeight: '300', letterSpacing: '2px', borderBottom: `1px solid ${config.colorScheme.accent}`, paddingBottom: '0.15in' }}>
                {content.page2.section1.heading || 'Obituary'}
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.2in', marginBottom: '0.3in' }}>
                {content.page2.section1.bgImg1 && (
                  <div style={{ border: `2px solid ${config.colorScheme.accent}`, borderRadius: '0', overflow: 'hidden', height: '1.4in', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                    <Image src={content.page2.section1.bgImg1} alt="Memory" width={150} height={150} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                )}
                {content.page2.section1.bgImg2 && (
                  <div style={{ border: `2px solid ${config.colorScheme.accent}`, borderRadius: '0', overflow: 'hidden', height: '1.4in', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                    <Image src={content.page2.section1.bgImg2} alt="Memory" width={150} height={150} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                )}
              </div>
              {content.page2.section1.description && (
                <p style={{ fontSize: '10pt', lineHeight: '1.6', textAlign: 'justify', color: config.colorScheme.text, marginBottom: '0.3in', fontFamily: bodyFont }}>
                  {content.page2.section1.description}
                </p>
              )}
            </div>
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: config.colorScheme.background, borderRight: '1px solid #E0E0E0' }}>
              <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
                {content.page2.section3.title && (
                  <h2 style={{ fontFamily: headingFont, fontSize: '24pt', color: config.colorScheme.primary, marginBottom: '0.2in', fontWeight: '300', letterSpacing: '1px' }}>
                    {content.page2.section3.title}
                  </h2>
                )}
                {content.page2.section3.content && (
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <p style={{ fontSize: '10pt', lineHeight: '1.8', color: config.colorScheme.text, fontFamily: bodyFont, whiteSpace: 'pre-line', marginBottom: '0.15in' }}>
                      {content.page2.section3.content}
                    </p>
                    {content.page2.section3.author && (
                      <p style={{ fontSize: '9pt', color: config.colorScheme.text, fontStyle: 'italic', fontFamily: headingFont }}>
                        — {content.page2.section3.author}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: 'white' }}>
              <h2 style={{ fontFamily: headingFont, fontSize: '24pt', color: config.colorScheme.primary, marginBottom: '0.3in', textAlign: 'center', fontWeight: '300', letterSpacing: '1px' }}>
                {content.page2.section2.heading || 'Celebrating a Beautiful Life'}
              </h2>
              {content.page2.section2.description && (
                <p style={{ fontSize: '10pt', fontStyle: 'italic', textAlign: 'center', color: config.colorScheme.text, marginBottom: '0.3in', padding: '0 0.3in', fontFamily: bodyFont, lineHeight: '1.6' }}>
                  {content.page2.section2.description}
                </p>
              )}
              {content.page2.section2.bgImg && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.15in', marginBottom: '0.3in' }}>
                  <div style={{ width: '2.5in', height: '2in', margin: '0 auto', borderRadius: '0', overflow: 'hidden', border: `2px solid ${config.colorScheme.accent}`, boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
                    <Image src={content.page2.section2.bgImg} alt="Celebrating Life" width={250} height={200} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                </div>
              )}
              {content.page1.section2.survivedBy && (
                <div style={{ backgroundColor: config.colorScheme.background, padding: '0.3in', borderRadius: '0', border: `1px solid ${config.colorScheme.accent}`, marginTop: '0.3in' }}>
                  <h3 style={{ fontSize: '14pt', color: config.colorScheme.primary, marginBottom: '0.15in', textAlign: 'center', fontFamily: headingFont, fontWeight: '300', letterSpacing: '1px' }}>Survived By</h3>
                  <p style={{ fontSize: '9pt', lineHeight: '1.6', color: config.colorScheme.text, textAlign: 'center', fontFamily: bodyFont }}>
                    {content.page1.section2.survivedBy}
                  </p>
                </div>
              )}
              {content.page1.section2.acknowledgement && (
                <div style={{ backgroundColor: config.colorScheme.background, padding: '0.2in', borderRadius: '0', marginBottom: '0.2in', border: `1px solid ${config.colorScheme.accent}` }}>
                  <p style={{ fontSize: '9pt', lineHeight: '1.6', color: config.colorScheme.text, textAlign: 'center', fontFamily: bodyFont }}>
                    {content.page1.section2.acknowledgement}
                  </p>
                </div>
              )}
              {content.page1.section2.precededBy && (
                <div style={{ backgroundColor: config.colorScheme.background, padding: '0.2in', borderRadius: '0', marginTop: '0.2in', border: `1px solid ${config.colorScheme.accent}` }}>
                  <h3 style={{ fontSize: '14pt', color: config.colorScheme.primary, marginBottom: '0.125in', textAlign: 'center', fontFamily: headingFont, fontWeight: '300', letterSpacing: '1px' }}>Preceded in Death By</h3>
                  <p style={{ fontSize: '9pt', lineHeight: '1.5', color: config.colorScheme.text, textAlign: 'center', fontFamily: bodyFont }}>
                    {content.page1.section2.precededBy}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Modern Template
const ModernTemplate: React.FC<{
  content: TrifoldContent;
  config: any;
  memorialUrl: string;
  showPage?: 'outside' | 'inside' | 'both';
}> = ({ content, config, memorialUrl, showPage }) => {
  return <ClassicTemplate content={content} config={config} memorialUrl={memorialUrl} showPage={showPage} />;
};

// Traditional Template
const TraditionalTemplate: React.FC<{
  content: TrifoldContent;
  config: any;
  memorialUrl: string;
  showPage?: 'outside' | 'inside' | 'both';
}> = ({ content, config, memorialUrl, showPage }) => {
  return <ClassicTemplate content={content} config={config} memorialUrl={memorialUrl} showPage={showPage} />;
};

// Minimalist Template
const MinimalistTemplate: React.FC<{
  content: TrifoldContent;
  config: any;
  memorialUrl: string;
  showPage?: 'outside' | 'inside' | 'both';
}> = ({ content, config, memorialUrl, showPage }) => {
  return <ClassicTemplate content={content} config={config} memorialUrl={memorialUrl} showPage={showPage} />;
};

// Floral Template
const FloralTemplate: React.FC<{
  content: TrifoldContent;
  config: any;
  memorialUrl: string;
  showPage?: 'outside' | 'inside' | 'both';
}> = ({ content, config, memorialUrl, showPage }) => {
  return <ClassicTemplate content={content} config={config} memorialUrl={memorialUrl} showPage={showPage} />;
};

// Pattern Template Component - Wraps ClassicTemplate with pattern backgrounds
const PatternTemplate: React.FC<{
  content: TrifoldContent;
  config: any;
  memorialUrl: string;
  showPage?: 'outside' | 'inside' | 'both';
  template: TrifoldTemplateType;
}> = ({ content, config, memorialUrl, showPage, template }) => {
  const templateConfig = TRIFOLD_TEMPLATES[template];
  const patternBg = templateConfig?.pattern
    ? getPatternBackground(templateConfig.pattern.type, templateConfig.pattern.style)
    : '';

  const showOutside = showPage === 'both' || showPage === 'outside';
  const showInside = showPage === 'both' || showPage === 'inside';

  const elegantColors = React.useMemo(() => createThemedColors(config?.colorScheme), [config]);
  const headingFont = config?.fonts?.heading || "'Playfair Display', serif";
  const bodyFont = config?.fonts?.body || "'Open Sans', sans-serif";

  const patternStyle: React.CSSProperties = patternBg ? {
    backgroundImage: `url("${patternBg}")`,
    backgroundSize: '200px 200px',
    backgroundRepeat: 'repeat',
    backgroundPosition: '0 0',
    opacity: 0.3,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
    zIndex: 0,
  } : {};

  return (
    <>
      {/* OUTSIDE PANELS */}
      {showOutside && (
        <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl relative">
          <div style={patternStyle} />
          <div className="trifold-grid relative z-10" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
            {/* Panel 1 - Left (Back Cover) */}
            <div className="trifold-panel" style={{ padding: '0.5in 0.4in', backgroundColor: elegantColors.creamLight, borderRight: '1px solid #E0D5C0' }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  {content.page1.section1.intermentTitle && (
                    <h3 style={{ fontFamily: headingFont, fontSize: '18pt', color: elegantColors.brownDark, marginBottom: '0.2in', textAlign: 'center', fontWeight: '600', letterSpacing: '0.5px' }}>
                      {content.page1.section1.intermentTitle}
                    </h3>
                  )}
                  {content.page1.section1.intermentLocationName && (
                    <p style={{ fontSize: '11pt', lineHeight: '1.6', color: elegantColors.textDark, textAlign: 'center', marginBottom: '0.1in', fontFamily: headingFont, fontWeight: '600' }}>
                      {content.page1.section1.intermentLocationName}
                    </p>
                  )}
                  {content.page1.section1.intermentAddress && (
                    <p style={{ fontSize: '9pt', lineHeight: '1.5', color: elegantColors.textMedium, textAlign: 'center', marginBottom: '0.2in', fontFamily: bodyFont }}>
                      {content.page1.section1.intermentAddress}
                    </p>
                  )}
                  {content.page1.section1.receptionDetails && (
                    <div style={{ backgroundColor: elegantColors.creamOffWhite, padding: '0.15in', borderRadius: '4px', marginBottom: '0.15in', border: `1px solid ${elegantColors.brownAccent}40` }}>
                      <p style={{ fontSize: '9pt', color: elegantColors.textDark, textAlign: 'center', lineHeight: '1.5', fontFamily: bodyFont }}>
                        {content.page1.section1.receptionDetails}
                      </p>
                    </div>
                  )}
                  {content.page1.section1.finalMessage && (
                    <p style={{ fontSize: '10pt', fontStyle: 'italic', color: elegantColors.brownMedium, textAlign: 'center', marginBottom: '0.15in', fontFamily: headingFont, lineHeight: '1.6' }}>
                      "{content.page1.section1.finalMessage}"
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Panel 2 - Center (Back Middle) - Order of Service */}
            <div className="trifold-panel" style={{ padding: '0.5in 0.4in', backgroundColor: elegantColors.cream, borderRight: '1px solid #E0D5C0' }}>
              <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
                <h3 style={{ fontFamily: headingFont, fontSize: '18pt', color: elegantColors.brownDark, marginBottom: '0.2in', fontWeight: '600', textAlign: 'center' }}>
                  {content.page1.section2.heading || 'Order of Service'}
                </h3>
                <div style={{ backgroundColor: elegantColors.creamLight, padding: '0.2in', borderRadius: '4px', border: `1px solid ${elegantColors.brownAccent}30`, marginBottom: '0.2in' }}>
                  <p style={{ fontSize: '10pt', marginBottom: '6pt', fontFamily: bodyFont }}><strong style={{ color: elegantColors.brownDark, fontFamily: headingFont }}>Date:</strong> {content.page1.section2.date}</p>
                  <p style={{ fontSize: '10pt', marginBottom: '6pt', fontFamily: bodyFont }}><strong style={{ color: elegantColors.brownDark, fontFamily: headingFont }}>Visitation:</strong> {content.page1.section2.visitation}</p>
                  <p style={{ fontSize: '10pt', marginBottom: '6pt', fontFamily: bodyFont }}><strong style={{ color: elegantColors.brownDark, fontFamily: headingFont }}>Service:</strong> {content.page1.section2.service}</p>
                  <p style={{ fontSize: '10pt', fontFamily: bodyFont }}><strong style={{ color: elegantColors.brownDark, fontFamily: headingFont }}>Location:</strong><br />{content.page1.section2.location}</p>
                </div>
                {content.page1.section2.eventList?.length > 0 && (
                  <div>
                    <h4 style={{ fontSize: '14pt', color: elegantColors.brownDark, marginBottom: '0.125in', textAlign: 'center', fontFamily: headingFont, fontWeight: '600' }}>Program</h4>
                    {content.page1.section2.eventList.map((event, idx) => (
                      <div key={idx} style={{ marginBottom: '0.125in', padding: '8pt', backgroundColor: idx % 2 === 0 ? elegantColors.cream : elegantColors.creamLight, borderRadius: '4px', borderLeft: `3px solid ${elegantColors.brownAccent}50` }}>
                        <p style={{ fontSize: '11pt', fontWeight: '600', color: elegantColors.brownDark, marginBottom: '2pt', fontFamily: headingFont }}>{event.label}</p>
                        <p style={{ fontSize: '9pt', color: elegantColors.textMedium, paddingLeft: '0.125in', fontFamily: bodyFont, lineHeight: '1.4' }}>{event.description}</p>
                      </div>
                    ))}
                  </div>
                )}
                {content.page1.section2.pallbearers && content.page1.section2.pallbearers.length > 0 && content.page1.section2.pallbearers.some(p => p.trim()) && (
                  <div style={{ marginTop: '0.2in', backgroundColor: elegantColors.creamLight, padding: '0.15in', borderRadius: '4px', border: `1px solid ${elegantColors.brownAccent}20` }}>
                    <p style={{ fontSize: '10pt', fontWeight: '600', color: elegantColors.brownDark, marginBottom: '0.1in', textAlign: 'center', fontFamily: headingFont }}>Pallbearers</p>
                    <p style={{ fontSize: '9pt', color: elegantColors.textMedium, textAlign: 'center', lineHeight: '1.5', fontFamily: bodyFont }}>
                      {content.page1.section2.pallbearers.filter(p => p.trim()).join(', ')}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Panel 3 - Right (Front Cover) */}
            <div className="trifold-panel relative" style={{ padding: '0.5in 0.4in', backgroundColor: elegantColors.creamLight }}>
              {content.page1.section3.bgImg && (
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.15, zIndex: 0 }}>
                  <Image src={content.page1.section3.bgImg} alt="" fill style={{ objectFit: 'cover' }} />
                </div>
              )}
              <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100%', textAlign: 'center' }}>
                {content.page1.section3.name && (
                  <h1 style={{ fontFamily: headingFont, fontSize: '28pt', color: elegantColors.brownDark, marginBottom: '0.2in', fontWeight: '700', letterSpacing: '1px' }}>
                    {content.page1.section3.name}
                  </h1>
                )}
                {(content.page1.section3.DOB || content.page1.section3.DOD) && (
                  <p style={{ fontSize: '12pt', color: elegantColors.brownMedium, marginBottom: '0.3in', fontFamily: bodyFont, fontWeight: '500' }}>
                    {content.page1.section3.DOB} — {content.page1.section3.DOD}
                  </p>
                )}
                {content.page1.section3.bibleVerse && (
                  <p style={{ fontSize: '10pt', lineHeight: '1.8', color: elegantColors.textDark, fontStyle: 'italic', marginBottom: '0.1in', fontFamily: bodyFont }}>
                    "{content.page1.section3.bibleVerse}"
                  </p>
                )}
                {content.page1.section3.bibleVerseReference && (
                  <p style={{ fontSize: '9pt', color: elegantColors.brownMedium, fontFamily: headingFont, fontWeight: '500' }}>
                    {content.page1.section3.bibleVerseReference}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* INSIDE PANELS */}
      {showInside && (
        <div className="print-container trifold-inside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl relative">
          <div style={patternStyle} />
          <div className="trifold-grid relative z-10" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
            {/* Panel 1 - Left (Obituary / Life Story) */}
            <div className="trifold-panel" style={{ padding: '0.5in 0.4in', backgroundColor: elegantColors.cream, borderRight: '1px solid #E0D5C0' }}>
              <div>
                {content.page2.section1.heading && (
                  <h2 style={{ fontFamily: headingFont, fontSize: '20pt', color: elegantColors.brownDark, marginBottom: '0.2in', textAlign: 'center', fontWeight: '600' }}>
                    {content.page2.section1.heading}
                  </h2>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.15in', marginBottom: '0.2in' }}>
                  {content.page2.section1.bgImg1 && (
                    <div style={{ position: 'relative', height: '1.6in', borderRadius: '4px', overflow: 'hidden', border: `2px solid ${elegantColors.brownAccent}30` }}>
                      <Image src={content.page2.section1.bgImg1} alt="" fill style={{ objectFit: 'cover' }} />
                    </div>
                  )}
                  {content.page2.section1.bgImg2 && (
                    <div style={{ position: 'relative', height: '1.6in', borderRadius: '4px', overflow: 'hidden', border: `2px solid ${elegantColors.brownAccent}30` }}>
                      <Image src={content.page2.section1.bgImg2} alt="" fill style={{ objectFit: 'cover' }} />
                    </div>
                  )}
                </div>
                {content.page2.section1.description && (
                  <p style={{ fontSize: '10pt', lineHeight: '1.7', color: elegantColors.textDark, textAlign: 'justify', fontFamily: bodyFont }}>
                    {content.page2.section1.description}
                  </p>
                )}
              </div>
            </div>

            {/* Panel 2 - Center (Poem / Scripture) */}
            <div className="trifold-panel" style={{ padding: '0.5in 0.4in', backgroundColor: elegantColors.creamLight, borderRight: '1px solid #E0D5C0' }}>
              <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
                {content.page2.section3.title && (
                  <h2 style={{ fontFamily: headingFont, fontSize: '20pt', color: elegantColors.brownDark, marginBottom: '0.2in', fontWeight: '600' }}>
                    {content.page2.section3.title}
                  </h2>
                )}
                {content.page2.section3.content && (
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <p style={{ fontSize: '10pt', lineHeight: '1.8', color: elegantColors.textDark, fontFamily: bodyFont, whiteSpace: 'pre-line', marginBottom: '0.15in' }}>
                      {content.page2.section3.content}
                    </p>
                    {content.page2.section3.author && (
                      <p style={{ fontSize: '9pt', color: elegantColors.brownMedium, fontStyle: 'italic', fontFamily: headingFont }}>
                        — {content.page2.section3.author}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Panel 3 - Right (Family Acknowledgments) */}
            <div className="trifold-panel" style={{ padding: '0.5in 0.4in', backgroundColor: elegantColors.cream }}>
              <div>
                {content.page2.section2.heading && (
                  <h2 style={{ fontFamily: headingFont, fontSize: '18pt', color: elegantColors.brownDark, marginBottom: '0.2in', textAlign: 'center', fontWeight: '600' }}>
                    {content.page2.section2.heading}
                  </h2>
                )}
                {content.page2.section2.bgImg && (
                  <div style={{ marginBottom: '0.15in', position: 'relative', height: '1.5in', borderRadius: '4px', overflow: 'hidden' }}>
                    <Image src={content.page2.section2.bgImg} alt="" fill style={{ objectFit: 'cover' }} />
                  </div>
                )}
                {content.page2.section2.description && (
                  <p style={{ fontSize: '10pt', lineHeight: '1.7', color: elegantColors.textDark, textAlign: 'justify', fontFamily: bodyFont, marginBottom: '0.15in' }}>
                    {content.page2.section2.description}
                  </p>
                )}
                {content.page1.section2.survivedBy && (
                  <div style={{ marginTop: '0.15in', padding: '0.1in', backgroundColor: elegantColors.creamOffWhite, borderRadius: '4px' }}>
                    <p style={{ fontSize: '10pt', fontWeight: '600', color: elegantColors.brownDark, marginBottom: '0.05in', fontFamily: headingFont }}>Survived By</p>
                    <p style={{ fontSize: '9pt', color: elegantColors.textDark, lineHeight: '1.5', fontFamily: bodyFont }}>{content.page1.section2.survivedBy}</p>
                  </div>
                )}
                {content.page1.section2.precededBy && (
                  <div style={{ marginTop: '0.15in', padding: '0.1in', backgroundColor: elegantColors.creamOffWhite, borderRadius: '4px' }}>
                    <p style={{ fontSize: '10pt', fontWeight: '600', color: elegantColors.brownDark, marginBottom: '0.05in', fontFamily: headingFont }}>Preceded By</p>
                    <p style={{ fontSize: '9pt', color: elegantColors.textDark, lineHeight: '1.5', fontFamily: bodyFont }}>{content.page1.section2.precededBy}</p>
                  </div>
                )}
                {content.page1.section2.acknowledgement && (
                  <div style={{ marginTop: '0.15in', padding: '0.1in', backgroundColor: elegantColors.creamOffWhite, borderRadius: '4px' }}>
                    <p style={{ fontSize: '9pt', color: elegantColors.textDark, lineHeight: '1.6', fontStyle: 'italic', fontFamily: bodyFont }}>
                      {content.page1.section2.acknowledgement}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TrifoldTemplateRenderer;

