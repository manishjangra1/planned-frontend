/**
 * Pink Layout Component (Amara Glow)
 * Soft, rounded corner layout with improved readability and modern design
 */

'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import QRCode from '@/app/components/shared/LazyQRCode';
import { TrifoldLayoutProps } from './types';
import { createThemedColors } from './utils';

const PinkLayout: React.FC<TrifoldLayoutProps> = ({ content, config, memorialUrl, showPage = 'both' }) => {
  const showOutside = showPage === 'both' || showPage === 'outside';
  const showInside = showPage === 'both' || showPage === 'inside';
  const [showScripture, setShowScripture] = useState(true);

  // Improved color palette for better contrast and accessibility
  const improvedColors = {
    background: '#fff6f6',
    primaryText: '#6f2c2c',
    secondaryText: '#9b5c5c',
    accent: '#c9a24d', // Muted gold for dates and accents
    softPink: 'rgba(255, 200, 200, 0.4)',
    cardBorder: 'rgba(255, 200, 200, 0.4)',
    divider: 'rgba(184, 106, 106, 0.2)',
  };

  const headingFont = "'Playfair Display', serif";
  const bodyFont = "'Inter', sans-serif";

  return (
    <>
      {showOutside && (
        <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl">
          {/* Improved column widths: center column wider, side columns narrower */}
          <div className="trifold-grid" style={{ 
            display: 'grid', 
            gridTemplateColumns: '0.75fr 1.5fr 0.75fr', // Center column is wider
            height: '100%', 
            width: '100%',
            gap: '0.5rem'
          }}>
            {/* Panel 1 - Left: Soft card with subtle border */}
            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in', 
                backgroundColor: improvedColors.background,
                borderRadius: '16px',
                border: `1px solid ${improvedColors.cardBorder}`,
                margin: '0.25rem'
              }}
            >
              {content.page1.section1.intermentTitle && (
                <h3 style={{ 
                  fontFamily: headingFont, 
                  fontSize: '18pt', 
                  color: improvedColors.primaryText, 
                  marginBottom: '0.3in', 
                  fontWeight: '600',
                  textAlign: 'center',
                  padding: '0.15in',
                  backgroundColor: 'rgba(255, 255, 255, 0.6)',
                  borderRadius: '12px',
                  border: `1px solid ${improvedColors.cardBorder}`
                }}>
                  {content.page1.section1.intermentTitle}
                </h3>
              )}
              {content.page1.section1.intermentLocationName && (
                <p style={{ 
                  fontSize: '11pt', 
                  fontFamily: headingFont, 
                  fontWeight: '500', 
                  color: improvedColors.primaryText, 
                  marginBottom: '0.2in',
                  textAlign: 'center'
                }}>
                  {content.page1.section1.intermentLocationName}
                </p>
              )}
              {content.page1.section1.intermentAddress && (
                <p style={{ 
                  fontSize: '10pt', 
                  fontFamily: bodyFont, 
                  color: improvedColors.secondaryText, 
                  marginBottom: '0.25in',
                  textAlign: 'center',
                  lineHeight: '1.6'
                }}>
                  {content.page1.section1.intermentAddress}
                </p>
              )}
              {content.page1.section1.receptionDetails && (
                <div style={{ 
                  padding: '0.2in', 
                  backgroundColor: 'rgba(255, 255, 255, 0.6)', 
                  borderRadius: '12px',
                  marginBottom: '0.2in',
                  border: `1px solid ${improvedColors.cardBorder}`,
                  textAlign: 'center'
                }}>
                  <p style={{ 
                    fontSize: '10pt', 
                    fontFamily: bodyFont, 
                    color: improvedColors.primaryText, 
                    lineHeight: '1.7',
                    maxWidth: '420px',
                    margin: '0 auto'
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
                  color: improvedColors.secondaryText, 
                  marginTop: '0.2in',
                  textAlign: 'center',
                  padding: '0.15in',
                  lineHeight: '1.7'
                }}>
                  "{content.page1.section1.finalMessage}"
                </p>
              )}
              
              <div style={{ 
                marginTop: '0.3in', 
                padding: '0.15in', 
                backgroundColor: 'rgba(255, 255, 255, 0.6)', 
                borderRadius: '12px', 
                textAlign: 'center',
                border: `1px solid ${improvedColors.cardBorder}`
              }}>
                <p style={{ fontSize: '8pt', fontWeight: '600', color: improvedColors.primaryText, marginBottom: '0.08in', fontFamily: headingFont }}>View Online</p>
                <QRCode value={memorialUrl} size={75} style={{ height: "auto", maxWidth: "100%", width: "100%" }} viewBox={`0 0 256 256`} fgColor={improvedColors.primaryText} bgColor="#FFFFFF" />
                <p style={{ fontSize: '6pt', color: improvedColors.secondaryText, marginTop: '0.05in', fontFamily: bodyFont }}>Scan to view</p>
              </div>
            </div>

            {/* Panel 2 - Center: Timeline-style Order of Service (WIDER COLUMN) */}
            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in', 
                backgroundColor: improvedColors.background,
                borderRadius: '16px',
                border: `1px solid ${improvedColors.cardBorder}`,
                margin: '0.25rem',
                position: 'relative'
              }}
            >
              <h3 style={{ 
                fontSize: '22pt', 
                color: improvedColors.primaryText, 
                fontFamily: headingFont, 
                fontWeight: '600', 
                marginBottom: '0.4in',
                textAlign: 'center',
                padding: '0.15in',
                backgroundColor: 'rgba(255, 255, 255, 0.6)',
                borderRadius: '12px',
                border: `1px solid ${improvedColors.cardBorder}`
              }}>
                {content.page1.section2.heading || 'Order of Service'}
              </h3>
              
              {/* Timeline vertical line */}
              <div style={{
                position: 'absolute',
                left: '0.8in',
                top: '1.2in',
                bottom: '1.5in',
                width: '2px',
                backgroundColor: improvedColors.accent,
                opacity: 0.4
              }} />

              <div style={{ 
                paddingLeft: '0.3in',
                position: 'relative'
              }}>
                {/* Timeline items */}
                {content.page1.section2.date && (
                  <div style={{ marginBottom: '0.25in', position: 'relative', paddingLeft: '0.3in' }}>
                    <div style={{
                      position: 'absolute',
                      left: '-0.15in',
                      top: '0.15in',
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      backgroundColor: improvedColors.accent,
                      border: `2px solid ${improvedColors.background}`
                    }} />
                    <p style={{ 
                      fontSize: '11pt', 
                      fontFamily: bodyFont, 
                      color: improvedColors.primaryText,
                      marginBottom: '4pt'
                    }}>
                      <strong style={{ color: improvedColors.accent, fontFamily: headingFont }}>Date:</strong> {content.page1.section2.date}
                    </p>
                  </div>
                )}
                
                {content.page1.section2.visitation && (
                  <div style={{ marginBottom: '0.25in', position: 'relative', paddingLeft: '0.3in' }}>
                    <div style={{
                      position: 'absolute',
                      left: '-0.15in',
                      top: '0.15in',
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      backgroundColor: improvedColors.accent,
                      border: `2px solid ${improvedColors.background}`
                    }} />
                    <p style={{ 
                      fontSize: '11pt', 
                      fontFamily: bodyFont, 
                      color: improvedColors.primaryText,
                      marginBottom: '4pt'
                    }}>
                      <strong style={{ color: improvedColors.accent, fontFamily: headingFont }}>Visitation:</strong> {content.page1.section2.visitation}
                    </p>
                  </div>
                )}
                
                {content.page1.section2.service && (
                  <div style={{ marginBottom: '0.25in', position: 'relative', paddingLeft: '0.3in' }}>
                    <div style={{
                      position: 'absolute',
                      left: '-0.15in',
                      top: '0.15in',
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      backgroundColor: improvedColors.accent,
                      border: `2px solid ${improvedColors.background}`
                    }} />
                    <p style={{ 
                      fontSize: '11pt', 
                      fontFamily: bodyFont, 
                      color: improvedColors.primaryText,
                      marginBottom: '4pt'
                    }}>
                      <strong style={{ color: improvedColors.accent, fontFamily: headingFont }}>Service:</strong> {content.page1.section2.service}
                    </p>
                  </div>
                )}
                
                {content.page1.section2.location && (
                  <div style={{ marginBottom: '0.25in', position: 'relative', paddingLeft: '0.3in' }}>
                    <div style={{
                      position: 'absolute',
                      left: '-0.15in',
                      top: '0.15in',
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      backgroundColor: improvedColors.accent,
                      border: `2px solid ${improvedColors.background}`
                    }} />
                    <p style={{ 
                      fontSize: '11pt', 
                      fontFamily: bodyFont, 
                      color: improvedColors.primaryText
                    }}>
                      <strong style={{ color: improvedColors.accent, fontFamily: headingFont }}>Location:</strong> {content.page1.section2.location}
                    </p>
                  </div>
                )}

                {content.page1.section2.eventList && content.page1.section2.eventList.length > 0 && content.page1.section2.eventList[0].label && (
                  <div style={{ marginTop: '0.2in' }}>
                    {content.page1.section2.eventList.map((event: any, idx: number) => (
                      <div key={idx} style={{ marginBottom: '0.2in', position: 'relative', paddingLeft: '0.3in' }}>
                        <div style={{
                          position: 'absolute',
                          left: '-0.15in',
                          top: '0.15in',
                          width: '12px',
                          height: '12px',
                          borderRadius: '50%',
                          backgroundColor: improvedColors.accent,
                          border: `2px solid ${improvedColors.background}`
                        }} />
                        <div style={{ 
                          padding: '0.12in', 
                          backgroundColor: 'rgba(255, 255, 255, 0.6)', 
                          borderRadius: '12px',
                          border: `1px solid ${improvedColors.cardBorder}`
                        }}>
                          <p style={{ fontSize: '10pt', fontWeight: '600', color: improvedColors.accent, fontFamily: headingFont, marginBottom: '4pt' }}>{event.label}</p>
                          <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: improvedColors.primaryText, lineHeight: '1.6' }}>{event.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Panel 3 - Right: Memorial photo with improved styling */}
            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in', 
                backgroundColor: improvedColors.background,
                borderRadius: '16px',
                border: `1px solid ${improvedColors.cardBorder}`,
                margin: '0.25rem',
                position: 'relative'
              }}
            >
              {content.page1.section3.bgImg && (
                <div style={{ 
                  position: 'absolute', 
                  top: '0.3in', 
                  left: '0.3in', 
                  right: '0.3in', 
                  bottom: '0.3in', 
                  opacity: 0.1, 
                  backgroundImage: `url(${content.page1.section3.bgImg})`, 
                  backgroundSize: 'cover', 
                  backgroundPosition: 'center',
                  borderRadius: '16px',
                  // Soft vignette effect
                  boxShadow: 'inset 0 0 80px rgba(255, 255, 255, 0.8)'
                }} />
              )}
              <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
                {content.page1.section3.name && (
                  <h1 style={{ 
                    fontFamily: headingFont, 
                    fontSize: '32pt', 
                    color: improvedColors.primaryText, 
                    marginBottom: '0.2in', 
                    fontWeight: '600',
                    textAlign: 'center',
                    padding: '0.2in',
                    backgroundColor: 'rgba(255, 255, 255, 0.7)',
                    borderRadius: '12px',
                    border: `1px solid ${improvedColors.cardBorder}`
                  }}>
                    {content.page1.section3.name}
                  </h1>
                )}
                {content.page1.section3.DOB && content.page1.section3.DOD && (
                  <p style={{ 
                    fontSize: '14pt', 
                    color: improvedColors.accent, 
                    fontFamily: headingFont, 
                    fontWeight: '500', 
                    marginBottom: '0.3in',
                    padding: '0.15in',
                    backgroundColor: 'rgba(255, 255, 255, 0.6)',
                    borderRadius: '12px',
                    textAlign: 'center'
                  }}>
                    {content.page1.section3.DOB} - {content.page1.section3.DOD}
                  </p>
                )}
                {content.page1.section3.bgImg && (
                  <div style={{
                    marginTop: '0.3in',
                    position: 'relative',
                    display: 'inline-block'
                  }}>
                    <Image 
                      src={content.page1.section3.bgImg} 
                      alt="Memorial" 
                      width={200} 
                      height={250} 
                      style={{ 
                        objectFit: 'cover', 
                        borderRadius: '12px',
                        border: '4px solid rgba(255, 255, 255, 0.8)',
                        boxShadow: `
                          inset 0 0 0 4px rgba(255,255,255,0.8),
                          0 12px 30px rgba(0,0,0,0.12)
                        `,
                        filter: 'grayscale(20%) brightness(0.95)'
                      }} 
                    />
                  </div>
                )}
                {content.page1.section3.bibleVerse && showScripture && (
                  <div style={{ 
                    marginTop: '0.3in', 
                    padding: '0.2in', 
                    backgroundColor: 'rgba(255, 255, 255, 0.6)', 
                    borderRadius: '12px',
                    border: `1px solid ${improvedColors.cardBorder}`
                  }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      marginBottom: '0.1in'
                    }}>
                      <p style={{ 
                        fontSize: '9pt', 
                        color: improvedColors.secondaryText, 
                        fontFamily: bodyFont,
                        fontWeight: '500'
                      }}>Reflection</p>
                      <button
                        onClick={() => setShowScripture(!showScripture)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: improvedColors.secondaryText,
                          cursor: 'pointer',
                          fontSize: '8pt',
                          fontFamily: bodyFont,
                          textDecoration: 'underline',
                          padding: '0'
                        }}
                      >
                        {showScripture ? 'Hide' : 'Show'}
                      </button>
                    </div>
                    <p style={{ 
                      fontSize: '11pt', 
                      fontStyle: 'italic', 
                      color: improvedColors.primaryText, 
                      fontFamily: headingFont, 
                      lineHeight: '1.7',
                      textAlign: 'center'
                    }}>
                      "{content.page1.section3.bibleVerse}"
                    </p>
                    {content.page1.section3.bibleVerseReference && (
                      <p style={{ fontSize: '9pt', color: improvedColors.accent, textAlign: 'right', marginTop: '0.1in', fontFamily: bodyFont }}>— {content.page1.section3.bibleVerseReference}</p>
                    )}
                  </div>
                )}
                {content.page1.section3.bibleVerse && !showScripture && (
                  <button
                    onClick={() => setShowScripture(true)}
                    style={{
                      marginTop: '0.3in',
                      padding: '0.15in 0.3in',
                      backgroundColor: 'rgba(255, 255, 255, 0.6)',
                      border: `1px dashed ${improvedColors.secondaryText}`,
                      borderRadius: '12px',
                      color: improvedColors.secondaryText,
                      cursor: 'pointer',
                      fontSize: '9pt',
                      fontFamily: bodyFont
                    }}
                  >
                    + Include Reflection
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {showInside && (
        <div className="print-container trifold-inside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl">
          <div className="trifold-grid" style={{ 
            display: 'grid', 
            gridTemplateColumns: '0.75fr 1.5fr 0.75fr',
            height: '100%', 
            width: '100%',
            gap: '0.5rem'
          }}>
            <div className="trifold-panel" style={{ 
              padding: '0.5in', 
              backgroundColor: improvedColors.background,
              borderRadius: '16px',
              border: `1px solid ${improvedColors.cardBorder}`,
              margin: '0.25rem'
            }}>
              {content.page1.section2.survivedBy && (
                <div style={{ padding: '0.15in', backgroundColor: 'rgba(255, 255, 255, 0.6)', borderRadius: '12px', marginBottom: '0.15in', border: `1px solid ${improvedColors.cardBorder}` }}>
                  <p style={{ fontSize: '10pt', fontWeight: '600', color: improvedColors.primaryText, marginBottom: '6pt', fontFamily: headingFont }}>Survived By</p>
                  <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: improvedColors.primaryText, lineHeight: '1.7' }}>{content.page1.section2.survivedBy}</p>
                </div>
              )}
              {content.page1.section2.precededBy && (
                <div style={{ padding: '0.15in', backgroundColor: 'rgba(255, 255, 255, 0.6)', borderRadius: '12px', marginBottom: '0.15in', border: `1px solid ${improvedColors.cardBorder}` }}>
                  <p style={{ fontSize: '10pt', fontWeight: '600', color: improvedColors.primaryText, marginBottom: '6pt', fontFamily: headingFont }}>Preceded By</p>
                  <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: improvedColors.primaryText, lineHeight: '1.7' }}>{content.page1.section2.precededBy}</p>
                </div>
              )}
              {content.page1.section2.acknowledgement && (
                <div style={{ padding: '0.15in', backgroundColor: 'rgba(255, 255, 255, 0.6)', borderRadius: '12px', marginBottom: '0.15in', border: `1px solid ${improvedColors.cardBorder}` }}>
                  <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: improvedColors.primaryText, fontStyle: 'italic', lineHeight: '1.7', textAlign: 'center' }}>{content.page1.section2.acknowledgement}</p>
                </div>
              )}
              {content.page1.section2.pallbearers && content.page1.section2.pallbearers.length > 0 && content.page1.section2.pallbearers[0] && (
                <div style={{ padding: '0.15in', backgroundColor: 'rgba(255, 255, 255, 0.6)', borderRadius: '12px', border: `1px solid ${improvedColors.cardBorder}` }}>
                  <p style={{ fontSize: '10pt', fontWeight: '600', color: improvedColors.primaryText, marginBottom: '6pt', fontFamily: headingFont }}>Pallbearers</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4pt' }}>
                    {content.page1.section2.pallbearers.map((name: string, idx: number) => (
                      <p key={idx} style={{ fontSize: '9pt', fontFamily: bodyFont, color: improvedColors.primaryText }}>• {name}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="trifold-panel" style={{ 
              padding: '0.5in', 
              backgroundColor: improvedColors.background,
              borderRadius: '16px',
              border: `1px solid ${improvedColors.cardBorder}`,
              margin: '0.25rem'
            }}>
              {content.page2.section1.bgImg1 && (
                <div style={{ marginBottom: '0.2in', textAlign: 'center' }}>
                  <div style={{ position: 'relative', display: 'inline-block' }}>
                    <p style={{ 
                      fontSize: '8pt', 
                      color: improvedColors.accent, 
                      fontFamily: bodyFont,
                      marginBottom: '0.1in',
                      fontWeight: '500',
                      letterSpacing: '1px'
                    }}>MOMENTS REMEMBERED</p>
                    <Image 
                      src={content.page2.section1.bgImg1} 
                      alt="Memorial" 
                      width={250} 
                      height={180} 
                      style={{ 
                        objectFit: 'cover', 
                        borderRadius: '12px',
                        border: '4px solid rgba(255, 255, 255, 0.8)',
                        boxShadow: `
                          inset 0 0 0 4px rgba(255,255,255,0.8),
                          0 12px 30px rgba(0,0,0,0.12)
                        `,
                        filter: 'grayscale(20%) brightness(0.95)'
                      }} 
                    />
                  </div>
                </div>
              )}
              {content.page2.section1.heading && (
                <h2 style={{ 
                  fontSize: '24pt', 
                  color: improvedColors.primaryText, 
                  fontFamily: headingFont, 
                  fontWeight: '600', 
                  marginBottom: '0.2in',
                  padding: '0.15in',
                  backgroundColor: 'rgba(255, 255, 255, 0.6)',
                  borderRadius: '12px',
                  textAlign: 'center',
                  border: `1px solid ${improvedColors.cardBorder}`
                }}>
                  {content.page2.section1.heading}
                </h2>
              )}
              {content.page2.section1.description && (
                <div style={{ 
                  padding: '0.25in', 
                  backgroundColor: 'rgba(255, 255, 255, 0.6)', 
                  borderRadius: '12px',
                  border: `1px solid ${improvedColors.cardBorder}`
                }}>
                  <p style={{ 
                    fontSize: '10pt', 
                    fontFamily: bodyFont, 
                    color: improvedColors.primaryText, 
                    lineHeight: '1.7',
                    maxWidth: '420px',
                    margin: '0 auto'
                  }}>
                    {content.page2.section1.description}
                  </p>
                </div>
              )}
              {content.page2.section1.bgImg2 && (
                <div style={{ marginTop: '0.2in', textAlign: 'center' }}>
                  <div style={{ position: 'relative', display: 'inline-block' }}>
                    <p style={{ 
                      fontSize: '8pt', 
                      color: improvedColors.accent, 
                      fontFamily: bodyFont,
                      marginBottom: '0.1in',
                      fontWeight: '500',
                      letterSpacing: '1px'
                    }}>LIFE IN PICTURES</p>
                    <Image 
                      src={content.page2.section1.bgImg2} 
                      alt="Memorial" 
                      width={250} 
                      height={180} 
                      style={{ 
                        objectFit: 'cover', 
                        borderRadius: '12px',
                        border: '4px solid rgba(255, 255, 255, 0.8)',
                        boxShadow: `
                          inset 0 0 0 4px rgba(255,255,255,0.8),
                          0 12px 30px rgba(0,0,0,0.12)
                        `,
                        filter: 'grayscale(20%) brightness(0.95)'
                      }} 
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="trifold-panel" style={{ 
              padding: '0.5in', 
              backgroundColor: improvedColors.background,
              borderRadius: '16px',
              border: `1px solid ${improvedColors.cardBorder}`,
              margin: '0.25rem'
            }}>
              {content.page2.section2.heading && (
                <h3 style={{ 
                  fontSize: '20pt', 
                  color: improvedColors.primaryText, 
                  fontFamily: headingFont, 
                  fontWeight: '600', 
                  marginBottom: '0.2in',
                  textAlign: 'center',
                  padding: '0.15in',
                  backgroundColor: 'rgba(255, 255, 255, 0.6)',
                  borderRadius: '12px',
                  border: `1px solid ${improvedColors.cardBorder}`
                }}>
                  {content.page2.section2.heading}
                </h3>
              )}
              {content.page2.section2.bgImg && (
                <div style={{ marginBottom: '0.2in', textAlign: 'center' }}>
                  <Image 
                    src={content.page2.section2.bgImg} 
                    alt="Acknowledgments" 
                    width={180} 
                    height={120} 
                    style={{ 
                      objectFit: 'cover', 
                      borderRadius: '12px',
                      border: '4px solid rgba(255, 255, 255, 0.8)',
                      boxShadow: `
                        inset 0 0 0 4px rgba(255,255,255,0.8),
                        0 12px 30px rgba(0,0,0,0.12)
                      `,
                      filter: 'grayscale(20%) brightness(0.95)'
                    }} 
                  />
                </div>
              )}
              {content.page2.section2.description && (
                <div style={{ 
                  padding: '0.2in', 
                  backgroundColor: 'rgba(255, 255, 255, 0.6)', 
                  borderRadius: '12px',
                  border: `1px solid ${improvedColors.cardBorder}`,
                  textAlign: 'center'
                }}>
                  <p style={{ 
                    fontSize: '10pt', 
                    fontFamily: bodyFont, 
                    color: improvedColors.primaryText, 
                    lineHeight: '1.7',
                    maxWidth: '420px',
                    margin: '0 auto'
                  }}>
                    {content.page2.section2.description}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Back Middle Panel - Poem/Scripture with improved styling */}
      {showOutside && (
        <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl" style={{ marginTop: '1rem' }}>
          <div style={{ 
            padding: '0.5in', 
            backgroundColor: improvedColors.background,
            borderRadius: '16px',
            border: `1px solid ${improvedColors.cardBorder}`,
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
                color: improvedColors.primaryText, 
                marginBottom: '0.3in', 
                fontFamily: headingFont, 
                fontWeight: '600',
                padding: '0.15in',
                backgroundColor: 'rgba(255, 255, 255, 0.6)',
                borderRadius: '12px',
                border: `1px solid ${improvedColors.cardBorder}`,
                width: '100%',
                maxWidth: '80%'
              }}>
                {content.page2.section3.title}
              </h3>
            )}
            {content.page2.section3.content && (
              <div style={{ 
                padding: '0.3in', 
                backgroundColor: 'rgba(255, 255, 255, 0.6)', 
                borderRadius: '12px',
                border: `1px solid ${improvedColors.cardBorder}`,
                maxWidth: '80%'
              }}>
                <p style={{ 
                  fontSize: '12pt', 
                  lineHeight: '1.7', 
                  color: improvedColors.primaryText, 
                  fontFamily: bodyFont,
                  fontStyle: 'italic',
                  whiteSpace: 'pre-line',
                  maxWidth: '420px',
                  margin: '0 auto'
                }}>
                  {content.page2.section3.content}
                </p>
              </div>
            )}
            {content.page2.section3.author && (
              <p style={{ 
                fontSize: '11pt', 
                color: improvedColors.accent, 
                marginTop: '0.2in', 
                fontFamily: headingFont,
                fontStyle: 'italic',
                padding: '0.1in',
                backgroundColor: 'rgba(255, 255, 255, 0.6)',
                borderRadius: '12px',
                border: `1px solid ${improvedColors.cardBorder}`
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

export default PinkLayout;
