/**
 * Pattern Layout Component
 * For pattern-based templates (floral-roses, floral-vines, geometric-circles, etc.)
 */

'use client';

import React from 'react';
import Image from 'next/image';
import QRCode from '@/app/components/shared/LazyQRCode';
import { TrifoldLayoutProps } from './types';
import { createThemedColors } from './utils';
import { getPatternBackground } from '../TrifoldTemplateRenderer';

const PatternLayout: React.FC<TrifoldLayoutProps & { template: string }> = ({ content, config, memorialUrl, showPage = 'both', template }) => {
  const showOutside = showPage === 'both' || showPage === 'outside';
  const showInside = showPage === 'both' || showPage === 'inside';

  const themedColors = React.useMemo(() => createThemedColors(config?.colorScheme), [config]);
  const colorScheme = config?.colorScheme || {
    primary: '#3E2723',
    secondary: '#654321',
    accent: '#D2691E',
    background: '#FAF0E6',
    text: '#3E2723',
  };
  const colors = {
    ...themedColors,
    primary: colorScheme.primary,
    secondary: colorScheme.secondary,
    accent: colorScheme.accent,
    background: colorScheme.background,
  };
  const headingFont = config?.fonts?.heading || "'Playfair Display', serif";
  const bodyFont = config?.fonts?.body || "'Open Sans', sans-serif";

  const patternType = config?.pattern?.type || 'floral';
  const patternStyle = config?.pattern?.style || 'roses';
  const patternBg = getPatternBackground(patternType, patternStyle);

  return (
    <>
      {showOutside && (
        <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl">
          <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in', 
                backgroundColor: colors.background,
                borderRight: `2px solid ${colors.accent}`,
                position: 'relative',
                backgroundImage: patternBg ? `url(${patternBg})` : 'none',
                backgroundSize: '200px 200px',
                backgroundRepeat: 'repeat',
                opacity: 0.95
              }}
            >
              <div style={{ position: 'relative', zIndex: 1, backgroundColor: 'rgba(255,255,255,0.85)', padding: '0.2in', borderRadius: '8px' }}>
                {content.page1.section1.intermentTitle && (
                  <h3 style={{ fontFamily: headingFont, fontSize: '18pt', color: colors.primary, marginBottom: '0.25in', fontWeight: '600', textAlign: 'center', borderBottom: `2px solid ${colors.accent}`, paddingBottom: '0.15in' }}>
                    {content.page1.section1.intermentTitle}
                  </h3>
                )}
                {content.page1.section1.intermentLocationName && (
                  <p style={{ fontSize: '11pt', fontFamily: headingFont, fontWeight: '500', color: colors.textDark, marginBottom: '0.15in', textAlign: 'center' }}>{content.page1.section1.intermentLocationName}</p>
                )}
                {content.page1.section1.intermentAddress && (
                  <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textMedium, marginBottom: '0.2in', textAlign: 'center' }}>{content.page1.section1.intermentAddress}</p>
                )}
                {content.page1.section1.receptionDetails && (
                  <div style={{ padding: '0.15in', backgroundColor: colors.creamOffWhite, borderRadius: '6px', marginBottom: '0.15in', border: `1px solid ${colors.accent}40` }}>
                    <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textDark, lineHeight: '1.6', textAlign: 'center' }}>{content.page1.section1.receptionDetails}</p>
                  </div>
                )}
                {content.page1.section1.finalMessage && (
                  <p style={{ fontSize: '10pt', fontFamily: headingFont, fontStyle: 'italic', color: colors.secondary, textAlign: 'center', lineHeight: '1.7' }}>"{content.page1.section1.finalMessage}"</p>
                )}
              </div>
              <div style={{ position: 'absolute', bottom: '0.2in', left: '0.2in', right: '0.2in', padding: '0.15in', backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: '8px', border: `2px solid ${colors.accent}`, textAlign: 'center' }}>
                <p style={{ fontSize: '8pt', fontWeight: '600', color: colors.primary, marginBottom: '0.08in', fontFamily: headingFont }}>View Online</p>
                <QRCode value={memorialUrl} size={70} style={{ height: "auto", maxWidth: "100%", width: "100%" }} viewBox={`0 0 256 256`} fgColor={colors.primary} bgColor="#FFFFFF" />
                <p style={{ fontSize: '6pt', color: colors.textMedium, marginTop: '0.05in', fontFamily: bodyFont }}>Scan to view</p>
              </div>
              <div style={{ position: 'absolute', bottom: '0.05in', left: '0.2in', right: '0.2in', textAlign: 'center', paddingTop: '0.1in', borderTop: `1px solid ${colors.accent}40` }}>
                <Image src="/img/logo-new.png" alt="My Life, My Story" width={40} height={20} style={{ objectFit: 'contain', margin: '0 auto' }} />
                <p style={{ fontSize: '6pt', color: colors.textMedium, marginTop: '2pt', fontFamily: bodyFont }}>Created with My Life, My Story</p>
              </div>
            </div>

            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in', 
                backgroundColor: colors.creamOffWhite,
                borderRight: `2px solid ${colors.accent}`,
                position: 'relative',
                backgroundImage: patternBg ? `url(${patternBg})` : 'none',
                backgroundSize: '200px 200px',
                backgroundRepeat: 'repeat',
                opacity: 0.95
              }}
            >
              <div style={{ position: 'relative', zIndex: 1, backgroundColor: 'rgba(255,255,255,0.85)', padding: '0.2in', borderRadius: '8px' }}>
                <h3 style={{ fontSize: '20pt', color: colors.primary, fontFamily: headingFont, fontWeight: '600', marginBottom: '0.25in', textAlign: 'center', borderBottom: `2px solid ${colors.accent}`, paddingBottom: '0.15in' }}>
                  {content.page1.section2.heading || 'Order of Service'}
                </h3>
                <div style={{ padding: '0.15in', backgroundColor: colors.background, borderRadius: '6px', border: `1px solid ${colors.accent}40` }}>
                  <p style={{ fontSize: '10pt', marginBottom: '6pt', fontFamily: bodyFont }}><strong style={{ color: colors.primary, fontFamily: headingFont }}>Date:</strong> {content.page1.section2.date}</p>
                  {content.page1.section2.visitation && (
                    <p style={{ fontSize: '10pt', marginBottom: '6pt', fontFamily: bodyFont }}><strong style={{ color: colors.primary, fontFamily: headingFont }}>Visitation:</strong> {content.page1.section2.visitation}</p>
                  )}
                  <p style={{ fontSize: '10pt', marginBottom: '6pt', fontFamily: bodyFont }}><strong style={{ color: colors.primary, fontFamily: headingFont }}>Service:</strong> {content.page1.section2.service}</p>
                  <p style={{ fontSize: '10pt', fontFamily: bodyFont }}><strong style={{ color: colors.primary, fontFamily: headingFont }}>Location:</strong> {content.page1.section2.location}</p>
                </div>
                {content.page1.section2.eventList && content.page1.section2.eventList.length > 0 && content.page1.section2.eventList[0].label && (
                  <div style={{ marginTop: '0.15in', padding: '0.15in', backgroundColor: colors.background, borderRadius: '6px', border: `1px solid ${colors.accent}40` }}>
                    {content.page1.section2.eventList.map((event: any, idx: number) => (
                      <div key={idx} style={{ marginBottom: '0.1in' }}>
                        <p style={{ fontSize: '9pt', fontWeight: '600', color: colors.primary, fontFamily: headingFont, marginBottom: '4pt' }}>{event.label}</p>
                        <p style={{ fontSize: '8pt', fontFamily: bodyFont, color: colors.textDark }}>{event.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in', 
                backgroundColor: colors.background,
                position: 'relative',
                backgroundImage: patternBg ? `url(${patternBg})` : 'none',
                backgroundSize: '200px 200px',
                backgroundRepeat: 'repeat',
                opacity: 0.95
              }}
            >
              {content.page1.section3.bgImg && (
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.15, backgroundImage: `url(${content.page1.section3.bgImg})`, backgroundSize: 'cover', backgroundPosition: 'center', zIndex: 0 }} />
              )}
              <div style={{ position: 'relative', zIndex: 1, backgroundColor: 'rgba(255,255,255,0.85)', padding: '0.2in', borderRadius: '8px', textAlign: 'center' }}>
                {content.page1.section3.name && (
                  <h1 style={{ fontFamily: headingFont, fontSize: '32pt', color: colors.primary, marginBottom: '0.2in', fontWeight: '600' }}>
                    {content.page1.section3.name}
                  </h1>
                )}
                {content.page1.section3.DOB && content.page1.section3.DOD && (
                  <p style={{ fontSize: '13pt', color: colors.secondary, fontFamily: headingFont, fontWeight: '500', marginBottom: '0.25in', borderTop: `1px solid ${colors.accent}40`, borderBottom: `1px solid ${colors.accent}40`, padding: '0.15in 0' }}>
                    {content.page1.section3.DOB} - {content.page1.section3.DOD}
                  </p>
                )}
                {content.page1.section3.bibleVerse && (
                  <div style={{ padding: '0.15in', backgroundColor: colors.creamOffWhite, borderRadius: '6px', border: `1px solid ${colors.accent}40` }}>
                    <p style={{ fontSize: '11pt', fontStyle: 'italic', color: colors.primary, fontFamily: headingFont, lineHeight: '1.8' }}>"{content.page1.section3.bibleVerse}"</p>
                    {content.page1.section3.bibleVerseReference && (
                      <p style={{ fontSize: '9pt', color: colors.secondary, textAlign: 'right', marginTop: '0.1in', fontFamily: bodyFont }}>— {content.page1.section3.bibleVerseReference}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {showInside && (
        <div className="print-container trifold-inside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl">
          <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in', 
                backgroundColor: colors.creamOffWhite,
                borderRight: `2px solid ${colors.accent}`,
                position: 'relative',
                backgroundImage: patternBg ? `url(${patternBg})` : 'none',
                backgroundSize: '200px 200px',
                backgroundRepeat: 'repeat',
                opacity: 0.95
              }}
            >
              <div style={{ position: 'relative', zIndex: 1, backgroundColor: 'rgba(255,255,255,0.85)', padding: '0.15in', borderRadius: '8px' }}>
                {content.page1.section2.survivedBy && (
                  <div style={{ marginBottom: '0.15in', padding: '0.1in', backgroundColor: colors.background, borderRadius: '6px', border: `1px solid ${colors.accent}40` }}>
                    <p style={{ fontSize: '9pt', fontWeight: '600', color: colors.primary, marginBottom: '6pt', fontFamily: headingFont }}>Survived By</p>
                    <p style={{ fontSize: '8pt', fontFamily: bodyFont, color: colors.textDark, lineHeight: '1.6' }}>{content.page1.section2.survivedBy}</p>
                  </div>
                )}
                {content.page1.section2.precededBy && (
                  <div style={{ marginBottom: '0.15in', padding: '0.1in', backgroundColor: colors.background, borderRadius: '6px', border: `1px solid ${colors.accent}40` }}>
                    <p style={{ fontSize: '9pt', fontWeight: '600', color: colors.primary, marginBottom: '6pt', fontFamily: headingFont }}>Preceded By</p>
                    <p style={{ fontSize: '8pt', fontFamily: bodyFont, color: colors.textDark, lineHeight: '1.6' }}>{content.page1.section2.precededBy}</p>
                  </div>
                )}
                {content.page1.section2.acknowledgement && (
                  <div style={{ marginBottom: '0.15in', padding: '0.1in', backgroundColor: colors.background, borderRadius: '6px', border: `1px solid ${colors.accent}40` }}>
                    <p style={{ fontSize: '8pt', fontFamily: bodyFont, color: colors.textDark, lineHeight: '1.6', fontStyle: 'italic' }}>{content.page1.section2.acknowledgement}</p>
                  </div>
                )}
                {content.page1.section2.pallbearers && content.page1.section2.pallbearers.length > 0 && content.page1.section2.pallbearers[0] && (
                  <div style={{ marginBottom: '0.15in', padding: '0.1in', backgroundColor: colors.background, borderRadius: '6px', border: `1px solid ${colors.accent}40` }}>
                    <p style={{ fontSize: '9pt', fontWeight: '600', color: colors.primary, marginBottom: '6pt', fontFamily: headingFont }}>Pallbearers</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4pt' }}>
                      {content.page1.section2.pallbearers.map((name: string, idx: number) => (
                        <p key={idx} style={{ fontSize: '8pt', fontFamily: bodyFont, color: colors.textDark }}>• {name}</p>
                      ))}
                    </div>
                  </div>
                )}
                {content.page1.section2.eventList && content.page1.section2.eventList.length > 0 && content.page1.section2.eventList[0].label && (
                  <div style={{ padding: '0.1in', backgroundColor: colors.background, borderRadius: '6px', border: `1px solid ${colors.accent}40` }}>
                    <p style={{ fontSize: '9pt', fontWeight: '600', color: colors.primary, marginBottom: '6pt', fontFamily: headingFont }}>Events</p>
                    {content.page1.section2.eventList.map((event: any, idx: number) => (
                      <div key={idx} style={{ marginBottom: '0.1in' }}>
                        <p style={{ fontSize: '8pt', fontWeight: '600', color: colors.primary, fontFamily: headingFont, marginBottom: '4pt' }}>{event.label}</p>
                        <p style={{ fontSize: '8pt', fontFamily: bodyFont, color: colors.textDark }}>{event.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in', 
                backgroundColor: colors.background,
                borderRight: `2px solid ${colors.accent}`,
                position: 'relative',
                backgroundImage: patternBg ? `url(${patternBg})` : 'none',
                backgroundSize: '200px 200px',
                backgroundRepeat: 'repeat',
                opacity: 0.95
              }}
            >
              <div style={{ position: 'relative', zIndex: 1, backgroundColor: 'rgba(255,255,255,0.85)', padding: '0.2in', borderRadius: '8px' }}>
                {content.page2.section1.bgImg1 && (
                  <div style={{ marginBottom: '0.2in', textAlign: 'center' }}>
                    <Image src={content.page2.section1.bgImg1} alt="Memorial" width={200} height={150} style={{ objectFit: 'cover', borderRadius: '8px', border: `2px solid ${colors.accent}` }} />
                  </div>
                )}
                {content.page2.section1.heading && (
                  <h2 style={{ fontSize: '22pt', color: colors.primary, fontFamily: headingFont, fontWeight: '600', marginBottom: '0.2in', textAlign: 'center', borderBottom: `2px solid ${colors.accent}`, paddingBottom: '0.15in' }}>
                    {content.page2.section1.heading}
                  </h2>
                )}
                {content.page2.section1.description && (
                  <p style={{ fontSize: '10pt', fontFamily: bodyFont, color: colors.textDark, lineHeight: '1.8' }}>{content.page2.section1.description}</p>
                )}
                {content.page2.section1.bgImg2 && (
                  <div style={{ marginTop: '0.2in', textAlign: 'center' }}>
                    <Image src={content.page2.section1.bgImg2} alt="Memorial" width={200} height={150} style={{ objectFit: 'cover', borderRadius: '8px', border: `2px solid ${colors.accent}` }} />
                  </div>
                )}
              </div>
            </div>

            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in', 
                backgroundColor: colors.creamOffWhite,
                position: 'relative',
                backgroundImage: patternBg ? `url(${patternBg})` : 'none',
                backgroundSize: '200px 200px',
                backgroundRepeat: 'repeat',
                opacity: 0.95
              }}
            >
              <div style={{ position: 'relative', zIndex: 1, backgroundColor: 'rgba(255,255,255,0.85)', padding: '0.2in', borderRadius: '8px' }}>
                {content.page2.section2.heading && (
                  <h3 style={{ fontSize: '20pt', color: colors.primary, fontFamily: headingFont, fontWeight: '600', marginBottom: '0.2in', textAlign: 'center', borderBottom: `2px solid ${colors.accent}`, paddingBottom: '0.15in' }}>
                    {content.page2.section2.heading}
                  </h3>
                )}
                {content.page2.section2.bgImg && (
                  <div style={{ marginBottom: '0.2in', textAlign: 'center' }}>
                    <Image src={content.page2.section2.bgImg} alt="Acknowledgments" width={180} height={120} style={{ objectFit: 'cover', borderRadius: '8px', border: `2px solid ${colors.accent}` }} />
                  </div>
                )}
                {content.page2.section2.description && (
                  <p style={{ fontSize: '10pt', fontFamily: bodyFont, color: colors.textDark, lineHeight: '1.8' }}>{content.page2.section2.description}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Back Middle Panel - Poem/Scripture */}
      {showOutside && (
        <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl" style={{ marginTop: '1rem' }}>
          <div style={{ 
            padding: '0.5in', 
            backgroundColor: colors.background,
            border: `2px solid ${colors.accent}`,
            borderRadius: '8px',
            position: 'relative',
            backgroundImage: patternBg ? `url(${patternBg})` : 'none',
            backgroundSize: '200px 200px',
            backgroundRepeat: 'repeat',
            opacity: 0.95,
            minHeight: '4in',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center'
          }}>
            <div style={{ position: 'relative', zIndex: 1, backgroundColor: 'rgba(255,255,255,0.85)', padding: '0.3in', borderRadius: '8px', maxWidth: '80%' }}>
              {content.page2.section3.title && (
                <h3 style={{ 
                  fontSize: '22pt', 
                  color: colors.primary, 
                  marginBottom: '0.3in', 
                  fontFamily: headingFont, 
                  fontWeight: '600',
                  textAlign: 'center',
                  borderBottom: `2px solid ${colors.accent}`, 
                  paddingBottom: '0.15in'
                }}>
                  {content.page2.section3.title}
                </h3>
              )}
              {content.page2.section3.content && (
                <div style={{ 
                  padding: '0.2in', 
                  backgroundColor: colors.creamOffWhite, 
                  borderRadius: '6px', 
                  border: `1px solid ${colors.accent}40`
                }}>
                  <p style={{ 
                    fontSize: '11pt', 
                    lineHeight: '2', 
                    color: colors.textDark, 
                    fontFamily: bodyFont,
                    fontStyle: 'italic',
                    textAlign: 'left',
                    whiteSpace: 'pre-line'
                  }}>
                    {content.page2.section3.content}
                  </p>
                </div>
              )}
              {content.page2.section3.author && (
                <p style={{ 
                  fontSize: '10pt', 
                  color: colors.secondary, 
                  marginTop: '0.2in', 
                  fontFamily: headingFont,
                  fontStyle: 'italic',
                  textAlign: 'right'
                }}>
                  — {content.page2.section3.author}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PatternLayout;

