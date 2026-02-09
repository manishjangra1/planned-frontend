/**
 * Classic Layout Component
 * Traditional centered layout with borders
 */

'use client';

import React from 'react';
import Image from 'next/image';
import QRCode from '@/app/components/shared/LazyQRCode';
import { TrifoldLayoutProps } from './types';
import { createThemedColors } from './utils';

const ClassicLayout: React.FC<TrifoldLayoutProps> = ({ content, config, memorialUrl, showPage = 'both', backgroundColor }) => {
  const showOutside = showPage === 'both' || showPage === 'outside';
  const showInside = showPage === 'both' || showPage === 'inside';

  const elegantColors = React.useMemo(() => createThemedColors(config?.colorScheme), [config]);
  const headingFont = config?.fonts?.heading || "'Playfair Display', serif";
  const bodyFont = config?.fonts?.body || "'Open Sans', sans-serif";

  return (
    <>
      {/* OUTSIDE PANELS - Traditional centered layout with borders */}
      {showOutside && (
        <div 
          className="print-container trifold-outside-panel trifold-responsive mx-auto mb-8 shadow-xl"
          style={{ backgroundColor: backgroundColor || config?.colorScheme?.background || '#ffffff' }}
        >
          <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
            {/* Panel 1 - Left (Back Cover) - Centered with border */}
            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in 0.4in', 
                backgroundColor: elegantColors.creamLight, 
                borderRight: '2px solid #E0D5C0',
                border: '1px solid #D4C5A9',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                textAlign: 'center'
              }}
            >
              <div style={{ width: '100%', maxWidth: '90%' }}>
                {content.page1.section1.intermentTitle && (
                  <h3 style={{ 
                    fontFamily: headingFont, 
                    fontSize: '20pt', 
                    color: elegantColors.brownDark, 
                    marginBottom: '0.3in', 
                    textAlign: 'center', 
                    fontWeight: '700',
                    borderBottom: '2px solid ' + elegantColors.brownAccent,
                    paddingBottom: '0.15in'
                  }}>
                    {content.page1.section1.intermentTitle}
                  </h3>
                )}
                {content.page1.section1.intermentLocationName && (
                  <p style={{ 
                    fontSize: '12pt', 
                    lineHeight: '1.8', 
                    color: elegantColors.textDark, 
                    textAlign: 'center', 
                    marginBottom: '0.2in', 
                    fontFamily: headingFont, 
                    fontWeight: '600' 
                  }}>
                    {content.page1.section1.intermentLocationName}
                  </p>
                )}
                {content.page1.section1.intermentAddress && (
                  <p style={{ 
                    fontSize: '10pt', 
                    lineHeight: '1.6', 
                    color: elegantColors.textMedium, 
                    textAlign: 'center', 
                    marginBottom: '0.25in', 
                    fontFamily: bodyFont 
                  }}>
                    {content.page1.section1.intermentAddress}
                  </p>
                )}
                {content.page1.section1.receptionDetails && (
                  <div style={{ 
                    backgroundColor: elegantColors.creamOffWhite, 
                    padding: '0.2in', 
                    borderRadius: '6px', 
                    marginBottom: '0.2in', 
                    border: `2px solid ${elegantColors.brownAccent}`,
                    textAlign: 'center'
                  }}>
                    <p style={{ 
                      fontSize: '10pt', 
                      color: elegantColors.textDark, 
                      textAlign: 'center', 
                      lineHeight: '1.6', 
                      fontFamily: bodyFont 
                    }}>
                      {content.page1.section1.receptionDetails}
                    </p>
                  </div>
                )}
                {content.page1.section1.finalMessage && (
                  <p style={{ 
                    fontSize: '11pt', 
                    fontStyle: 'italic', 
                    color: elegantColors.brownMedium, 
                    textAlign: 'center', 
                    marginBottom: '0.2in', 
                    fontFamily: headingFont, 
                    lineHeight: '1.8',
                    borderTop: '1px solid ' + elegantColors.brownAccent,
                    paddingTop: '0.15in'
                  }}>
                    "{content.page1.section1.finalMessage}"
                  </p>
                )}
              </div>
              <div style={{ 
                backgroundColor: elegantColors.creamOffWhite, 
                padding: '0.2in', 
                borderRadius: '6px', 
                marginTop: 'auto',
                border: `2px solid ${elegantColors.brownAccent}`, 
                textAlign: 'center' 
              }}>
                <p style={{ fontSize: '9pt', color: elegantColors.brownDark, fontWeight: '600', marginBottom: '0.1in', fontFamily: headingFont }}>View Online Memorial</p>
                <div style={{ width: '1.2in', height: '1.2in', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'white', padding: '0.1in', borderRadius: '6px', border: `2px solid ${elegantColors.brownAccent}` }}>
                  <QRCode value={memorialUrl} size={96} style={{ height: "auto", maxWidth: "100%", width: "100%" }} viewBox={`0 0 256 256`} fgColor={elegantColors.brownDark} bgColor="#FFFFFF" />
                </div>
                <p style={{ fontSize: '7pt', color: elegantColors.textMedium, marginTop: '0.05in', fontFamily: bodyFont }}>Scan to view online</p>
              </div>
              <div style={{ textAlign: 'center', paddingTop: '0.15in', marginTop: '0.2in', borderTop: `1px solid ${elegantColors.brownAccent}` }}>
                <Image src="/img/logo-new.png" alt="My Life, My Story" width={50} height={25} style={{ objectFit: 'contain', margin: '0 auto' }} />
                <p style={{ fontSize: '6pt', color: elegantColors.textMedium, marginTop: '2pt', fontFamily: bodyFont }}>Created with My Life, My Story</p>
              </div>
            </div>

            {/* Panel 2 - Center (Order of Service) - Centered layout */}
            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in 0.4in', 
                borderRight: '2px solid #E0D5C0',
                backgroundColor: elegantColors.creamOffWhite,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                textAlign: 'center'
              }}
            >
              <div style={{ width: '100%', maxWidth: '90%' }}>
                <h3 style={{
                  fontSize: '22pt',
                  color: elegantColors.brownDark,
                  marginBottom: '0.3in',
                  fontFamily: headingFont,
                  fontWeight: '700',
                  letterSpacing: '0.5px',
                  textAlign: 'center',
                  borderBottom: '2px solid ' + elegantColors.brownAccent,
                  paddingBottom: '0.15in'
                }}>
                  {content.page1.section2.heading || 'Order of Service'}
                </h3>

                <div style={{ 
                  backgroundColor: elegantColors.cream, 
                  padding: '0.3in', 
                  borderRadius: '6px', 
                  border: `2px solid ${elegantColors.brownAccent}`, 
                  marginBottom: '0.25in' 
                }}>
                  <p style={{ fontSize: '11pt', marginBottom: '8pt', fontFamily: bodyFont }}>
                    <strong style={{ color: elegantColors.brownDark, fontFamily: headingFont }}>Date:</strong> {content.page1.section2.date}
                  </p>
                  <p style={{ fontSize: '11pt', marginBottom: '8pt', fontFamily: bodyFont }}>
                    <strong style={{ color: elegantColors.brownDark, fontFamily: headingFont }}>Visitation:</strong> {content.page1.section2.visitation}
                  </p>
                  <p style={{ fontSize: '11pt', marginBottom: '8pt', fontFamily: bodyFont }}>
                    <strong style={{ color: elegantColors.brownDark, fontFamily: headingFont }}>Service:</strong> {content.page1.section2.service}
                  </p>
                  <p style={{ fontSize: '11pt', marginBottom: '0pt', fontFamily: bodyFont }}>
                    <strong style={{ color: elegantColors.brownDark, fontFamily: headingFont }}>Location:</strong> {content.page1.section2.location}
                  </p>
                </div>

                {content.page1.section2.eventList && content.page1.section2.eventList.length > 0 && content.page1.section2.eventList[0].label && (
                  <div style={{ marginTop: '0.2in' }}>
                    {content.page1.section2.eventList.map((event: any, idx: number) => (
                      <div key={idx} style={{ marginBottom: '0.15in', padding: '0.1in', backgroundColor: elegantColors.creamLight, borderRadius: '4px', border: `1px solid ${elegantColors.brownAccent}40` }}>
                        <p style={{ fontSize: '10pt', fontWeight: '600', color: elegantColors.brownDark, fontFamily: headingFont, marginBottom: '4pt' }}>{event.label}</p>
                        <p style={{ fontSize: '9pt', color: elegantColors.textDark, fontFamily: bodyFont }}>{event.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Panel 3 - Right (Front Cover) - Centered with decorative border */}
            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in 0.4in', 
                backgroundColor: elegantColors.creamLight,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                textAlign: 'center',
                position: 'relative',
                border: '2px solid ' + elegantColors.brownAccent
              }}
            >
              {content.page1.section3.bgImg && (
                <div style={{ 
                  position: 'absolute', 
                  top: 0, 
                  left: 0, 
                  right: 0, 
                  bottom: 0, 
                  opacity: 0.15, 
                  zIndex: 0,
                  backgroundImage: `url(${content.page1.section3.bgImg})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                }} />
              )}
              <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: '90%' }}>
                {content.page1.section3.name && (
                  <h1 style={{ 
                    fontFamily: headingFont, 
                    fontSize: '32pt', 
                    color: elegantColors.brownDark, 
                    marginBottom: '0.2in', 
                    fontWeight: '700',
                    textAlign: 'center',
                    textShadow: '1px 1px 2px rgba(0,0,0,0.1)'
                  }}>
                    {content.page1.section3.name}
                  </h1>
                )}
                {content.page1.section3.DOB && content.page1.section3.DOD && (
                  <p style={{ 
                    fontSize: '14pt', 
                    color: elegantColors.brownMedium, 
                    marginBottom: '0.3in', 
                    fontFamily: headingFont,
                    fontWeight: '600',
                    borderTop: '1px solid ' + elegantColors.brownAccent,
                    borderBottom: '1px solid ' + elegantColors.brownAccent,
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
                    backgroundColor: elegantColors.creamOffWhite, 
                    borderRadius: '6px',
                    border: `2px solid ${elegantColors.brownAccent}`
                  }}>
                    <p style={{ 
                      fontSize: '12pt', 
                      fontStyle: 'italic', 
                      color: elegantColors.brownDark, 
                      lineHeight: '1.8', 
                      fontFamily: headingFont,
                      textAlign: 'center',
                      marginBottom: '0.1in'
                    }}>
                      "{content.page1.section3.bibleVerse}"
                    </p>
                    {content.page1.section3.bibleVerseReference && (
                      <p style={{ 
                        fontSize: '10pt', 
                        color: elegantColors.brownMedium, 
                        textAlign: 'right', 
                        fontFamily: bodyFont,
                        fontStyle: 'italic'
                      }}>
                        — {content.page1.section3.bibleVerseReference}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* INSIDE PANELS - Similar centered layout */}
      {showInside && (
        <div 
          className="print-container trifold-inside-panel trifold-responsive mx-auto mb-8 shadow-xl"
          style={{ backgroundColor: backgroundColor || config?.colorScheme?.background || '#ffffff' }}
        >
          <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
            {/* Inside Left - Order of Service details (centered) */}
            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in 0.4in', 
                backgroundColor: elegantColors.creamOffWhite,
                borderRight: '2px solid #E0D5C0',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-start',
                alignItems: 'center',
                textAlign: 'center'
              }}
            >
              <div style={{ width: '100%', maxWidth: '90%' }}>
                <h3 style={{
                  fontSize: '20pt',
                  color: elegantColors.brownDark,
                  marginBottom: '0.25in',
                  fontFamily: headingFont,
                  fontWeight: '700',
                  textAlign: 'center',
                  borderBottom: '2px solid ' + elegantColors.brownAccent,
                  paddingBottom: '0.15in'
                }}>
                  {content.page1.section2.heading || 'Order of Service'}
                </h3>
                {/* Family info section */}
                {content.page1.section2.survivedBy && (
                  <div style={{ marginTop: '0.3in', padding: '0.15in', backgroundColor: elegantColors.cream, borderRadius: '6px', border: `1px solid ${elegantColors.brownAccent}40` }}>
                    <p style={{ fontSize: '10pt', fontWeight: '600', color: elegantColors.brownDark, fontFamily: headingFont, marginBottom: '6pt' }}>Survived By</p>
                    <p style={{ fontSize: '9pt', color: elegantColors.textDark, fontFamily: bodyFont, lineHeight: '1.6', textAlign: 'left' }}>{content.page1.section2.survivedBy}</p>
                  </div>
                )}
                {content.page1.section2.precededBy && (
                  <div style={{ marginTop: '0.15in', padding: '0.15in', backgroundColor: elegantColors.cream, borderRadius: '6px', border: `1px solid ${elegantColors.brownAccent}40` }}>
                    <p style={{ fontSize: '10pt', fontWeight: '600', color: elegantColors.brownDark, fontFamily: headingFont, marginBottom: '6pt' }}>Preceded By</p>
                    <p style={{ fontSize: '9pt', color: elegantColors.textDark, fontFamily: bodyFont, lineHeight: '1.6', textAlign: 'left' }}>{content.page1.section2.precededBy}</p>
                  </div>
                )}
                {content.page1.section2.acknowledgement && (
                  <div style={{ marginTop: '0.15in', padding: '0.15in', backgroundColor: elegantColors.cream, borderRadius: '6px', border: `1px solid ${elegantColors.brownAccent}40` }}>
                    <p style={{ fontSize: '9pt', color: elegantColors.textDark, fontFamily: bodyFont, lineHeight: '1.6', fontStyle: 'italic', textAlign: 'left' }}>{content.page1.section2.acknowledgement}</p>
                  </div>
                )}
                {content.page1.section2.pallbearers && content.page1.section2.pallbearers.length > 0 && content.page1.section2.pallbearers[0] && (
                  <div style={{ marginTop: '0.2in', padding: '0.15in', backgroundColor: elegantColors.cream, borderRadius: '6px', border: `1px solid ${elegantColors.brownAccent}40` }}>
                    <p style={{ fontSize: '10pt', fontWeight: '600', color: elegantColors.brownDark, fontFamily: headingFont, marginBottom: '6pt' }}>Pallbearers</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4pt' }}>
                      {content.page1.section2.pallbearers.map((name: string, idx: number) => (
                        <p key={idx} style={{ fontSize: '9pt', color: elegantColors.textDark, fontFamily: bodyFont, textAlign: 'left' }}>• {name}</p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Inside Center - Obituary (centered with borders) */}
            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in 0.4in', 
                borderRight: '2px solid #E0D5C0',
                backgroundColor: elegantColors.creamLight,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-start',
                alignItems: 'center',
                textAlign: 'center'
              }}
            >
              <div style={{ width: '100%', maxWidth: '90%' }}>
                {content.page2.section1.bgImg1 && (
                  <div style={{ marginBottom: '0.2in', textAlign: 'center' }}>
                    <Image src={content.page2.section1.bgImg1} alt="Memorial" width={200} height={150} style={{ objectFit: 'cover', borderRadius: '6px', border: `2px solid ${elegantColors.brownAccent}` }} />
                  </div>
                )}
                {content.page2.section1.heading && (
                  <h2 style={{ 
                    fontSize: '24pt', 
                    color: elegantColors.brownDark, 
                    marginBottom: '0.2in', 
                    fontFamily: headingFont, 
                    fontWeight: '700',
                    textAlign: 'center',
                    borderBottom: '2px solid ' + elegantColors.brownAccent,
                    paddingBottom: '0.15in'
                  }}>
                    {content.page2.section1.heading}
                  </h2>
                )}
                {content.page2.section1.description && (
                  <div style={{ 
                    padding: '0.2in', 
                    backgroundColor: elegantColors.creamOffWhite, 
                    borderRadius: '6px',
                    border: `1px solid ${elegantColors.brownAccent}40`,
                    textAlign: 'left'
                  }}>
                    <p style={{ 
                      fontSize: '10pt', 
                      lineHeight: '1.8', 
                      color: elegantColors.textDark, 
                      fontFamily: bodyFont 
                    }}>
                      {content.page2.section1.description}
                    </p>
                  </div>
                )}
                {content.page2.section1.bgImg2 && (
                  <div style={{ marginTop: '0.2in', textAlign: 'center' }}>
                    <Image src={content.page2.section1.bgImg2} alt="Memorial" width={200} height={150} style={{ objectFit: 'cover', borderRadius: '6px', border: `2px solid ${elegantColors.brownAccent}` }} />
                  </div>
                )}
              </div>
            </div>

            {/* Inside Right - Acknowledgments (centered) */}
            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in 0.4in', 
                backgroundColor: elegantColors.creamOffWhite,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-start',
                alignItems: 'center',
                textAlign: 'center'
              }}
            >
              <div style={{ width: '100%', maxWidth: '90%' }}>
                {content.page2.section2.heading && (
                  <h3 style={{ 
                    fontSize: '20pt', 
                    color: elegantColors.brownDark, 
                    marginBottom: '0.25in', 
                    fontFamily: headingFont, 
                    fontWeight: '700',
                    textAlign: 'center',
                    borderBottom: '2px solid ' + elegantColors.brownAccent,
                    paddingBottom: '0.15in'
                  }}>
                    {content.page2.section2.heading}
                  </h3>
                )}
                {content.page2.section2.bgImg && (
                  <div style={{ marginBottom: '0.2in', textAlign: 'center' }}>
                    <Image src={content.page2.section2.bgImg} alt="Acknowledgments" width={180} height={120} style={{ objectFit: 'cover', borderRadius: '6px', border: `2px solid ${elegantColors.brownAccent}` }} />
                  </div>
                )}
                {content.page2.section2.description && (
                  <div style={{ 
                    padding: '0.2in', 
                    backgroundColor: elegantColors.cream, 
                    borderRadius: '6px',
                    border: `1px solid ${elegantColors.brownAccent}40`,
                    textAlign: 'left'
                  }}>
                    <p style={{ 
                      fontSize: '10pt', 
                      lineHeight: '1.8', 
                      color: elegantColors.textDark, 
                      fontFamily: bodyFont 
                    }}>
                      {content.page2.section2.description}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Back Middle Panel - Poem/Scripture (centered) */}
      {showOutside && (
        <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl" style={{ marginTop: '1rem' }}>
          <div style={{ 
            padding: '0.5in', 
            backgroundColor: elegantColors.creamLight,
            border: '2px solid ' + elegantColors.brownAccent,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            minHeight: '4in'
          }}>
            {content.page2.section3.title && (
              <h3 style={{ 
                fontSize: '22pt', 
                color: elegantColors.brownDark, 
                marginBottom: '0.3in', 
                fontFamily: headingFont, 
                fontWeight: '700',
                textAlign: 'center',
                borderBottom: '2px solid ' + elegantColors.brownAccent,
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
                backgroundColor: elegantColors.creamOffWhite, 
                borderRadius: '6px',
                border: `2px solid ${elegantColors.brownAccent}`,
                maxWidth: '80%'
              }}>
                <p style={{ 
                  fontSize: '11pt', 
                  lineHeight: '2', 
                  color: elegantColors.textDark, 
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
                fontSize: '10pt', 
                color: elegantColors.brownMedium, 
                marginTop: '0.2in', 
                fontFamily: headingFont,
                fontStyle: 'italic',
                textAlign: 'right',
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

export default ClassicLayout;

