/**
 * Editable Classic Layout Component
 * Makes all text fields directly editable
 */

'use client';

import React from 'react';
import Image from 'next/image';
import QRCode from 'react-qr-code';
import { X, Plus } from 'lucide-react';
import { TrifoldLayoutProps } from './types';
import { createThemedColors } from './utils';
import EditableField from '../EditableField';
import EditableImage from '../EditableImage';
import { isDarkBackground } from '../backgroundColors';

interface EditableClassicLayoutProps extends TrifoldLayoutProps {
  onFieldChange: (path: string, value: string) => void;
  onFieldFocus?: (path: string) => void;
  activeField?: string | null;
  onImageClick?: (fieldPath: string) => void;
  onAddEvent?: () => void;
  onRemoveEvent?: (index: number) => void;
  onAddPallbearer?: () => void;
  onRemovePallbearer?: (index: number) => void;
  readOnly?: boolean;
}

const EditableClassicLayout: React.FC<EditableClassicLayoutProps> = ({ 
  content, 
  config, 
  memorialUrl, 
  showPage = 'both',
  formatting = {},
  backgroundColor,
  onFieldChange,
  onFieldFocus,
  activeField,
  onImageClick,
  onAddEvent,
  onRemoveEvent,
  onAddPallbearer,
  onRemovePallbearer,
  readOnly = false,
}) => {
  const showOutside = showPage === 'both' || showPage === 'outside';
  const showInside = showPage === 'both' || showPage === 'inside';

  const elegantColors = React.useMemo(() => createThemedColors(config?.colorScheme), [config]);
  const headingFont = config?.fonts?.heading || "'Playfair Display', serif";
  const bodyFont = config?.fonts?.body || "'Open Sans', sans-serif";

  const getFieldFormatting = (path: string) => {
    return formatting[path] || {};
  };

  return (
    <>
      {/* OUTSIDE PANELS */}
      {showOutside && (
        <div 
          className="print-container trifold-outside-panel trifold-responsive mx-auto mb-8" 
          style={{ 
            backgroundColor: backgroundColor || config?.colorScheme?.background || '#ffffff',
            boxShadow: '0 20px 60px rgba(0,0,0,0.15), 0 0 1px rgba(0,0,0,0.1)' 
          }}
        >
          <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
            {/* Panel 1 - Left (Back Cover) */}
            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in 0.4in', 
                background: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                  ? config.colorScheme.background
                  : `linear-gradient(135deg, ${elegantColors.creamLight} 0%, ${elegantColors.cream} 100%)`,
                borderRight: '2px solid rgba(224, 213, 192, 0.6)',
                boxShadow: 'inset 0 0 20px rgba(0,0,0,0.02)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                textAlign: 'center'
              }}
            >
              <div style={{ width: '100%', maxWidth: '90%' }}>
                <EditableField
                  value={content.page1.section1.intermentTitle || ''}
                  onChange={(value) => onFieldChange('page1.section1.intermentTitle', value)}
                  onFocus={() => onFieldFocus?.('page1.section1.intermentTitle')}
                  formatting={getFieldFormatting('page1.section1.intermentTitle')}
                  isEditing={activeField === 'page1.section1.intermentTitle'}
                  style={{ 
                    fontFamily: headingFont, 
                    fontSize: '20pt', 
                    color: elegantColors.brownDark, 
                    marginBottom: '0.3in', 
                    fontWeight: '700',
                    textAlign: 'center',
                    borderBottom: '2px solid ' + elegantColors.brownAccent,
                    paddingBottom: '0.15in',
                    display: 'block'
                  }}
                  placeholder="Final Resting Place"
                  readOnly={readOnly}
                />
                <EditableField
                  value={content.page1.section1.intermentLocationName || ''}
                  onChange={(value) => onFieldChange('page1.section1.intermentLocationName', value)}
                  onFocus={() => onFieldFocus?.('page1.section1.intermentLocationName')}
                  formatting={getFieldFormatting('page1.section1.intermentLocationName')}
                  isEditing={activeField === 'page1.section1.intermentLocationName'}
                  style={{ 
                    fontSize: '12pt', 
                    lineHeight: '1.8', 
                    color: elegantColors.textDark, 
                    textAlign: 'center', 
                    marginBottom: '0.2in', 
                    fontFamily: headingFont, 
                    fontWeight: '600',
                    display: 'block'
                  }}
                  placeholder="Location Name"
                  readOnly={readOnly}
                />
                <EditableField
                  value={content.page1.section1.intermentAddress || ''}
                  onChange={(value) => onFieldChange('page1.section1.intermentAddress', value)}
                  onFocus={() => onFieldFocus?.('page1.section1.intermentAddress')}
                  formatting={getFieldFormatting('page1.section1.intermentAddress')}
                  isEditing={activeField === 'page1.section1.intermentAddress'}
                  style={{ 
                    fontSize: '10pt', 
                    lineHeight: '1.6', 
                    color: elegantColors.textMedium, 
                    textAlign: 'center', 
                    marginBottom: '0.25in', 
                    fontFamily: bodyFont,
                    display: 'block'
                  }}
                  placeholder="Address"
                  readOnly={readOnly}
                />
                <div style={{ 
                  background: `linear-gradient(135deg, ${elegantColors.creamOffWhite} 0%, ${elegantColors.creamLight} 100%)`,
                  padding: '0.25in', 
                  borderRadius: '8px', 
                  marginBottom: '0.2in', 
                  border: `2px solid ${elegantColors.brownAccent}`,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                  textAlign: 'center'
                }}>
                  <EditableField
                    value={content.page1.section1.receptionDetails || ''}
                    onChange={(value) => onFieldChange('page1.section1.receptionDetails', value)}
                    onFocus={() => onFieldFocus?.('page1.section1.receptionDetails')}
                    formatting={getFieldFormatting('page1.section1.receptionDetails')}
                    isEditing={activeField === 'page1.section1.receptionDetails'}
                    multiline
                    style={{ 
                      fontSize: '10pt', 
                      color: elegantColors.textDark, 
                      textAlign: 'center', 
                      lineHeight: '1.6', 
                      fontFamily: bodyFont,
                      display: 'block',
                      width: '100%'
                    }}
                    placeholder="Reception Details"
                    readOnly={readOnly}
                  />
                </div>
                <EditableField
                  value={content.page1.section1.finalMessage || ''}
                  onChange={(value) => onFieldChange('page1.section1.finalMessage', value)}
                  onFocus={() => onFieldFocus?.('page1.section1.finalMessage')}
                  formatting={getFieldFormatting('page1.section1.finalMessage')}
                  isEditing={activeField === 'page1.section1.finalMessage'}
                  multiline
                  style={{ 
                    fontSize: '11pt', 
                    fontStyle: 'italic', 
                    color: elegantColors.brownMedium, 
                    textAlign: 'center', 
                    marginBottom: '0.2in', 
                    fontFamily: headingFont, 
                    lineHeight: '1.8',
                    borderTop: '1px solid ' + elegantColors.brownAccent,
                    paddingTop: '0.15in',
                    display: 'block'
                  }}
                  placeholder="Final Message or Prayer"
                  readOnly={readOnly}
                />
              </div>
              {/* QR Code section - not editable */}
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

            {/* Panel 2 - Center (Order of Service) */}
            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in 0.4in', 
                backgroundColor: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                  ? config.colorScheme.background
                  : elegantColors.cream, 
                borderRight: '2px solid #E0D5C0',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-start'
              }}
            >
              <EditableField
                value={content.page1.section2.heading || ''}
                onChange={(value) => onFieldChange('page1.section2.heading', value)}
                onFocus={() => onFieldFocus?.('page1.section2.heading')}
                formatting={getFieldFormatting('page1.section2.heading')}
                isEditing={activeField === 'page1.section2.heading'}
                style={{
                  fontFamily: headingFont,
                  fontSize: '22pt',
                  color: elegantColors.brownDark,
                  marginBottom: '0.3in',
                  textAlign: 'center',
                  fontWeight: '700',
                  borderBottom: '2px solid ' + elegantColors.brownAccent,
                  paddingBottom: '0.15in',
                  display: 'block'
                }}
                placeholder="Order of Service"
                readOnly={readOnly}
              />
              
              <div style={{ 
                background: `linear-gradient(135deg, ${elegantColors.creamLight} 0%, ${elegantColors.cream} 100%)`,
                padding: '0.3in', 
                borderRadius: '8px', 
                border: `2px solid ${elegantColors.brownAccent}`,
                boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                marginBottom: '0.2in' 
              }}>
                <div style={{ marginBottom: '0.15in' }}>
                  <span style={{ color: elegantColors.brownDark, fontFamily: headingFont, fontWeight: '600' }}>Date: </span>
                  <EditableField
                    value={content.page1.section2.date || ''}
                    onChange={(value) => onFieldChange('page1.section2.date', value)}
                    onFocus={() => onFieldFocus?.('page1.section2.date')}
                    formatting={getFieldFormatting('page1.section2.date')}
                    isEditing={activeField === 'page1.section2.date'}
                    style={{ fontFamily: bodyFont, fontSize: '10pt', color: elegantColors.textDark, display: 'inline' }}
                    placeholder="Date"
                    readOnly={readOnly}
                  />
                </div>
                <div style={{ marginBottom: '0.15in' }}>
                  <span style={{ color: elegantColors.brownDark, fontFamily: headingFont, fontWeight: '600' }}>Visitation: </span>
                  <EditableField
                    value={content.page1.section2.visitation || ''}
                    onChange={(value) => onFieldChange('page1.section2.visitation', value)}
                    onFocus={() => onFieldFocus?.('page1.section2.visitation')}
                    formatting={getFieldFormatting('page1.section2.visitation')}
                    isEditing={activeField === 'page1.section2.visitation'}
                    style={{ fontFamily: bodyFont, fontSize: '10pt', color: elegantColors.textDark, display: 'inline' }}
                    placeholder="Time"
                    readOnly={readOnly}
                  />
                </div>
                <div style={{ marginBottom: '0.15in' }}>
                  <span style={{ color: elegantColors.brownDark, fontFamily: headingFont, fontWeight: '600' }}>Service: </span>
                  <EditableField
                    value={content.page1.section2.service || ''}
                    onChange={(value) => onFieldChange('page1.section2.service', value)}
                    onFocus={() => onFieldFocus?.('page1.section2.service')}
                    formatting={getFieldFormatting('page1.section2.service')}
                    isEditing={activeField === 'page1.section2.service'}
                    style={{ fontFamily: bodyFont, fontSize: '10pt', color: elegantColors.textDark, display: 'inline' }}
                    placeholder="Time"
                    readOnly={readOnly}
                  />
                </div>
                <div>
                  <span style={{ color: elegantColors.brownDark, fontFamily: headingFont, fontWeight: '600' }}>Location: </span>
                  <EditableField
                    value={content.page1.section2.location || ''}
                    onChange={(value) => onFieldChange('page1.section2.location', value)}
                    onFocus={() => onFieldFocus?.('page1.section2.location')}
                    formatting={getFieldFormatting('page1.section2.location')}
                    isEditing={activeField === 'page1.section2.location'}
                    multiline
                    style={{ fontFamily: bodyFont, fontSize: '10pt', color: elegantColors.textDark, display: 'block', marginTop: '0.05in' }}
                    placeholder="Location"
                    readOnly={readOnly}
                  />
                </div>
              </div>

              {/* Event List */}
              {content.page1.section2.eventList?.map((event: any, index: number) => (
                <div key={index} className="group" style={{ 
                  marginBottom: '0.15in', 
                  padding: '0.15in', 
                  background: `linear-gradient(90deg, ${index % 2 === 0 ? elegantColors.cream : elegantColors.creamLight} 0%, ${index % 2 === 0 ? elegantColors.creamLight : elegantColors.cream} 100%)`,
                  borderRadius: '6px', 
                  borderLeft: `4px solid ${elegantColors.brownAccent}`,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                  position: 'relative' 
                }}>
                  {onRemoveEvent && !readOnly && (
                    <button
                      onClick={() => onRemoveEvent(index)}
                      className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-all duration-200 z-10 opacity-0 group-hover:opacity-100"
                      style={{
                        backgroundColor: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0
                      }}
                      title="Remove event"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <EditableField
                    value={event.label || ''}
                    onChange={(value) => {
                      const newEventList = [...(content.page1.section2.eventList || [])];
                      newEventList[index] = { ...newEventList[index], label: value };
                      onFieldChange('page1.section2.eventList', JSON.stringify(newEventList));
                    }}
                    onFocus={() => onFieldFocus?.(`page1.section2.eventList.${index}.label`)}
                    formatting={getFieldFormatting(`page1.section2.eventList.${index}.label`)}
                    isEditing={activeField === `page1.section2.eventList.${index}.label`}
                    style={{ fontFamily: headingFont, fontSize: '11pt', fontWeight: '600', color: elegantColors.brownDark, marginBottom: '0.05in', display: 'block', paddingRight: onRemoveEvent ? '30px' : '0' }}
                    placeholder="Event Label"
                    readOnly={readOnly}
                  />
                  <EditableField
                    value={event.description || ''}
                    onChange={(value) => {
                      const newEventList = [...(content.page1.section2.eventList || [])];
                      newEventList[index] = { ...newEventList[index], description: value };
                      onFieldChange('page1.section2.eventList', JSON.stringify(newEventList));
                    }}
                    onFocus={() => onFieldFocus?.(`page1.section2.eventList.${index}.description`)}
                    formatting={getFieldFormatting(`page1.section2.eventList.${index}.description`)}
                    isEditing={activeField === `page1.section2.eventList.${index}.description`}
                    style={{ fontFamily: bodyFont, fontSize: '9pt', color: elegantColors.textMedium, paddingLeft: '0.125in', display: 'block' }}
                    placeholder="Event Description"
                    readOnly={readOnly}
                  />
                </div>
              ))}
              {onAddEvent && !readOnly && (
                <button
                  onClick={onAddEvent}
                  className="mt-2 flex items-center justify-center gap-1.5 text-green-600 hover:text-green-700 hover:bg-green-50 rounded transition-all duration-200 w-full py-1"
                  style={{
                    backgroundColor: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '6px',
                    fontSize: '10pt',
                    fontWeight: '600',
                    fontFamily: bodyFont
                  }}
                  title="Add event"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Event</span>
                </button>
              )}

              {/* Pallbearers */}
              <div style={{ marginTop: '0.2in' }}>
                {(content.page1.section2.pallbearers || ['']).map((pallbearer: string, index: number) => (
                  <div key={index} className="group" style={{ 
                    marginBottom: '0.05in', 
                    padding: '0.05in 0.08in', 
                    backgroundColor: elegantColors.creamLight, 
                    borderRadius: '4px', 
                    border: `1px solid ${elegantColors.brownAccent}30`,
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.05in'
                  }}>
                    {onRemovePallbearer && !readOnly && (content.page1.section2.pallbearers?.length || 0) > 1 && (
                      <button
                        onClick={() => onRemovePallbearer(index)}
                        className="w-6 h-6 flex items-center justify-center text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-all duration-200 flex-shrink-0 opacity-0 group-hover:opacity-100"
                        style={{
                          backgroundColor: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          padding: 0
                        }}
                        title="Remove pallbearer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                    <EditableField
                      value={pallbearer || ''}
                      onChange={(value) => {
                        const newPallbearers = [...(content.page1.section2.pallbearers || [''])];
                        newPallbearers[index] = value;
                        onFieldChange('page1.section2.pallbearers', JSON.stringify(newPallbearers));
                      }}
                      onFocus={() => onFieldFocus?.(`page1.section2.pallbearers.${index}`)}
                      formatting={getFieldFormatting(`page1.section2.pallbearers.${index}`)}
                      isEditing={activeField === `page1.section2.pallbearers.${index}`}
                      style={{ 
                        fontSize: '9pt', 
                        color: elegantColors.textMedium, 
                        textAlign: 'left', 
                        lineHeight: '1.2', 
                        fontFamily: bodyFont,
                        flex: 1,
                        margin: 0,
                        padding: 0
                      }}
                      placeholder={`Pallbearer ${index + 1}`}
                      readOnly={readOnly}
                    />
                  </div>
                ))}
                {onAddPallbearer && !readOnly && (
                  <button
                    onClick={onAddPallbearer}
                    className="mt-2 flex items-center justify-center gap-1.5 text-green-600 hover:text-green-700 hover:bg-green-50 rounded transition-all duration-200 w-full py-1"
                    style={{
                      backgroundColor: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '6px',
                      fontSize: '10pt',
                      fontWeight: '600',
                      fontFamily: bodyFont
                    }}
                    title="Add pallbearer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Pallbearer</span>
                  </button>
                )}
              </div>
            </div>

            {/* Panel 3 - Right (Front Cover) */}
            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.5in 0.4in', 
                background: backgroundColor 
                  ? backgroundColor 
                  : (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                    ? `linear-gradient(180deg, #FFFFFF 0%, ${config.colorScheme.primary} 100%)`
                    : `linear-gradient(180deg, ${elegantColors.brownMedium} 0%, ${elegantColors.brownDark} 100%)`, 
                color: backgroundColor ? (isDarkBackground(backgroundColor) ? 'white' : elegantColors.brownDark) : 'white', 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                justifyContent: 'center', 
                position: 'relative', 
                overflow: 'hidden' 
              }}
            >
              <p style={{ 
                fontSize: '10pt', 
                letterSpacing: '3px', 
                marginBottom: '0.15in', 
                opacity: 0.95, 
                fontFamily: headingFont, 
                fontWeight: '300',
                color: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                  ? config.colorScheme.text
                  : 'white'
              }}>IN LOVING MEMORY OF</p>
              <EditableImage
                src={content.page1.section3.bgImg || ''}
                alt={content.page1.section3.name || 'Front Cover'}
                width={250}
                height={250}
                onClick={() => onImageClick?.('page1.section3.bgImg')}
                style={{
                  width: '2.5in',
                  height: '2.5in',
                  borderRadius: '8px',
                  border: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                    ? `4px solid ${config.colorScheme.accent}`
                    : `4px solid ${elegantColors.creamOffWhite}`,
                  marginBottom: '0.15in',
                  boxShadow: '0 15px 40px rgba(0,0,0,0.3), 0 5px 15px rgba(0,0,0,0.2)',
                  transition: 'transform 0.3s ease',
                }}
                placeholder="Click to upload front cover image"
                readOnly={readOnly}
              />
              <EditableField
                value={content.page1.section3.name || ''}
                onChange={(value) => onFieldChange('page1.section3.name', value)}
                onFocus={() => onFieldFocus?.('page1.section3.name')}
                formatting={getFieldFormatting('page1.section3.name')}
                isEditing={activeField === 'page1.section3.name'}
                style={{ 
                  fontFamily: headingFont, 
                  fontSize: '32pt', 
                  color: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                    ? config.colorScheme.text
                    : 'white', 
                  marginBottom: '0.2in', 
                  fontWeight: '700',
                  textAlign: 'center',
                  textShadow: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                    ? '0 1px 3px rgba(255,255,255,0.5)'
                    : '1px 1px 2px rgba(0,0,0,0.1)',
                  display: 'block'
                }}
                placeholder="Name"
                readOnly={readOnly}
              />
              <div style={{ 
                fontSize: '14pt', 
                marginBottom: '0.3in', 
                fontFamily: headingFont, 
                fontWeight: '600', 
                borderTop: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                  ? `1px solid ${config.colorScheme.primary}40`
                  : '1px solid ' + elegantColors.brownAccent, 
                borderBottom: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                  ? `1px solid ${config.colorScheme.primary}40`
                  : '1px solid ' + elegantColors.brownAccent, 
                padding: '0.15in 0', 
                textAlign: 'center' 
              }}>
                <EditableField
                  value={content.page1.section3.DOB || ''}
                  onChange={(value) => onFieldChange('page1.section3.DOB', value)}
                  onFocus={() => onFieldFocus?.('page1.section3.DOB')}
                  formatting={getFieldFormatting('page1.section3.DOB')}
                  isEditing={activeField === 'page1.section3.DOB'}
                  style={{ 
                    color: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                      ? config.colorScheme.text
                      : 'white', 
                    display: 'inline' 
                  }}
                  placeholder="DOB"
                  readOnly={readOnly}
                />
                <span style={{ 
                  margin: '0 0.1in',
                  color: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                    ? config.colorScheme.text
                    : 'white'
                }}> - </span>
                <EditableField
                  value={content.page1.section3.DOD || ''}
                  onChange={(value) => onFieldChange('page1.section3.DOD', value)}
                  onFocus={() => onFieldFocus?.('page1.section3.DOD')}
                  formatting={getFieldFormatting('page1.section3.DOD')}
                  isEditing={activeField === 'page1.section3.DOD'}
                  style={{ 
                    color: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                      ? config.colorScheme.text
                      : 'white', 
                    display: 'inline' 
                  }}
                  placeholder="DOD"
                  readOnly={readOnly}
                />
              </div>
              {content.page1.section3.bibleVerse && (
                <div style={{ 
                  marginTop: '0.3in', 
                  padding: '0.15in', 
                  backgroundColor: 'rgba(255,255,255,0.1)', 
                  borderRadius: '4px', 
                  border: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                    ? `1px solid ${config.colorScheme.primary}60`
                    : `1px solid ${elegantColors.creamOffWhite}40` 
                }}>
                  <EditableField
                    value={content.page1.section3.bibleVerse || ''}
                    onChange={(value) => onFieldChange('page1.section3.bibleVerse', value)}
                    onFocus={() => onFieldFocus?.('page1.section3.bibleVerse')}
                    formatting={getFieldFormatting('page1.section3.bibleVerse')}
                    isEditing={activeField === 'page1.section3.bibleVerse'}
                    multiline
                    style={{ 
                      fontSize: '10pt', 
                      fontStyle: 'italic', 
                      lineHeight: '1.6', 
                      textAlign: 'center', 
                      fontFamily: headingFont, 
                      marginBottom: '4pt',
                      color: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                        ? config.colorScheme.text
                        : 'white',
                      display: 'block'
                    }}
                    placeholder="Bible Verse"
                    readOnly={readOnly}
                  />
                  {content.page1.section3.bibleVerseReference && (
                    <EditableField
                      value={content.page1.section3.bibleVerseReference || ''}
                      onChange={(value) => onFieldChange('page1.section3.bibleVerseReference', value)}
                      onFocus={() => onFieldFocus?.('page1.section3.bibleVerseReference')}
                      formatting={getFieldFormatting('page1.section3.bibleVerseReference')}
                      isEditing={activeField === 'page1.section3.bibleVerseReference'}
                      style={{ 
                        fontSize: '9pt', 
                        textAlign: 'center', 
                        fontFamily: bodyFont, 
                        opacity: 0.9,
                        color: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                          ? config.colorScheme.text
                          : 'white',
                        display: 'block'
                      }}
                      placeholder="Reference"
                      readOnly={readOnly}
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* INSIDE PANELS */}
      {showInside && (
        <div 
          className="print-container trifold-inside-panel trifold-responsive mx-auto shadow-xl" 
          style={{ 
            backgroundColor: backgroundColor || config?.colorScheme?.background || '#ffffff',
            pageBreakBefore: 'always' 
          }}
        >
          <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', width: '100%' }}>
            {/* Panel 1 - Left (Obituary / Life Story) */}
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: elegantColors.creamLight, borderRight: '1px solid #E0D5C0' }}>
              <EditableField
                value={content.page2.section1.heading || ''}
                onChange={(value) => onFieldChange('page2.section1.heading', value)}
                onFocus={() => onFieldFocus?.('page2.section1.heading')}
                formatting={getFieldFormatting('page2.section1.heading')}
                isEditing={activeField === 'page2.section1.heading'}
                style={{ 
                  fontFamily: headingFont, 
                  fontSize: '22pt', 
                  color: elegantColors.brownDark, 
                  marginBottom: '0.25in', 
                  textAlign: 'center', 
                  fontWeight: '600', 
                  letterSpacing: '0.5px',
                  display: 'block'
                }}
                placeholder="Obituary"
                readOnly={readOnly}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.125in', marginBottom: '0.25in' }}>
                <EditableImage
                  src={content.page2.section1.bgImg1 || ''}
                  alt="Memory"
                  width={150}
                  height={150}
                  onClick={() => onImageClick?.('page2.section1.bgImg1')}
                  style={{
                    border: `3px solid ${elegantColors.creamLight}`,
                    borderRadius: '0',
                    height: '1.25in',
                    boxShadow: '0 2px 4px rgba(62, 39, 35, 0.15)',
                    marginBottom: content.page2.section1.bgImg2 ? '0.15in' : '0',
                  }}
                  placeholder="Click to upload image 1"
                  readOnly={readOnly}
                />
                <EditableImage
                  src={content.page2.section1.bgImg2 || ''}
                  alt="Memory"
                  width={150}
                  height={150}
                  onClick={() => onImageClick?.('page2.section1.bgImg2')}
                  style={{
                    border: `3px solid ${elegantColors.creamLight}`,
                    borderRadius: '0',
                    height: '1.25in',
                    boxShadow: '0 2px 4px rgba(62, 39, 35, 0.15)',
                  }}
                  placeholder="Click to upload image 2"
                  readOnly={readOnly}
                />
              </div>
              <EditableField
                value={content.page2.section1.description || ''}
                onChange={(value) => onFieldChange('page2.section1.description', value)}
                onFocus={() => onFieldFocus?.('page2.section1.description')}
                formatting={getFieldFormatting('page2.section1.description')}
                isEditing={activeField === 'page2.section1.description'}
                multiline
                style={{ 
                  fontSize: '10pt', 
                  lineHeight: '1.6', 
                  textAlign: 'justify', 
                  color: elegantColors.textDark, 
                  marginBottom: '0.25in', 
                  fontFamily: bodyFont,
                  display: 'block'
                }}
                placeholder="Life Story Description"
                readOnly={readOnly}
              />
            </div>

            {/* Panel 2 - Center (Poem / Scripture) */}
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: elegantColors.creamOffWhite, borderRight: '1px solid #E0D5C0' }}>
              <div style={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column', 
                justifyContent: 'center',
                alignItems: 'center',
                textAlign: 'center'
              }}>
                <EditableField
                  value={content.page2.section3.title || ''}
                  onChange={(value) => onFieldChange('page2.section3.title', value)}
                  onFocus={() => onFieldFocus?.('page2.section3.title')}
                  formatting={getFieldFormatting('page2.section3.title')}
                  isEditing={activeField === 'page2.section3.title'}
                  style={{
                    fontSize: '20pt',
                    color: elegantColors.brownDark,
                    marginBottom: '0.2in',
                    fontFamily: headingFont,
                    fontWeight: '600',
                    letterSpacing: '0.5px',
                    display: 'block'
                  }}
                  placeholder="Poem Title"
                  readOnly={readOnly}
                />
                <EditableField
                  value={content.page2.section3.content || ''}
                  onChange={(value) => onFieldChange('page2.section3.content', value)}
                  onFocus={() => onFieldFocus?.('page2.section3.content')}
                  formatting={getFieldFormatting('page2.section3.content')}
                  isEditing={activeField === 'page2.section3.content'}
                  multiline
                  style={{
                    fontSize: '10pt',
                    lineHeight: '1.8',
                    color: elegantColors.textDark,
                    fontFamily: bodyFont,
                    whiteSpace: 'pre-line',
                    marginBottom: '0.15in',
                    display: 'block',
                    width: '100%'
                  }}
                  placeholder="Poem or Scripture Content"
                  readOnly={readOnly}
                />
                {content.page2.section3.author && (
                  <EditableField
                    value={content.page2.section3.author || ''}
                    onChange={(value) => onFieldChange('page2.section3.author', value)}
                    onFocus={() => onFieldFocus?.('page2.section3.author')}
                    formatting={getFieldFormatting('page2.section3.author')}
                    isEditing={activeField === 'page2.section3.author'}
                    style={{ 
                      fontSize: '10pt', 
                      color: elegantColors.brownMedium, 
                      marginTop: '0.2in', 
                      fontFamily: headingFont,
                      fontStyle: 'italic',
                      textAlign: 'right',
                      width: '100%',
                      maxWidth: '80%',
                      display: 'block'
                    }}
                    placeholder="Author"
                    readOnly={readOnly}
                  />
                )}
              </div>
            </div>

            {/* Panel 3 - Right (Family Acknowledgments) */}
            <div className="trifold-panel" style={{ padding: '0.5in', backgroundColor: elegantColors.creamLight }}>
              <EditableField
                value={content.page2.section2.heading || ''}
                onChange={(value) => onFieldChange('page2.section2.heading', value)}
                onFocus={() => onFieldFocus?.('page2.section2.heading')}
                formatting={getFieldFormatting('page2.section2.heading')}
                isEditing={activeField === 'page2.section2.heading'}
                style={{ 
                  fontFamily: headingFont, 
                  fontSize: '22pt', 
                  color: elegantColors.brownDark, 
                  marginBottom: '0.25in', 
                  textAlign: 'center', 
                  fontWeight: '600', 
                  letterSpacing: '0.5px',
                  display: 'block'
                }}
                placeholder="Acknowledgments"
                readOnly={readOnly}
              />
              {content.page2.section2.description && (
                <EditableField
                  value={content.page2.section2.description || ''}
                  onChange={(value) => onFieldChange('page2.section2.description', value)}
                  onFocus={() => onFieldFocus?.('page2.section2.description')}
                  formatting={getFieldFormatting('page2.section2.description')}
                  isEditing={activeField === 'page2.section2.description'}
                  multiline
                  style={{ 
                    fontSize: '10pt', 
                    fontStyle: 'italic', 
                    textAlign: 'center', 
                    color: elegantColors.textMedium, 
                    marginBottom: '0.25in', 
                    padding: '0 0.25in', 
                    fontFamily: headingFont, 
                    lineHeight: '1.6',
                    display: 'block'
                  }}
                  placeholder="Description"
                  readOnly={readOnly}
                />
              )}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.125in', marginBottom: '0.25in' }}>
                <EditableImage
                  src={content.page2.section2.bgImg || ''}
                  alt="Family"
                  width={250}
                  height={200}
                  onClick={() => onImageClick?.('page2.section2.bgImg')}
                  style={{
                    width: '2.5in',
                    height: '2in',
                    margin: '0 auto',
                    borderRadius: '0',
                    boxShadow: '0 4px 6px rgba(62, 39, 35, 0.2)',
                    border: `2px solid ${elegantColors.brownAccent}60`,
                  }}
                  placeholder="Click to upload family image"
                  readOnly={readOnly}
                />
              </div>
              {content.page1.section2.acknowledgement && (
                <div style={{ backgroundColor: elegantColors.creamOffWhite, padding: '0.2in', borderRadius: '0', marginBottom: '0.2in', border: `1px solid ${elegantColors.brownAccent}40` }}>
                  <EditableField
                    value={content.page1.section2.acknowledgement || ''}
                    onChange={(value) => onFieldChange('page1.section2.acknowledgement', value)}
                    onFocus={() => onFieldFocus?.('page1.section2.acknowledgement')}
                    formatting={getFieldFormatting('page1.section2.acknowledgement')}
                    isEditing={activeField === 'page1.section2.acknowledgement'}
                    multiline
                    style={{ 
                      fontSize: '9pt', 
                      lineHeight: '1.6', 
                      color: elegantColors.textDark, 
                      textAlign: 'center', 
                      fontFamily: bodyFont,
                      display: 'block'
                    }}
                    placeholder="Acknowledgments"
                  />
                </div>
              )}
              {content.page1.section2.survivedBy && (
                <div style={{ backgroundColor: elegantColors.creamOffWhite, padding: '0.2in', borderRadius: '0', marginBottom: '0.2in', border: `1px solid ${elegantColors.brownAccent}40` }}>
                  <h3 style={{ fontSize: '14pt', color: elegantColors.brownDark, marginBottom: '0.125in', textAlign: 'center', fontFamily: headingFont, fontWeight: '600' }}>Survived By</h3>
                  <EditableField
                    value={content.page1.section2.survivedBy || ''}
                    onChange={(value) => onFieldChange('page1.section2.survivedBy', value)}
                    onFocus={() => onFieldFocus?.('page1.section2.survivedBy')}
                    formatting={getFieldFormatting('page1.section2.survivedBy')}
                    isEditing={activeField === 'page1.section2.survivedBy'}
                    multiline
                    style={{ 
                      fontSize: '9pt', 
                      lineHeight: '1.5', 
                      color: elegantColors.textDark, 
                      textAlign: 'center', 
                      fontFamily: bodyFont,
                      display: 'block'
                    }}
                    placeholder="Survived By"
                    readOnly={readOnly}
                  />
                </div>
              )}
              {content.page1.section2.precededBy && (
                <div style={{ backgroundColor: elegantColors.creamOffWhite, padding: '0.2in', borderRadius: '0', marginTop: '0.2in', border: `1px solid ${elegantColors.brownAccent}40` }}>
                  <h3 style={{ fontSize: '14pt', color: elegantColors.brownDark, marginBottom: '0.125in', textAlign: 'center', fontFamily: headingFont, fontWeight: '600' }}>Preceded in Death By</h3>
                  <EditableField
                    value={content.page1.section2.precededBy || ''}
                    onChange={(value) => onFieldChange('page1.section2.precededBy', value)}
                    onFocus={() => onFieldFocus?.('page1.section2.precededBy')}
                    formatting={getFieldFormatting('page1.section2.precededBy')}
                    isEditing={activeField === 'page1.section2.precededBy'}
                    multiline
                    style={{ 
                      fontSize: '9pt', 
                      lineHeight: '1.5', 
                      color: elegantColors.textDark, 
                      textAlign: 'center', 
                      fontFamily: bodyFont,
                      display: 'block'
                    }}
                    placeholder="Preceded By"
                    readOnly={readOnly}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default EditableClassicLayout;



