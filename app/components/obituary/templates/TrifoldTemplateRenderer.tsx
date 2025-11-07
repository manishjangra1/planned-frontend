/**
 * Trifold Template Renderer
 * Following SOLID principles:
 * - Open/Closed: Open for extension (new templates), closed for modification
 * - Dependency Inversion: Depends on abstractions (template config), not concrete implementations
 */

'use client';

import React from 'react';
import Image from 'next/image';
import QRCode from 'react-qr-code';
import { TrifoldTemplateType, TRIFOLD_TEMPLATES } from './trifoldTemplates';
import { urlService } from '@/app/utils/urlService';

interface TrifoldContent {
  page1: {
    section1: {
      bgImg: string;
      tagQuote: string;
    };
    section2: {
      heading: string;
      date: string;
      visitation: string;
      service: string;
      location: string;
      eventList: { label: string; description: string }[];
      pallbearers?: string[];
      survivedBy?: string;
      acknowledgement: string;
      tagline: string;
    };
    section3: {
      name: string;
      description: string;
      bgImg: string;
      DOB: string;
      DOD: string;
    };
  };
  page2: {
    section1: {
      bgImg1: string;
      bgImg2: string;
      heading: string;
      description: string;
    };
    section2: {
      heading: string;
      bgImg: string;
      description: string;
    };
    section3: {
      heading: string;
      description: string;
      bgImg1: string;
      bgImg2: string;
    };
  };
}

interface TrifoldTemplateRendererProps {
  template: TrifoldTemplateType;
  content: TrifoldContent;
  publicSlug?: string;
  type?: string;
  showPage?: 'outside' | 'inside' | 'both'; // For mobile/tablet navigation
}

const TrifoldTemplateRenderer: React.FC<TrifoldTemplateRendererProps> = ({
  template,
  content,
  publicSlug,
  type = 'trifold',
  showPage = 'both',
}) => {
  const config = TRIFOLD_TEMPLATES[template] || TRIFOLD_TEMPLATES.classic;

  const generateMemorialUrl = () => {
    if (publicSlug && type) {
      return urlService.getObituaryUrl(publicSlug, type);
    }
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://mylifemystory.com';
    return `${baseUrl}/public/obituary/${publicSlug || 'sample-slug'}`;
  };

  const memorialUrl = generateMemorialUrl();

  // Render based on template type
  switch (template) {
    case 'classic':
      return <ClassicTemplate content={content} config={config} memorialUrl={memorialUrl} showPage={showPage} />;
    case 'elegant':
      return <ElegantTemplate content={content} config={config} memorialUrl={memorialUrl} showPage={showPage} />;
    case 'modern':
      return <ModernTemplate content={content} config={config} memorialUrl={memorialUrl} showPage={showPage} />;
    case 'traditional':
      return <TraditionalTemplate content={content} config={config} memorialUrl={memorialUrl} showPage={showPage} />;
    case 'minimalist':
      return <MinimalistTemplate content={content} config={config} memorialUrl={memorialUrl} showPage={showPage} />;
    case 'floral':
      return <FloralTemplate content={content} config={config} memorialUrl={memorialUrl} showPage={showPage} />;
    default:
      return <ClassicTemplate content={content} config={config} memorialUrl={memorialUrl} showPage={showPage} />;
  }
};

