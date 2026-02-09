/**
 * Modern Layout Component
 * Grid-based layout with clean lines
 */

'use client';

import React from 'react';
import Image from 'next/image';
import QRCode from '@/app/components/shared/LazyQRCode';
import { TrifoldLayoutProps } from './types';
import { createThemedColors } from './utils';

const ModernLayout: React.FC<TrifoldLayoutProps> = ({ content, config, memorialUrl, showPage = 'both' }) => {
  console.log('🟠 [MODERN LAYOUT] Rendering ModernLayout with:', {
    showPage,
    configName: config?.name,
    hasContent: !!content
  });
  
  const showOutside = showPage === 'both' || showPage === 'outside';
  const showInside = showPage === 'both' || showPage === 'inside';

  const themedColors = React.useMemo(() => createThemedColors(config?.colorScheme), [config]);
  const colors = {
    ...themedColors,
    primary: config?.colorScheme?.primary || '#1A1A2E',
    secondary: config?.colorScheme?.secondary || '#16213E',
    accent: config?.colorScheme?.accent || '#0F3460',
    background: config?.colorScheme?.background || '#FFFFFF',
    text: config?.colorScheme?.text || '#1A1A2E',
  };
  const headingFont = config?.fonts?.heading || "'Montserrat', sans-serif";
  const bodyFont = config?.fonts?.body || "'Roboto', sans-serif";

  return (
    <>
      {showOutside && (
        <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl">
          <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%', gap: '2px', backgroundColor: '#E0E0E0' }}>
            {/* Panel 1 - Grid layout */}
            <div className="trifold-panel" style={{ padding: '0.4in', backgroundColor: colors.background, display: 'grid', gridTemplateRows: 'auto 1fr auto', gap: '0.2in' }}>
              {content.page1.section1.intermentTitle && (
                <h3 style={{ fontFamily: headingFont, fontSize: '16pt', color: colors.textDark, fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2px', borderBottom: `3px solid ${colors.primary}`, paddingBottom: '0.1in' }}>
                  {content.page1.section1.intermentTitle}
                </h3>
              )}
              <div style={{ display: 'grid', gap: '0.15in' }}>
                {content.page1.section1.intermentLocationName && (
                  <p style={{ fontSize: '11pt', fontFamily: headingFont, fontWeight: '600', color: colors.textDark }}>{content.page1.section1.intermentLocationName}</p>
                )}
                {content.page1.section1.intermentAddress && (
                  <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textMedium }}>{content.page1.section1.intermentAddress}</p>
                )}
                {content.page1.section1.receptionDetails && (
                  <div style={{ padding: '0.15in', backgroundColor: colors.creamOffWhite, borderLeft: `4px solid ${colors.primary}` }}>
                    <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textDark, lineHeight: '1.6' }}>{content.page1.section1.receptionDetails}</p>
                  </div>
                )}
                {content.page1.section1.finalMessage && (
                  <p style={{ fontSize: '10pt', fontFamily: bodyFont, color: colors.textMedium, fontStyle: 'italic', marginTop: '0.1in' }}>"{content.page1.section1.finalMessage}"</p>
                )}
              </div>
              <div style={{ padding: '0.15in', backgroundColor: colors.creamOffWhite, border: `2px solid ${colors.primary}`, textAlign: 'center' }}>
                <p style={{ fontSize: '8pt', fontWeight: '700', color: colors.primary, marginBottom: '0.08in', fontFamily: headingFont, textTransform: 'uppercase' }}>View Online</p>
                <QRCode value={memorialUrl} size={70} style={{ height: "auto", maxWidth: "100%", width: "100%" }} viewBox={`0 0 256 256`} fgColor={colors.primary} bgColor="#FFFFFF" />
                <p style={{ fontSize: '6pt', color: colors.textMedium, marginTop: '0.05in', fontFamily: bodyFont }}>Scan to view</p>
              </div>
              <div style={{ textAlign: 'center', paddingTop: '0.1in', marginTop: '0.1in', borderTop: `1px solid ${colors.textMedium}20` }}>
                <Image src="/img/logo-new.png" alt="My Life, My Story" width={40} height={20} style={{ objectFit: 'contain', margin: '0 auto' }} />
                <p style={{ fontSize: '6pt', color: colors.textMedium, marginTop: '2pt', fontFamily: bodyFont }}>Created with My Life, My Story</p>
              </div>
            </div>

            {/* Panel 2 - Grid layout */}
            <div className="trifold-panel" style={{ padding: '0.4in', backgroundColor: colors.creamOffWhite, display: 'grid', gridTemplateRows: 'auto 1fr', gap: '0.2in' }}>
              <h3 style={{ fontSize: '18pt', color: colors.primary, fontFamily: headingFont, fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', borderBottom: `3px solid ${colors.primary}`, paddingBottom: '0.1in' }}>
                {content.page1.section2.heading || 'Order of Service'}
              </h3>
              <div style={{ display: 'grid', gap: '0.1in' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '0.1in', padding: '0.1in', backgroundColor: colors.background }}>
                  <strong style={{ fontFamily: headingFont, color: colors.primary }}>Date:</strong>
                  <span style={{ fontFamily: bodyFont }}>{content.page1.section2.date}</span>
                </div>
                {content.page1.section2.visitation && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '0.1in', padding: '0.1in', backgroundColor: colors.background }}>
                    <strong style={{ fontFamily: headingFont, color: colors.primary }}>Visitation:</strong>
                    <span style={{ fontFamily: bodyFont }}>{content.page1.section2.visitation}</span>
                  </div>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '0.1in', padding: '0.1in', backgroundColor: colors.background }}>
                  <strong style={{ fontFamily: headingFont, color: colors.primary }}>Service:</strong>
                  <span style={{ fontFamily: bodyFont }}>{content.page1.section2.service}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '0.1in', padding: '0.1in', backgroundColor: colors.background }}>
                  <strong style={{ fontFamily: headingFont, color: colors.primary }}>Location:</strong>
                  <span style={{ fontFamily: bodyFont }}>{content.page1.section2.location}</span>
                </div>
                {content.page1.section2.eventList && content.page1.section2.eventList.length > 0 && content.page1.section2.eventList[0].label && (
                  <div style={{ marginTop: '0.1in', padding: '0.1in', backgroundColor: colors.background }}>
                    {content.page1.section2.eventList.map((event: any, idx: number) => (
                      <div key={idx} style={{ marginBottom: '0.1in', padding: '0.1in', borderLeft: `3px solid ${colors.primary}` }}>
                        <p style={{ fontSize: '9pt', fontWeight: '600', color: colors.primary, fontFamily: headingFont, marginBottom: '2pt' }}>{event.label}</p>
                        <p style={{ fontSize: '8pt', fontFamily: bodyFont, color: colors.textDark }}>{event.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Panel 3 - Grid layout */}
            <div className="trifold-panel" style={{ padding: '0.4in', backgroundColor: colors.background, display: 'grid', gridTemplateRows: 'auto auto 1fr', gap: '0.15in', position: 'relative' }}>
              {content.page1.section3.bgImg && (
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.1, backgroundImage: `url(${content.page1.section3.bgImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
              )}
              <div style={{ position: 'relative', zIndex: 1 }}>
                {content.page1.section3.name && (
                  <h1 style={{ fontFamily: headingFont, fontSize: '28pt', color: colors.primary, fontWeight: '700', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '0.15in' }}>
                    {content.page1.section3.name}
                  </h1>
                )}
                {content.page1.section3.DOB && content.page1.section3.DOD && (
                  <p style={{ fontSize: '12pt', color: colors.textMedium, fontFamily: bodyFont, fontWeight: '500', borderTop: `2px solid ${colors.primary}`, borderBottom: `2px solid ${colors.primary}`, padding: '0.1in 0' }}>
                    {content.page1.section3.DOB} - {content.page1.section3.DOD}
                  </p>
                )}
                {content.page1.section3.bibleVerse && (
                  <div style={{ marginTop: '0.2in', padding: '0.15in', backgroundColor: colors.creamOffWhite, borderLeft: `4px solid ${colors.primary}` }}>
                    <p style={{ fontSize: '10pt', fontFamily: bodyFont, color: colors.textDark, lineHeight: '1.7', fontStyle: 'italic' }}>"{content.page1.section3.bibleVerse}"</p>
                    {content.page1.section3.bibleVerseReference && (
                      <p style={{ fontSize: '8pt', color: colors.textMedium, textAlign: 'right', marginTop: '0.1in' }}>— {content.page1.section3.bibleVerseReference}</p>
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
          <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%', gap: '2px', backgroundColor: '#E0E0E0' }}>
            <div className="trifold-panel" style={{ padding: '0.4in', backgroundColor: colors.creamOffWhite, display: 'grid', gap: '0.15in' }}>
              <h3 style={{ fontSize: '16pt', color: colors.primary, fontFamily: headingFont, fontWeight: '700', textTransform: 'uppercase', borderBottom: `2px solid ${colors.primary}`, paddingBottom: '0.1in' }}>
                {content.page1.section2.heading || 'Order of Service'}
              </h3>
              {content.page1.section2.survivedBy && (
                <div style={{ padding: '0.15in', backgroundColor: colors.background, borderLeft: `4px solid ${colors.primary}` }}>
                  <p style={{ fontSize: '9pt', fontWeight: '700', color: colors.primary, marginBottom: '0.05in', fontFamily: headingFont, textTransform: 'uppercase' }}>Survived By</p>
                  <p style={{ fontSize: '8pt', fontFamily: bodyFont, color: colors.textDark }}>{content.page1.section2.survivedBy}</p>
                </div>
              )}
              {content.page1.section2.precededBy && (
                <div style={{ padding: '0.15in', backgroundColor: colors.background, borderLeft: `4px solid ${colors.primary}` }}>
                  <p style={{ fontSize: '9pt', fontWeight: '700', color: colors.primary, marginBottom: '0.05in', fontFamily: headingFont, textTransform: 'uppercase' }}>Preceded By</p>
                  <p style={{ fontSize: '8pt', fontFamily: bodyFont, color: colors.textDark }}>{content.page1.section2.precededBy}</p>
                </div>
              )}
              {content.page1.section2.acknowledgement && (
                <div style={{ padding: '0.15in', backgroundColor: colors.background, borderLeft: `4px solid ${colors.primary}` }}>
                  <p style={{ fontSize: '8pt', fontFamily: bodyFont, color: colors.textDark, fontStyle: 'italic' }}>{content.page1.section2.acknowledgement}</p>
                </div>
              )}
              {content.page1.section2.pallbearers && content.page1.section2.pallbearers.length > 0 && content.page1.section2.pallbearers[0] && (
                <div style={{ padding: '0.15in', backgroundColor: colors.background, borderLeft: `4px solid ${colors.primary}` }}>
                  <p style={{ fontSize: '9pt', fontWeight: '700', color: colors.primary, marginBottom: '0.05in', fontFamily: headingFont, textTransform: 'uppercase' }}>Pallbearers</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2pt' }}>
                    {content.page1.section2.pallbearers.map((name: string, idx: number) => (
                      <p key={idx} style={{ fontSize: '8pt', fontFamily: bodyFont, color: colors.textDark }}>• {name}</p>
                    ))}
                  </div>
                </div>
              )}
              {content.page1.section2.eventList && content.page1.section2.eventList.length > 0 && content.page1.section2.eventList[0].label && (
                <div style={{ padding: '0.15in', backgroundColor: colors.background, borderLeft: `4px solid ${colors.primary}` }}>
                  <p style={{ fontSize: '9pt', fontWeight: '700', color: colors.primary, marginBottom: '0.05in', fontFamily: headingFont, textTransform: 'uppercase' }}>Events</p>
                  {content.page1.section2.eventList.map((event: any, idx: number) => (
                    <div key={idx} style={{ marginBottom: '0.05in' }}>
                      <p style={{ fontSize: '8pt', fontWeight: '600', color: colors.primary, fontFamily: headingFont }}>{event.label}</p>
                      <p style={{ fontSize: '8pt', fontFamily: bodyFont, color: colors.textDark }}>{event.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="trifold-panel" style={{ padding: '0.4in', backgroundColor: colors.background, display: 'grid', gap: '0.2in' }}>
              {content.page2.section1.bgImg1 && (
                <div style={{ marginBottom: '0.15in', textAlign: 'center' }}>
                  <Image src={content.page2.section1.bgImg1} alt="Memorial" width={200} height={120} style={{ objectFit: 'cover', borderRadius: '4px', border: `2px solid ${colors.primary}` }} />
                </div>
              )}
              {content.page2.section1.heading && (
                <h2 style={{ fontSize: '20pt', color: colors.primary, fontFamily: headingFont, fontWeight: '700', textTransform: 'uppercase', borderBottom: `3px solid ${colors.primary}`, paddingBottom: '0.1in' }}>
                  {content.page2.section1.heading}
                </h2>
              )}
              {content.page2.section1.description && (
                <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textDark, lineHeight: '1.8' }}>{content.page2.section1.description}</p>
              )}
              {content.page2.section1.bgImg2 && (
                <div style={{ marginTop: '0.15in', textAlign: 'center' }}>
                  <Image src={content.page2.section1.bgImg2} alt="Memorial" width={200} height={120} style={{ objectFit: 'cover', borderRadius: '4px', border: `2px solid ${colors.primary}` }} />
                </div>
              )}
            </div>

            <div className="trifold-panel" style={{ padding: '0.4in', backgroundColor: colors.creamOffWhite, display: 'grid', gap: '0.15in' }}>
              {content.page2.section2.heading && (
                <h3 style={{ fontSize: '18pt', color: colors.primary, fontFamily: headingFont, fontWeight: '700', textTransform: 'uppercase', borderBottom: `3px solid ${colors.primary}`, paddingBottom: '0.1in' }}>
                  {content.page2.section2.heading}
                </h3>
              )}
              {content.page2.section2.bgImg && (
                <div style={{ marginBottom: '0.15in', textAlign: 'center' }}>
                  <Image src={content.page2.section2.bgImg} alt="Acknowledgments" width={180} height={100} style={{ objectFit: 'cover', borderRadius: '4px', border: `2px solid ${colors.primary}` }} />
                </div>
              )}
              {content.page2.section2.description && (
                <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textDark, lineHeight: '1.8' }}>{content.page2.section2.description}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Back Middle Panel - Poem/Scripture */}
      {showOutside && (
        <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl" style={{ marginTop: '1rem' }}>
          <div style={{ 
            padding: '0.4in', 
            backgroundColor: colors.background,
            border: `2px solid ${colors.primary}`,
            display: 'grid',
            gap: '0.2in',
            minHeight: '3in'
          }}>
            {content.page2.section3.title && (
              <h3 style={{ 
                fontSize: '20pt', 
                color: colors.primary, 
                fontFamily: headingFont, 
                fontWeight: '700',
                textTransform: 'uppercase',
                textAlign: 'center',
                borderBottom: `3px solid ${colors.primary}`, 
                paddingBottom: '0.1in'
              }}>
                {content.page2.section3.title}
              </h3>
            )}
            {content.page2.section3.content && (
              <div style={{ 
                padding: '0.2in', 
                backgroundColor: colors.creamOffWhite, 
                borderRadius: '4px',
                border: `2px solid ${colors.primary}`
              }}>
                <p style={{ 
                  fontSize: '10pt', 
                  lineHeight: '1.8', 
                  color: colors.textDark, 
                  fontFamily: bodyFont,
                  fontStyle: 'italic',
                  textAlign: 'center',
                  whiteSpace: 'pre-line'
                }}>
                  {content.page2.section3.content}
                </p>
              </div>
            )}
            {content.page2.section3.author && (
              <p style={{ 
                fontSize: '9pt', 
                color: colors.textMedium, 
                marginTop: '0.1in', 
                fontFamily: headingFont,
                fontStyle: 'italic',
                textAlign: 'right'
              }}>
                — {content.page2.section3.author}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default ModernLayout;

