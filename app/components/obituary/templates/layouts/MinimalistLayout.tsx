/**
 * Minimalist Layout Component
 * Simple layout with maximum whitespace
 */

'use client';

import React from 'react';
import Image from 'next/image';
import QRCode from '@/app/components/shared/LazyQRCode';
import { TrifoldLayoutProps } from './types';
import { createThemedColors } from './utils';

const MinimalistLayout: React.FC<TrifoldLayoutProps> = ({ content, config, memorialUrl, showPage = 'both' }) => {
  const showOutside = showPage === 'both' || showPage === 'outside';
  const showInside = showPage === 'both' || showPage === 'inside';

  const colors = React.useMemo(() => createThemedColors(config?.colorScheme), [config]);
  const headingFont = config?.fonts?.heading || "'Inter', sans-serif";
  const bodyFont = config?.fonts?.body || "'Inter', sans-serif";

  return (
    <>
      {showOutside && (
        <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl">
          <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
            <div className="trifold-panel" style={{ padding: '0.6in', backgroundColor: '#FFFFFF', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                {content.page1.section1.intermentTitle && (
                  <h3 style={{ fontFamily: headingFont, fontSize: '16pt', color: colors.textDark, marginBottom: '0.4in', fontWeight: '400', letterSpacing: '1px' }}>
                    {content.page1.section1.intermentTitle}
                  </h3>
                )}
                {content.page1.section1.intermentLocationName && (
                  <p style={{ fontSize: '11pt', fontFamily: bodyFont, color: colors.textDark, marginBottom: '0.3in', fontWeight: '300' }}>{content.page1.section1.intermentLocationName}</p>
                )}
                {content.page1.section1.intermentAddress && (
                  <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textMedium, marginBottom: '0.4in', fontWeight: '300' }}>{content.page1.section1.intermentAddress}</p>
                )}
                {content.page1.section1.receptionDetails && (
                  <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textDark, lineHeight: '1.8', marginBottom: '0.4in', fontWeight: '300' }}>{content.page1.section1.receptionDetails}</p>
                )}
                {content.page1.section1.finalMessage && (
                  <p style={{ fontSize: '10pt', fontFamily: bodyFont, color: colors.textMedium, fontStyle: 'italic', lineHeight: '1.8', fontWeight: '300' }}>"{content.page1.section1.finalMessage}"</p>
                )}
              </div>
              <div style={{ marginTop: 'auto', paddingTop: '0.3in', borderTop: `1px solid ${colors.textMedium}20` }}>
                <QRCode value={memorialUrl} size={60} style={{ height: "auto", maxWidth: "100%", width: "100%" }} viewBox={`0 0 256 256`} fgColor={colors.textDark} bgColor="#FFFFFF" />
                <p style={{ fontSize: '7pt', color: colors.textMedium, marginTop: '0.1in', fontFamily: bodyFont, fontWeight: '300' }}>View Online</p>
              </div>
              <div style={{ textAlign: 'center', paddingTop: '0.2in', marginTop: '0.2in', borderTop: `1px solid ${colors.textMedium}20` }}>
                <Image src="/img/logo-new.png" alt="My Life, My Story" width={35} height={18} style={{ objectFit: 'contain', margin: '0 auto' }} />
                <p style={{ fontSize: '6pt', color: colors.textMedium, marginTop: '2pt', fontFamily: bodyFont, fontWeight: '300' }}>Created with My Life, My Story</p>
              </div>
            </div>

            <div className="trifold-panel" style={{ padding: '0.6in', backgroundColor: '#FFFFFF', display: 'flex', flexDirection: 'column' }}>
              <h3 style={{ fontSize: '18pt', color: colors.textDark, fontFamily: headingFont, fontWeight: '400', marginBottom: '0.5in', letterSpacing: '1px' }}>
                {content.page1.section2.heading || 'Order of Service'}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3in' }}>
                <div style={{ borderBottom: `1px solid ${colors.textMedium}20`, paddingBottom: '0.2in' }}>
                  <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textMedium, marginBottom: '0.1in', fontWeight: '300' }}>Date</p>
                  <p style={{ fontSize: '11pt', fontFamily: bodyFont, color: colors.textDark, fontWeight: '400' }}>{content.page1.section2.date}</p>
                </div>
                {content.page1.section2.visitation && (
                  <div style={{ borderBottom: `1px solid ${colors.textMedium}20`, paddingBottom: '0.2in' }}>
                    <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textMedium, marginBottom: '0.1in', fontWeight: '300' }}>Visitation</p>
                    <p style={{ fontSize: '11pt', fontFamily: bodyFont, color: colors.textDark, fontWeight: '400' }}>{content.page1.section2.visitation}</p>
                  </div>
                )}
                <div style={{ borderBottom: `1px solid ${colors.textMedium}20`, paddingBottom: '0.2in' }}>
                  <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textMedium, marginBottom: '0.1in', fontWeight: '300' }}>Service</p>
                  <p style={{ fontSize: '11pt', fontFamily: bodyFont, color: colors.textDark, fontWeight: '400' }}>{content.page1.section2.service}</p>
                </div>
                <div>
                  <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textMedium, marginBottom: '0.1in', fontWeight: '300' }}>Location</p>
                  <p style={{ fontSize: '11pt', fontFamily: bodyFont, color: colors.textDark, fontWeight: '400' }}>{content.page1.section2.location}</p>
                </div>
                {content.page1.section2.eventList && content.page1.section2.eventList.length > 0 && content.page1.section2.eventList[0].label && (
                  <div style={{ marginTop: '0.2in', paddingTop: '0.2in', borderTop: `1px solid ${colors.textMedium}20` }}>
                    {content.page1.section2.eventList.map((event: any, idx: number) => (
                      <div key={idx} style={{ marginBottom: '0.2in' }}>
                        <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textMedium, marginBottom: '0.1in', fontWeight: '300' }}>{event.label}</p>
                        <p style={{ fontSize: '10pt', fontFamily: bodyFont, color: colors.textDark, fontWeight: '300' }}>{event.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="trifold-panel" style={{ padding: '0.6in', backgroundColor: '#FFFFFF', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', position: 'relative' }}>
              {content.page1.section3.bgImg && (
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.05, backgroundImage: `url(${content.page1.section3.bgImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
              )}
              <div style={{ position: 'relative', zIndex: 1 }}>
                {content.page1.section3.name && (
                  <h1 style={{ fontFamily: headingFont, fontSize: '36pt', color: colors.textDark, marginBottom: '0.4in', fontWeight: '300', letterSpacing: '2px' }}>
                    {content.page1.section3.name}
                  </h1>
                )}
                {content.page1.section3.DOB && content.page1.section3.DOD && (
                  <p style={{ fontSize: '12pt', color: colors.textMedium, fontFamily: bodyFont, fontWeight: '300', marginBottom: '0.5in', letterSpacing: '1px' }}>
                    {content.page1.section3.DOB} - {content.page1.section3.DOD}
                  </p>
                )}
                {content.page1.section3.bibleVerse && (
                  <div style={{ marginTop: '0.4in', maxWidth: '80%' }}>
                    <p style={{ fontSize: '11pt', fontFamily: bodyFont, color: colors.textDark, lineHeight: '2', fontStyle: 'italic', fontWeight: '300' }}>"{content.page1.section3.bibleVerse}"</p>
                    {content.page1.section3.bibleVerseReference && (
                      <p style={{ fontSize: '9pt', color: colors.textMedium, marginTop: '0.3in', fontFamily: bodyFont, fontWeight: '300' }}>— {content.page1.section3.bibleVerseReference}</p>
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
            <div className="trifold-panel" style={{ padding: '0.6in', backgroundColor: '#FFFFFF' }}>
              {content.page1.section2.survivedBy && (
                <div style={{ marginBottom: '0.4in', borderBottom: `1px solid ${colors.textMedium}20`, paddingBottom: '0.3in' }}>
                  <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textMedium, marginBottom: '0.15in', fontWeight: '300' }}>Survived By</p>
                  <p style={{ fontSize: '10pt', fontFamily: bodyFont, color: colors.textDark, lineHeight: '1.8', fontWeight: '300' }}>{content.page1.section2.survivedBy}</p>
                </div>
              )}
              {content.page1.section2.precededBy && (
                <div style={{ marginBottom: '0.4in', borderBottom: `1px solid ${colors.textMedium}20`, paddingBottom: '0.3in' }}>
                  <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textMedium, marginBottom: '0.15in', fontWeight: '300' }}>Preceded By</p>
                  <p style={{ fontSize: '10pt', fontFamily: bodyFont, color: colors.textDark, lineHeight: '1.8', fontWeight: '300' }}>{content.page1.section2.precededBy}</p>
                </div>
              )}
              {content.page1.section2.acknowledgement && (
                <div style={{ marginBottom: '0.4in', borderBottom: `1px solid ${colors.textMedium}20`, paddingBottom: '0.3in' }}>
                  <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textDark, lineHeight: '1.8', fontStyle: 'italic', fontWeight: '300' }}>{content.page1.section2.acknowledgement}</p>
                </div>
              )}
              {content.page1.section2.pallbearers && content.page1.section2.pallbearers.length > 0 && content.page1.section2.pallbearers[0] && (
                <div style={{ marginBottom: '0.4in', borderBottom: `1px solid ${colors.textMedium}20`, paddingBottom: '0.3in' }}>
                  <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textMedium, marginBottom: '0.15in', fontWeight: '300' }}>Pallbearers</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4pt' }}>
                    {content.page1.section2.pallbearers.map((name: string, idx: number) => (
                      <p key={idx} style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textDark, fontWeight: '300' }}>• {name}</p>
                    ))}
                  </div>
                </div>
              )}
              {content.page1.section2.eventList && content.page1.section2.eventList.length > 0 && content.page1.section2.eventList[0].label && (
                <div>
                  <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textMedium, marginBottom: '0.15in', fontWeight: '300' }}>Events</p>
                  {content.page1.section2.eventList.map((event: any, idx: number) => (
                    <div key={idx} style={{ marginBottom: '0.2in' }}>
                      <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textMedium, marginBottom: '0.1in', fontWeight: '300' }}>{event.label}</p>
                      <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textDark, fontWeight: '300' }}>{event.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="trifold-panel" style={{ padding: '0.6in', backgroundColor: '#FFFFFF' }}>
              {content.page2.section1.bgImg1 && (
                <div style={{ marginBottom: '0.4in', textAlign: 'center' }}>
                  <Image src={content.page2.section1.bgImg1} alt="Memorial" width={200} height={120} style={{ objectFit: 'cover', borderRadius: '2px' }} />
                </div>
              )}
              {content.page2.section1.heading && (
                <h2 style={{ fontSize: '20pt', color: colors.textDark, fontFamily: headingFont, fontWeight: '400', marginBottom: '0.4in', letterSpacing: '1px' }}>
                  {content.page2.section1.heading}
                </h2>
              )}
              {content.page2.section1.description && (
                <p style={{ fontSize: '10pt', fontFamily: bodyFont, color: colors.textDark, lineHeight: '2', fontWeight: '300' }}>{content.page2.section1.description}</p>
              )}
              {content.page2.section1.bgImg2 && (
                <div style={{ marginTop: '0.4in', textAlign: 'center' }}>
                  <Image src={content.page2.section1.bgImg2} alt="Memorial" width={200} height={120} style={{ objectFit: 'cover', borderRadius: '2px' }} />
                </div>
              )}
            </div>

            <div className="trifold-panel" style={{ padding: '0.6in', backgroundColor: '#FFFFFF' }}>
              {content.page2.section2.heading && (
                <h3 style={{ fontSize: '18pt', color: colors.textDark, fontFamily: headingFont, fontWeight: '400', marginBottom: '0.4in', letterSpacing: '1px' }}>
                  {content.page2.section2.heading}
                </h3>
              )}
              {content.page2.section2.bgImg && (
                <div style={{ marginBottom: '0.4in', textAlign: 'center' }}>
                  <Image src={content.page2.section2.bgImg} alt="Acknowledgments" width={180} height={100} style={{ objectFit: 'cover', borderRadius: '2px' }} />
                </div>
              )}
              {content.page2.section2.description && (
                <p style={{ fontSize: '10pt', fontFamily: bodyFont, color: colors.textDark, lineHeight: '2', fontWeight: '300' }}>{content.page2.section2.description}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Back Middle Panel - Poem/Scripture */}
      {showOutside && (
        <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl" style={{ marginTop: '1rem' }}>
          <div style={{ 
            padding: '0.6in', 
            backgroundColor: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            minHeight: '4in'
          }}>
            {content.page2.section3.title && (
              <h3 style={{ 
                fontSize: '20pt', 
                color: colors.textDark, 
                marginBottom: '0.5in', 
                fontFamily: headingFont, 
                fontWeight: '400',
                letterSpacing: '1px'
              }}>
                {content.page2.section3.title}
              </h3>
            )}
            {content.page2.section3.content && (
              <div style={{ 
                maxWidth: '80%',
                padding: '0.3in 0'
              }}>
                <p style={{ 
                  fontSize: '11pt', 
                  lineHeight: '2', 
                  color: colors.textDark, 
                  fontFamily: bodyFont,
                  fontStyle: 'italic',
                  fontWeight: '300',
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
                marginTop: '0.4in', 
                fontFamily: bodyFont,
                fontStyle: 'italic',
                fontWeight: '300'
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

export default MinimalistLayout;

