/**
 * Elegant Layout Component
 * Asymmetric layout with decorative elements
 */

'use client';

import React from 'react';
import Image from 'next/image';
import QRCode from '@/app/components/shared/LazyQRCode';
import { TrifoldLayoutProps } from './types';
import { createThemedColors } from './utils';

const ElegantLayout: React.FC<TrifoldLayoutProps> = ({ content, config, memorialUrl, showPage = 'both', backgroundColor }) => {
  console.log('🟣 [ELEGANT LAYOUT] Rendering ElegantLayout with:', {
    showPage,
    configName: config?.name,
    hasContent: !!content,
    backgroundColor: backgroundColor,
    configBackground: config?.colorScheme?.background
  });
  
  const showOutside = showPage === 'both' || showPage === 'outside';
  const showInside = showPage === 'both' || showPage === 'inside';

  const elegantColors = React.useMemo(() => createThemedColors(config?.colorScheme), [config]);
  const headingFont = config?.fonts?.heading || "'Cormorant Garamond', serif";
  const bodyFont = config?.fonts?.body || "'Lato', sans-serif";

  // Get layout structure from config
  const section1Config = config?.layoutStructure?.page1?.section1;
  const section2Config = config?.layoutStructure?.page1?.section2;
  const section3Config = config?.layoutStructure?.page1?.section3;
  const page2Section1Config = config?.layoutStructure?.page2?.section1;
  const page2Section2Config = config?.layoutStructure?.page2?.section2;
  const page2Section3Config = config?.layoutStructure?.page2?.section3;

  return (
    <>
      {/* OUTSIDE PANELS - Asymmetric with decorative elements */}
      {showOutside && (
        <div 
          className="print-container trifold-outside-panel trifold-responsive mx-auto mb-8 shadow-xl"
          style={{ backgroundColor: backgroundColor || config?.colorScheme?.background || '#ffffff' }}
        >
          <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
            {/* Panel 1 - Left (Back Cover) - Asymmetric left-aligned */}
            <div 
              className="trifold-panel" 
              style={{ 
                padding: section1Config?.spacing?.padding || '0.5in 0.4in', 
                backgroundColor: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                  ? config.colorScheme.background
                  : elegantColors.creamLight, 
                borderRight: '1px solid #E0D5C0',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              {/* Decorative corner element */}
              <div style={{
                position: 'absolute',
                top: '0.2in',
                right: '0.2in',
                width: '60px',
                height: '60px',
                border: `2px solid ${elegantColors.brownAccent}`,
                borderBottom: 'none',
                borderLeft: 'none',
                opacity: 0.3
              }} />
              
              <div style={{ 
                position: 'relative', 
                zIndex: 1,
                textAlign: (section1Config?.alignment || 'left') as 'left' | 'center' | 'right',
                paddingLeft: section1Config?.alignment === 'center' ? '0' : '0.2in'
              }}>
                {content.page1.section1.intermentTitle && (
                  <h3 style={{ 
                    fontFamily: headingFont, 
                    fontSize: '18pt', 
                    color: elegantColors.brownDark, 
                    marginBottom: '0.25in', 
                    fontWeight: '600',
                    textAlign: 'left',
                    borderLeft: `4px solid ${elegantColors.brownAccent}`,
                    paddingLeft: '0.15in'
                  }}>
                    {content.page1.section1.intermentTitle}
                  </h3>
                )}
                {content.page1.section1.intermentLocationName && (
                  <p style={{ 
                    fontSize: '11pt', 
                    lineHeight: '1.7', 
                    color: elegantColors.textDark, 
                    marginBottom: '0.15in', 
                    fontFamily: headingFont, 
                    fontWeight: '500',
                    textAlign: 'left'
                  }}>
                    {content.page1.section1.intermentLocationName}
                  </p>
                )}
                {content.page1.section1.intermentAddress && (
                  <p style={{ 
                    fontSize: '9pt', 
                    lineHeight: '1.5', 
                    color: elegantColors.textMedium, 
                    marginBottom: '0.2in', 
                    fontFamily: bodyFont,
                    textAlign: 'left'
                  }}>
                    {content.page1.section1.intermentAddress}
                  </p>
                )}
                {content.page1.section1.receptionDetails && (
                  <div style={{ 
                    backgroundColor: elegantColors.creamOffWhite, 
                    padding: '0.15in', 
                    borderRadius: '0',
                    marginBottom: '0.15in', 
                    borderLeft: `3px solid ${elegantColors.brownAccent}`,
                    textAlign: 'left'
                  }}>
                    <p style={{ 
                      fontSize: '9pt', 
                      color: elegantColors.textDark, 
                      lineHeight: '1.6', 
                      fontFamily: bodyFont 
                    }}>
                      {content.page1.section1.receptionDetails}
                    </p>
                  </div>
                )}
                {content.page1.section1.finalMessage && (
                  <p style={{ 
                    fontSize: '10pt', 
                    fontStyle: 'italic', 
                    color: elegantColors.brownMedium, 
                    marginTop: '0.2in', 
                    fontFamily: headingFont, 
                    lineHeight: '1.7',
                    textAlign: 'left',
                    borderTop: `1px solid ${elegantColors.brownAccent}40`,
                    paddingTop: '0.15in'
                  }}>
                    "{content.page1.section1.finalMessage}"
                  </p>
                )}
              </div>
              
              <div style={{ 
                position: 'absolute',
                bottom: '0.2in',
                left: '0.2in',
                right: '0.2in',
                backgroundColor: elegantColors.creamOffWhite, 
                padding: '0.15in', 
                borderRadius: '0',
                border: `1px solid ${elegantColors.brownAccent}40`, 
                textAlign: 'center' 
              }}>
                <p style={{ fontSize: '8pt', color: elegantColors.brownDark, fontWeight: '600', marginBottom: '0.08in', fontFamily: headingFont }}>View Online Memorial</p>
                <div style={{ width: '1in', height: '1in', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'white', padding: '0.08in', borderRadius: '0', border: `1px solid ${elegantColors.brownAccent}40` }}>
                  <QRCode value={memorialUrl} size={80} style={{ height: "auto", maxWidth: "100%", width: "100%" }} viewBox={`0 0 256 256`} fgColor={elegantColors.brownDark} bgColor="#FFFFFF" />
                </div>
                <p style={{ fontSize: '6pt', color: elegantColors.textMedium, marginTop: '0.05in', fontFamily: bodyFont }}>Scan to view</p>
              </div>
              <div style={{ textAlign: 'center', paddingTop: '0.1in', marginTop: '0.1in', borderTop: `1px solid ${elegantColors.brownAccent}40` }}>
                <Image src="/img/logo-new.png" alt="My Life, My Story" width={40} height={20} style={{ objectFit: 'contain', margin: '0 auto' }} />
                <p style={{ fontSize: '6pt', color: elegantColors.textMedium, marginTop: '2pt', fontFamily: bodyFont }}>Created with My Life, My Story</p>
              </div>
            </div>

            {/* Panel 2 - Center - Asymmetric right-aligned */}
            <div 
              className="trifold-panel" 
              style={{ 
                padding: section2Config?.spacing?.padding || '0.5in 0.4in', 
                borderRight: '1px solid #E0D5C0',
                backgroundColor: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                  ? config.colorScheme.background
                  : elegantColors.creamOffWhite,
                position: 'relative'
              }}
            >
              <div style={{ 
                textAlign: (section2Config?.alignment || 'right') as 'left' | 'center' | 'right',
                paddingRight: section2Config?.alignment === 'center' ? '0' : '0.2in',
                paddingLeft: section2Config?.alignment === 'center' ? '0' : '0'
              }}>
                <h3 style={{
                  fontSize: '20pt',
                  color: elegantColors.brownDark,
                  marginBottom: section2Config?.spacing?.gap || '0.25in',
                  fontFamily: headingFont,
                  fontWeight: '600',
                  textAlign: (section2Config?.alignment || 'right') as 'left' | 'center' | 'right',
                  borderRight: section2Config?.alignment === 'center' ? 'none' : `4px solid ${elegantColors.brownAccent}`,
                  borderLeft: section2Config?.alignment === 'center' ? 'none' : 'none',
                  paddingRight: section2Config?.alignment === 'center' ? '0' : '0.15in',
                  paddingLeft: section2Config?.alignment === 'center' ? '0' : '0'
                }}>
                  {content.page1.section2.heading || 'Order of Service'}
                </h3>

                <div style={{ 
                  backgroundColor: elegantColors.cream, 
                  padding: '0.2in', 
                  borderRadius: '0',
                  borderRight: `3px solid ${elegantColors.brownAccent}`, 
                  marginBottom: '0.2in',
                  textAlign: 'right'
                }}>
                  <p style={{ fontSize: '10pt', marginBottom: '6pt', fontFamily: bodyFont, textAlign: 'right' }}>
                    <strong style={{ color: elegantColors.brownDark, fontFamily: headingFont }}>Date:</strong> {content.page1.section2.date}
                  </p>
                  <p style={{ fontSize: '10pt', marginBottom: '6pt', fontFamily: bodyFont, textAlign: 'right' }}>
                    <strong style={{ color: elegantColors.brownDark, fontFamily: headingFont }}>Visitation:</strong> {content.page1.section2.visitation}
                  </p>
                  <p style={{ fontSize: '10pt', marginBottom: '6pt', fontFamily: bodyFont, textAlign: 'right' }}>
                    <strong style={{ color: elegantColors.brownDark, fontFamily: headingFont }}>Service:</strong> {content.page1.section2.service}
                  </p>
                  <p style={{ fontSize: '10pt', marginBottom: '0pt', fontFamily: bodyFont, textAlign: 'right' }}>
                    <strong style={{ color: elegantColors.brownDark, fontFamily: headingFont }}>Location:</strong> {content.page1.section2.location}
                  </p>
                </div>
                {content.page1.section2.eventList && content.page1.section2.eventList.length > 0 && content.page1.section2.eventList[0].label && (
                  <div style={{ marginTop: '0.15in', padding: '0.15in', backgroundColor: elegantColors.cream, borderRadius: '0', borderRight: `3px solid ${elegantColors.brownAccent}40`, textAlign: 'right' }}>
                    {content.page1.section2.eventList.map((event: any, idx: number) => (
                      <div key={idx} style={{ marginBottom: '0.1in' }}>
                        <p style={{ fontSize: '9pt', fontWeight: '600', color: elegantColors.brownDark, fontFamily: headingFont, marginBottom: '4pt', textAlign: 'right' }}>{event.label}</p>
                        <p style={{ fontSize: '8pt', color: elegantColors.textDark, fontFamily: bodyFont, textAlign: 'right' }}>{event.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Panel 3 - Right (Front Cover) - Centered with asymmetric decorative elements */}
            <div 
              className="trifold-panel" 
              style={{ 
                padding: section3Config?.spacing?.padding || '0.5in', 
                background: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                  ? `linear-gradient(180deg, #FFFFFF 0%, ${config.colorScheme.primary} 100%)`
                  : elegantColors.creamLight,
                backgroundColor: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                  ? undefined
                  : elegantColors.creamLight,
                color: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender') ? 'white' : 'inherit',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              {/* Decorative corner elements */}
              <div style={{
                position: 'absolute',
                top: '0.2in',
                left: '0.2in',
                width: '50px',
                height: '50px',
                border: `2px solid ${elegantColors.brownAccent}`,
                borderTop: 'none',
                borderRight: 'none',
                opacity: 0.3
              }} />
              <div style={{
                position: 'absolute',
                bottom: '0.2in',
                right: '0.2in',
                width: '50px',
                height: '50px',
                border: `2px solid ${elegantColors.brownAccent}`,
                borderBottom: 'none',
                borderLeft: 'none',
                opacity: 0.3
              }} />

              {content.page1.section3.bgImg && (
                <div style={{ 
                  position: 'absolute', 
                  top: 0, 
                  left: 0, 
                  right: 0, 
                  bottom: 0, 
                  opacity: 0.12, 
                  zIndex: 0,
                  backgroundImage: `url(${content.page1.section3.bgImg})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                }} />
              )}
              <div style={{ 
                position: 'relative', 
                zIndex: 1, 
                textAlign: (section3Config?.alignment || 'center') as 'left' | 'center' | 'right', 
                padding: '0.2in' 
              }}>
                {(config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender') && (
                  <p style={{ 
                    fontSize: '9pt', 
                    letterSpacing: '4px', 
                    marginBottom: '0.2in', 
                    opacity: 0.9, 
                    fontFamily: headingFont, 
                    fontWeight: '300',
                    color: config.colorScheme.text,
                    textAlign: 'center'
                  }}>
                    IN LOVING MEMORY OF
                  </p>
                )}
                {content.page1.section3.bgImg && (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender') && (
                  <div style={{ 
                    width: '2.5in', 
                    height: '2.5in', 
                    borderRadius: '0', 
                    overflow: 'hidden', 
                    border: `4px solid ${config.colorScheme.accent}`, 
                    marginBottom: '0.2in', 
                    marginLeft: 'auto',
                    marginRight: 'auto',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.3)' 
                  }}>
                    <Image 
                      src={content.page1.section3.bgImg} 
                      alt={content.page1.section3.name || 'Memorial photo'} 
                      width={250} 
                      height={250} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                    />
                  </div>
                )}
                {content.page1.section3.name && (
                  <h1 style={{ 
                    fontFamily: headingFont, 
                    fontSize: '30pt', 
                    color: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender') 
                      ? config.colorScheme.text 
                      : elegantColors.brownDark, 
                    marginBottom: section3Config?.spacing?.gap || '0.2in', 
                    fontWeight: '600',
                    textAlign: (section3Config?.alignment || 'center') as 'left' | 'center' | 'right',
                    letterSpacing: '1px',
                    textShadow: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender') 
                      ? '0 1px 3px rgba(255,255,255,0.5)' 
                      : 'none'
                  }}>
                    {content.page1.section3.name}
                  </h1>
                )}
                {content.page1.section3.DOB && content.page1.section3.DOD && (
                  <p style={{ 
                    fontSize: '13pt', 
                    color: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender') 
                      ? config.colorScheme.text 
                      : elegantColors.brownMedium, 
                    marginBottom: section3Config?.spacing?.gap || '0.3in', 
                    fontFamily: headingFont,
                    fontWeight: '500',
                    textAlign: (section3Config?.alignment || 'center') as 'left' | 'center' | 'right',
                    borderTop: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender') 
                      ? `1px solid ${config.colorScheme.primary}40` 
                      : `1px solid ${elegantColors.brownAccent}40`,
                    borderBottom: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender') 
                      ? `1px solid ${config.colorScheme.primary}40` 
                      : `1px solid ${elegantColors.brownAccent}40`,
                    padding: '0.15in 0',
                  }}>
                    {content.page1.section3.DOB} - {content.page1.section3.DOD}
                  </p>
                )}
                {content.page1.section3.bibleVerse && (
                  <div style={{ 
                    marginTop: section3Config?.spacing?.sectionGap || '0.3in', 
                    padding: '0.2in', 
                    backgroundColor: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender') 
                      ? 'rgba(255,255,255,0.1)' 
                      : elegantColors.creamOffWhite, 
                    borderRadius: '0',
                    borderLeft: section3Config?.alignment === 'center' ? 'none' : ((config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender') 
                      ? `4px solid ${config.colorScheme.primary}60` 
                      : `4px solid ${elegantColors.brownAccent}`),
                    textAlign: (section3Config?.alignment || 'center') as 'left' | 'center' | 'right'
                  }}>
                    <p style={{ 
                      fontSize: '11pt', 
                      fontStyle: 'italic', 
                      color: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender') 
                        ? config.colorScheme.text 
                        : elegantColors.brownDark, 
                      lineHeight: '1.8', 
                      fontFamily: headingFont,
                      marginBottom: '0.1in'
                    }}>
                      "{content.page1.section3.bibleVerse}"
                    </p>
                    {content.page1.section3.bibleVerseReference && (
                      <p style={{ 
                        fontSize: '9pt', 
                        color: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender') 
                          ? config.colorScheme.text 
                          : elegantColors.brownMedium, 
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

      {/* INSIDE PANELS - Asymmetric layout */}
      {showInside && (
        <div 
          className="print-container trifold-inside-panel trifold-responsive mx-auto mb-8 shadow-xl"
          style={{ backgroundColor: backgroundColor || config?.colorScheme?.background || '#ffffff' }}
        >
          <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
            {/* Inside Left - Left-aligned */}
            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in 0.4in', 
                backgroundColor: elegantColors.creamOffWhite,
                borderRight: '1px solid #E0D5C0',
                textAlign: 'left'
              }}
            >
              <div style={{ paddingLeft: '0.2in' }}>
                <h3 style={{
                  fontSize: '18pt',
                  color: elegantColors.brownDark,
                  marginBottom: '0.25in',
                  fontFamily: headingFont,
                  fontWeight: '600',
                  textAlign: 'left',
                  borderLeft: `4px solid ${elegantColors.brownAccent}`,
                  paddingLeft: '0.15in'
                }}>
                  {content.page1.section2.heading || 'Order of Service'}
                </h3>
                
                {content.page1.section2.survivedBy && (
                  <div style={{ marginTop: '0.2in', padding: '0.15in', backgroundColor: elegantColors.cream, borderRadius: '0', borderLeft: `3px solid ${elegantColors.brownAccent}40` }}>
                    <p style={{ fontSize: '9pt', fontWeight: '600', color: elegantColors.brownDark, fontFamily: headingFont, marginBottom: '6pt' }}>Survived By</p>
                    <p style={{ fontSize: '8pt', color: elegantColors.textDark, fontFamily: bodyFont, lineHeight: '1.6' }}>{content.page1.section2.survivedBy}</p>
                  </div>
                )}
                {content.page1.section2.precededBy && (
                  <div style={{ marginTop: '0.15in', padding: '0.15in', backgroundColor: elegantColors.cream, borderRadius: '0', borderLeft: `3px solid ${elegantColors.brownAccent}40` }}>
                    <p style={{ fontSize: '9pt', fontWeight: '600', color: elegantColors.brownDark, fontFamily: headingFont, marginBottom: '6pt' }}>Preceded By</p>
                    <p style={{ fontSize: '8pt', color: elegantColors.textDark, fontFamily: bodyFont, lineHeight: '1.6' }}>{content.page1.section2.precededBy}</p>
                  </div>
                )}
                {content.page1.section2.acknowledgement && (
                  <div style={{ marginTop: '0.15in', padding: '0.15in', backgroundColor: elegantColors.cream, borderRadius: '0', borderLeft: `3px solid ${elegantColors.brownAccent}40` }}>
                    <p style={{ fontSize: '8pt', color: elegantColors.textDark, fontFamily: bodyFont, lineHeight: '1.6', fontStyle: 'italic' }}>{content.page1.section2.acknowledgement}</p>
                  </div>
                )}
                {content.page1.section2.pallbearers && content.page1.section2.pallbearers.length > 0 && content.page1.section2.pallbearers[0] && (
                  <div style={{ marginTop: '0.15in', padding: '0.15in', backgroundColor: elegantColors.cream, borderRadius: '0', borderLeft: `3px solid ${elegantColors.brownAccent}40` }}>
                    <p style={{ fontSize: '9pt', fontWeight: '600', color: elegantColors.brownDark, fontFamily: headingFont, marginBottom: '6pt' }}>Pallbearers</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4pt' }}>
                      {content.page1.section2.pallbearers.map((name: string, idx: number) => (
                        <p key={idx} style={{ fontSize: '8pt', color: elegantColors.textDark, fontFamily: bodyFont }}>• {name}</p>
                      ))}
                    </div>
                  </div>
                )}
                {content.page1.section2.eventList && content.page1.section2.eventList.length > 0 && content.page1.section2.eventList[0].label && (
                  <div style={{ marginTop: '0.15in', padding: '0.15in', backgroundColor: elegantColors.cream, borderRadius: '0', borderLeft: `3px solid ${elegantColors.brownAccent}40` }}>
                    <p style={{ fontSize: '9pt', fontWeight: '600', color: elegantColors.brownDark, fontFamily: headingFont, marginBottom: '6pt' }}>Events</p>
                    {content.page1.section2.eventList.map((event: any, idx: number) => (
                      <div key={idx} style={{ marginBottom: '0.1in' }}>
                        <p style={{ fontSize: '8pt', fontWeight: '600', color: elegantColors.brownDark, fontFamily: headingFont, marginBottom: '4pt' }}>{event.label}</p>
                        <p style={{ fontSize: '8pt', color: elegantColors.textDark, fontFamily: bodyFont }}>{event.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Inside Center - Centered */}
            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in 0.4in', 
                borderRight: '1px solid #E0D5C0',
                backgroundColor: elegantColors.creamLight,
                textAlign: 'center'
              }}
            >
              {content.page2.section1.bgImg1 && (
                <div style={{ marginBottom: '0.2in', textAlign: 'center' }}>
                  <Image src={content.page2.section1.bgImg1} alt="Memorial" width={200} height={150} style={{ objectFit: 'cover', borderRadius: '0', border: `2px solid ${elegantColors.brownAccent}` }} />
                </div>
              )}
              {content.page2.section1.heading && (
                <h2 style={{ 
                  fontSize: '22pt', 
                  color: elegantColors.brownDark, 
                  marginBottom: '0.2in', 
                  fontFamily: headingFont, 
                  fontWeight: '600',
                  textAlign: 'center',
                  borderBottom: `2px solid ${elegantColors.brownAccent}`,
                  paddingBottom: '0.15in'
                }}>
                  {content.page2.section1.heading}
                </h2>
              )}
              {content.page2.section1.description && (
                <div style={{ 
                  padding: '0.2in', 
                  backgroundColor: elegantColors.creamOffWhite, 
                  borderRadius: '0',
                  borderLeft: `3px solid ${elegantColors.brownAccent}40`,
                  textAlign: 'left'
                }}>
                  <p style={{ 
                    fontSize: '9pt', 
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
                  <Image src={content.page2.section1.bgImg2} alt="Memorial" width={200} height={150} style={{ objectFit: 'cover', borderRadius: '0', border: `2px solid ${elegantColors.brownAccent}` }} />
                </div>
              )}
            </div>

            {/* Inside Right - Right-aligned */}
            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in 0.4in', 
                backgroundColor: elegantColors.creamOffWhite,
                textAlign: 'right'
              }}
            >
              <div style={{ paddingRight: '0.2in' }}>
                {content.page2.section2.heading && (
                  <h3 style={{ 
                    fontSize: '18pt', 
                    color: elegantColors.brownDark, 
                    marginBottom: '0.25in', 
                    fontFamily: headingFont, 
                    fontWeight: '600',
                    textAlign: 'right',
                    borderRight: `4px solid ${elegantColors.brownAccent}`,
                    paddingRight: '0.15in'
                  }}>
                    {content.page2.section2.heading}
                  </h3>
                )}
                {content.page2.section2.bgImg && (
                  <div style={{ marginBottom: '0.2in', textAlign: 'center' }}>
                    <Image src={content.page2.section2.bgImg} alt="Acknowledgments" width={180} height={120} style={{ objectFit: 'cover', borderRadius: '0', border: `2px solid ${elegantColors.brownAccent}` }} />
                  </div>
                )}
                {content.page2.section2.description && (
                  <div style={{ 
                    padding: '0.2in', 
                    backgroundColor: elegantColors.cream, 
                    borderRadius: '0',
                    borderRight: `3px solid ${elegantColors.brownAccent}40`,
                    textAlign: 'right'
                  }}>
                    <p style={{ 
                      fontSize: '9pt', 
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

      {/* Back Middle Panel - Poem/Scripture */}
      {showOutside && (
        <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl" style={{ marginTop: '1rem' }}>
          <div style={{ 
            padding: '0.5in', 
            backgroundColor: elegantColors.creamLight,
            border: '1px solid ' + elegantColors.brownAccent,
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
                fontWeight: '600',
                textAlign: 'center',
                borderBottom: `2px solid ${elegantColors.brownAccent}`,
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
                borderRadius: '0',
                borderLeft: `4px solid ${elegantColors.brownAccent}`,
                maxWidth: '80%'
              }}>
                <p style={{ 
                  fontSize: '11pt', 
                  lineHeight: '2', 
                  color: elegantColors.textDark, 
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

export default ElegantLayout;

