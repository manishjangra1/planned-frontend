/**
 * Trifold Template Configuration
 * Following SOLID principles - Single Responsibility: Each template defines its own design
 */

import { LayoutStructure } from './layouts/types';

export type TrifoldTemplateType = 'classic' | 'elegant' | 'modern' | 'traditional' | 'minimalist' | 'floral' | 
  'red' | 'pink' | 'lavender' | 'light-gold' |
  'floral-roses' | 'floral-vines' | 'geometric-circles' | 'geometric-diamonds' | 'ornamental-scrolls' | 'ornamental-leaves';

export type TrifoldTemplateCategory = 'design' | 'graphics';

export interface TrifoldTemplateConfig {
  id: TrifoldTemplateType;
  name: string;
  description: string;
  previewImage?: string;
  category: TrifoldTemplateCategory;
  pattern?: {
    type: 'floral' | 'geometric' | 'ornamental';
    style: string;
  };
  colorScheme: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
  typography?: {
    primary: string;    // Name: 28-36pt
    secondary: string; // Dates: 14-18pt
    body: string;       // Body text: 10-12pt
    caption: string;   // Captions: 8-10pt
    lineHeight: {
      primary: string;
      secondary: string;
      body: string;
      caption: string;
    };
  };
  layoutStructure: LayoutStructure;
}

