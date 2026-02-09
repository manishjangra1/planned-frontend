/**
 * Traditional Layout Component
 * Warm layout with ornate borders
 */

'use client';

import React from 'react';
import Image from 'next/image';
import QRCode from '@/app/components/shared/LazyQRCode';
import { TrifoldLayoutProps } from './types';
import { createThemedColors } from './utils';

const TraditionalLayout: React.FC<TrifoldLayoutProps> = ({ content, config, memorialUrl, showPage = 'both' }) => {
  const showOutside = showPage === 'both' || showPage === 'outside';
  const showInside = showPage === 'both' || showPage === 'inside';

  const colors = React.useMemo(() => createThemedColors(config?.colorScheme), [config]);
  const headingFont = config?.fonts?.heading || "'Merriweather', serif";
  const bodyFont = config?.fonts?.body || "'Source Sans Pro', sans-serif";

  // Ornate border style
  const ornateBorder = `3px double ${colors.brownAccent}`;

  return (
    <>
      {showOutside && (
        <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl">
          <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: colors.creamLight, border: ornateBorder, borderRight: 'none', position: 'relative' }}>
              <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
                {content.page1.section1.intermentTitle && (
                  <h3 style={{ fontFamily: headingFont, fontSize: '19pt', color: colors.brownDark, marginBottom: '0.3in', fontWeight: '700', textAlign: 'center', border: `2px solid ${colors.brownAccent}`, padding: '0.15in', borderRadius: '8px' }}>
                    {content.page1.section1.intermentTitle}
                  </h3>
                )}
                {content.page1.section1.intermentLocationName && (
                  <p style={{ fontSize: '12pt', fontFamily: headingFont, fontWeight: '600', color: colors.textDark, marginBottom: '0.15in' }}>{content.page1.section1.intermentLocationName}</p>
                )}
                {content.page1.section1.intermentAddress && (
                  <p style={{ fontSize: '10pt', fontFamily: bodyFont, color: colors.textMedium, marginBottom: '0.2in' }}>{content.page1.section1.intermentAddress}</p>
                )}
                {content.page1.section1.receptionDetails && (
                  <div style={{ padding: '0.2in', backgroundColor: colors.creamOffWhite, border: `2px solid ${colors.brownAccent}`, borderRadius: '8px', marginBottom: '0.2in' }}>
                    <p style={{ fontSize: '10pt', fontFamily: bodyFont, color: colors.textDark, lineHeight: '1.6' }}>{content.page1.section1.receptionDetails}</p>
                  </div>
                )}
                {content.page1.section1.finalMessage && (
                  <p style={{ fontSize: '11pt', fontFamily: headingFont, fontStyle: 'italic', color: colors.brownMedium, border: `1px solid ${colors.brownAccent}40`, padding: '0.15in', borderRadius: '8px' }}>
                    "{content.page1.section1.finalMessage}"
                  </p>
                )}
              </div>
              <div style={{ position: 'absolute', bottom: '0.2in', left: '0.2in', right: '0.2in', padding: '0.15in', backgroundColor: colors.creamOffWhite, border: ornateBorder, borderRadius: '8px', textAlign: 'center' }}>
                <p style={{ fontSize: '8pt', fontWeight: '600', color: colors.brownDark, marginBottom: '0.08in', fontFamily: headingFont }}>View Online Memorial</p>
                <QRCode value={memorialUrl} size={75} style={{ height: "auto", maxWidth: "100%", width: "100%" }} viewBox={`0 0 256 256`} fgColor={colors.brownDark} bgColor="#FFFFFF" />
                <p style={{ fontSize: '6pt', color: colors.textMedium, marginTop: '0.05in', fontFamily: bodyFont }}>Scan to view</p>
              </div>
              <div style={{ position: 'absolute', bottom: '0.05in', left: '0.2in', right: '0.2in', textAlign: 'center', paddingTop: '0.1in', borderTop: `1px solid ${colors.brownAccent}40` }}>
                <Image src="/img/logo-new.png" alt="My Life, My Story" width={40} height={20} style={{ objectFit: 'contain', margin: '0 auto' }} />
                <p style={{ fontSize: '6pt', color: colors.textMedium, marginTop: '2pt', fontFamily: bodyFont }}>Created with My Life, My Story</p>
              </div>
            </div>

            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: colors.creamOffWhite, border: ornateBorder, borderRight: 'none', textAlign: 'center' }}>
              <h3 style={{ fontSize: '21pt', color: colors.brownDark, fontFamily: headingFont, fontWeight: '700', marginBottom: '0.3in', border: `2px solid ${colors.brownAccent}`, padding: '0.15in', borderRadius: '8px' }}>
                {content.page1.section2.heading || 'Order of Service'}
              </h3>
              <div style={{ padding: '0.2in', backgroundColor: colors.cream, border: `2px solid ${colors.brownAccent}`, borderRadius: '8px' }}>
                <p style={{ fontSize: '11pt', marginBottom: '8pt', fontFamily: bodyFont }}><strong style={{ color: colors.brownDark }}>Date:</strong> {content.page1.section2.date}</p>
                {content.page1.section2.visitation && (
                  <p style={{ fontSize: '11pt', marginBottom: '8pt', fontFamily: bodyFont }}><strong style={{ color: colors.brownDark }}>Visitation:</strong> {content.page1.section2.visitation}</p>
                )}
                <p style={{ fontSize: '11pt', marginBottom: '8pt', fontFamily: bodyFont }}><strong style={{ color: colors.brownDark }}>Service:</strong> {content.page1.section2.service}</p>
                <p style={{ fontSize: '11pt', fontFamily: bodyFont }}><strong style={{ color: colors.brownDark }}>Location:</strong> {content.page1.section2.location}</p>
              </div>
              {content.page1.section2.eventList && content.page1.section2.eventList.length > 0 && content.page1.section2.eventList[0].label && (
                <div style={{ marginTop: '0.2in', padding: '0.15in', backgroundColor: colors.cream, border: `2px solid ${colors.brownAccent}`, borderRadius: '8px' }}>
                  {content.page1.section2.eventList.map((event: any, idx: number) => (
                    <div key={idx} style={{ marginBottom: '0.1in' }}>
                      <p style={{ fontSize: '10pt', fontWeight: '600', color: colors.brownDark, fontFamily: headingFont, marginBottom: '4pt' }}>{event.label}</p>
                      <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textDark }}>{event.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: colors.creamLight, border: ornateBorder, position: 'relative' }}>
              {content.page1.section3.bgImg && (
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.15, backgroundImage: `url(${content.page1.section3.bgImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
              )}
              <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
                {content.page1.section3.name && (
                  <h1 style={{ fontFamily: headingFont, fontSize: '32pt', color: colors.brownDark, marginBottom: '0.2in', fontWeight: '700', border: `3px solid ${colors.brownAccent}`, padding: '0.2in', borderRadius: '8px' }}>
                    {content.page1.section3.name}
                  </h1>
                )}
                {content.page1.section3.DOB && content.page1.section3.DOD && (
                  <p style={{ fontSize: '14pt', color: colors.brownMedium, fontFamily: headingFont, fontWeight: '600', border: `2px solid ${colors.brownAccent}40`, padding: '0.15in', borderRadius: '8px', marginBottom: '0.2in' }}>
                    {content.page1.section3.DOB} - {content.page1.section3.DOD}
                  </p>
                )}
                {content.page1.section3.bibleVerse && (
                  <div style={{ padding: '0.2in', backgroundColor: colors.creamOffWhite, border: ornateBorder, borderRadius: '8px' }}>
                    <p style={{ fontSize: '12pt', fontStyle: 'italic', color: colors.brownDark, fontFamily: headingFont, lineHeight: '1.8' }}>"{content.page1.section3.bibleVerse}"</p>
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
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: colors.creamOffWhite, border: ornateBorder, borderRight: 'none' }}>
              {content.page1.section2.survivedBy && (
                <div style={{ padding: '0.15in', backgroundColor: colors.cream, border: `2px solid ${colors.brownAccent}`, borderRadius: '8px', marginBottom: '0.15in' }}>
                  <p style={{ fontSize: '10pt', fontWeight: '600', color: colors.brownDark, marginBottom: '6pt', fontFamily: headingFont }}>Survived By</p>
                  <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textDark }}>{content.page1.section2.survivedBy}</p>
                </div>
              )}
              {content.page1.section2.precededBy && (
                <div style={{ padding: '0.15in', backgroundColor: colors.cream, border: `2px solid ${colors.brownAccent}`, borderRadius: '8px', marginBottom: '0.15in' }}>
                  <p style={{ fontSize: '10pt', fontWeight: '600', color: colors.brownDark, marginBottom: '6pt', fontFamily: headingFont }}>Preceded By</p>
                  <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textDark }}>{content.page1.section2.precededBy}</p>
                </div>
              )}
              {content.page1.section2.acknowledgement && (
                <div style={{ padding: '0.15in', backgroundColor: colors.cream, border: `2px solid ${colors.brownAccent}`, borderRadius: '8px', marginBottom: '0.15in' }}>
                  <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textDark, fontStyle: 'italic' }}>{content.page1.section2.acknowledgement}</p>
                </div>
              )}
              {content.page1.section2.pallbearers && content.page1.section2.pallbearers.length > 0 && content.page1.section2.pallbearers[0] && (
                <div style={{ padding: '0.15in', backgroundColor: colors.cream, border: `2px solid ${colors.brownAccent}`, borderRadius: '8px', marginBottom: '0.15in' }}>
                  <p style={{ fontSize: '10pt', fontWeight: '600', color: colors.brownDark, marginBottom: '6pt', fontFamily: headingFont }}>Pallbearers</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4pt' }}>
                    {content.page1.section2.pallbearers.map((name: string, idx: number) => (
                      <p key={idx} style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textDark }}>• {name}</p>
                    ))}
                  </div>
                </div>
              )}
              {content.page1.section2.eventList && content.page1.section2.eventList.length > 0 && content.page1.section2.eventList[0].label && (
                <div style={{ padding: '0.15in', backgroundColor: colors.cream, border: `2px solid ${colors.brownAccent}`, borderRadius: '8px' }}>
                  <p style={{ fontSize: '10pt', fontWeight: '600', color: colors.brownDark, marginBottom: '6pt', fontFamily: headingFont }}>Events</p>
                  {content.page1.section2.eventList.map((event: any, idx: number) => (
                    <div key={idx} style={{ marginBottom: '0.1in' }}>
                      <p style={{ fontSize: '9pt', fontWeight: '600', color: colors.brownDark, fontFamily: headingFont, marginBottom: '4pt' }}>{event.label}</p>
                      <p style={{ fontSize: '9pt', fontFamily: bodyFont, color: colors.textDark }}>{event.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: colors.creamLight, border: ornateBorder, borderRight: 'none' }}>
              {content.page2.section1.bgImg1 && (
                <div style={{ marginBottom: '0.2in', textAlign: 'center' }}>
                  <Image src={content.page2.section1.bgImg1} alt="Memorial" width={200} height={150} style={{ objectFit: 'cover', borderRadius: '8px', border: `2px solid ${colors.brownAccent}` }} />
                </div>
              )}
              {content.page2.section1.heading && (
                <h2 style={{ fontSize: '24pt', color: colors.brownDark, fontFamily: headingFont, fontWeight: '700', marginBottom: '0.2in', border: `2px solid ${colors.brownAccent}`, padding: '0.15in', borderRadius: '8px', textAlign: 'center' }}>
                  {content.page2.section1.heading}
                </h2>
              )}
              {content.page2.section1.description && (
                <div style={{ padding: '0.2in', backgroundColor: colors.creamOffWhite, border: `2px solid ${colors.brownAccent}`, borderRadius: '8px' }}>
                  <p style={{ fontSize: '10pt', fontFamily: bodyFont, color: colors.textDark, lineHeight: '1.8' }}>{content.page2.section1.description}</p>
                </div>
              )}
              {content.page2.section1.bgImg2 && (
                <div style={{ marginTop: '0.2in', textAlign: 'center' }}>
                  <Image src={content.page2.section1.bgImg2} alt="Memorial" width={200} height={150} style={{ objectFit: 'cover', borderRadius: '8px', border: `2px solid ${colors.brownAccent}` }} />
                </div>
              )}
            </div>

            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: colors.creamOffWhite, border: ornateBorder }}>
              {content.page2.section2.heading && (
                <h3 style={{ fontSize: '20pt', color: colors.brownDark, fontFamily: headingFont, fontWeight: '700', marginBottom: '0.2in', border: `2px solid ${colors.brownAccent}`, padding: '0.15in', borderRadius: '8px', textAlign: 'center' }}>
                  {content.page2.section2.heading}
                </h3>
              )}
              {content.page2.section2.bgImg && (
                <div style={{ marginBottom: '0.2in', textAlign: 'center' }}>
                  <Image src={content.page2.section2.bgImg} alt="Acknowledgments" width={180} height={120} style={{ objectFit: 'cover', borderRadius: '8px', border: `2px solid ${colors.brownAccent}` }} />
                </div>
              )}
              {content.page2.section2.description && (
                <div style={{ padding: '0.2in', backgroundColor: colors.cream, border: `2px solid ${colors.brownAccent}`, borderRadius: '8px' }}>
                  <p style={{ fontSize: '10pt', fontFamily: bodyFont, color: colors.textDark, lineHeight: '1.8' }}>{content.page2.section2.description}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Back Middle Panel - Poem/Scripture */}
      {showOutside && (
        <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl" style={{ marginTop: '1rem' }}>
          <div style={{ 
            padding: '0.5in', 
            backgroundColor: colors.creamLight,
            border: ornateBorder,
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
                textAlign: 'center',
                border: `2px solid ${colors.brownAccent}`, 
                padding: '0.15in', 
                borderRadius: '8px',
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
                border: ornateBorder, 
                borderRadius: '8px',
                maxWidth: '80%'
              }}>
                <p style={{ 
                  fontSize: '12pt', 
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
                fontSize: '11pt', 
                color: colors.brownMedium, 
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

export default TraditionalLayout;

