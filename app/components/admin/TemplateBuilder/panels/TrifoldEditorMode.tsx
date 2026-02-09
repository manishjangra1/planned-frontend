'use client';

import React, { useCallback, useState, useRef, useEffect } from 'react';
import { useTemplateBuilder } from '../TemplateBuilderContext';
import EditableCustomTemplate from '@/app/components/obituary/templates/EditableCustomTemplate';
import { CustomTemplateData } from '../types';
import { Minus, Plus, Grid } from 'lucide-react';

const TrifoldEditorMode: React.FC = () => {
  const { state, actions } = useTemplateBuilder();
  const [activeField, setActiveField] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);

  // Get or create sample content
  const getDefaultContent = () => ({
    page1: {
      section1: {
        intermentTitle: '',
        intermentLocationName: '',
        intermentAddress: '',
        receptionDetails: '',
        finalMessage: '',
      },
      section2: {
        heading: '',
        date: '',
        visitation: '',
        service: '',
        location: '',
        eventList: [{ label: '', description: '' }],
        pallbearers: [],
        survivedBy: '',
        precededBy: '',
        acknowledgement: '',
      },
      section3: {
        name: '',
        bibleVerse: '',
        bibleVerseReference: '',
        bgImg: '',
        DOB: '',
        DOD: '',
      },
    },
    page2: {
      section1: {
        heading: '',
        description: '',
        bgImg1: '',
        bgImg2: '',
      },
      section2: {
        heading: '',
        description: '',
        bgImg: '',
      },
      section3: {
        title: '',
        content: '',
        author: '',
      },
    },
  });

  // Convert template to TrifoldContent format
  const content = state.sampleContent || getDefaultContent();

  // Handle content changes - sync back to template elements
  const handleContentChange = useCallback((path: string, value: string | any) => {
    // Update sample content
    const newContent = { ...content };
    const pathParts = path.split('.');
    let current: any = newContent;
    
    for (let i = 0; i < pathParts.length - 1; i++) {
      if (!current[pathParts[i]]) {
        current[pathParts[i]] = {};
      }
      current = current[pathParts[i]];
    }
    
    current[pathParts[pathParts.length - 1]] = value;
    actions.setSampleContent(newContent);

    // Find and update corresponding element in template
    // This allows bidirectional sync between editor and builder modes
    const panelMap: Record<string, keyof CustomTemplateData['panels']> = {
      'page1.section1': 'backCover',
      'page1.section2': 'orderOfService',
      'page1.section3': 'frontCover',
      'page2.section1': 'obituary',
      'page2.section2': 'familyAcknowledgments',
      'page2.section3': 'poemScripture',
    };

    const panelKey = pathParts.slice(0, 2).join('.');
    const panel = panelMap[panelKey];
    
    if (panel) {
      const fieldName = pathParts[pathParts.length - 1];
      const element = state.template.panels[panel].elements.find(
        el => el.contentPath === path
      );

      if (element) {
        actions.updateElement(panel, element.id, {
          content: typeof value === 'string' ? value : JSON.stringify(value),
        });
      }
    }
  }, [content, state.template, actions]);

  // Handle formatting changes
  const handleFormattingChange = useCallback((path: string, formatting: {
    fontFamily?: string;
    fontSize?: string;
    fontColor?: string;
    lineHeight?: string;
    letterSpacing?: string;
  }) => {
    const panelMap: Record<string, keyof CustomTemplateData['panels']> = {
      'page1.section1': 'backCover',
      'page1.section2': 'orderOfService',
      'page1.section3': 'frontCover',
      'page2.section1': 'obituary',
      'page2.section2': 'familyAcknowledgments',
      'page2.section3': 'poemScripture',
    };

    const pathParts = path.split('.');
    const panelKey = pathParts.slice(0, 2).join('.');
    const panel = panelMap[panelKey];
    
    if (panel) {
      const element = state.template.panels[panel].elements.find(
        el => el.contentPath === path
      );

      if (element) {
        actions.updateElement(panel, element.id, {
          styles: {
            ...element.styles,
            fontFamily: formatting.fontFamily || element.styles.fontFamily,
            fontSize: formatting.fontSize || element.styles.fontSize,
            color: formatting.fontColor || element.styles.color,
            lineHeight: formatting.lineHeight || element.styles.lineHeight,
            letterSpacing: formatting.letterSpacing || element.styles.letterSpacing,
          },
        });
      }
    }
  }, [state.template, actions]);

  // Handle field focus
  const handleFieldFocus = useCallback((fieldPath: string) => {
    setActiveField(fieldPath);
  }, []);

  // Handle image click
  const handleImageClick = useCallback((fieldPath: string) => {
    // In admin mode, we could show an image selector
    // For now, just log it
    console.log('Image clicked:', fieldPath);
  }, []);

  // Auto-fit effect similar to CanvasPanel
  useEffect(() => {
    const handleResize = () => {
      if (!containerRef.current) return;
      const containerWidth = containerRef.current.offsetWidth;
      const padding = 64; // p-8 = 32px each side
      const availableWidth = containerWidth - padding;
      
      // Calculate zoom to fit 1100px width (3 panels * 366px + spacing)
      if (availableWidth < 1100) {
        const fitZoom = Math.floor((availableWidth / 1100) * 100);
        // Only auto-zoom if it's currently at 100 or higher
        if (state.zoom >= 100 || state.zoom > fitZoom) {
          actions.setZoom(Math.max(25, fitZoom));
        }
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [actions, state.zoom]);

  // Panel dimensions (standard trifold size)
  const panelWidth = 366;
  const panelHeight = 850;
  const totalWidth = panelWidth * 3; // 3 panels side by side
  const totalHeight = (panelHeight * 2) + 100; // 2 pages (outside + inside) with spacing for banner

  return (
    <div 
      ref={containerRef}
      className="flex-1 relative overflow-auto bg-[#F3F4F6] p-4 md:p-8 custom-scrollbar"
    >
      <div 
        className="mx-auto transition-all duration-300 relative"
        style={{ 
          width: `${totalWidth * (state.zoom / 100)}px`,
          height: `${totalHeight * (state.zoom / 100)}px`,
          minHeight: `${totalHeight * (state.zoom / 100)}px`
        }}
      >
        <div 
          ref={editorRef}
          className="bg-transparent relative"
          style={{ 
            width: `${totalWidth}px`,
            transform: `scale(${state.zoom / 100})`,
            transformOrigin: 'top left',
          }}
        >
          {/* Info Banner */}
          <div className="mb-4 p-2 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Editor Mode:</strong> This is the same view users will see. Edit content directly on the trifold layout.
            </p>
          </div>

          {/* Trifold Container - Constrain width to prevent overflow */}
          <div 
            className="bg-white rounded-lg shadow-xl overflow-hidden"
            style={{ 
              width: `${totalWidth}px`,
              maxWidth: `${totalWidth}px`,
            }}
          >
            <EditableCustomTemplate
              template={state.template}
              content={content}
              onContentChange={handleContentChange}
              onFormattingChange={handleFormattingChange}
              onFieldFocus={handleFieldFocus}
              onImageClick={handleImageClick}
              readOnly={false}
              backgroundColor={state.template.colorScheme.background}
              showPage="both"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrifoldEditorMode;

