'use client';

import React, { useMemo, useState, useEffect } from 'react';
import TemplateBuilder, { CustomTemplateData, TemplateElement } from '@/app/components/admin/TemplateBuilder';
import { useParams } from 'next/navigation';
import { TRIFOLD_TEMPLATES } from '@/app/components/obituary/templates/trifoldTemplates';
import appServiceInstance from '@/app/services/AppServices';
import { toast } from 'sonner';

const PANEL_WIDTH = 366;
const PANEL_HEIGHT = 850;

const parseDimension = (val: string | number | undefined, max: number): number => {
  if (val === undefined) return 0;
  if (typeof val === 'number') return val;
  if (val.endsWith('%')) return (parseFloat(val) / 100) * max;
  if (val.endsWith('in')) return parseFloat(val) * 96;
  if (val.endsWith('pt')) return parseFloat(val) * 1.33;
  return parseFloat(val) || 0;
};

const mapSectionToElements = (section: any, panelId: string, typography: any, colorScheme: any): TemplateElement[] => {
  if (!section || !section.fieldPositions) return [];

  return Object.entries(section.fieldPositions).map(([key, pos]: [string, any]) => {
    const isImage = key === 'bgImg' || key === 'qrCode' || key.includes('Img');
    const type = isImage ? 'image' : 'text';

    let width = parseDimension(pos.width || (type === 'text' ? '85%' : '120px'), PANEL_WIDTH);
    let height = parseDimension(pos.height || (type === 'text' ? '40px' : '120px'), PANEL_HEIGHT);
    
    let x = pos.left !== undefined 
      ? parseDimension(pos.left, PANEL_WIDTH) 
      : (pos.right !== undefined ? PANEL_WIDTH - parseDimension(pos.right, PANEL_WIDTH) - width : 0);
    
    let y = pos.top !== undefined 
      ? parseDimension(pos.top, PANEL_HEIGHT) 
      : (pos.bottom !== undefined ? PANEL_HEIGHT - parseDimension(pos.bottom, PANEL_HEIGHT) - height : 0);

    // Centering logic
    const isCentered = (section.fieldArrangement === 'centered' && (pos.left === '50%' || !pos.left)) || 
                       (pos.transform && pos.transform.includes('translateX(-50%)'));
    
    if (isCentered) {
      x = x - (width / 2);
    }
    
    // Boundary checks with a small margin
    x = Math.max(5, Math.min(x, PANEL_WIDTH - width - 5));
    y = Math.max(5, Math.min(y, PANEL_HEIGHT - height - 5));

    const align = pos.textAlign === 'center' ? 'center' : pos.textAlign === 'right' ? 'right' : 'left';
    
    // Heuristic style overrides to match the premium looks
    let fontWeight = pos.fontWeight;
    let fontSize = pos.fontSize || typography?.body || '12pt';
    let color = pos.color || typography?.color;
    let bgColor = pos.backgroundColor || pos.background;

    if (key === 'name' || key.toLowerCase().includes('title') || key === 'heading') {
      fontWeight = fontWeight || 'bold';
      if (key === 'name') fontSize = '32pt';
      if (key === 'heading') fontSize = '24pt';
    }

    // Front cover (section3) often has white text on dark background in standard templates
    if (panelId === 'frontCover' && !['red', 'pink', 'lavender'].includes(colorScheme.id)) {
      color = '#ffffff';
    }

    // Card-style fields
    if (['receptionDetails', 'eventList', 'bibleVerse'].includes(key)) {
      bgColor = bgColor || 'rgba(255,255,255,0.1)';
      if (!pos.border) pos.border = '1px solid rgba(0,0,0,0.1)';
    }

    const label = key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1').trim();
    const content = type === 'text' ? (pos.placeholder || label) : undefined;

    return {
      id: `el-${panelId}-${key}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      type,
      label,
      position: { x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) },
      styles: {
        fontSize,
        fontFamily: pos.fontFamily || typography?.fontFamily,
        fontWeight: fontWeight,
        fontStyle: pos.fontStyle,
        color,
        textAlign: align,
        borderRadius: pos.borderRadius || (bgColor ? '8px' : undefined),
        padding: pos.padding || (bgColor ? '12px' : undefined),
        border: pos.border || (pos.borderStyle === 'ornate' ? '2px double currentColor' : undefined),
        backgroundColor: bgColor,
        boxShadow: pos.boxShadow,
      },
      content,
      locked: key === 'bgImg',
    };
  });
};

const formatName = (str: string) => str.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase());

// Replicate key color adaptation logic from the template system
const getAdaptiveColors = (bgColor: string, colorScheme: any) => {
  // Simple hex to RGB and luminance check
  const hexToRgb = (hex: string) => {
    const s = hex.replace('#', '');
    return {
      r: parseInt(s.substring(0, 2), 16),
      g: parseInt(s.substring(2, 4), 16),
      b: parseInt(s.substring(4, 6), 16)
    };
  };

  const getLuminance = (hex: string) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return 0;
    const { r, g, b } = rgb;
    const a = [r, g, b].map(v => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
  };

  const isDark = getLuminance(bgColor) < 0.5;
  const isAltTheme = ['red', 'pink', 'lavender'].includes(colorScheme.id);

  return {
    isDark,
    cardBg: isDark ? '#f8f9fa' : (isAltTheme ? bgColor : bgColor),
    text: isDark ? '#ffffff' : '#4B5563',
    heading: isDark ? '#ffffff' : colorScheme.secondary || '#1F2937',
    border: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)',
  };
};

const EditTemplatePage = () => {
  const params = useParams();
  const id = params.id as string;
  const [initialData, setInitialData] = useState<CustomTemplateData | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTemplate = async () => {
      try {
        setIsLoading(true);
        // Try to fetch from custom templates API first
        const response = await appServiceInstance.getCustomTemplateById(id);
        if (response?.status === 200) {
          // Custom templates API returns: { customTemplate: {...} }
          const template = response?.data?.data?.customTemplate || response?.data?.customTemplate;
          if (template) {
            // Use template exactly as stored - no conversion needed
            setInitialData(template);
            setIsLoading(false);
            return;
          }
        }
        
        // If not found in custom templates API, check if it's a predefined template
        const templateConfig = Object.values(TRIFOLD_TEMPLATES).find(t => t.id === id);
        if (templateConfig) {
          // Convert predefined template to CustomTemplateData format
          const converted = convertPredefinedTemplate(templateConfig);
          setInitialData(converted);
        } else {
          toast.error('Custom template not found');
        }
      } catch (error) {
        console.error('Failed to fetch custom template:', error);
        // Fallback to predefined template
        const templateConfig = Object.values(TRIFOLD_TEMPLATES).find(t => t.id === id);
        if (templateConfig) {
          const converted = convertPredefinedTemplate(templateConfig);
          setInitialData(converted);
        } else {
          toast.error('Custom template not found');
        }
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchTemplate();
    }
  }, [id]);

  const convertPredefinedTemplate = (templateConfig: any): CustomTemplateData => {
    const layout = templateConfig.layoutStructure || {};
    const page1 = layout.page1 || {};
    const page2 = layout.page2 || {};

    const adaptive = getAdaptiveColors(templateConfig.colorScheme.background, templateConfig);

    const mapPanel = (pId: string, section: any) => {
      const elements = mapSectionToElements(section, pId, {
        color: templateConfig.colorScheme.text,
        body: (templateConfig as any).typography?.body,
        fontFamily: templateConfig.fonts.body,
      }, templateConfig);

      // Add static elements if this is front cover
      if (pId === 'frontCover') {
        elements.push({
          id: `static-memorial-text-${Date.now()}`,
          type: 'text',
          label: 'Service Label',
          position: { x: 0, y: 150, width: PANEL_WIDTH, height: 40 },
          styles: {
            fontSize: '10pt',
            fontFamily: templateConfig.fonts.heading,
            color: adaptive.isDark ? '#ffffff' : (['red', 'pink', 'lavender'].includes(templateConfig.id) ? templateConfig.colorScheme.text : '#ffffff'),
            textAlign: 'center',
            fontWeight: '300',
            opacity: 0.9
          },
          content: 'IN LOVING MEMORY OF',
          locked: true
        });
      }

      // Add QR Label if qrCode exists
      if (section.fieldPositions?.qrCode) {
        const qrPos = section.fieldPositions.qrCode;
        elements.push({
          id: `static-qr-label-${Date.now()}`,
          type: 'text',
          label: 'QR Label',
          position: { 
            x: 0, 
            y: parseDimension(qrPos.bottom || '12%', PANEL_HEIGHT) + 120, 
            width: PANEL_WIDTH, 
            height: 20 
          },
          styles: {
            fontSize: '7pt',
            fontFamily: templateConfig.fonts.body,
            color: adaptive.text,
            textAlign: 'center',
            opacity: 0.7
          },
          content: 'Scan to view online',
          locked: true
        });
      }

      let background = undefined;
      let backgroundColor = adaptive.cardBg;

      if (pId === 'frontCover') {
        if (['red', 'pink', 'lavender'].includes(templateConfig.id)) {
          background = `linear-gradient(180deg, #FFFFFF 0%, ${templateConfig.colorScheme.primary} 100%)`;
        } else {
          background = `linear-gradient(180deg, ${templateConfig.colorScheme.secondary || '#B89B5E'} 0%, ${templateConfig.colorScheme.primary || '#1F2937'} 100%)`;
        }
      }

      return {
        id: pId,
        name: formatName(pId),
        elements,
        styles: {
          backgroundColor,
          background,
          padding: '0.58in 0.48in',
          border: pId !== 'frontCover' && pId !== 'poemScripture' ? `1px solid ${adaptive.border}` : 'none'
        }
      };
    };

    return {
      id: templateConfig.id,
      name: templateConfig.name,
      description: templateConfig.description,
      category: templateConfig.category,
      colorScheme: templateConfig.colorScheme,
      fonts: templateConfig.fonts,
      previewImage: templateConfig.previewImage,
      panels: {
        orderOfService: mapPanel('orderOfService', page1.section2),
        backCover: mapPanel('backCover', page1.section1),
        frontCover: mapPanel('frontCover', page1.section3),
        obituary: mapPanel('obituary', page2.section1),
        familyAcknowledgments: mapPanel('familyAcknowledgments', page2.section2),
        poemScripture: mapPanel('poemScripture', page2.section3),
      },
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  };
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#425586] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#64748B]">Loading template...</p>
        </div>
      </div>
    );
  }
  
  if (!initialData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-600">Template not found</p>
        </div>
      </div>
    );
  }
  
  return <TemplateBuilder initialData={initialData} />;
};

export default EditTemplatePage;
