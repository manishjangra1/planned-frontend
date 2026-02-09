/**
 * Religious Layout Component
 * Faith-based design with reverent symbols
 */

'use client';

import React from 'react';
import Image from 'next/image';
import QRCode from '@/app/components/shared/LazyQRCode';
import { TrifoldLayoutProps } from './types';
import { createThemedColors, getPhotoSizes, getPhotoBorderStyle } from './utils';

const ReligiousLayout: React.FC<TrifoldLayoutProps> = ({ content, config, memorialUrl, showPage = 'both' }) => {
  const showOutside = showPage === 'both' || showPage === 'outside';
  const showInside = showPage === 'both' || showPage === 'inside';

  const colors = React.useMemo(() => createThemedColors(config?.colorScheme), [config]);
  const colorScheme = config?.colorScheme || {
    primary: '#1E3A5F',
    secondary: '#4A5568',
    accent: '#D4AF37',
    background: '#FFFFFF',
    text: '#2C2C2C',
  };
  const themedColors = {
    ...colors,
    primary: colorScheme.primary,
    secondary: colorScheme.secondary,
    background: colorScheme.background,
  };
  const headingFont = config?.fonts?.heading || "'Merriweather', serif";
  const bodyFont = config?.fonts?.body || "'Source Sans Pro', sans-serif";
  const typography = config?.typography || {
    primary: '34pt',
    secondary: '18pt',
    body: '11pt',
    caption: '9pt',
    lineHeight: { primary: '1.2', secondary: '1.4', body: '1.7', caption: '1.5' },
  };

  const photoSizes = getPhotoSizes();

  // Religious symbol components
  const CrossSymbol = ({ size = 20, color = themedColors.primary }: { size?: number; color?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ opacity: 0.6 }}>
      <path d="M12 2L12 22M2 12L22 12" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );

  const DoveSymbol = ({ size = 20, color = themedColors.primary }: { size?: number; color?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ opacity: 0.6 }}>
      <path d="M12 2C8 2 5 5 5 9C5 13 8 16 12 16M12 2C16 2 19 5 19 9C19 13 16 16 12 16M12 16L12 22" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );

  return (
    <>
      {showOutside && (
        <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl">
          <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
            {/* Back Cover - Final Resting Place with religious elements */}
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: themedColors.background, position: 'relative', borderRight: `2px solid ${themedColors.primary}` }}>
              {/* Corner cross decorations */}
              <div style={{ position: 'absolute', top: '0.2in', right: '0.2in' }}>
                <CrossSymbol size={24} color={themedColors.primary} />
              </div>
              <div style={{ position: 'absolute', bottom: '0.2in', left: '0.2in' }}>
                <CrossSymbol size={24} color={themedColors.primary} />
              </div>
              
              <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
                {content.page1.section1.intermentTitle && (
                  <h3 style={{ 
                    fontFamily: headingFont, 
                    fontSize: typography.secondary, 
                    color: themedColors.primary, 
                    marginBottom: '0.3in', 
                    fontWeight: '600',
                    textAlign: 'center',
                    borderBottom: `2px solid ${colorScheme.accent}`,
                    paddingBottom: '0.15in',
                    lineHeight: typography.lineHeight.secondary
                  }}>
                    {content.page1.section1.intermentTitle}
                  </h3>
                )}
                {content.page1.section1.intermentLocationName && (
                  <p style={{ 
                    fontSize: typography.body, 
                    fontFamily: headingFont, 
                    fontWeight: '500', 
                    color: themedColors.primary, 
                    marginBottom: '0.2in',
                    lineHeight: typography.lineHeight.body
                  }}>
                    {content.page1.section1.intermentLocationName}
                  </p>
                )}
                {content.page1.section1.intermentAddress && (
                  <p style={{ 
                    fontSize: typography.caption, 
                    fontFamily: bodyFont, 
                    color: themedColors.secondary, 
                    marginBottom: '0.25in',
                    lineHeight: typography.lineHeight.caption
                  }}>
                    {content.page1.section1.intermentAddress}
                  </p>
                )}
                {content.page1.section1.receptionDetails && (
                  <div style={{ 
                    padding: '0.2in', 
                    backgroundColor: colors.creamOffWhite, 
                    borderRadius: '8px', 
                    border: `2px solid ${colorScheme.accent}`, 
                    marginBottom: '0.2in',
                    textAlign: 'center'
                  }}>
                    <p style={{ 
                      fontSize: typography.body, 
                      fontFamily: bodyFont, 
                      color: themedColors.primary, 
                      lineHeight: typography.lineHeight.body
                    }}>
                      {content.page1.section1.receptionDetails}
                    </p>
                  </div>
                )}
                {content.page1.section1.finalMessage && (
                  <p style={{ 
                    fontSize: typography.body, 
                    fontFamily: headingFont, 
                    fontStyle: 'italic', 
                    color: themedColors.secondary, 
                    textAlign: 'center', 
                    lineHeight: typography.lineHeight.body,
                    borderTop: `2px solid ${colorScheme.accent}`, 
                    paddingTop: '0.15in',
                    marginTop: '0.2in'
                  }}>
                    "{content.page1.section1.finalMessage}"
                  </p>
                )}
              </div>
              
              {/* QR Code with cross decoration */}
              <div style={{ position: 'absolute', bottom: '0.2in', left: '50%', transform: 'translateX(-50%)', textAlign: 'center' }}>
                <div style={{ marginBottom: '0.1in' }}>
                  <CrossSymbol size={16} color={themedColors.secondary} />
                </div>
                <QRCode value={memorialUrl} size={60} style={{ height: "auto", maxWidth: "100%", width: "100%" }} viewBox={`0 0 256 256`} fgColor={themedColors.primary} bgColor="#FFFFFF" />
                <p style={{ fontSize: typography.caption, color: themedColors.secondary, marginTop: '0.05in', fontFamily: bodyFont }}>
                  Scan to view
                </p>
              </div>
            </div>

            {/* Order of Service - Scripture-focused */}
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: colors.creamOffWhite, borderRight: `2px solid ${themedColors.primary}`, textAlign: 'center' }}>
              {/* Top dove decoration */}
              <div style={{ textAlign: 'center', marginBottom: '0.2in' }}>
                <DoveSymbol size={28} color={themedColors.primary} />
              </div>
              
              {content.page1.section2.heading && (
                <h3 style={{ 
                  fontSize: typography.secondary, 
                  color: themedColors.primary, 
                  fontFamily: headingFont, 
                  fontWeight: '600', 
                  marginBottom: '0.3in',
                  borderBottom: `2px solid ${colorScheme.accent}`, 
                  paddingBottom: '0.15in',
                  lineHeight: typography.lineHeight.secondary
                }}>
                  {content.page1.section2.heading || 'Order of Service'}
                </h3>
              )}
              
              <div style={{ textAlign: 'left' }}>
                {content.page1.section2.date && (
                  <p style={{ fontSize: typography.body, marginBottom: '0.15in', fontFamily: bodyFont, lineHeight: typography.lineHeight.body }}>
                    <strong style={{ color: themedColors.primary, fontFamily: headingFont }}>Date:</strong> {content.page1.section2.date}
                  </p>
                )}
                {content.page1.section2.visitation && (
                  <p style={{ fontSize: typography.body, marginBottom: '0.15in', fontFamily: bodyFont, lineHeight: typography.lineHeight.body }}>
                    <strong style={{ color: themedColors.primary, fontFamily: headingFont }}>Visitation:</strong> {content.page1.section2.visitation}
                  </p>
                )}
                {content.page1.section2.service && (
                  <p style={{ fontSize: typography.body, marginBottom: '0.15in', fontFamily: bodyFont, lineHeight: typography.lineHeight.body }}>
                    <strong style={{ color: themedColors.primary, fontFamily: headingFont }}>Service:</strong> {content.page1.section2.service}
                  </p>
                )}
                {content.page1.section2.location && (
                  <p style={{ fontSize: typography.body, marginBottom: '0.2in', fontFamily: bodyFont, lineHeight: typography.lineHeight.body }}>
                    <strong style={{ color: themedColors.primary, fontFamily: headingFont }}>Location:</strong> {content.page1.section2.location}
                  </p>
                )}
                {content.page1.section2.eventList && content.page1.section2.eventList.length > 0 && content.page1.section2.eventList[0].label && (
                  <div style={{ marginTop: '0.2in' }}>
                    {content.page1.section2.eventList.map((event: any, idx: number) => (
                      <div key={idx} style={{ marginBottom: '0.15in' }}>
                        <p style={{ fontSize: typography.body, fontWeight: '600', color: themedColors.primary, fontFamily: headingFont, marginBottom: '4pt' }}>
                          {event.label}
                        </p>
                        <p style={{ fontSize: typography.caption, fontFamily: bodyFont, color: themedColors.secondary, lineHeight: typography.lineHeight.caption }}>
                          {event.description}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Front Cover - Name with cross and photo */}
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: themedColors.background, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              {/* Top cross decoration */}
              <div style={{ position: 'absolute', top: '0.2in', left: '50%', transform: 'translateX(-50%)' }}>
                <CrossSymbol size={32} color={colorScheme.accent} />
              </div>
              
              {/* Photo */}
              {content.page1.section3.bgImg && (
                <div style={{ 
                  width: photoSizes.frontCover.width, 
                  height: photoSizes.frontCover.height, 
                  maxWidth: photoSizes.frontCover.maxWidth,
                  marginBottom: '0.3in',
                  ...getPhotoBorderStyle(colorScheme.accent, 'solid')
                }}>
                  <Image
                    src={content.page1.section3.bgImg}
                    alt={content.page1.section3.name || 'Memorial'}
                    width={336}
                    height={384}
                    style={{ objectFit: 'cover', width: '100%', height: '100%', borderRadius: '6px' }}
                  />
                </div>
              )}
              
              {/* Name - Prominent */}
              {content.page1.section3.name && (
                <h1 style={{ 
                  fontFamily: headingFont, 
                  fontSize: typography.primary, 
                  color: themedColors.primary, 
                  marginBottom: '0.2in', 
                  fontWeight: '600',
                  textAlign: 'center',
                  lineHeight: typography.lineHeight.primary
                }}>
                  {content.page1.section3.name}
                </h1>
              )}
              
              {/* Dates with decorative line */}
              {content.page1.section3.DOB && content.page1.section3.DOD && (
                <div style={{ width: '100%', marginBottom: '0.2in' }}>
                  <div style={{ borderTop: `1px solid ${colorScheme.accent}`, marginBottom: '0.1in' }}></div>
                  <p style={{ 
                    fontSize: typography.secondary, 
                    color: themedColors.secondary, 
                    fontFamily: headingFont, 
                    fontWeight: '500',
                    textAlign: 'center',
                    lineHeight: typography.lineHeight.secondary
                  }}>
                    {content.page1.section3.DOB} - {content.page1.section3.DOD}
                  </p>
                  <div style={{ borderBottom: `1px solid ${colorScheme.accent}`, marginTop: '0.1in' }}></div>
                </div>
              )}
              
              {/* Bible verse - prominent for religious template */}
              {content.page1.section3.bibleVerse && (
                <div style={{ 
                  padding: '0.25in', 
                  backgroundColor: colors.creamOffWhite, 
                  borderRadius: '8px', 
                  border: `2px solid ${colorScheme.accent}`,
                  marginTop: '0.2in',
                  width: '100%'
                }}>
                  <p style={{ 
                    fontSize: typography.body, 
                    fontStyle: 'italic', 
                    color: themedColors.primary, 
                    fontFamily: headingFont, 
                    lineHeight: typography.lineHeight.body,
                    textAlign: 'center'
                  }}>
                    "{content.page1.section3.bibleVerse}"
                  </p>
                  {content.page1.section3.bibleVerseReference && (
                    <p style={{ 
                      fontSize: typography.caption, 
                      color: themedColors.secondary, 
                      textAlign: 'right', 
                      marginTop: '0.1in', 
                      fontFamily: bodyFont,
                      lineHeight: typography.lineHeight.caption
                    }}>
                      — {content.page1.section3.bibleVerseReference}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showInside && (
        <div className="print-container trifold-inside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl">
          <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
            {/* Inside Left - Family info */}
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: colors.creamOffWhite }}>
              {content.page1.section2.survivedBy && (
                <div style={{ marginBottom: '0.3in' }}>
                  <p style={{ fontSize: typography.body, fontWeight: '600', color: themedColors.primary, marginBottom: '0.1in', fontFamily: headingFont }}>
                    Survived By
                  </p>
                  <p style={{ fontSize: typography.body, fontFamily: bodyFont, color: themedColors.secondary, lineHeight: typography.lineHeight.body }}>
                    {content.page1.section2.survivedBy}
                  </p>
                </div>
              )}
              {content.page1.section2.precededBy && (
                <div style={{ marginBottom: '0.3in' }}>
                  <p style={{ fontSize: typography.body, fontWeight: '600', color: themedColors.primary, marginBottom: '0.1in', fontFamily: headingFont }}>
                    Preceded By
                  </p>
                  <p style={{ fontSize: typography.body, fontFamily: bodyFont, color: themedColors.secondary, lineHeight: typography.lineHeight.body }}>
                    {content.page1.section2.precededBy}
                  </p>
                </div>
              )}
              {content.page1.section2.acknowledgement && (
                <div style={{ marginBottom: '0.3in' }}>
                  <p style={{ fontSize: typography.body, fontFamily: bodyFont, color: themedColors.secondary, lineHeight: typography.lineHeight.body, fontStyle: 'italic' }}>
                    {content.page1.section2.acknowledgement}
                  </p>
                </div>
              )}
              {content.page1.section2.pallbearers && content.page1.section2.pallbearers.length > 0 && content.page1.section2.pallbearers[0] && (
                <div>
                  <p style={{ fontSize: typography.body, fontWeight: '600', color: themedColors.primary, marginBottom: '0.1in', fontFamily: headingFont }}>
                    Pallbearers
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4pt' }}>
                    {content.page1.section2.pallbearers.map((name: string, idx: number) => (
                      <p key={idx} style={{ fontSize: typography.caption, fontFamily: bodyFont, color: themedColors.secondary }}>
                        • {name}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Inside Center - Life Story with photos */}
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: themedColors.background, textAlign: 'center', borderRight: `2px solid ${themedColors.primary}` }}>
              {content.page2.section1.bgImg1 && (
                <div style={{ 
                  marginBottom: '0.3in', 
                  width: photoSizes.insidePage.width,
                  height: photoSizes.insidePage.height,
                  margin: '0 auto 0.3in',
                  ...getPhotoBorderStyle(colorScheme.accent, 'solid')
                }}>
                  <Image 
                    src={content.page2.section1.bgImg1} 
                    alt="Memorial" 
                    width={240} 
                    height={288} 
                    style={{ objectFit: 'cover', width: '100%', height: '100%', borderRadius: '6px' }} 
                  />
                </div>
              )}
              
              {content.page2.section1.heading && (
                <h2 style={{ 
                  fontSize: typography.secondary, 
                  color: themedColors.primary, 
                  fontFamily: headingFont, 
                  fontWeight: '600', 
                  marginBottom: '0.2in',
                  borderBottom: `2px solid ${colorScheme.accent}`,
                  paddingBottom: '0.15in',
                  lineHeight: typography.lineHeight.secondary
                }}>
                  {content.page2.section1.heading}
                </h2>
              )}
              
              {content.page2.section1.description && (
                <p style={{ 
                  fontSize: typography.body, 
                  fontFamily: bodyFont, 
                  color: themedColors.secondary, 
                  lineHeight: typography.lineHeight.body,
                  textAlign: 'left',
                  marginBottom: '0.3in'
                }}>
                  {content.page2.section1.description}
                </p>
              )}
              
              {content.page2.section1.bgImg2 && (
                <div style={{ 
                  marginTop: '0.3in', 
                  width: photoSizes.insidePage.width,
                  height: photoSizes.insidePage.height,
                  margin: '0.3in auto 0',
                  ...getPhotoBorderStyle(colorScheme.accent, 'solid')
                }}>
                  <Image 
                    src={content.page2.section1.bgImg2} 
                    alt="Memorial" 
                    width={240} 
                    height={288} 
                    style={{ objectFit: 'cover', width: '100%', height: '100%', borderRadius: '6px' }} 
                  />
                </div>
              )}
            </div>

            {/* Inside Right - Acknowledgments */}
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: colors.creamOffWhite, textAlign: 'center' }}>
              {content.page2.section2.heading && (
                <h3 style={{ 
                  fontSize: typography.secondary, 
                  color: themedColors.primary, 
                  fontFamily: headingFont, 
                  fontWeight: '600', 
                  marginBottom: '0.2in',
                  borderBottom: `2px solid ${colorScheme.accent}`,
                  paddingBottom: '0.15in',
                  lineHeight: typography.lineHeight.secondary
                }}>
                  {content.page2.section2.heading}
                </h3>
              )}
              
              {content.page2.section2.bgImg && (
                <div style={{ 
                  marginBottom: '0.3in', 
                  width: photoSizes.insidePageSmall.width,
                  height: photoSizes.insidePageSmall.height,
                  margin: '0 auto 0.3in',
                  ...getPhotoBorderStyle(colorScheme.accent, 'solid')
                }}>
                  <Image 
                    src={content.page2.section2.bgImg} 
                    alt="Acknowledgments" 
                    width={192} 
                    height={240} 
                    style={{ objectFit: 'cover', width: '100%', height: '100%', borderRadius: '6px' }} 
                  />
                </div>
              )}
              
              {content.page2.section2.description && (
                <p style={{ 
                  fontSize: typography.body, 
                  fontFamily: bodyFont, 
                  color: themedColors.secondary, 
                  lineHeight: typography.lineHeight.body,
                  textAlign: 'left'
                }}>
                  {content.page2.section2.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Back Middle Panel - Poem/Scripture with religious styling */}
      {showOutside && (
        <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl" style={{ marginTop: '1rem' }}>
          <div style={{ 
            padding: '0.5in', 
            backgroundColor: themedColors.background,
            border: `2px solid ${colorScheme.accent}`,
            borderRadius: '12px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            minHeight: '4in',
            position: 'relative'
          }}>
            {/* Corner cross decorations */}
            <div style={{ position: 'absolute', top: '0.2in', left: '0.2in' }}>
              <CrossSymbol size={24} color={colorScheme.accent} />
            </div>
            <div style={{ position: 'absolute', bottom: '0.2in', right: '0.2in' }}>
              <CrossSymbol size={24} color={colorScheme.accent} />
            </div>
            
            <div style={{ position: 'relative', zIndex: 1, maxWidth: '80%' }}>
              {content.page2.section3.title && (
                <h3 style={{ 
                  fontSize: typography.secondary, 
                  color: themedColors.primary, 
                  marginBottom: '0.3in', 
                  fontFamily: headingFont, 
                  fontWeight: '600',
                  textAlign: 'center',
                  borderBottom: `2px solid ${colorScheme.accent}`, 
                  paddingBottom: '0.15in',
                  lineHeight: typography.lineHeight.secondary
                }}>
                  {content.page2.section3.title}
                </h3>
              )}
              {content.page2.section3.content && (
                <div style={{ 
                  padding: '0.3in', 
                  backgroundColor: colors.creamOffWhite, 
                  borderRadius: '8px'
                }}>
                  <p style={{ 
                    fontSize: typography.body, 
                    lineHeight: typography.lineHeight.body, 
                    color: themedColors.secondary, 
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
                  fontSize: typography.body, 
                  color: themedColors.secondary, 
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

export default ReligiousLayout;

