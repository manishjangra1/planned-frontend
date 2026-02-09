/**
 * Photo-Centric Layout Component
 * Visual-first design highlighting cherished memories
 */

'use client';

import React from 'react';
import Image from 'next/image';
import QRCode from '@/app/components/shared/LazyQRCode';
import { TrifoldLayoutProps } from './types';
import { createThemedColors, getPhotoSizes, getPhotoBorderStyle } from './utils';

const PhotoCentricLayout: React.FC<TrifoldLayoutProps> = ({ content, config, memorialUrl, showPage = 'both' }) => {
  const showOutside = showPage === 'both' || showPage === 'outside';
  const showInside = showPage === 'both' || showPage === 'inside';

  const colors = React.useMemo(() => createThemedColors(config?.colorScheme), [config]);
  const colorScheme = config?.colorScheme || {
    primary: '#2C2C2C',
    secondary: '#4A4A4A',
    accent: '#6B6B6B',
    background: '#FFFFFF',
    text: '#1A1A1A',
  };
  const themedColors = {
    ...colors,
    primary: colorScheme.primary,
    secondary: colorScheme.secondary,
    background: colorScheme.background,
  };
  const headingFont = config?.fonts?.heading || "'Inter', sans-serif";
  const bodyFont = config?.fonts?.body || "'Inter', sans-serif";
  const typography = config?.typography || {
    primary: '32pt',
    secondary: '16pt',
    body: '11pt',
    caption: '9pt',
    lineHeight: { primary: '1.2', secondary: '1.4', body: '1.7', caption: '1.5' },
  };

  const photoSizes = getPhotoSizes();

  return (
    <>
      {showOutside && (
        <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl">
          <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
            {/* Back Cover - Minimal text, photo-focused */}
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: themedColors.background, position: 'relative' }}>
              <div style={{ textAlign: 'center' }}>
                {content.page1.section1.intermentTitle && (
                  <h3 style={{ 
                    fontFamily: headingFont, 
                    fontSize: typography.secondary, 
                    color: themedColors.primary, 
                    marginBottom: '0.3in', 
                    fontWeight: '600',
                    lineHeight: typography.lineHeight.secondary
                  }}>
                    {content.page1.section1.intermentTitle}
                  </h3>
                )}
                {content.page1.section1.intermentLocationName && (
                  <p style={{ 
                    fontSize: typography.body, 
                    fontFamily: bodyFont, 
                    color: themedColors.secondary, 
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
                  <p style={{ 
                    fontSize: typography.body, 
                    fontFamily: bodyFont, 
                    color: themedColors.primary, 
                    marginBottom: '0.3in',
                    lineHeight: typography.lineHeight.body
                  }}>
                    {content.page1.section1.receptionDetails}
                  </p>
                )}
                {content.page1.section1.finalMessage && (
                  <p style={{ 
                    fontSize: typography.body, 
                    fontFamily: headingFont, 
                    fontStyle: 'italic', 
                    color: themedColors.secondary, 
                    marginTop: '0.3in',
                    lineHeight: typography.lineHeight.body
                  }}>
                    "{content.page1.section1.finalMessage}"
                  </p>
                )}
              </div>
              
              {/* QR Code - Minimal styling */}
              <div style={{ position: 'absolute', bottom: '0.2in', left: '50%', transform: 'translateX(-50%)', textAlign: 'center' }}>
                <QRCode value={memorialUrl} size={60} style={{ height: "auto", maxWidth: "100%", width: "100%" }} viewBox={`0 0 256 256`} fgColor={themedColors.primary} bgColor="#FFFFFF" />
                <p style={{ fontSize: typography.caption, color: themedColors.secondary, marginTop: '0.05in', fontFamily: bodyFont }}>Scan to view</p>
              </div>
            </div>

            {/* Order of Service - Clean, minimal */}
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: themedColors.background, textAlign: 'center' }}>
              {content.page1.section2.heading && (
                <h3 style={{ 
                  fontSize: typography.secondary, 
                  color: themedColors.primary, 
                  fontFamily: headingFont, 
                  fontWeight: '600', 
                  marginBottom: '0.3in',
                  lineHeight: typography.lineHeight.secondary
                }}>
                  {content.page1.section2.heading || 'Order of Service'}
                </h3>
              )}
              <div style={{ textAlign: 'left' }}>
                {content.page1.section2.date && (
                  <p style={{ fontSize: typography.body, marginBottom: '0.15in', fontFamily: bodyFont, lineHeight: typography.lineHeight.body }}>
                    <strong style={{ color: themedColors.primary }}>Date:</strong> {content.page1.section2.date}
                  </p>
                )}
                {content.page1.section2.visitation && (
                  <p style={{ fontSize: typography.body, marginBottom: '0.15in', fontFamily: bodyFont, lineHeight: typography.lineHeight.body }}>
                    <strong style={{ color: themedColors.primary }}>Visitation:</strong> {content.page1.section2.visitation}
                  </p>
                )}
                {content.page1.section2.service && (
                  <p style={{ fontSize: typography.body, marginBottom: '0.15in', fontFamily: bodyFont, lineHeight: typography.lineHeight.body }}>
                    <strong style={{ color: themedColors.primary }}>Service:</strong> {content.page1.section2.service}
                  </p>
                )}
                {content.page1.section2.location && (
                  <p style={{ fontSize: typography.body, marginBottom: '0.2in', fontFamily: bodyFont, lineHeight: typography.lineHeight.body }}>
                    <strong style={{ color: themedColors.primary }}>Location:</strong> {content.page1.section2.location}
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

            {/* Front Cover - Large photo area (60-70% of space) */}
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: themedColors.background, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              {/* Large photo - 3.5in x 4in as per research */}
              {content.page1.section3.bgImg && (
                <div style={{ 
                  width: photoSizes.frontCover.width, 
                  height: photoSizes.frontCover.height, 
                  maxWidth: photoSizes.frontCover.maxWidth,
                  marginBottom: '0.3in',
                  ...getPhotoBorderStyle(themedColors.primary, 'solid')
                }}>
                  <Image
                    src={content.page1.section3.bgImg}
                    alt={content.page1.section3.name || 'Memorial'}
                    width={336}  // 3.5in at 96 DPI
                    height={384} // 4in at 96 DPI
                    style={{ objectFit: 'cover', width: '100%', height: '100%', borderRadius: '6px' }}
                  />
                </div>
              )}
              
              {/* Name - Prominent but not overwhelming */}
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
              
              {/* Dates */}
              {content.page1.section3.DOB && content.page1.section3.DOD && (
                <p style={{ 
                  fontSize: typography.secondary, 
                  color: themedColors.secondary, 
                  fontFamily: headingFont, 
                  fontWeight: '500', 
                  marginBottom: '0.2in',
                  lineHeight: typography.lineHeight.secondary
                }}>
                  {content.page1.section3.DOB} - {content.page1.section3.DOD}
                </p>
              )}
              
              {/* Bible verse - minimal */}
              {content.page1.section3.bibleVerse && (
                <p style={{ 
                  fontSize: typography.body, 
                  fontStyle: 'italic', 
                  color: themedColors.secondary, 
                  fontFamily: bodyFont, 
                  textAlign: 'center',
                  marginTop: '0.2in',
                  lineHeight: typography.lineHeight.body
                }}>
                  "{content.page1.section3.bibleVerse}"
                </p>
              )}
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
          </div>
        </div>
      )}

      {showInside && (
        <div className="print-container trifold-inside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl">
          <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
            {/* Inside Left - Family info with photos */}
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: themedColors.background }}>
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

            {/* Inside Center - Life Story with large photos (60-70% photo space) */}
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: themedColors.background, textAlign: 'center' }}>
              {/* Photo 1 - Large */}
              {content.page2.section1.bgImg1 && (
                <div style={{ 
                  marginBottom: '0.3in', 
                  width: photoSizes.insidePage.width,
                  height: photoSizes.insidePage.height,
                  margin: '0 auto 0.3in',
                  ...getPhotoBorderStyle(themedColors.primary, 'solid')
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
              
              {/* Photo 2 - Large */}
              {content.page2.section1.bgImg2 && (
                <div style={{ 
                  marginTop: '0.3in', 
                  width: photoSizes.insidePage.width,
                  height: photoSizes.insidePage.height,
                  margin: '0.3in auto 0',
                  ...getPhotoBorderStyle(themedColors.primary, 'solid')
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

            {/* Inside Right - Acknowledgments with photo */}
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: themedColors.background, textAlign: 'center' }}>
              {content.page2.section2.heading && (
                <h3 style={{ 
                  fontSize: typography.secondary, 
                  color: themedColors.primary, 
                  fontFamily: headingFont, 
                  fontWeight: '600', 
                  marginBottom: '0.2in',
                  lineHeight: typography.lineHeight.secondary
                }}>
                  {content.page2.section2.heading}
                </h3>
              )}
              
              {/* Photo */}
              {content.page2.section2.bgImg && (
                <div style={{ 
                  marginBottom: '0.3in', 
                  width: photoSizes.insidePageSmall.width,
                  height: photoSizes.insidePageSmall.height,
                  margin: '0 auto 0.3in',
                  ...getPhotoBorderStyle(themedColors.primary, 'solid')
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

      {/* Back Middle Panel - Poem/Scripture with minimal styling */}
      {showOutside && (
        <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl" style={{ marginTop: '1rem' }}>
          <div style={{ 
            padding: '0.5in', 
            backgroundColor: themedColors.background,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            minHeight: '4in',
          }}>
            <div style={{ maxWidth: '80%' }}>
              {content.page2.section3.title && (
                <h3 style={{ 
                  fontSize: typography.secondary, 
                  color: themedColors.primary, 
                  marginBottom: '0.3in', 
                  fontFamily: headingFont, 
                  fontWeight: '600',
                  lineHeight: typography.lineHeight.secondary
                }}>
                  {content.page2.section3.title}
                </h3>
              )}
              {content.page2.section3.content && (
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

export default PhotoCentricLayout;

