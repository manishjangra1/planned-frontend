/**
 * Red Layout Component
 * Bold, dramatic asymmetric layout with strong visual impact
 */

'use client';

import React from 'react';
import Image from 'next/image';
import QRCode from '@/app/components/shared/LazyQRCode';
import { TrifoldLayoutProps } from './types';
import { createThemedColors } from './utils';
import { BrandingWatermark } from '../../../shared/Watermark';

const RedLayout: React.FC<TrifoldLayoutProps> = ({ content, config, memorialUrl, showPage = 'both' }) => {
  const showOutside = showPage === 'both' || showPage === 'outside';
  const showInside = showPage === 'both' || showPage === 'inside';

  const colors = React.useMemo(() => createThemedColors(config?.colorScheme), [config]);
  const headingFont = config?.fonts?.heading || "'Playfair Display', serif";
  const bodyFont = config?.fonts?.body || "'Lato', sans-serif";

  return (
    <>
      {showOutside && (
        <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl">
          <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
            {/* Panel 1 - Left: Bold left-aligned with strong borders */}
            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in 0.4in', 
                backgroundColor: config?.colorScheme?.background || colors.creamLight,
                borderRight: '3px solid ' + colors.brownAccent,
                position: 'relative'
              }}
            >
              {content.page1.section1.intermentTitle && (
                <h3 style={{ 
                  fontFamily: headingFont, 
                  fontSize: '20pt', 
                  color: colors.brownDark, 
                  marginBottom: '0.25in', 
                  fontWeight: '700',
                  textAlign: 'left',
                  borderLeft: `4px solid ${colors.brownAccent}`,
                  paddingLeft: '0.15in'
                }}>
                  {content.page1.section1.intermentTitle}
                </h3>
              )}
              {content.page1.section1.intermentLocationName && (
                <p style={{ 
                  fontSize: '12pt', 
                  fontFamily: headingFont, 
                  fontWeight: '600', 
                  color: colors.textDark, 
                  marginBottom: '0.15in',
                  textAlign: 'left'
                }}>
                  {content.page1.section1.intermentLocationName}
                </p>
              )}
              {content.page1.section1.intermentAddress && (
                <p style={{ 
                  fontSize: '10pt', 
                  fontFamily: bodyFont, 
                  color: colors.textMedium, 
                  marginBottom: '0.2in',
                  textAlign: 'left'
                }}>
                  {content.page1.section1.intermentAddress}
                </p>
              )}
              {content.page1.section1.receptionDetails && (
                <div style={{ 
                  padding: '0.2in', 
                  backgroundColor: colors.creamOffWhite, 
                  borderLeft: `4px solid ${colors.brownAccent}`,
                  marginBottom: '0.2in',
                  textAlign: 'left'
                }}>
                  <p style={{ 
                    fontSize: '10pt', 
                    fontFamily: bodyFont, 
                    color: colors.textDark, 
                    lineHeight: '1.6' 
                  }}>
                    {content.page1.section1.receptionDetails}
                  </p>
                </div>
              )}
              {content.page1.section1.finalMessage && (
                <p style={{ 
                  fontSize: '11pt', 
                  fontFamily: headingFont, 
                  fontStyle: 'italic', 
                  color: colors.brownMedium, 
                  marginTop: '0.2in',
                  borderTop: `1px solid ${colors.brownAccent}40`,
                  paddingTop: '0.15in',
                  textAlign: 'left'
                }}>
                  "{content.page1.section1.finalMessage}"
                </p>
              )}
              
              <div style={{ 
                position: 'absolute', 
                bottom: '0.2in', 
                right: '0.2in', 
                padding: '0.15in', 
                backgroundColor: colors.creamOffWhite, 
                border: `2px solid ${colors.brownAccent}`, 
                textAlign: 'center' 
              }}>
                <p style={{ fontSize: '8pt', fontWeight: '700', color: colors.brownDark, marginBottom: '0.08in', fontFamily: headingFont }}>View Online</p>
                <QRCode value={memorialUrl} size={75} style={{ height: "auto", maxWidth: "100%", width: "100%" }} viewBox={`0 0 256 256`} fgColor={colors.brownDark} bgColor="#FFFFFF" />
                <p style={{ fontSize: '6pt', color: colors.textMedium, marginTop: '0.05in', fontFamily: bodyFont }}>Scan to view</p>
              </div>
              <BrandingWatermark className="absolute bottom-6 right-6 z-[100]" />
            </div>

            {/* Panel 2 - Center: Right-aligned with bold styling */}
            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in 0.4in', 
                backgroundColor: colors.creamOffWhite,
                borderRight: '3px solid ' + colors.brownAccent,
                textAlign: 'right'
              }}
            >
              <h3 style={{ 
                fontSize: '22pt', 
                color: colors.brownDark, 
                fontFamily: headingFont, 
                fontWeight: '700', 
                marginBottom: '0.3in',
                textAlign: 'right',
                borderRight: `4px solid ${colors.brownAccent}`,
                paddingRight: '0.15in'
              }}>
                {content.page1.section2.heading || 'Order of Service'}
              </h3>
              <div style={{ 
                padding: '0.2in', 
                backgroundColor: colors.cream, 
                borderRight: `4px solid ${colors.brownAccent}`,
                textAlign: 'right'
              }}>
                <p style={{ fontSize: '11pt', marginBottom: '8pt', fontFamily: bodyFont, textAlign: 'right' }}>
                  <strong style={{ color: colors.brownDark, fontFamily: headingFont }}>Date:</strong> {content.page1.section2.date}
                </p>
                {content.page1.section2.visitation && (
                  <p style={{ fontSize: '11pt', marginBottom: '8pt', fontFamily: bodyFont, textAlign: 'right' }}>
                    <strong style={{ color: colors.brownDark, fontFamily: headingFont }}>Visitation:</strong> {content.page1.section2.visitation}
                  </p>
                )}
                <p style={{ fontSize: '11pt', marginBottom: '8pt', fontFamily: bodyFont, textAlign: 'right' }}>
                  <strong style={{ color: colors.brownDark, fontFamily: headingFont }}>Service:</strong> {content.page1.section2.service}
                </p>
                <p style={{ fontSize: '11pt', fontFamily: bodyFont, textAlign: 'right' }}>
                  <strong style={{ color: colors.brownDark, fontFamily: headingFont }}>Location:</strong> {content.page1.section2.location}
                </p>
              </div>
              {content.page1.section2.eventList && content.page1.section2.eventList.length > 0 && content.page1.section2.eventList[0].label && (
                <div style={{ marginTop: '0.2in', padding: '0.15in', backgroundColor: colors.cream, borderRight: `4px solid ${colors.brownAccent}` }}>
                  {content.page1.section2.eventList.map((event: any, idx: number) => (
                    <div key={idx} style={{ marginBottom: '1pt', padding: '1pt 4pt', textAlign: 'right' }}>
                      <p style={{ fontSize: '8pt', fontWeight: '600', color: colors.brownDark, fontFamily: headingFont, margin: 0, lineHeight: 1.2 }}>{event.label}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Panel 3 - Right: Centered with dramatic background */}
            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in', 
                backgroundColor: colors.creamLight,
                position: 'relative'
              }}
            >
              {content.page1.section3.bgImg && (
                <div style={{ 
                  position: 'absolute', 
                  top: 0, 
                  left: 0, 
                  right: 0, 
                  bottom: 0, 
                  opacity: 0.2, 
                  backgroundImage: `url(${content.page1.section3.bgImg})`, 
                  backgroundSize: 'cover', 
                  backgroundPosition: 'center' 
                }} />
              )}
              <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
                {content.page1.section3.name && (
                  <h1 style={{ 
                    fontFamily: headingFont, 
                    fontSize: '38pt', 
                    color: colors.brownDark, 
                    marginBottom: '0.2in', 
                    fontWeight: '700',
                    textAlign: 'center'
                  }}>
                    {content.page1.section3.name}
                  </h1>
                )}
                {content.page1.section3.DOB && content.page1.section3.DOD && (
                  <p style={{ 
                    fontSize: '14pt', 
                    color: colors.brownMedium, 
                    fontFamily: headingFont, 
                    fontWeight: '600', 
                    marginBottom: '0.3in',
                    borderTop: `2px solid ${colors.brownAccent}`,
                    borderBottom: `2px solid ${colors.brownAccent}`,
                    padding: '0.15in 0',
                    textAlign: 'center'
                  }}>
                    {content.page1.section3.DOB} - {content.page1.section3.DOD}
                  </p>
                )}
                {content.page1.section3.bibleVerse && (
                  <div style={{ 
                    marginTop: '0.3in', 
                    padding: '0.2in', 
                    backgroundColor: colors.creamOffWhite, 
                    borderLeft: `4px solid ${colors.brownAccent}`,
                    textAlign: 'left'
                  }}>
                    <p style={{ 
                      fontSize: '12pt', 
                      fontStyle: 'italic', 
                      color: colors.brownDark, 
                      fontFamily: headingFont, 
                      lineHeight: '1.8' 
                    }}>
                      "{content.page1.section3.bibleVerse}"
                    </p>
                    {content.page1.section3.bibleVerseReference && (
                      <p style={{ fontSize: '10pt', color: colors.brownMedium, textAlign: 'right', marginTop: '0.1in' }}>— {content.page1.section3.bibleVerseReference}</p>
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
            {/* Inside panels with similar bold styling */}
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: colors.creamOffWhite, borderRight: `3px solid ${colors.brownAccent}` }}>
              {content.page1.section2.survivedBy && (
                <div style={{ padding: '0.15in', backgroundColor: colors.cream, borderLeft: `4px solid ${colors.brownAccent}`, marginBottom: '0.15in' }}>
                  <p style={{ fontSize: '10pt', fontWeight: '700', color: colors.brownDark, marginBottom: '6pt', fontFamily: headingFont }}>Survived By</p>
                  <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textDark }}>{content.page1.section2.survivedBy}</p>
                </div>
              )}
              {content.page1.section2.precededBy && (
                <div style={{ padding: '0.15in', backgroundColor: colors.cream, borderLeft: `4px solid ${colors.brownAccent}`, marginBottom: '0.15in' }}>
                  <p style={{ fontSize: '10pt', fontWeight: '700', color: colors.brownDark, marginBottom: '6pt', fontFamily: headingFont }}>Preceded By</p>
                  <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textDark }}>{content.page1.section2.precededBy}</p>
                </div>
              )}
              {content.page1.section2.acknowledgement && (
                <div style={{ padding: '0.15in', backgroundColor: colors.cream, borderLeft: `4px solid ${colors.brownAccent}`, marginBottom: '0.15in' }}>
                  <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textDark, fontStyle: 'italic' }}>{content.page1.section2.acknowledgement}</p>
                </div>
              )}
              {content.page1.section2.pallbearers && content.page1.section2.pallbearers.length > 0 && content.page1.section2.pallbearers[0] && (
                <div style={{ padding: '0.15in', backgroundColor: colors.cream, borderLeft: `4px solid ${colors.brownAccent}` }}>
                  <p style={{ fontSize: '10pt', fontWeight: '700', color: colors.brownDark, marginBottom: '6pt', fontFamily: headingFont }}>Pallbearers</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4pt' }}>
                    {content.page1.section2.pallbearers.map((name: string, idx: number) => (
                      <p key={idx} style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textDark }}>• {name}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: colors.creamLight, borderRight: `3px solid ${colors.brownAccent}` }}>
              {content.page2.section1.bgImg1 && (
                <div style={{ marginBottom: '0.2in', textAlign: 'left' }}>
                  <Image src={content.page2.section1.bgImg1} alt="Memorial" width={200} height={150} style={{ objectFit: 'cover', border: `3px solid ${colors.brownAccent}` }} />
                </div>
              )}
              {content.page2.section1.heading && (
                <h2 style={{ 
                  fontSize: '24pt', 
                  color: colors.brownDark, 
                  fontFamily: headingFont, 
                  fontWeight: '700', 
                  marginBottom: '0.2in',
                  borderLeft: `4px solid ${colors.brownAccent}`,
                  paddingLeft: '0.15in'
                }}>
                  {content.page2.section1.heading}
                </h2>
              )}
              {content.page2.section1.description && (
                <div style={{ padding: '0.2in', backgroundColor: colors.creamOffWhite, borderLeft: `4px solid ${colors.brownAccent}` }}>
                  <p style={{ fontSize: '10pt', fontFamily: bodyFont, color: colors.textDark, lineHeight: '1.8' }}>{content.page2.section1.description}</p>
                </div>
              )}
              {content.page2.section1.bgImg2 && (
                <div style={{ marginTop: '0.2in', textAlign: 'right' }}>
                  <Image src={content.page2.section1.bgImg2} alt="Memorial" width={200} height={150} style={{ objectFit: 'cover', border: `3px solid ${colors.brownAccent}` }} />
                </div>
              )}
            </div>

            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: colors.creamOffWhite }}>
              {content.page2.section2.heading && (
                <h3 style={{ 
                  fontSize: '20pt', 
                  color: colors.brownDark, 
                  fontFamily: headingFont, 
                  fontWeight: '700', 
                  marginBottom: '0.2in',
                  textAlign: 'right',
                  borderRight: `4px solid ${colors.brownAccent}`,
                  paddingRight: '0.15in'
                }}>
                  {content.page2.section2.heading}
                </h3>
              )}
              {content.page2.section2.bgImg && (
                <div style={{ marginBottom: '0.2in', textAlign: 'right' }}>
                  <Image src={content.page2.section2.bgImg} alt="Acknowledgments" width={180} height={120} style={{ objectFit: 'cover', border: `3px solid ${colors.brownAccent}` }} />
                </div>
              )}
              {content.page2.section2.description && (
                <div style={{ padding: '0.2in', backgroundColor: colors.cream, borderRight: `4px solid ${colors.brownAccent}`, textAlign: 'right' }}>
                  <p style={{ fontSize: '10pt', fontFamily: bodyFont, color: colors.textDark, lineHeight: '1.8' }}>{content.page2.section2.description}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Back Middle Panel */}
      {showOutside && (
        <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl" style={{ marginTop: '1rem' }}>
          <div style={{ 
            padding: '0.5in', 
            backgroundColor: colors.creamLight,
            border: `3px solid ${colors.brownAccent}`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            minHeight: '4in'
          }}>
            {content.page2.section3.title && (
              <h3 style={{ 
                fontSize: '24pt', 
                color: colors.brownDark, 
                marginBottom: '0.3in', 
                fontFamily: headingFont, 
                fontWeight: '700',
                borderBottom: `3px solid ${colors.brownAccent}`,
                paddingBottom: '0.15in',
                width: '100%',
                maxWidth: '80%'
              }}>
                {content.page2.section3.title}
              </h3>
            )}
            {content.page2.section3.content && (
              <div style={{ 
                padding: '0.3in', 
                backgroundColor: colors.creamOffWhite, 
                borderLeft: `4px solid ${colors.brownAccent}`,
                maxWidth: '80%',
                textAlign: 'left'
              }}>
                <p style={{ 
                  fontSize: '12pt', 
                  lineHeight: '2', 
                  color: colors.textDark, 
                  fontFamily: bodyFont,
                  fontStyle: 'italic',
                  whiteSpace: 'pre-line'
                }}>
                  {content.page2.section3.content}
                </p>
              </div>
            )}
            {content.page2.section3.author && (
              <p style={{ 
                fontSize: '11pt', 
                color: colors.brownMedium, 
                marginTop: '0.2in', 
                fontFamily: headingFont,
                fontStyle: 'italic',
                textAlign: 'left',
                width: '100%',
                maxWidth: '80%'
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

export default RedLayout;