// Classic Template Component
const ClassicTemplate: React.FC<{
  content: TrifoldContent;
  config: any;
  memorialUrl: string;
  showPage?: 'outside' | 'inside' | 'both';
}> = ({ content, config, memorialUrl, showPage = 'both' }) => {
  const showOutside = showPage === 'both' || showPage === 'outside';
  const showInside = showPage === 'both' || showPage === 'inside';

  return (
    <>
      {/* OUTSIDE PANELS */}
      {showOutside && (
      <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl">
        <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
          {/* Panel 1 - Left (Back Cover) */}
          <div className="trifold-panel" style={{ padding: '0.5in 0.4in', backgroundColor: config.colorScheme.background, borderRight: '1px dashed #ddd' }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ fontFamily: config.fonts.heading, fontSize: '16pt', color: config.colorScheme.primary, marginBottom: '0.15in', textAlign: 'center' }}>
                  Acknowledgments
                </h3>
                <p style={{ fontSize: '9pt', lineHeight: '1.4', color: config.colorScheme.text, textAlign: 'center', marginBottom: '0.15in' }}>
                  {content.page1.section2.acknowledgement}
                </p>
                {content.page1.section2.tagline && (
                  <p style={{ fontSize: '10pt', lineHeight: '1.3', color: config.colorScheme.primary, textAlign: 'center', fontStyle: 'italic', marginBottom: '0.15in', fontWeight: '500' }}>
                    "{content.page1.section2.tagline}"
                  </p>
                )}
                {content.page1.section2.pallbearers && content.page1.section2.pallbearers.length > 0 && content.page1.section2.pallbearers.some((p: string) => p.trim()) && (
                  <div style={{ backgroundColor: 'white', padding: '0.15in', borderRadius: '8px', marginBottom: '0.15in', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                    <h4 style={{ fontSize: '11pt', color: config.colorScheme.primary, marginBottom: '0.1in', textAlign: 'center' }}>Pallbearers</h4>
                    <p style={{ fontSize: '9pt', color: '#666', textAlign: 'center', lineHeight: '1.3' }}>
                      {content.page1.section2.pallbearers.filter((p: string) => p.trim()).map((pallbearer: string, index: number) => (
                        <React.Fragment key={index}>
                          {pallbearer}
                          {index < content.page1.section2.pallbearers!.filter((p: string) => p.trim()).length - 1 && <br/>}
                        </React.Fragment>
                      ))}
                    </p>
                  </div>
                )}
              </div>
              <div style={{ backgroundColor: 'white', padding: '0.15in', borderRadius: '8px', marginBottom: '0.15in', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                <p style={{ fontSize: '8pt', color: '#666', textAlign: 'center', fontStyle: 'italic', lineHeight: '1.3' }}>
                  {content.page2.section3.description}
                </p>
              </div>
              <div style={{ backgroundColor: 'white', padding: '0.15in', borderRadius: '8px', marginBottom: '0.1in', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', textAlign: 'center' }}>
                <p style={{ fontSize: '9pt', color: config.colorScheme.primary, fontWeight: 'bold', marginBottom: '0.05in' }}>View Online Memorial</p>
                <div style={{ width: '1.2in', height: '1.2in', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'white', padding: '0.05in', borderRadius: '4px' }}>
                  <QRCode value={memorialUrl} size={96} style={{ height: "auto", maxWidth: "100%", width: "100%" }} viewBox={`0 0 256 256`} fgColor={config.colorScheme.primary} bgColor="#FFFFFF" />
                </div>
                <p style={{ fontSize: '7pt', color: '#666', marginTop: '0.05in' }}>Scan to view online</p>
              </div>
              <div style={{ textAlign: 'center', paddingTop: '0.1in', borderTop: '1px solid #ddd' }}>
                <Image src="/img/logo-new.png" alt="My Life, My Story" width={50} height={25} style={{ objectFit: 'contain', margin: '0 auto' }} />
                <p style={{ fontSize: '6pt', color: '#999', marginTop: '2pt' }}>Created with My Life, My Story</p>
              </div>
            </div>
          </div>
          {/* Panel 2 - Center (Background Image with Tag Quote) */}
          <div 
            className="trifold-panel" 
            style={{ 
              padding: '0.5in 0.4in', 
              borderRight: '1px dashed #ddd',
              position: 'relative',
              overflow: 'hidden',
              backgroundImage: content.page1.section1.bgImg ? `url(${content.page1.section1.bgImg})` : 'none',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundColor: content.page1.section1.bgImg ? 'transparent' : config.colorScheme.background
            }}
          >
            {content.page1.section1.bgImg && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                zIndex: 1
              }} />
            )}
            <div style={{ 
              position: 'relative', 
              zIndex: 2, 
              height: '100%', 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center',
              textAlign: 'center',
              padding: '0.2in'
            }}>
              {content.page1.section1.tagQuote && (
                <div style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                  padding: '0.3in 0.4in',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.2)',
                  maxWidth: '90%'
                }}>
                  <p style={{
                    fontSize: '11pt',
                    fontStyle: 'italic',
                    color: config.colorScheme.primary,
                    lineHeight: '1.5',
                    fontFamily: config.fonts.heading,
                    fontWeight: '500',
                    margin: 0
                  }}>
                    "{content.page1.section1.tagQuote}"
                  </p>
                </div>
              )}
              {!content.page1.section1.tagQuote && (
                <p style={{ fontSize: '10pt', color: content.page1.section1.bgImg ? 'white' : '#999', opacity: 0.7, fontStyle: 'italic' }}>
                  This panel folds inside
                </p>
              )}
            </div>
          </div>
          {/* Panel 3 - Right (Front Cover) */}
          <div className="trifold-panel" style={{ padding: '0.5in 0.4in', background: `linear-gradient(180deg, ${config.colorScheme.primary} 0%, ${config.colorScheme.secondary} 100%)`, color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
            <p style={{ fontSize: '10pt', letterSpacing: '2px', marginBottom: '0.15in', opacity: 0.9 }}>IN LOVING MEMORY OF</p>
            <div style={{ width: '2.5in', height: '2.5in', borderRadius: '8px', overflow: 'hidden', border: '3px solid rgba(255,255,255,0.3)', marginBottom: '0.15in', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}>
              <Image src={content.page1.section3.bgImg || "https://placehold.co/250x250/png"} alt={content.page1.section3.name} width={250} height={250} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <h1 style={{ fontFamily: config.fonts.heading, fontSize: '22pt', marginBottom: '0.1in', textAlign: 'center', textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}>
              {content.page1.section3.name}
            </h1>
            <div style={{ fontSize: '11pt', marginBottom: '0.15in', textAlign: 'center', letterSpacing: '1px' }}>
              <p style={{ margin: 0 }}>{content.page1.section3.DOB}</p>
              <p style={{ margin: '2pt 0', fontSize: '14pt' }}>✦</p>
              <p style={{ margin: 0 }}>{content.page1.section3.DOD}</p>
            </div>
            {content.page1.section1.tagQuote && (
              <div style={{ marginTop: '0.1in', padding: '0.1in 0.2in', borderTop: '1px solid rgba(255,255,255,0.3)', maxWidth: '85%' }}>
                <p style={{ fontSize: '9pt', fontStyle: 'italic', textAlign: 'center', opacity: 0.9, lineHeight: '1.3' }}>
                  "{content.page1.section1.tagQuote}"
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
      )}

      {/* INSIDE PANELS */}
      {showInside && (
      <div className="print-container trifold-inside-panel trifold-responsive bg-white mx-auto shadow-xl" style={{ pageBreakBefore: 'always' }}>
        <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
          {/* Panel 1 - Left (Order of Service) */}
          <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: 'white', borderRight: '1px dashed #ddd' }}>
            <h2 style={{ fontFamily: config.fonts.heading, fontSize: '22pt', color: config.colorScheme.primary, marginBottom: '0.25in', textAlign: 'center', borderBottom: `2px solid ${config.colorScheme.primary}`, paddingBottom: '0.125in' }}>
              {content.page1.section2.heading || 'Order of Service'}
            </h2>
            <div style={{ backgroundColor: config.colorScheme.background, padding: '0.25in', borderRadius: '8px', marginBottom: '0.25in' }}>
              <p style={{ fontSize: '10pt', marginBottom: '6pt' }}><strong style={{ color: config.colorScheme.primary }}>Date:</strong> {content.page1.section2.date}</p>
              <p style={{ fontSize: '10pt', marginBottom: '6pt' }}><strong style={{ color: config.colorScheme.primary }}>Visitation:</strong> {content.page1.section2.visitation}</p>
              <p style={{ fontSize: '10pt', marginBottom: '6pt' }}><strong style={{ color: config.colorScheme.primary }}>Service:</strong> {content.page1.section2.service}</p>
              <p style={{ fontSize: '10pt' }}><strong style={{ color: config.colorScheme.primary }}>Location:</strong><br/>{content.page1.section2.location}</p>
            </div>
            <div style={{ marginTop: '0.25in' }}>
              <h3 style={{ fontSize: '14pt', color: config.colorScheme.primary, marginBottom: '0.125in', borderBottom: '1px solid #ddd', paddingBottom: '4pt' }}>Program</h3>
              {content.page1.section2.eventList.map((item: any, index: number) => (
                <div key={index} style={{ marginBottom: '0.125in', padding: '8pt', backgroundColor: index % 2 === 0 ? config.colorScheme.background : 'white', borderRadius: '4px' }}>
                  <p style={{ fontSize: '11pt', fontWeight: 'bold', color: config.colorScheme.primary, marginBottom: '2pt' }}>{item.label}</p>
                  <p style={{ fontSize: '9pt', color: '#666', paddingLeft: '0.125in' }}>{item.description}</p>
                </div>
              ))}
            </div>
          </div>
          {/* Panel 2 - Center (Life Story) */}
          <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: config.colorScheme.background, borderRight: '1px dashed #ddd' }}>
            <h2 style={{ fontFamily: config.fonts.heading, fontSize: '22pt', color: config.colorScheme.primary, marginBottom: '0.25in', textAlign: 'center' }}>
              {content.page2.section1.heading}
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.125in', marginBottom: '0.25in' }}>
              <div style={{ border: '3px solid white', borderRadius: '4px', overflow: 'hidden', height: '1.25in', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                <Image src={content.page2.section1.bgImg1 || "https://placehold.co/150x150/png"} alt="Memory" width={150} height={150} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div style={{ border: '3px solid white', borderRadius: '4px', overflow: 'hidden', height: '1.25in', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                <Image src={content.page2.section1.bgImg2 || "https://placehold.co/150x150/png"} alt="Memory" width={150} height={150} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            </div>
            <p style={{ fontSize: '10pt', lineHeight: '1.5', textAlign: 'justify', color: config.colorScheme.text, marginBottom: '0.25in' }}>
              {content.page2.section1.description}
            </p>
            <div style={{ borderTop: '1px solid #ddd', paddingTop: '0.125in' }}>
              <h3 style={{ fontSize: '14pt', color: config.colorScheme.primary, marginBottom: '0.125in', textAlign: 'center' }}>{content.page2.section2.heading}</h3>
              <p style={{ fontSize: '9pt', lineHeight: '1.4', color: config.colorScheme.text, textAlign: 'justify' }}>{content.page2.section2.description}</p>
            </div>
          </div>
          {/* Panel 3 - Right (Family & Photos) */}
          <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: 'white' }}>
            <h2 style={{ fontFamily: config.fonts.heading, fontSize: '22pt', color: config.colorScheme.primary, marginBottom: '0.25in', textAlign: 'center' }}>
              Celebrating a Beautiful Life
            </h2>
            <p style={{ fontSize: '10pt', fontStyle: 'italic', textAlign: 'center', color: '#666', marginBottom: '0.25in', padding: '0 0.25in' }}>
              {content.page1.section3.description}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.125in', marginBottom: '0.25in' }}>
              <div style={{ width: '2.5in', height: '2in', margin: '0 auto', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
                <Image src={content.page2.section2.bgImg || "https://placehold.co/250x250/png"} alt="Family" width={250} height={200} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            </div>
            <div style={{ backgroundColor: config.colorScheme.background, padding: '0.25in', borderRadius: '8px', marginTop: '0.25in' }}>
              <h3 style={{ fontSize: '14pt', color: config.colorScheme.primary, marginBottom: '0.125in', textAlign: 'center' }}>Survived By</h3>
              <p style={{ fontSize: '9pt', lineHeight: '1.4', color: config.colorScheme.text, textAlign: 'center' }}>
                {content.page1.section2.survivedBy || "Details of surviving family will appear here."}
              </p>
            </div>
            {content.page1.section2.tagline && (
              <div style={{ marginTop: '0.25in', padding: '0.125in', borderTop: '1px solid #ddd', textAlign: 'center' }}>
                <p style={{ fontSize: '10pt', fontStyle: 'italic', color: config.colorScheme.primary }}>"{content.page1.section2.tagline}"</p>
              </div>
            )}
          </div>
        </div>
      </div>
      )}
    </>
  );
};

// Elegant Template - Similar structure but with different styling
const ElegantTemplate: React.FC<{
  content: TrifoldContent;
  config: any;
  memorialUrl: string;
  showPage?: 'outside' | 'inside' | 'both';
}> = ({ content, config, memorialUrl, showPage = 'both' }) => {
  const showOutside = showPage === 'both' || showPage === 'outside';
  const showInside = showPage === 'both' || showPage === 'inside';
  return (
    <>
      {showOutside && (
      <div className="print-container trifold-outside-panel trifold-responsive bg-white mx-auto mb-8 shadow-xl">
        <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
          <div className="trifold-panel" style={{ padding: '0.5in 0.4in', background: `linear-gradient(135deg, ${config.colorScheme.background} 0%, #E8E8E8 100%)`, borderRight: '1px solid #E0E0E0' }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ fontFamily: config.fonts.heading, fontSize: '18pt', color: config.colorScheme.primary, marginBottom: '0.2in', textAlign: 'center', fontWeight: '300', letterSpacing: '2px' }}>
                  Acknowledgments
                </h3>
                <p style={{ fontSize: '9pt', lineHeight: '1.6', color: config.colorScheme.text, textAlign: 'center', marginBottom: '0.2in', fontFamily: config.fonts.body }}>
                  {content.page1.section2.acknowledgement}
                </p>
                {content.page1.section2.tagline && (
                  <p style={{ fontSize: '10pt', lineHeight: '1.4', color: config.colorScheme.secondary, textAlign: 'center', fontStyle: 'italic', marginBottom: '0.2in', fontFamily: config.fonts.heading }}>
                    "{content.page1.section2.tagline}"
                  </p>
                )}
                {content.page1.section2.pallbearers && content.page1.section2.pallbearers.length > 0 && content.page1.section2.pallbearers.some((p: string) => p.trim()) && (
                  <div style={{ backgroundColor: 'white', padding: '0.2in', borderRadius: '0', border: `1px solid ${config.colorScheme.accent}`, marginBottom: '0.2in' }}>
                    <h4 style={{ fontSize: '11pt', color: config.colorScheme.primary, marginBottom: '0.1in', textAlign: 'center', fontFamily: config.fonts.heading, fontWeight: '300' }}>Pallbearers</h4>
                    <p style={{ fontSize: '9pt', color: config.colorScheme.text, textAlign: 'center', lineHeight: '1.5', fontFamily: config.fonts.body }}>
                      {content.page1.section2.pallbearers.filter((p: string) => p.trim()).map((pallbearer: string, index: number) => (
                        <React.Fragment key={index}>
                          {pallbearer}
                          {index < content.page1.section2.pallbearers!.filter((p: string) => p.trim()).length - 1 && <br/>}
                        </React.Fragment>
                      ))}
                    </p>
                  </div>
                )}
              </div>
              <div style={{ backgroundColor: 'white', padding: '0.2in', borderRadius: '0', border: `1px solid ${config.colorScheme.accent}`, marginBottom: '0.2in' }}>
                <p style={{ fontSize: '8pt', color: config.colorScheme.text, textAlign: 'center', fontStyle: 'italic', lineHeight: '1.5', fontFamily: config.fonts.body }}>
                  {content.page2.section3.description}
                </p>
              </div>
              <div style={{ backgroundColor: 'white', padding: '0.2in', borderRadius: '0', border: `1px solid ${config.colorScheme.accent}`, marginBottom: '0.1in', textAlign: 'center' }}>
                <p style={{ fontSize: '9pt', color: config.colorScheme.primary, fontWeight: '300', marginBottom: '0.05in', fontFamily: config.fonts.heading, letterSpacing: '1px' }}>View Online Memorial</p>
                <div style={{ width: '1.2in', height: '1.2in', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'white', padding: '0.05in' }}>
                  <QRCode value={memorialUrl} size={96} style={{ height: "auto", maxWidth: "100%", width: "100%" }} viewBox={`0 0 256 256`} fgColor={config.colorScheme.primary} bgColor="#FFFFFF" />
                </div>
                <p style={{ fontSize: '7pt', color: config.colorScheme.text, marginTop: '0.05in', fontFamily: config.fonts.body }}>Scan to view online</p>
              </div>
              <div style={{ textAlign: 'center', paddingTop: '0.15in', borderTop: `1px solid ${config.colorScheme.accent}` }}>
                <Image src="/img/logo-new.png" alt="My Life, My Story" width={50} height={25} style={{ objectFit: 'contain', margin: '0 auto' }} />
                <p style={{ fontSize: '6pt', color: '#999', marginTop: '4pt', fontFamily: config.fonts.body }}>Created with My Life, My Story</p>
              </div>
            </div>
          </div>
          {/* Panel 2 - Center (Background Image with Tag Quote) */}
          <div 
            className="trifold-panel" 
            style={{ 
              padding: '0.5in 0.4in', 
              borderRight: '1px solid #E0E0E0',
              position: 'relative',
              overflow: 'hidden',
              backgroundImage: content.page1.section1.bgImg ? `url(${content.page1.section1.bgImg})` : 'none',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundColor: content.page1.section1.bgImg ? 'transparent' : config.colorScheme.background
            }}
          >
            {content.page1.section1.bgImg && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.4)',
                zIndex: 1
              }} />
            )}
            <div style={{ 
              position: 'relative', 
              zIndex: 2, 
              height: '100%', 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center',
              textAlign: 'center',
              padding: '0.2in'
            }}>
              {content.page1.section1.tagQuote && (
                <div style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  padding: '0.3in 0.4in',
                  borderRadius: '0',
                  border: `2px solid ${config.colorScheme.accent}`,
                  maxWidth: '90%'
                }}>
                  <p style={{
                    fontSize: '11pt',
                    fontStyle: 'italic',
                    color: config.colorScheme.primary,
                    lineHeight: '1.6',
                    fontFamily: config.fonts.heading,
                    fontWeight: '300',
                    margin: 0,
                    letterSpacing: '0.5px'
                  }}>
                    "{content.page1.section1.tagQuote}"
                  </p>
                </div>
              )}
              {!content.page1.section1.tagQuote && (
                <p style={{ fontSize: '10pt', color: content.page1.section1.bgImg ? 'white' : config.colorScheme.text, opacity: 0.7, fontStyle: 'italic', fontFamily: config.fonts.body }}>
                  This panel folds inside
                </p>
              )}
            </div>
          </div>
          <div className="trifold-panel" style={{ padding: '0.5in 0.4in', background: `linear-gradient(180deg, ${config.colorScheme.primary} 0%, ${config.colorScheme.secondary} 100%)`, color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: '0.2in', right: '0.2in', width: '60px', height: '60px', border: `2px solid rgba(255,255,255,0.2)`, borderRadius: '50%' }}></div>
            <div style={{ position: 'absolute', bottom: '0.2in', left: '0.2in', width: '40px', height: '40px', border: `2px solid rgba(255,255,255,0.2)`, borderRadius: '50%' }}></div>
            <p style={{ fontSize: '9pt', letterSpacing: '4px', marginBottom: '0.2in', opacity: 0.9, fontFamily: config.fonts.heading, fontWeight: '300' }}>IN LOVING MEMORY OF</p>
            <div style={{ width: '2.5in', height: '2.5in', borderRadius: '0', overflow: 'hidden', border: `4px solid ${config.colorScheme.accent}`, marginBottom: '0.2in', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}>
              <Image src={content.page1.section3.bgImg || "https://placehold.co/250x250/png"} alt={content.page1.section3.name} width={250} height={250} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <h1 style={{ fontFamily: config.fonts.heading, fontSize: '24pt', marginBottom: '0.15in', textAlign: 'center', textShadow: '2px 2px 4px rgba(0,0,0,0.3)', fontWeight: '300', letterSpacing: '1px' }}>
              {content.page1.section3.name}
            </h1>
            <div style={{ fontSize: '11pt', marginBottom: '0.2in', textAlign: 'center', letterSpacing: '2px', fontFamily: config.fonts.body }}>
              <p style={{ margin: 0 }}>{content.page1.section3.DOB}</p>
              <p style={{ margin: '4pt 0', fontSize: '16pt', color: config.colorScheme.accent }}>—</p>
              <p style={{ margin: 0 }}>{content.page1.section3.DOD}</p>
            </div>
            {content.page1.section1.tagQuote && (
              <div style={{ marginTop: '0.15in', padding: '0.15in 0.25in', borderTop: `1px solid rgba(255,255,255,0.3)`, borderBottom: `1px solid rgba(255,255,255,0.3)`, maxWidth: '85%' }}>
                <p style={{ fontSize: '9pt', fontStyle: 'italic', textAlign: 'center', opacity: 0.9, lineHeight: '1.5', fontFamily: config.fonts.heading }}>
                  "{content.page1.section1.tagQuote}"
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
      )}

      {/* INSIDE - Similar structure with elegant styling */}
      {showInside && (
      <div className="print-container trifold-inside-panel trifold-responsive bg-white mx-auto shadow-xl" style={{ pageBreakBefore: 'always' }}>
        <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
          <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: 'white', borderRight: '1px solid #E0E0E0' }}>
            <h2 style={{ fontFamily: config.fonts.heading, fontSize: '24pt', color: config.colorScheme.primary, marginBottom: '0.3in', textAlign: 'center', fontWeight: '300', letterSpacing: '2px', borderBottom: `1px solid ${config.colorScheme.accent}`, paddingBottom: '0.15in' }}>
              {content.page1.section2.heading || 'Order of Service'}
            </h2>
            <div style={{ backgroundColor: config.colorScheme.background, padding: '0.3in', borderRadius: '0', border: `1px solid ${config.colorScheme.accent}`, marginBottom: '0.3in' }}>
              <p style={{ fontSize: '10pt', marginBottom: '8pt', fontFamily: config.fonts.body }}><strong style={{ color: config.colorScheme.primary, fontFamily: config.fonts.heading, fontWeight: '300' }}>Date:</strong> {content.page1.section2.date}</p>
              <p style={{ fontSize: '10pt', marginBottom: '8pt', fontFamily: config.fonts.body }}><strong style={{ color: config.colorScheme.primary, fontFamily: config.fonts.heading, fontWeight: '300' }}>Visitation:</strong> {content.page1.section2.visitation}</p>
              <p style={{ fontSize: '10pt', marginBottom: '8pt', fontFamily: config.fonts.body }}><strong style={{ color: config.colorScheme.primary, fontFamily: config.fonts.heading, fontWeight: '300' }}>Service:</strong> {content.page1.section2.service}</p>
              <p style={{ fontSize: '10pt', fontFamily: config.fonts.body }}><strong style={{ color: config.colorScheme.primary, fontFamily: config.fonts.heading, fontWeight: '300' }}>Location:</strong><br/>{content.page1.section2.location}</p>
            </div>
            <div style={{ marginTop: '0.3in' }}>
              <h3 style={{ fontSize: '14pt', color: config.colorScheme.primary, marginBottom: '0.15in', borderBottom: `1px solid ${config.colorScheme.accent}`, paddingBottom: '6pt', fontFamily: config.fonts.heading, fontWeight: '300', letterSpacing: '1px' }}>Program</h3>
              {content.page1.section2.eventList.map((item: any, index: number) => (
                <div key={index} style={{ marginBottom: '0.15in', padding: '10pt', backgroundColor: index % 2 === 0 ? config.colorScheme.background : 'white', borderRadius: '0', borderLeft: `3px solid ${config.colorScheme.accent}` }}>
                  <p style={{ fontSize: '11pt', fontWeight: '300', color: config.colorScheme.primary, marginBottom: '4pt', fontFamily: config.fonts.heading }}>{item.label}</p>
                  <p style={{ fontSize: '9pt', color: config.colorScheme.text, paddingLeft: '0.15in', fontFamily: config.fonts.body, lineHeight: '1.5' }}>{item.description}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: config.colorScheme.background, borderRight: '1px solid #E0E0E0' }}>
            <h2 style={{ fontFamily: config.fonts.heading, fontSize: '24pt', color: config.colorScheme.primary, marginBottom: '0.3in', textAlign: 'center', fontWeight: '300', letterSpacing: '1px' }}>
              {content.page2.section1.heading}
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.15in', marginBottom: '0.3in' }}>
              <div style={{ border: `2px solid ${config.colorScheme.accent}`, borderRadius: '0', overflow: 'hidden', height: '1.3in', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                <Image src={content.page2.section1.bgImg1 || "https://placehold.co/150x150/png"} alt="Memory" width={150} height={150} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div style={{ border: `2px solid ${config.colorScheme.accent}`, borderRadius: '0', overflow: 'hidden', height: '1.3in', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                <Image src={content.page2.section1.bgImg2 || "https://placehold.co/150x150/png"} alt="Memory" width={150} height={150} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            </div>
            <p style={{ fontSize: '10pt', lineHeight: '1.6', textAlign: 'justify', color: config.colorScheme.text, marginBottom: '0.3in', fontFamily: config.fonts.body }}>
              {content.page2.section1.description}
            </p>
            <div style={{ borderTop: `1px solid ${config.colorScheme.accent}`, paddingTop: '0.15in' }}>
              <h3 style={{ fontSize: '14pt', color: config.colorScheme.primary, marginBottom: '0.15in', textAlign: 'center', fontFamily: config.fonts.heading, fontWeight: '300' }}>{content.page2.section2.heading}</h3>
              <p style={{ fontSize: '9pt', lineHeight: '1.5', color: config.colorScheme.text, textAlign: 'justify', fontFamily: config.fonts.body }}>{content.page2.section2.description}</p>
            </div>
          </div>
          <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: 'white' }}>
            <h2 style={{ fontFamily: config.fonts.heading, fontSize: '24pt', color: config.colorScheme.primary, marginBottom: '0.3in', textAlign: 'center', fontWeight: '300', letterSpacing: '1px' }}>
              Celebrating a Beautiful Life
            </h2>
            <p style={{ fontSize: '10pt', fontStyle: 'italic', textAlign: 'center', color: config.colorScheme.text, marginBottom: '0.3in', padding: '0 0.3in', fontFamily: config.fonts.body, lineHeight: '1.6' }}>
              {content.page1.section3.description}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.15in', marginBottom: '0.3in' }}>
              <div style={{ width: '2.5in', height: '2in', margin: '0 auto', borderRadius: '0', overflow: 'hidden', border: `2px solid ${config.colorScheme.accent}`, boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
                <Image src={content.page2.section2.bgImg || "https://placehold.co/250x250/png"} alt="Family" width={250} height={200} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            </div>
            <div style={{ backgroundColor: config.colorScheme.background, padding: '0.3in', borderRadius: '0', border: `1px solid ${config.colorScheme.accent}`, marginTop: '0.3in' }}>
              <h3 style={{ fontSize: '14pt', color: config.colorScheme.primary, marginBottom: '0.15in', textAlign: 'center', fontFamily: config.fonts.heading, fontWeight: '300', letterSpacing: '1px' }}>Survived By</h3>
              <p style={{ fontSize: '9pt', lineHeight: '1.6', color: config.colorScheme.text, textAlign: 'center', fontFamily: config.fonts.body }}>
                {content.page1.section2.survivedBy || "Details of surviving family will appear here."}
              </p>
            </div>
            {content.page1.section2.tagline && (
              <div style={{ marginTop: '0.3in', padding: '0.15in', borderTop: `1px solid ${config.colorScheme.accent}`, borderBottom: `1px solid ${config.colorScheme.accent}`, textAlign: 'center' }}>
                <p style={{ fontSize: '10pt', fontStyle: 'italic', color: config.colorScheme.primary, fontFamily: config.fonts.heading }}>"{content.page1.section2.tagline}"</p>
              </div>
            )}
          </div>
        </div>
      </div>
      )}
    </>
  );
};

// Modern Template
const ModernTemplate: React.FC<{
  content: TrifoldContent;
  config: any;
  memorialUrl: string;
  showPage?: 'outside' | 'inside' | 'both';
}> = ({ content, config, memorialUrl, showPage }) => {
  return <ClassicTemplate content={content} config={config} memorialUrl={memorialUrl} showPage={showPage} />;
};

// Traditional Template
const TraditionalTemplate: React.FC<{
  content: TrifoldContent;
  config: any;
  memorialUrl: string;
  showPage?: 'outside' | 'inside' | 'both';
}> = ({ content, config, memorialUrl, showPage }) => {
  return <ClassicTemplate content={content} config={config} memorialUrl={memorialUrl} showPage={showPage} />;
};

// Minimalist Template
const MinimalistTemplate: React.FC<{
  content: TrifoldContent;
  config: any;
  memorialUrl: string;
  showPage?: 'outside' | 'inside' | 'both';
}> = ({ content, config, memorialUrl, showPage }) => {
  return <ClassicTemplate content={content} config={config} memorialUrl={memorialUrl} showPage={showPage} />;
};

// Floral Template
const FloralTemplate: React.FC<{
  content: TrifoldContent;
  config: any;
  memorialUrl: string;
  showPage?: 'outside' | 'inside' | 'both';
}> = ({ content, config, memorialUrl, showPage }) => {
  return <ClassicTemplate content={content} config={config} memorialUrl={memorialUrl} showPage={showPage} />;
};

export default TrifoldTemplateRenderer;