export const TRIFOLD_TEMPLATES: Record<TrifoldTemplateType, TrifoldTemplateConfig> = {
  classic: {
    id: 'classic',
    name: 'Classic',
    description: 'Timeless elegance with soft white and gold accents - perfect for traditional memorials',
    category: 'design',
    colorScheme: {
      primary: '#1F2937',  // Charcoal (Primary Text)
      secondary: '#B89B5E', // Soft Gold (Headings)
      accent: '#D4AF37',    // Metallic Gold (Accent)
      background: '#FFFFFF', // Pure White
      text: '#1F2937',     // Charcoal (Primary Text)
    },
    fonts: {
      heading: "'Playfair Display', serif",
      body: "'Lato', sans-serif",
    },
    typography: {
      primary: '36pt',
      secondary: '18pt',
      body: '11pt',
      caption: '9pt',
      lineHeight: {
        primary: '1.2',
        secondary: '1.4',
        body: '1.7',
        caption: '1.5',
      },
    },
    layoutStructure: {
      page1: {
        section1: {
          fieldArrangement: 'centered',
          fieldPositions: {
            intermentTitle: { top: '8%', left: '50%', width: '85%', textAlign: 'center' },
            intermentLocationName: { top: '22%', left: '50%', width: '85%', textAlign: 'center' },
            intermentAddress: { top: '32%', left: '50%', width: '85%', textAlign: 'center' },
            receptionDetails: { top: '42%', left: '50%', width: '80%', textAlign: 'center', padding: '0.15in', borderRadius: '8px' },
            finalMessage: { top: '58%', left: '50%', width: '85%', textAlign: 'center', fontStyle: 'italic' },
            qrCode: { bottom: '12%', left: '50%', width: '1.2in', transform: 'translateX(-50%)' }
          },
          visualHierarchy: {
            primaryFields: ['intermentTitle', 'intermentLocationName'],
            secondaryFields: ['intermentAddress', 'receptionDetails', 'finalMessage'],
            decorativeElements: ['qrCode', 'ornateBorders']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.4in'
          },
          borderStyle: 'ornate',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'centered',
          fieldPositions: {
            heading: { top: '8%', left: '50%', width: '85%', textAlign: 'center' },
            date: { top: '22%', left: '50%', width: '85%', textAlign: 'center' },
            service: { top: '36%', left: '50%', width: '85%', textAlign: 'center' },
            location: { top: '50%', left: '50%', width: '85%', textAlign: 'center' },
            eventList: { top: '62%', left: '50%', width: '85%', textAlign: 'center' }
          },
          visualHierarchy: {
            primaryFields: ['heading', 'date', 'service'],
            secondaryFields: ['visitation', 'location', 'eventList'],
            decorativeElements: ['dividers']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.4in'
          },
          borderStyle: 'ornate',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'centered',
          fieldPositions: {
            bgImg: { top: '0', left: '0', width: '100%', height: '100%', opacity: '0.12', zIndex: '0' },
            name: { top: '28%', left: '50%', width: '90%', textAlign: 'center', zIndex: '1', fontSize: '36pt' },
            DOB: { top: '48%', left: '50%', width: '90%', textAlign: 'center', zIndex: '1' },
            DOD: { top: '48%', left: '50%', width: '90%', textAlign: 'center', zIndex: '1' },
            bibleVerse: { top: '62%', left: '50%', width: '85%', textAlign: 'center', zIndex: '1', padding: '0.15in', borderRadius: '8px' }
          },
          visualHierarchy: {
            primaryFields: ['name', 'DOB', 'DOD'],
            secondaryFields: ['bibleVerse', 'bibleVerseReference'],
            decorativeElements: ['bgImg', 'ornateFrame']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.4in'
          },
          borderStyle: 'ornate',
          alignment: 'center'
        }
      },
      page2: {
        section1: {
          fieldArrangement: 'centered',
          fieldPositions: {
            bgImg1: { top: '5%', left: '50%', width: '75%', height: '22%', transform: 'translateX(-50%)', borderRadius: '8px' },
            heading: { top: '32%', left: '50%', width: '90%', textAlign: 'center', transform: 'translateX(-50%)' },
            description: { top: '42%', left: '50%', width: '90%', textAlign: 'center', transform: 'translateX(-50%)' },
            bgImg2: { top: '72%', left: '50%', width: '75%', height: '22%', transform: 'translateX(-50%)', borderRadius: '8px' }
          },
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg1', 'bgImg2', 'ornateFrames']
          },
          spacing: {
            padding: '0.5in 0.4in',
            margin: '0',
            gap: '0.25in',
            sectionGap: '0.3in'
          },
          borderStyle: 'ornate',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'centered',
          fieldPositions: {
            heading: { top: '8%', left: '50%', width: '90%', textAlign: 'center', transform: 'translateX(-50%)' },
            bgImg: { top: '22%', left: '50%', width: '65%', height: '28%', transform: 'translateX(-50%)', borderRadius: '8px' },
            description: { top: '58%', left: '50%', width: '90%', textAlign: 'center', transform: 'translateX(-50%)' }
          },
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg', 'ornateFrame']
          },
          spacing: {
            padding: '0.5in 0.4in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.25in'
          },
          borderStyle: 'ornate',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'centered',
          fieldPositions: {
            title: { top: '18%', left: '50%', width: '80%', textAlign: 'center', transform: 'translateX(-50%)' },
            content: { top: '32%', left: '50%', width: '80%', textAlign: 'center', transform: 'translateX(-50%)', padding: '0.2in', borderRadius: '8px' },
            author: { bottom: '18%', right: '10%', width: 'auto', textAlign: 'right' }
          },
          visualHierarchy: {
            primaryFields: ['title', 'content'],
            secondaryFields: ['author'],
            decorativeElements: ['ornateBorders']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.25in',
            sectionGap: '0.35in'
          },
          borderStyle: 'ornate',
          alignment: 'center'
        }
      }
    }
  },
  elegant: {
    id: 'elegant',
    name: 'Elegant',
    description: 'Soft and reverent with gentle lavender and cream - peaceful and dignified memorial design',
    category: 'design',
    colorScheme: {
      primary: '#6B7280',  // Soft Gray (Headings)
      secondary: '#9CA3AF', // Muted Gray (Secondary Text)
      accent: '#C4B5FD',    // Soft Lavender (Accent)
      background: '#FEFBF7', // Warm Cream
      text: '#374151',     // Soft Charcoal (Primary Text)
    },
    fonts: {
      heading: "'Cormorant Garamond', serif",
      body: "'Lora', serif",
    },
    typography: {
      primary: '36pt',
      secondary: '18pt',
      body: '11pt',
      caption: '9pt',
      lineHeight: {
        primary: '1.2',
        secondary: '1.4',
        body: '1.7',
        caption: '1.5',
      },
    },
    layoutStructure: {
      page1: {
        section1: {
          fieldArrangement: 'asymmetric',
          fieldPositions: {
            intermentTitle: { top: '8%', left: '12%', width: '80%', borderLeft: '4px solid', paddingLeft: '0.15in' },
            intermentLocationName: { top: '22%', left: '12%', width: '80%' },
            intermentAddress: { top: '32%', left: '12%', width: '80%' },
            receptionDetails: { top: '42%', left: '12%', width: '80%', padding: '0.12in', borderRadius: '4px' },
            finalMessage: { top: '58%', left: '12%', width: '80%', fontStyle: 'italic', borderTop: '1px solid', paddingTop: '0.15in' },
            qrCode: { bottom: '10%', right: '12%', width: '1in' },
            cornerDecoration: { top: '0.2in', right: '0.2in', width: '60px', height: '60px' }
          },
          visualHierarchy: {
            primaryFields: ['intermentTitle'],
            secondaryFields: ['intermentLocationName', 'intermentAddress', 'receptionDetails', 'finalMessage'],
            decorativeElements: ['qrCode', 'cornerDecoration']
          },
          spacing: {
            padding: '0.5in 0.4in',
            margin: '0',
            gap: '0.15in',
            sectionGap: '0.2in'
          },
          borderStyle: 'decorative',
          alignment: 'left'
        },
        section2: {
          fieldArrangement: 'asymmetric',
          fieldPositions: {
            heading: { top: '8%', right: '12%', width: '80%', textAlign: 'right', borderRight: '4px solid', paddingRight: '0.15in' },
            date: { top: '22%', right: '12%', width: '80%', textAlign: 'right' },
            service: { top: '35%', right: '12%', width: '80%', textAlign: 'right' },
            location: { top: '48%', right: '12%', width: '80%', textAlign: 'right' },
            eventList: { top: '60%', right: '12%', width: '80%', textAlign: 'right', padding: '0.12in', borderRadius: '4px' }
          },
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['date', 'visitation', 'service', 'location'],
            decorativeElements: ['cornerDecoration']
          },
          spacing: {
            padding: '0.5in 0.4in',
            margin: '0',
            gap: '0.12in',
            sectionGap: '0.2in'
          },
          borderStyle: 'decorative',
          alignment: 'right'
        },
        section3: {
          fieldArrangement: 'asymmetric',
          fieldPositions: {
            bgImg: { top: '0', left: '0', width: '100%', height: '100%', opacity: '0.08', zIndex: '0' },
            name: { top: '25%', left: '50%', width: '88%', textAlign: 'center', transform: 'translateX(-50%)', zIndex: '1' },
            DOB: { top: '45%', left: '50%', width: '88%', textAlign: 'center', transform: 'translateX(-50%)', zIndex: '1' },
            DOD: { top: '45%', left: '50%', width: '88%', textAlign: 'center', transform: 'translateX(-50%)', zIndex: '1' },
            bibleVerse: { top: '60%', left: '50%', width: '80%', textAlign: 'center', transform: 'translateX(-50%)', zIndex: '1', padding: '0.15in', borderRadius: '4px' },
            cornerDecoration: { top: '0.15in', left: '0.15in', width: '50px', height: '50px', zIndex: '1' }
          },
          visualHierarchy: {
            primaryFields: ['name'],
            secondaryFields: ['DOB', 'DOD', 'bibleVerse', 'bibleVerseReference'],
            decorativeElements: ['bgImg', 'cornerDecoration']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',
            sectionGap: '0.4in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        }
      },
      page2: {
        section1: {
          fieldArrangement: 'asymmetric',
          fieldPositions: {
            bgImg1: { top: '5%', left: '10%', width: '35%', height: '30%' },
            heading: { top: '8%', left: '50%', width: '45%' },
            description: { top: '20%', left: '50%', width: '45%' },
            bgImg2: { top: '50%', right: '10%', width: '35%', height: '30%' }
          },
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg1', 'bgImg2']
          },
          spacing: {
            padding: '0.5in 0.4in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.25in'
          },
          borderStyle: 'none',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'asymmetric',
          fieldPositions: {
            heading: { top: '8%', right: '10%', width: '85%', textAlign: 'right' },
            bgImg: { top: '20%', right: '10%', width: '40%', height: '35%' },
            description: { top: '60%', right: '10%', width: '85%', textAlign: 'right' }
          },
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg']
          },
          spacing: {
            padding: '0.5in 0.4in',
            margin: '0',
            gap: '0.15in',
            sectionGap: '0.2in'
          },
          borderStyle: 'none',
          alignment: 'right'
        },
        section3: {
          fieldArrangement: 'asymmetric',
          fieldPositions: {
            title: { top: '15%', left: '10%', width: '80%' },
            content: { top: '30%', left: '10%', width: '80%' },
            author: { bottom: '20%', left: '10%', width: 'auto' }
          },
          visualHierarchy: {
            primaryFields: ['title', 'content'],
            secondaryFields: ['author'],
            decorativeElements: []
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.3in'
          },
          borderStyle: 'none',
          alignment: 'left'
        }
      }
    }
  },
  modern: {
    id: 'modern',
    name: 'Modern',
    description: 'Professional and peaceful with soft gray and navy - contemporary and calm',
    category: 'design',
    colorScheme: {
      primary: '#1E3A8A',  // Navy Blue (Headings)
      secondary: '#4B5563', // Muted Gray (Secondary Text)
      accent: '#93C5FD',    // Soft Blue (Accent)
      background: '#F3F4F6', // Light Gray
      text: '#111827',     // Near Black (Primary Text)
    },
    fonts: {
      heading: "'Montserrat', sans-serif",
      body: "'Inter', sans-serif",
    },
    typography: {
      primary: '34pt',
      secondary: '18pt',
      body: '11pt',
      caption: '9pt',
      lineHeight: {
        primary: '1.2',
        secondary: '1.4',
        body: '1.7',
        caption: '1.5',
      },
    },
    layoutStructure: {
      page1: {
        section1: {
          fieldArrangement: 'grid',
          fieldPositions: {
            intermentTitle: { gridRow: '1', gridColumn: '1 / -1', width: '100%' },
            intermentLocationName: { gridRow: '2', gridColumn: '1', width: '48%' },
            intermentAddress: { gridRow: '2', gridColumn: '2', width: '48%' },
            receptionDetails: { gridRow: '3', gridColumn: '1 / -1', width: '100%' },
            finalMessage: { gridRow: '4', gridColumn: '1 / -1', width: '100%' },
            qrCode: { gridRow: '5', gridColumn: '2', width: '1in', justifySelf: 'end' }
          },
          visualHierarchy: {
            primaryFields: ['intermentTitle'],
            secondaryFields: ['intermentLocationName', 'intermentAddress', 'receptionDetails', 'finalMessage'],
            decorativeElements: ['qrCode']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'none',
          alignment: 'left'
        },
        section2: {
          fieldArrangement: 'grid',
          fieldPositions: {
            heading: { gridRow: '1', gridColumn: '1 / -1', width: '100%' },
            date: { gridRow: '2', gridColumn: '1', width: '48%' },
            service: { gridRow: '2', gridColumn: '2', width: '48%' },
            location: { gridRow: '3', gridColumn: '1 / -1', width: '100%' },
            eventList: { gridRow: '4', gridColumn: '1 / -1', width: '100%' }
          },
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['date', 'service', 'location'],
            decorativeElements: []
          },
          spacing: {
            padding: '0.4in',
            margin: '0',
            gap: '0.1in',
            sectionGap: '0.2in'
          },
          borderStyle: 'none',
          alignment: 'left'
        },
        section3: {
          fieldArrangement: 'grid',
          fieldPositions: {
            bgImg: { gridRow: '1 / -1', gridColumn: '1 / -1', width: '100%', height: '100%', opacity: '0.1', zIndex: '0' },
            name: { gridRow: '2', gridColumn: '1 / -1', width: '90%', zIndex: '1' },
            DOB: { gridRow: '3', gridColumn: '1', width: '45%', zIndex: '1' },
            DOD: { gridRow: '3', gridColumn: '2', width: '45%', zIndex: '1' },
            bibleVerse: { gridRow: '4', gridColumn: '1 / -1', width: '90%', zIndex: '1' }
          },
          visualHierarchy: {
            primaryFields: ['name', 'DOB', 'DOD'],
            secondaryFields: ['bibleVerse', 'bibleVerseReference'],
            decorativeElements: ['bgImg']
          },
          spacing: {
            padding: '0.4in',
            margin: '0',
            gap: '0.15in',
            sectionGap: '0.2in'
          },
          borderStyle: 'none',
          alignment: 'center'
        }
      },
      page2: {
        section1: {
          fieldArrangement: 'grid',
          fieldPositions: {
            bgImg1: { gridRow: '1', gridColumn: '1', width: '48%', height: '30%' },
            bgImg2: { gridRow: '1', gridColumn: '2', width: '48%', height: '30%' },
            heading: { gridRow: '2', gridColumn: '1 / -1', width: '100%' },
            description: { gridRow: '3', gridColumn: '1 / -1', width: '100%' }
          },
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg1', 'bgImg2']
          },
          spacing: {
            padding: '0.4in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.25in'
          },
          borderStyle: 'none',
          alignment: 'left'
        },
        section2: {
          fieldArrangement: 'grid',
          fieldPositions: {
            heading: { gridRow: '1', gridColumn: '1 / -1', width: '100%' },
            bgImg: { gridRow: '2', gridColumn: '1', width: '48%', height: '35%' },
            description: { gridRow: '2', gridColumn: '2', width: '48%' }
          },
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg']
          },
          spacing: {
            padding: '0.4in',
            margin: '0',
            gap: '0.15in',
            sectionGap: '0.2in'
          },
          borderStyle: 'none',
          alignment: 'left'
        },
        section3: {
          fieldArrangement: 'grid',
          fieldPositions: {
            title: { gridRow: '1', gridColumn: '1 / -1', width: '100%' },
            content: { gridRow: '2', gridColumn: '1 / -1', width: '100%' },
            author: { gridRow: '3', gridColumn: '2', width: 'auto', justifySelf: 'end' }
          },
          visualHierarchy: {
            primaryFields: ['title', 'content'],
            secondaryFields: ['author'],
            decorativeElements: []
          },
          spacing: {
            padding: '0.4in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.3in'
          },
          borderStyle: 'none',
          alignment: 'left'
        }
      }
    }
  },
  red: {
    id: 'red',
    name: 'Aurora Bloom',
    description: 'Warm and passionate with rose red fading from white - heartfelt and meaningful memorial design',
    category: 'design',
    colorScheme: {
      primary: '#E8A4A4',  // Rose Red (Headings)
      secondary: '#F0B8B8', // Light Rose Red (Secondary Text)
      accent: '#F8D4D4',    // Very Light Rose Red (Accent)
      background: '#FEF9F6', // Soft Warm Beige Background
      text: '#2F1F1F',     // Dark Charcoal (Primary Text)
    },
    fonts: {
      heading: "'Playfair Display', serif",
      body: "'Lato', sans-serif",
    },
    typography: {
      primary: '36pt',
      secondary: '18pt',
      body: '11pt',
      caption: '9pt',
      lineHeight: {
        primary: '1.2',
        secondary: '1.4',
        body: '1.7',
        caption: '1.5',
      },
    },
    layoutStructure: {
      page1: {
        section1: {
          fieldArrangement: 'asymmetric',
          fieldPositions: {
            intermentTitle: { top: '8%', left: '8%', width: '88%', fontWeight: 'bold' },
            intermentLocationName: { top: '22%', left: '8%', width: '88%' },
            intermentAddress: { top: '32%', left: '8%', width: '88%' },
            receptionDetails: { top: '42%', left: '8%', width: '88%', borderLeft: '4px solid' },
            finalMessage: { top: '58%', left: '8%', width: '88%', fontStyle: 'italic' },
            qrCode: { bottom: '10%', right: '8%', width: '1.1in' }
          },
          visualHierarchy: {
            primaryFields: ['intermentTitle', 'intermentLocationName'],
            secondaryFields: ['intermentAddress', 'receptionDetails', 'finalMessage'],
            decorativeElements: ['qrCode']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',
            sectionGap: '0.4in'
          },
          borderStyle: 'solid',
          alignment: 'left'
        },
        section2: {
          fieldArrangement: 'asymmetric',
          fieldPositions: {
            heading: { top: '8%', right: '8%', width: '88%', textAlign: 'right', fontWeight: 'bold' },
            date: { top: '22%', right: '8%', width: '88%', textAlign: 'right' },
            service: { top: '35%', right: '8%', width: '88%', textAlign: 'right' },
            location: { top: '48%', right: '8%', width: '88%', textAlign: 'right' },
            eventList: { top: '60%', right: '8%', width: '88%', textAlign: 'right', borderRight: '4px solid' }
          },
          visualHierarchy: {
            primaryFields: ['heading', 'date', 'service'],
            secondaryFields: ['visitation', 'location', 'eventList'],
            decorativeElements: []
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',
            sectionGap: '0.4in'
          },
          borderStyle: 'solid',
          alignment: 'right'
        },
        section3: {
          fieldArrangement: 'asymmetric',
          fieldPositions: {
            bgImg: { top: '0', left: '0', width: '100%', height: '100%', opacity: '0.2' },
            name: { top: '25%', left: '50%', width: '90%', fontWeight: 'bold', fontSize: '38pt' },
            DOB: { top: '48%', left: '50%', width: '90%' },
            DOD: { top: '48%', left: '50%', width: '90%' },
            bibleVerse: { top: '63%', left: '50%', width: '85%', borderLeft: '4px solid', paddingLeft: '0.15in' }
          },
          visualHierarchy: {
            primaryFields: ['name', 'DOB', 'DOD'],
            secondaryFields: ['bibleVerse', 'bibleVerseReference'],
            decorativeElements: ['bgImg']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',
            sectionGap: '0.4in'
          },
          borderStyle: 'solid',
          alignment: 'center'
        }
      },
      page2: {
        section1: {
          fieldArrangement: 'asymmetric',
          fieldPositions: {
            bgImg1: { top: '5%', left: '8%', width: '38%', height: '30%' },
            heading: { top: '8%', left: '52%', width: '45%', fontWeight: 'bold' },
            description: { top: '20%', left: '52%', width: '45%' },
            bgImg2: { top: '50%', right: '8%', width: '38%', height: '30%' }
          },
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg1', 'bgImg2']
          },
          spacing: {
            padding: '0.5in 0.4in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.25in'
          },
          borderStyle: 'solid',
          alignment: 'left'
        },
        section2: {
          fieldArrangement: 'asymmetric',
          fieldPositions: {
            heading: { top: '8%', right: '8%', width: '88%', textAlign: 'right', fontWeight: 'bold' },
            bgImg: { top: '22%', right: '8%', width: '40%', height: '35%' },
            description: { top: '60%', right: '8%', width: '88%', textAlign: 'right', borderRight: '4px solid', paddingRight: '0.15in' }
          },
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg']
          },
          spacing: {
            padding: '0.5in 0.4in',
            margin: '0',
            gap: '0.15in',
            sectionGap: '0.2in'
          },
          borderStyle: 'solid',
          alignment: 'right'
        },
        section3: {
          fieldArrangement: 'asymmetric',
          fieldPositions: {
            title: { top: '18%', left: '8%', width: '88%', fontWeight: 'bold' },
            content: { top: '32%', left: '8%', width: '88%', borderLeft: '4px solid', paddingLeft: '0.15in' },
            author: { bottom: '18%', left: '8%', width: 'auto', fontStyle: 'italic' }
          },
          visualHierarchy: {
            primaryFields: ['title', 'content'],
            secondaryFields: ['author'],
            decorativeElements: []
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.3in'
          },
          borderStyle: 'solid',
          alignment: 'left'
        }
      }
    }
  },
  lavender: {
    id: 'lavender',
    name: 'Lavender Luxe',
    description: 'Serene and peaceful with soft lavender fading from white - calming and spiritual memorial design',
    category: 'design',
    colorScheme: {
      primary: '#D8B4E2',  // Very Soft Lavender (Headings)
      secondary: '#E6D3ED', // Very Light Lavender (Secondary Text)
      accent: '#F0E6F5',    // Extremely Light Lavender (Accent)
      background: '#FBF9FF', // Soft Lavender Tinted Background
      text: '#2F1F1F',     // Dark Charcoal (Primary Text)
    },
    fonts: {
      heading: "'Dancing Script', cursive",
      body: "'Crimson Text', serif",
    },
    typography: {
      primary: '34pt',
      secondary: '18pt',
      body: '11pt',
      caption: '9pt',
      lineHeight: {
        primary: '1.2',
        secondary: '1.4',
        body: '1.7',
        caption: '1.5',
      },
    },
    layoutStructure: {
      page1: {
        section1: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['intermentTitle'],
            secondaryFields: ['intermentLocationName', 'intermentAddress', 'receptionDetails', 'finalMessage'],
            decorativeElements: ['qrCode', 'cornerDecorations']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',
            sectionGap: '0.4in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['date', 'service', 'location'],
            decorativeElements: []
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',
            sectionGap: '0.4in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['name', 'DOB', 'DOD'],
            secondaryFields: ['bibleVerse', 'bibleVerseReference'],
            decorativeElements: ['bgImg', 'cornerDecorations']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.3in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        }
      },
      page2: {
        section1: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg1', 'bgImg2']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',
            sectionGap: '0.4in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.15in',
            sectionGap: '0.2in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['title', 'content'],
            secondaryFields: ['author'],
            decorativeElements: []
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.3in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        }
      }
    }
  },
  traditional: {
    id: 'traditional',
    name: 'Traditional',
    description: 'Natural and peaceful with beige and forest green - earthy and grounded',
    category: 'design',
    colorScheme: {
      primary: '#1F7A63',  // Forest Green (Headings)
      secondary: '#6B7280', // Gray (Secondary Text)
      accent: '#A7C7B7',    // Muted Green (Accent)
      background: '#F5F1EB', // Warm Beige
      text: '#2F2F2F',     // Dark Charcoal (Primary Text)
    },
    fonts: {
      heading: "'Merriweather', serif",
      body: "'Lora', serif",
    },
    typography: {
      primary: '36pt',
      secondary: '18pt',
      body: '11pt',
      caption: '9pt',
      lineHeight: {
        primary: '1.2',
        secondary: '1.4',
        body: '1.7',
        caption: '1.5',
      },
    },
    layoutStructure: {
      page1: {
        section1: {
          fieldArrangement: 'traditional',
          fieldPositions: {
            intermentTitle: { top: '8%', left: '50%', width: '80%', textAlign: 'center', transform: 'translateX(-50%)', border: '2px double', padding: '0.15in' },
            intermentLocationName: { top: '24%', left: '50%', width: '80%', textAlign: 'center', transform: 'translateX(-50%)' },
            intermentAddress: { top: '32%', left: '50%', width: '80%', textAlign: 'center', transform: 'translateX(-50%)' },
            receptionDetails: { top: '42%', left: '50%', width: '75%', textAlign: 'center', transform: 'translateX(-50%)', padding: '0.15in', border: '1px solid' },
            finalMessage: { top: '58%', left: '50%', width: '80%', textAlign: 'center', transform: 'translateX(-50%)', fontStyle: 'italic' },
            qrCode: { bottom: '10%', left: '50%', width: '1in', transform: 'translateX(-50%)', border: '2px solid', padding: '0.1in' }
          },
          visualHierarchy: {
            primaryFields: ['intermentTitle'],
            secondaryFields: ['intermentLocationName', 'intermentAddress', 'receptionDetails', 'finalMessage'],
            decorativeElements: ['qrCode', 'formalBorders']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.35in'
          },
          borderStyle: 'ornate',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'traditional',
          fieldPositions: {
            heading: { top: '8%', left: '50%', width: '80%', textAlign: 'center', transform: 'translateX(-50%)', borderBottom: '2px double', paddingBottom: '0.1in' },
            date: { top: '22%', left: '50%', width: '80%', textAlign: 'center', transform: 'translateX(-50%)' },
            service: { top: '34%', left: '50%', width: '80%', textAlign: 'center', transform: 'translateX(-50%)' },
            location: { top: '46%', left: '50%', width: '80%', textAlign: 'center', transform: 'translateX(-50%)' },
            eventList: { top: '58%', left: '50%', width: '80%', textAlign: 'center', transform: 'translateX(-50%)', padding: '0.12in', border: '1px solid' }
          },
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['date', 'service', 'location'],
            decorativeElements: ['formalDividers']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',
            sectionGap: '0.3in'
          },
          borderStyle: 'ornate',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'traditional',
          fieldPositions: {
            bgImg: { top: '0', left: '0', width: '100%', height: '100%', opacity: '0.12', zIndex: '0' },
            name: { top: '26%', left: '50%', width: '88%', textAlign: 'center', transform: 'translateX(-50%)', zIndex: '1', fontSize: '36pt', border: '2px double', padding: '0.15in' },
            DOB: { top: '46%', left: '50%', width: '88%', textAlign: 'center', transform: 'translateX(-50%)', zIndex: '1' },
            DOD: { top: '46%', left: '50%', width: '88%', textAlign: 'center', transform: 'translateX(-50%)', zIndex: '1' },
            bibleVerse: { top: '61%', left: '50%', width: '82%', textAlign: 'center', transform: 'translateX(-50%)', zIndex: '1', padding: '0.15in', border: '1px solid' }
          },
          visualHierarchy: {
            primaryFields: ['name', 'DOB', 'DOD'],
            secondaryFields: ['bibleVerse', 'bibleVerseReference'],
            decorativeElements: ['bgImg', 'formalFrame']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.35in'
          },
          borderStyle: 'ornate',
          alignment: 'center'
        }
      },
      page2: {
        section1: {
          fieldArrangement: 'traditional',
          fieldPositions: {
            bgImg1: { top: '5%', left: '8%', width: '38%', height: '30%', border: '3px solid', padding: '0.1in' },
            heading: { top: '8%', left: '52%', width: '45%', borderBottom: '2px double', paddingBottom: '0.1in' },
            description: { top: '20%', left: '52%', width: '45%' },
            bgImg2: { top: '50%', right: '8%', width: '38%', height: '30%', border: '3px solid', padding: '0.1in' }
          },
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg1', 'bgImg2', 'framedImages']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.4in'
          },
          borderStyle: 'ornate',
          alignment: 'left'
        },
        section2: {
          fieldArrangement: 'traditional',
          fieldPositions: {
            heading: { top: '8%', left: '50%', width: '85%', textAlign: 'center', transform: 'translateX(-50%)', borderBottom: '2px double', paddingBottom: '0.1in' },
            bgImg: { top: '22%', left: '50%', width: '68%', height: '32%', transform: 'translateX(-50%)', border: '3px solid', padding: '0.1in' },
            description: { top: '60%', left: '50%', width: '85%', textAlign: 'center', transform: 'translateX(-50%)' }
          },
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg', 'framedImage']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.3in'
          },
          borderStyle: 'ornate',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'traditional',
          fieldPositions: {
            title: { top: '16%', left: '50%', width: '80%', textAlign: 'center', transform: 'translateX(-50%)', borderBottom: '2px double', paddingBottom: '0.1in' },
            content: { top: '30%', left: '50%', width: '80%', textAlign: 'center', transform: 'translateX(-50%)', padding: '0.2in', border: '1px solid' },
            author: { bottom: '16%', right: '10%', width: 'auto', textAlign: 'right', fontStyle: 'italic' }
          },
          visualHierarchy: {
            primaryFields: ['title', 'content'],
            secondaryFields: ['author'],
            decorativeElements: ['formalBorders']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.25in',
            sectionGap: '0.35in'
          },
          borderStyle: 'ornate',
          alignment: 'center'
        }
      }
    }
  },
  minimalist: {
    id: 'minimalist',
    name: 'Minimalist',
    description: 'Serene and hopeful with light blue and silver - peaceful and uplifting',
    category: 'design',
    colorScheme: {
      primary: '#2563EB',  // Royal Blue (Headings)
      secondary: '#CBD5E1', // Silver Gray (Dividers)
      accent: '#94A3B8',    // Cool Gray (Accent)
      background: '#F0F8FF', // Light Blue
      text: '#1F2937',     // Dark Gray (Primary Text)
    },
    fonts: {
      heading: "'Inter', sans-serif",
      body: "'Inter', sans-serif",
    },
    typography: {
      primary: '36pt',
      secondary: '16pt',
      body: '12pt',
      caption: '9pt',
      lineHeight: {
        primary: '1.2',
        secondary: '1.4',
        body: '1.7',
        caption: '1.5',
      },
    },
    layoutStructure: {
      page1: {
        section1: {
          fieldArrangement: 'minimal',
          fieldPositions: {
            intermentTitle: { top: '12%', left: '15%', width: '70%', fontWeight: '300', letterSpacing: '2px' },
            intermentLocationName: { top: '28%', left: '15%', width: '70%', fontWeight: '300' },
            intermentAddress: { top: '40%', left: '15%', width: '70%', fontWeight: '300', fontSize: '9pt' },
            receptionDetails: { top: '52%', left: '15%', width: '70%', fontWeight: '300', fontSize: '9pt', lineHeight: '1.8' },
            finalMessage: { top: '68%', left: '15%', width: '70%', fontWeight: '300', fontStyle: 'italic', fontSize: '10pt' },
            qrCode: { bottom: '12%', left: '15%', width: '0.7in', opacity: '0.7' }
          },
          visualHierarchy: {
            primaryFields: ['intermentTitle', 'intermentLocationName'],
            secondaryFields: ['intermentAddress', 'receptionDetails', 'finalMessage'],
            decorativeElements: ['qrCode']
          },
          spacing: {
            padding: '0.7in',
            margin: '0',
            gap: '0.5in',
            sectionGap: '0.6in'
          },
          borderStyle: 'none',
          alignment: 'left'
        },
        section2: {
          fieldArrangement: 'minimal',
          fieldPositions: {
            heading: { top: '12%', left: '15%', width: '70%', fontWeight: '300', letterSpacing: '1px', borderBottom: '1px solid', paddingBottom: '0.2in', opacity: '0.3' },
            date: { top: '30%', left: '15%', width: '70%', fontWeight: '300', fontSize: '10pt' },
            service: { top: '42%', left: '15%', width: '70%', fontWeight: '300', fontSize: '10pt' },
            location: { top: '54%', left: '15%', width: '70%', fontWeight: '300', fontSize: '10pt' },
            eventList: { top: '66%', left: '15%', width: '70%', fontWeight: '300', fontSize: '9pt' }
          },
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['date', 'service', 'location'],
            decorativeElements: []
          },
          spacing: {
            padding: '0.7in',
            margin: '0',
            gap: '0.5in',
            sectionGap: '0.6in'
          },
          borderStyle: 'none',
          alignment: 'left'
        },
        section3: {
          fieldArrangement: 'minimal',
          fieldPositions: {
            bgImg: { top: '15%', left: '50%', width: '75%', height: '50%', transform: 'translateX(-50%)', opacity: '0.15', zIndex: '0' },
            name: { top: '32%', left: '50%', width: '80%', textAlign: 'center', transform: 'translateX(-50%)', zIndex: '1', fontWeight: '300', fontSize: '32pt', letterSpacing: '3px' },
            DOB: { top: '52%', left: '50%', width: '80%', textAlign: 'center', transform: 'translateX(-50%)', zIndex: '1', fontWeight: '300', fontSize: '11pt' },
            DOD: { top: '52%', left: '50%', width: '80%', textAlign: 'center', transform: 'translateX(-50%)', zIndex: '1', fontWeight: '300', fontSize: '11pt' },
            bibleVerse: { top: '68%', left: '50%', width: '75%', textAlign: 'center', transform: 'translateX(-50%)', zIndex: '1', fontWeight: '300', fontStyle: 'italic', fontSize: '10pt', lineHeight: '1.8' }
          },
          visualHierarchy: {
            primaryFields: ['name'],
            secondaryFields: ['DOB', 'DOD', 'bibleVerse', 'bibleVerseReference'],
            decorativeElements: ['bgImg']
          },
          spacing: {
            padding: '0.8in',
            margin: '0',
            gap: '0.5in',
            sectionGap: '0.6in'
          },
          borderStyle: 'none',
          alignment: 'center'
        }
      },
      page2: {
        section1: {
          fieldArrangement: 'minimal',
          fieldPositions: {
            bgImg1: { top: '10%', left: '50%', width: '85%', height: '35%', transform: 'translateX(-50%)', opacity: '0.2', zIndex: '0' },
            heading: { top: '50%', left: '15%', width: '70%', fontWeight: '300', letterSpacing: '1px', borderBottom: '1px solid', paddingBottom: '0.2in', opacity: '0.3', zIndex: '1' },
            description: { top: '58%', left: '15%', width: '70%', fontWeight: '300', fontSize: '11pt', lineHeight: '1.9', zIndex: '1' }
          },
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg1']
          },
          spacing: {
            padding: '0.7in',
            margin: '0',
            gap: '0.5in',
            sectionGap: '0.6in'
          },
          borderStyle: 'none',
          alignment: 'left'
        },
        section2: {
          fieldArrangement: 'minimal',
          fieldPositions: {
            heading: { top: '12%', left: '15%', width: '70%', fontWeight: '300', letterSpacing: '1px', borderBottom: '1px solid', paddingBottom: '0.2in', opacity: '0.3' },
            bgImg: { top: '28%', left: '50%', width: '80%', height: '40%', transform: 'translateX(-50%)', opacity: '0.2', zIndex: '0' },
            description: { top: '72%', left: '15%', width: '70%', fontWeight: '300', fontSize: '11pt', lineHeight: '1.9', zIndex: '1' }
          },
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg']
          },
          spacing: {
            padding: '0.7in',
            margin: '0',
            gap: '0.5in',
            sectionGap: '0.6in'
          },
          borderStyle: 'none',
          alignment: 'left'
        },
        section3: {
          fieldArrangement: 'minimal',
          fieldPositions: {
            title: { top: '28%', left: '50%', width: '75%', textAlign: 'center', transform: 'translateX(-50%)', fontWeight: '300', letterSpacing: '2px', fontSize: '18pt' },
            content: { top: '40%', left: '50%', width: '75%', textAlign: 'center', transform: 'translateX(-50%)', fontWeight: '300', fontSize: '11pt', lineHeight: '2', fontStyle: 'italic' },
            author: { bottom: '22%', left: '50%', width: 'auto', textAlign: 'center', transform: 'translateX(-50%)', fontWeight: '300', fontSize: '10pt', fontStyle: 'italic' }
          },
          visualHierarchy: {
            primaryFields: ['title', 'content'],
            secondaryFields: ['author'],
            decorativeElements: []
          },
          spacing: {
            padding: '0.8in',
            margin: '0',
            gap: '0.5in',
            sectionGap: '0.6in'
          },
          borderStyle: 'none',
          alignment: 'center'
        }
      }
    }
  },
  floral: {
    id: 'floral',
    name: 'Floral',
    description: 'Gentle and emotional with ivory and lavender - soft, comforting, and spiritual',
    category: 'design',
    colorScheme: {
      primary: '#7C6EA6',  // Lavender Purple (Headings)
      secondary: '#6B7280', // Gray (Secondary Text)
      accent: '#C4B5FD',    // Light Lavender (Accent)
      background: '#FFFDF8', // Ivory
      text: '#374151',     // Dark Gray (Primary Text)
    },
    fonts: {
      heading: "'Dancing Script', cursive",
      body: "'Crimson Text', serif",
    },
    typography: {
      primary: '34pt',
      secondary: '18pt',
      body: '11pt',
      caption: '9pt',
      lineHeight: {
        primary: '1.2',
        secondary: '1.4',
        body: '1.7',
        caption: '1.5',
      },
    },
    layoutStructure: {
      page1: {
        section1: {
          fieldArrangement: 'decorative',
          fieldPositions: {
            intermentTitle: { top: '10%', left: '50%', width: '85%', borderRadius: '12px' },
            intermentLocationName: { top: '24%', left: '50%', width: '85%' },
            intermentAddress: { top: '34%', left: '50%', width: '85%' },
            receptionDetails: { top: '44%', left: '50%', width: '85%', borderRadius: '12px' },
            finalMessage: { top: '58%', left: '50%', width: '85%' },
            qrCode: { bottom: '12%', left: '50%', width: '1in', borderRadius: '12px' }
          },
          visualHierarchy: {
            primaryFields: ['intermentTitle'],
            secondaryFields: ['intermentLocationName', 'intermentAddress', 'receptionDetails', 'finalMessage'],
            decorativeElements: ['qrCode', 'cornerDecorations']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'decorative',
          fieldPositions: {
            heading: { top: '10%', left: '50%', width: '85%', textAlign: 'center', transform: 'translateX(-50%)', borderBottom: '2px dashed', paddingBottom: '0.15in' },
            date: { top: '24%', left: '50%', width: '85%', textAlign: 'center', transform: 'translateX(-50%)' },
            service: { top: '36%', left: '50%', width: '85%', textAlign: 'center', transform: 'translateX(-50%)' },
            location: { top: '48%', left: '50%', width: '85%', textAlign: 'center', transform: 'translateX(-50%)' },
            eventList: { top: '60%', left: '50%', width: '80%', textAlign: 'center', transform: 'translateX(-50%)', padding: '0.15in', borderRadius: '20px', border: '2px dashed' }
          },
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['date', 'service', 'location'],
            decorativeElements: ['organicShapes', 'curvedBorders']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.35in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'decorative',
          fieldPositions: {
            bgImg: { top: '0', left: '0', width: '100%', height: '100%', opacity: '0.08', borderRadius: '25px', zIndex: '0' },
            name: { top: '26%', left: '50%', width: '88%', textAlign: 'center', transform: 'translateX(-50%)', zIndex: '1', fontSize: '34pt' },
            DOB: { top: '46%', left: '50%', width: '88%', textAlign: 'center', transform: 'translateX(-50%)', zIndex: '1' },
            DOD: { top: '46%', left: '50%', width: '88%', textAlign: 'center', transform: 'translateX(-50%)', zIndex: '1' },
            bibleVerse: { top: '61%', left: '50%', width: '82%', textAlign: 'center', transform: 'translateX(-50%)', zIndex: '1', padding: '0.18in', borderRadius: '20px', border: '2px dashed' },
            cornerDecoration: { top: '0.15in', left: '0.15in', width: '45px', height: '45px', borderRadius: '50% 0 50% 0', zIndex: '1' }
          },
          visualHierarchy: {
            primaryFields: ['name', 'DOB', 'DOD'],
            secondaryFields: ['bibleVerse', 'bibleVerseReference'],
            decorativeElements: ['bgImg', 'cornerDecoration', 'organicFrame']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.22in',
            sectionGap: '0.35in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        }
      },
      page2: {
        section1: {
          fieldArrangement: 'decorative',
          fieldPositions: {
            bgImg1: { top: '5%', left: '8%', width: '38%', height: '30%', borderRadius: '20px', border: '2px dashed', padding: '0.1in' },
            heading: { top: '8%', left: '52%', width: '45%', borderBottom: '2px dashed', paddingBottom: '0.12in' },
            description: { top: '20%', left: '52%', width: '45%' },
            bgImg2: { top: '48%', right: '8%', width: '38%', height: '30%', borderRadius: '20px', border: '2px dashed', padding: '0.1in' }
          },
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg1', 'bgImg2', 'organicFrames']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.4in'
          },
          borderStyle: 'decorative',
          alignment: 'left'
        },
        section2: {
          fieldArrangement: 'decorative',
          fieldPositions: {
            heading: { top: '8%', left: '50%', width: '85%', textAlign: 'center', transform: 'translateX(-50%)', borderBottom: '2px dashed', paddingBottom: '0.12in' },
            bgImg: { top: '22%', left: '50%', width: '68%', height: '34%', transform: 'translateX(-50%)', borderRadius: '20px', border: '2px dashed', padding: '0.1in' },
            description: { top: '60%', left: '50%', width: '85%', textAlign: 'center', transform: 'translateX(-50%)', padding: '0.15in', borderRadius: '15px' }
          },
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg', 'organicFrame']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.3in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'decorative',
          fieldPositions: {
            title: { top: '16%', left: '50%', width: '80%', textAlign: 'center', transform: 'translateX(-50%)', borderBottom: '2px dashed', paddingBottom: '0.12in' },
            content: { top: '30%', left: '50%', width: '80%', textAlign: 'center', transform: 'translateX(-50%)', padding: '0.2in', borderRadius: '20px', border: '2px dashed', fontStyle: 'italic' },
            author: { bottom: '16%', right: '10%', width: 'auto', textAlign: 'right', fontStyle: 'italic' }
          },
          visualHierarchy: {
            primaryFields: ['title', 'content'],
            secondaryFields: ['author'],
            decorativeElements: ['curvedBorders', 'organicShapes']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.25in',
            sectionGap: '0.35in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        }
      }
    }
  },
  pink: {
    id: 'pink',
    name: 'Amara Glow',
    description: 'Gentle and compassionate with soft pink fading from white - tender and loving memorial design',
    category: 'design',
    colorScheme: {
      primary: '#6f2c2c',  // Primary Text (Improved contrast)
      secondary: '#9b5c5c', // Secondary Text
      accent: '#c9a24d',    // Muted Gold (Accent for dates and highlights)
      background: '#fff6f6', // Soft Pink Background (Improved)
      text: '#6f2c2c',     // Primary Text
    },
    fonts: {
      heading: "'Playfair Display', serif",
      body: "'Inter', sans-serif",
    },
    typography: {
      primary: '36pt',
      secondary: '18pt',
      body: '11pt',
      caption: '9pt',
      lineHeight: {
        primary: '1.2',
        secondary: '1.4',
        body: '1.7',
        caption: '1.5',
      },
    },
    layoutStructure: {
      page1: {
        section1: {
          fieldArrangement: 'asymmetric',
          fieldPositions: {
            intermentTitle: { top: '10%', left: '50%', width: '85%', borderRadius: '20px' },
            intermentLocationName: { top: '24%', left: '50%', width: '85%', borderRadius: '15px' },
            intermentAddress: { top: '34%', left: '50%', width: '85%', borderRadius: '15px' },
            receptionDetails: { top: '44%', left: '50%', width: '85%', borderRadius: '20px' },
            finalMessage: { top: '58%', left: '50%', width: '85%', borderRadius: '15px', fontStyle: 'italic' },
            qrCode: { bottom: '12%', left: '50%', width: '1in', borderRadius: '20px' }
          },
          visualHierarchy: {
            primaryFields: ['intermentTitle'],
            secondaryFields: ['intermentLocationName', 'intermentAddress', 'receptionDetails', 'finalMessage'],
            decorativeElements: ['qrCode']
          },
          spacing: {
            padding: '0.5in 0.4in',
            margin: '0',
            gap: '0.15in',
            sectionGap: '0.2in'
          },
          borderStyle: 'none',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'asymmetric',
          fieldPositions: {
            heading: { top: '10%', right: '10%', width: '85%', textAlign: 'right', borderRadius: '20px' },
            date: { top: '24%', right: '10%', width: '85%', textAlign: 'right', borderRadius: '15px' },
            service: { top: '38%', right: '10%', width: '85%', textAlign: 'right', borderRadius: '15px' },
            location: { top: '52%', right: '10%', width: '85%', textAlign: 'right', borderRadius: '15px' },
            eventList: { top: '64%', right: '10%', width: '85%', textAlign: 'right', borderRadius: '20px' }
          },
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['date', 'visitation', 'service', 'location'],
            decorativeElements: []
          },
          spacing: {
            padding: '0.5in 0.4in',
            margin: '0',
            gap: '0.1in',
            sectionGap: '0.2in'
          },
          borderStyle: 'none',
          alignment: 'right'
        },
        section3: {
          fieldArrangement: 'asymmetric',
          fieldPositions: {
            bgImg: { top: '0', left: '0', width: '100%', height: '100%', opacity: '0.08', borderRadius: '25px' },
            name: { top: '28%', left: '50%', width: '90%', borderRadius: '20px' },
            DOB: { top: '48%', left: '50%', width: '90%', borderRadius: '15px' },
            DOD: { top: '48%', left: '50%', width: '90%', borderRadius: '15px' },
            bibleVerse: { top: '63%', left: '50%', width: '85%', borderRadius: '20px', fontStyle: 'italic' }
          },
          visualHierarchy: {
            primaryFields: ['name'],
            secondaryFields: ['DOB', 'DOD', 'bibleVerse', 'bibleVerseReference'],
            decorativeElements: ['bgImg']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',
            sectionGap: '0.4in'
          },
          borderStyle: 'none',
          alignment: 'center'
        }
      },
      page2: {
        section1: {
          fieldArrangement: 'asymmetric',
          fieldPositions: {
            bgImg1: { top: '5%', left: '10%', width: '35%', height: '28%', borderRadius: '20px' },
            heading: { top: '8%', left: '50%', width: '45%', borderRadius: '15px' },
            description: { top: '20%', left: '50%', width: '45%', borderRadius: '15px' },
            bgImg2: { top: '50%', right: '10%', width: '35%', height: '28%', borderRadius: '20px' }
          },
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg1', 'bgImg2']
          },
          spacing: {
            padding: '0.5in 0.4in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.25in'
          },
          borderStyle: 'none',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'asymmetric',
          fieldPositions: {
            heading: { top: '8%', right: '10%', width: '85%', textAlign: 'right', borderRadius: '20px' },
            bgImg: { top: '22%', right: '10%', width: '40%', height: '35%', borderRadius: '20px' },
            description: { top: '60%', right: '10%', width: '85%', textAlign: 'right', borderRadius: '15px' }
          },
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg']
          },
          spacing: {
            padding: '0.5in 0.4in',
            margin: '0',
            gap: '0.15in',
            sectionGap: '0.2in'
          },
          borderStyle: 'none',
          alignment: 'right'
        },
        section3: {
          fieldArrangement: 'asymmetric',
          fieldPositions: {
            title: { top: '18%', left: '10%', width: '80%', borderRadius: '20px' },
            content: { top: '32%', left: '10%', width: '80%', borderRadius: '20px', fontStyle: 'italic' },
            author: { bottom: '18%', left: '10%', width: 'auto', borderRadius: '15px', fontStyle: 'italic' }
          },
          visualHierarchy: {
            primaryFields: ['title', 'content'],
            secondaryFields: ['author'],
            decorativeElements: []
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.3in'
          },
          borderStyle: 'none',
          alignment: 'left'
        }
      }
    }
  },
  'light-gold': {
    id: 'light-gold',
    name: 'Sentinel Gold',
    description: 'Elegant and refined with light gold accents on warm cream - sophisticated and timeless memorial design',
    category: 'design',
    colorScheme: {
      primary: '#8B7355',  // Warm Brown (Headings)
      secondary: '#A68B5B', // Medium Gold (Secondary Text)
      accent: '#E6C866',    // Light Gold (Accent)
      background: '#FFFBF0', // Warm Cream
      text: '#2F2F2F',     // Dark Charcoal (Primary Text)
    },
    fonts: {
      heading: "'Playfair Display', serif",
      body: "'Lato', sans-serif",
    },
    typography: {
      primary: '36pt',
      secondary: '18pt',
      body: '11pt',
      caption: '9pt',
      lineHeight: {
        primary: '1.2',
        secondary: '1.4',
        body: '1.7',
        caption: '1.5',
      },
    },
    layoutStructure: {
      page1: {
        section1: {
          fieldArrangement: 'centered',
          visualHierarchy: {
            primaryFields: ['intermentTitle', 'intermentLocationName'],
            secondaryFields: ['intermentAddress', 'receptionDetails', 'finalMessage'],
            decorativeElements: ['qrCode']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'solid',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'centered',
          visualHierarchy: {
            primaryFields: ['heading', 'date', 'service'],
            secondaryFields: ['visitation', 'location', 'eventList'],
            decorativeElements: []
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'solid',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'centered',
          visualHierarchy: {
            primaryFields: ['name', 'DOB', 'DOD'],
            secondaryFields: ['bibleVerse', 'bibleVerseReference'],
            decorativeElements: ['bgImg']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'solid',
          alignment: 'center'
        }
      },
      page2: {
        section1: {
          fieldArrangement: 'centered',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg1', 'bgImg2']
          },
          spacing: {
            padding: '0.5in 0.4in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.25in'
          },
          borderStyle: 'solid',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'centered',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg']
          },
          spacing: {
            padding: '0.5in 0.4in',
            margin: '0',
            gap: '0.15in',
            sectionGap: '0.2in'
          },
          borderStyle: 'solid',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'centered',
          visualHierarchy: {
            primaryFields: ['title', 'content'],
            secondaryFields: ['author'],
            decorativeElements: []
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.3in'
          },
          borderStyle: 'solid',
          alignment: 'center'
        }
      }
    }
  },
  // Graphics Templates with Patterns
  'floral-roses': {
    id: 'floral-roses',
    name: 'Roses Pattern',
    description: 'Elegant and premium with charcoal and rose gold - sophisticated rose motifs',
    category: 'graphics',
    pattern: {
      type: 'floral',
      style: 'roses',
    },
    colorScheme: {
      primary: '#E6B8A2',  // Rose Gold (Headings)
      secondary: '#D1D5DB', // Light Gray (Secondary Text)
      accent: '#F3C5B3',    // Soft Rose (Accent)
      background: '#1F2937', // Charcoal
      text: '#F9FAFB',     // Off White (Primary Text)
    },
    fonts: {
      heading: "'Dancing Script', cursive",
      body: "'Lora', serif",
    },
    typography: {
      primary: '32pt',
      secondary: '16pt',
      body: '11pt',
      caption: '9pt',
      lineHeight: {
        primary: '1.2',
        secondary: '1.4',
        body: '1.7',
        caption: '1.5',
      },
    },
    layoutStructure: {
      page1: {
        section1: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['intermentTitle'],
            secondaryFields: ['intermentLocationName', 'intermentAddress', 'receptionDetails', 'finalMessage'],
            decorativeElements: ['qrCode', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['date', 'service', 'location'],
            decorativeElements: ['patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.15in',
            sectionGap: '0.2in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['name', 'DOB', 'DOD'],
            secondaryFields: ['bibleVerse', 'bibleVerseReference'],
            decorativeElements: ['bgImg', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'decorative',
          alignment: 'center'
        }
      },
      page2: {
        section1: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg1', 'bgImg2', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.15in',
            sectionGap: '0.2in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['title', 'content'],
            secondaryFields: ['author'],
            decorativeElements: ['patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.3in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        }
      }
    }
  },
  'floral-vines': {
    id: 'floral-vines',
    name: 'Vine Pattern',
    description: 'Natural and peaceful with beige and forest green - earthy vine motifs',
    category: 'graphics',
    pattern: {
      type: 'floral',
      style: 'vines',
    },
    colorScheme: {
      primary: '#1F7A63',  // Forest Green (Headings)
      secondary: '#6B7280', // Gray (Secondary Text)
      accent: '#A7C7B7',    // Muted Green (Accent)
      background: '#F5F1EB', // Warm Beige
      text: '#2F2F2F',     // Dark Charcoal (Primary Text)
    },
    fonts: {
      heading: "'Dancing Script', cursive",
      body: "'Lora', serif",
    },
    typography: {
      primary: '32pt',
      secondary: '16pt',
      body: '11pt',
      caption: '9pt',
      lineHeight: {
        primary: '1.2',
        secondary: '1.4',
        body: '1.7',
        caption: '1.5',
      },
    },
    layoutStructure: {
      page1: {
        section1: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['intermentTitle'],
            secondaryFields: ['intermentLocationName', 'intermentAddress', 'receptionDetails', 'finalMessage'],
            decorativeElements: ['qrCode', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['date', 'service', 'location'],
            decorativeElements: ['patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.15in',
            sectionGap: '0.2in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['name', 'DOB', 'DOD'],
            secondaryFields: ['bibleVerse', 'bibleVerseReference'],
            decorativeElements: ['bgImg', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'decorative',
          alignment: 'center'
        }
      },
      page2: {
        section1: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg1', 'bgImg2', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.15in',
            sectionGap: '0.2in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['title', 'content'],
            secondaryFields: ['author'],
            decorativeElements: ['patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.3in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        }
      }
    }
  },
  'geometric-circles': {
    id: 'geometric-circles',
    name: 'Circle Pattern',
    description: 'Serene and hopeful with light blue and silver - peaceful geometric circles',
    category: 'graphics',
    pattern: {
      type: 'geometric',
      style: 'circles',
    },
    colorScheme: {
      primary: '#2563EB',  // Royal Blue (Headings)
      secondary: '#CBD5E1', // Silver Gray (Dividers)
      accent: '#94A3B8',    // Cool Gray (Accent)
      background: '#F0F8FF', // Light Blue
      text: '#1F2937',     // Dark Gray (Primary Text)
    },
    fonts: {
      heading: "'Montserrat', sans-serif",
      body: "'Roboto', sans-serif",
    },
    layoutStructure: {
      page1: {
        section1: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['intermentTitle'],
            secondaryFields: ['intermentLocationName', 'intermentAddress', 'receptionDetails', 'finalMessage'],
            decorativeElements: ['qrCode', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['date', 'service', 'location'],
            decorativeElements: ['patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.15in',
            sectionGap: '0.2in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['name', 'DOB', 'DOD'],
            secondaryFields: ['bibleVerse', 'bibleVerseReference'],
            decorativeElements: ['bgImg', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'decorative',
          alignment: 'center'
        }
      },
      page2: {
        section1: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg1', 'bgImg2', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.15in',
            sectionGap: '0.2in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['title', 'content'],
            secondaryFields: ['author'],
            decorativeElements: ['patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.3in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        }
      }
    }
  },
  'geometric-diamonds': {
    id: 'geometric-diamonds',
    name: 'Diamond Pattern',
    description: 'Elegant and premium with charcoal and rose gold - sophisticated diamond motifs',
    category: 'graphics',
    pattern: {
      type: 'geometric',
      style: 'diamonds',
    },
    colorScheme: {
      primary: '#E6B8A2',  // Rose Gold (Headings)
      secondary: '#D1D5DB', // Light Gray (Secondary Text)
      accent: '#F3C5B3',    // Soft Rose (Accent)
      background: '#1F2937', // Charcoal
      text: '#F9FAFB',     // Off White (Primary Text)
    },
    fonts: {
      heading: "'Playfair Display', serif",
      body: "'Open Sans', sans-serif",
    },
    layoutStructure: {
      page1: {
        section1: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['intermentTitle'],
            secondaryFields: ['intermentLocationName', 'intermentAddress', 'receptionDetails', 'finalMessage'],
            decorativeElements: ['qrCode', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['date', 'service', 'location'],
            decorativeElements: ['patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.15in',
            sectionGap: '0.2in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['name', 'DOB', 'DOD'],
            secondaryFields: ['bibleVerse', 'bibleVerseReference'],
            decorativeElements: ['bgImg', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'decorative',
          alignment: 'center'
        }
      },
      page2: {
        section1: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg1', 'bgImg2', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.15in',
            sectionGap: '0.2in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['title', 'content'],
            secondaryFields: ['author'],
            decorativeElements: ['patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.3in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        }
      }
    }
  },
  'ornamental-scrolls': {
    id: 'ornamental-scrolls',
    name: 'Scroll Pattern',
    description: 'Timeless elegance with soft white and gold - classic ornamental scrolls',
    category: 'graphics',
    pattern: {
      type: 'ornamental',
      style: 'scrolls',
    },
    colorScheme: {
      primary: '#1F2937',  // Charcoal (Primary Text)
      secondary: '#B89B5E', // Soft Gold (Headings)
      accent: '#D4AF37',    // Metallic Gold (Accent)
      background: '#FFFFFF', // Pure White
      text: '#1F2937',     // Charcoal (Primary Text)
    },
    fonts: {
      heading: "'Merriweather', serif",
      body: "'Source Sans Pro', sans-serif",
    },
    layoutStructure: {
      page1: {
        section1: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['intermentTitle'],
            secondaryFields: ['intermentLocationName', 'intermentAddress', 'receptionDetails', 'finalMessage'],
            decorativeElements: ['qrCode', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['date', 'service', 'location'],
            decorativeElements: ['patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.15in',
            sectionGap: '0.2in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['name', 'DOB', 'DOD'],
            secondaryFields: ['bibleVerse', 'bibleVerseReference'],
            decorativeElements: ['bgImg', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'decorative',
          alignment: 'center'
        }
      },
      page2: {
        section1: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg1', 'bgImg2', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.15in',
            sectionGap: '0.2in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['title', 'content'],
            secondaryFields: ['author'],
            decorativeElements: ['patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.3in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        }
      }
    }
  },
  'ornamental-leaves': {
    id: 'ornamental-leaves',
    name: 'Leaf Pattern',
    description: 'Natural and peaceful with beige and forest green - earthy leaf motifs',
    category: 'graphics',
    pattern: {
      type: 'ornamental',
      style: 'leaves',
    },
    colorScheme: {
      primary: '#1F7A63',  // Forest Green (Headings)
      secondary: '#6B7280', // Gray (Secondary Text)
      accent: '#A7C7B7',    // Muted Green (Accent)
      background: '#F5F1EB', // Warm Beige
      text: '#2F2F2F',     // Dark Charcoal (Primary Text)
    },
    fonts: {
      heading: "'Cormorant Garamond', serif",
      body: "'Lato', sans-serif",
    },
    layoutStructure: {
      page1: {
        section1: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['intermentTitle'],
            secondaryFields: ['intermentLocationName', 'intermentAddress', 'receptionDetails', 'finalMessage'],
            decorativeElements: ['qrCode', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['date', 'service', 'location'],
            decorativeElements: ['patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.15in',
            sectionGap: '0.2in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['name', 'DOB', 'DOD'],
            secondaryFields: ['bibleVerse', 'bibleVerseReference'],
            decorativeElements: ['bgImg', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'decorative',
          alignment: 'center'
        }
      },
      page2: {
        section1: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg1', 'bgImg2', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg', 'patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.15in',
            sectionGap: '0.2in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'decorative',
          visualHierarchy: {
            primaryFields: ['title', 'content'],
            secondaryFields: ['author'],
            decorativeElements: ['patternBackground']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.3in'
          },
          borderStyle: 'decorative',
          alignment: 'center'
        }
      }
    }
  },
};

export const DEFAULT_TEMPLATE: TrifoldTemplateType = 'classic';

