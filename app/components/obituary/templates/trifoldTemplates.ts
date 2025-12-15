/**
 * Trifold Template Configuration
 * Following SOLID principles - Single Responsibility: Each template defines its own design
 */

import { LayoutStructure } from './layouts/types';

export type TrifoldTemplateType = 'classic' | 'elegant' | 'modern' | 'traditional' | 'minimalist' | 'floral' | 
  'photo-centric' | 'religious' |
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
    description: 'Timeless design with traditional colors and elegant typography',
    category: 'design',
    colorScheme: {
      primary: '#1E3A5F',  // Navy - research standard
      secondary: '#2C3E50', // Dark blue-gray
      accent: '#C0C0C0',    // Silver accent
      background: '#FFFFFF', // White
      text: '#2C2C2C',     // Dark text
    },
    fonts: {
      heading: "'Playfair Display', serif",
      body: "'Open Sans', sans-serif",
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
  elegant: {
    id: 'elegant',
    name: 'Elegant',
    description: 'Sophisticated design with refined colors and graceful layouts',
    category: 'design',
    colorScheme: {
      primary: '#2C3E50',
      secondary: '#34495E',
      accent: '#E8D5B7',
      background: '#FDFCFB',
      text: '#2C2C2C',
    },
    fonts: {
      heading: "'Cormorant Garamond', serif",
      body: "'Lato', sans-serif",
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
          fieldArrangement: 'asymmetric',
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
          alignment: 'left'
        },
        section2: {
          fieldArrangement: 'asymmetric',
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
          visualHierarchy: {
            primaryFields: ['name'],
            secondaryFields: ['DOB', 'DOD', 'bibleVerse', 'bibleVerseReference'],
            decorativeElements: ['bgImg']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'none',
          alignment: 'center'
        }
      },
      page2: {
        section1: {
          fieldArrangement: 'asymmetric',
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
    description: 'Contemporary design with clean lines and bold colors',
    category: 'design',
    colorScheme: {
      primary: '#4A5568',  // Gray - research standard
      secondary: '#2D3748', // Darker gray
      accent: '#4299E1',    // Blue accent
      background: '#FFFFFF', // White
      text: '#1A1A1A',     // Dark text
    },
    fonts: {
      heading: "'Montserrat', sans-serif",
      body: "'Roboto', sans-serif",
    },
    typography: {
      primary: '30pt',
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
          fieldArrangement: 'grid',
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
  traditional: {
    id: 'traditional',
    name: 'Traditional',
    description: 'Classic memorial design with warm, comforting colors',
    category: 'design',
    colorScheme: {
      primary: '#3E2723',  // Brown - research standard
      secondary: '#654321', // Medium brown
      accent: '#D4AF37',    // Gold accent
      background: '#FAF0E6', // Cream - research standard
      text: '#3E2723',     // Brown text
    },
    fonts: {
      heading: "'Merriweather', serif",
      body: "'Source Sans Pro', sans-serif",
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
          fieldArrangement: 'traditional',
          visualHierarchy: {
            primaryFields: ['intermentTitle'],
            secondaryFields: ['intermentLocationName', 'intermentAddress', 'receptionDetails', 'finalMessage'],
            decorativeElements: ['qrCode']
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
        section2: {
          fieldArrangement: 'traditional',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['date', 'service', 'location'],
            decorativeElements: []
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.15in',
            sectionGap: '0.25in'
          },
          borderStyle: 'ornate',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'traditional',
          visualHierarchy: {
            primaryFields: ['name', 'DOB', 'DOD'],
            secondaryFields: ['bibleVerse', 'bibleVerseReference'],
            decorativeElements: ['bgImg']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.2in',
            sectionGap: '0.3in'
          },
          borderStyle: 'ornate',
          alignment: 'center'
        }
      },
      page2: {
        section1: {
          fieldArrangement: 'traditional',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: ['bgImg1', 'bgImg2']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
          },
          borderStyle: 'ornate',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'traditional',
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
          borderStyle: 'ornate',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'traditional',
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
          borderStyle: 'ornate',
          alignment: 'center'
        }
      }
    }
  },
  minimalist: {
    id: 'minimalist',
    name: 'Minimalist',
    description: 'Clean and simple design focusing on content',
    category: 'design',
    colorScheme: {
      primary: '#000000',
      secondary: '#333333',
      accent: '#666666',
      background: '#FFFFFF',
      text: '#1A1A1A',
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
          borderStyle: 'none',
          alignment: 'left'
        },
        section2: {
          fieldArrangement: 'minimal',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['date', 'service', 'location'],
            decorativeElements: []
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
        section3: {
          fieldArrangement: 'minimal',
          visualHierarchy: {
            primaryFields: ['name'],
            secondaryFields: ['DOB', 'DOD', 'bibleVerse', 'bibleVerseReference'],
            decorativeElements: []
          },
          spacing: {
            padding: '0.6in',
            margin: '0',
            gap: '0.4in',
            sectionGap: '0.5in'
          },
          borderStyle: 'none',
          alignment: 'center'
        }
      },
      page2: {
        section1: {
          fieldArrangement: 'minimal',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: []
          },
          spacing: {
            padding: '0.6in',
            margin: '0',
            gap: '0.4in',
            sectionGap: '0.25in'
          },
          borderStyle: 'none',
          alignment: 'left'
        },
        section2: {
          fieldArrangement: 'minimal',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['description'],
            decorativeElements: []
          },
          spacing: {
            padding: '0.6in',
            margin: '0',
            gap: '0.4in',
            sectionGap: '0.2in'
          },
          borderStyle: 'none',
          alignment: 'left'
        },
        section3: {
          fieldArrangement: 'minimal',
          visualHierarchy: {
            primaryFields: ['title', 'content'],
            secondaryFields: ['author'],
            decorativeElements: []
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',      // Paragraph spacing: 0.15-0.2in
            sectionGap: '0.4in' // Between sections: 0.3-0.5in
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
    description: 'Gentle design with soft colors and decorative elements',
    category: 'design',
    colorScheme: {
      primary: '#9CAF88',  // Sage green - research standard
      secondary: '#C8A2C8', // Lavender
      accent: '#F8D7DA',   // Soft pink
      background: '#FFF8F0', // Ivory/cream
      text: '#4A4A4A',     // Soft dark text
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
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['date', 'service', 'location'],
            decorativeElements: []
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
  religious: {
    id: 'religious',
    name: 'Religious',
    description: 'Faith-based design with reverent symbols',
    category: 'design',
    colorScheme: {
      primary: '#1E3A5F',  // Deep blue
      secondary: '#4A5568',
      accent: '#D4AF37',    // Gold
      background: '#FFFFFF',
      text: '#2C2C2C',
    },
    fonts: {
      heading: "'Merriweather', serif",
      body: "'Source Sans Pro', sans-serif",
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
          fieldArrangement: 'traditional',
          visualHierarchy: {
            primaryFields: ['intermentTitle'],
            secondaryFields: ['intermentLocationName', 'intermentAddress', 'receptionDetails', 'finalMessage'],
            decorativeElements: ['qrCode', 'crossSymbols']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',
            sectionGap: '0.4in'
          },
          borderStyle: 'ornate',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'traditional',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['date', 'service', 'location', 'eventList'],
            decorativeElements: ['doveSymbol']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',
            sectionGap: '0.4in'
          },
          borderStyle: 'ornate',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'centered',
          visualHierarchy: {
            primaryFields: ['name', 'DOB', 'DOD'],
            secondaryFields: ['bibleVerse', 'bibleVerseReference'],
            decorativeElements: ['bgImg', 'crossSymbol']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',
            sectionGap: '0.4in'
          },
          borderStyle: 'ornate',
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
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',
            sectionGap: '0.4in'
          },
          borderStyle: 'ornate',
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
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',
            sectionGap: '0.4in'
          },
          borderStyle: 'ornate',
          alignment: 'center'
        },
        section3: {
          fieldArrangement: 'centered',
          visualHierarchy: {
            primaryFields: ['title', 'content'],
            secondaryFields: ['author'],
            decorativeElements: ['crossSymbols']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',
            sectionGap: '0.4in'
          },
          borderStyle: 'ornate',
          alignment: 'center'
        }
      }
    }
  },
  'photo-centric': {
    id: 'photo-centric',
    name: 'Photo-Centric',
    description: 'Visual-first design highlighting cherished memories',
    category: 'design',
    colorScheme: {
      primary: '#2C2C2C',
      secondary: '#4A4A4A',
      accent: '#6B6B6B',
      background: '#FFFFFF',
      text: '#1A1A1A',
    },
    fonts: {
      heading: "'Inter', sans-serif",
      body: "'Inter', sans-serif",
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
          fieldArrangement: 'minimal',
          visualHierarchy: {
            primaryFields: ['intermentTitle'],
            secondaryFields: ['intermentLocationName', 'intermentAddress', 'receptionDetails', 'finalMessage'],
            decorativeElements: ['qrCode']
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',
            sectionGap: '0.4in'
          },
          borderStyle: 'none',
          alignment: 'center'
        },
        section2: {
          fieldArrangement: 'minimal',
          visualHierarchy: {
            primaryFields: ['heading'],
            secondaryFields: ['date', 'service', 'location', 'eventList'],
            decorativeElements: []
          },
          spacing: {
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',
            sectionGap: '0.4in'
          },
          borderStyle: 'none',
          alignment: 'left'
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
            gap: '0.18in',
            sectionGap: '0.4in'
          },
          borderStyle: 'none',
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
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',
            sectionGap: '0.4in'
          },
          borderStyle: 'none',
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
            padding: '0.5in',
            margin: '0',
            gap: '0.18in',
            sectionGap: '0.4in'
          },
          borderStyle: 'none',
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
            gap: '0.18in',
            sectionGap: '0.4in'
          },
          borderStyle: 'none',
          alignment: 'center'
        }
      }
    }
  },
  // Graphics Templates with Patterns
  'floral-roses': {
    id: 'floral-roses',
    name: 'Roses Pattern',
    description: 'Elegant rose pattern with soft pastel colors',
    category: 'graphics',
    pattern: {
      type: 'floral',
      style: 'roses',
    },
    colorScheme: {
      primary: '#C85C8E',
      secondary: '#B8860B',
      accent: '#FFB6C1',
      background: '#FFF8F0',
      text: '#4A4A4A',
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
    description: 'Delicate vine pattern with natural green tones',
    category: 'graphics',
    pattern: {
      type: 'floral',
      style: 'vines',
    },
    colorScheme: {
      primary: '#6B8E6B',
      secondary: '#8B7A6B',
      accent: '#90EE90',
      background: '#F5F5DC',
      text: '#3E4A3E',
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
    description: 'Modern geometric circles with contemporary styling',
    category: 'graphics',
    pattern: {
      type: 'geometric',
      style: 'circles',
    },
    colorScheme: {
      primary: '#2C3E50',
      secondary: '#34495E',
      accent: '#3498DB',
      background: '#FFFFFF',
      text: '#2C2C2C',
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
    description: 'Sophisticated diamond pattern with elegant lines',
    category: 'graphics',
    pattern: {
      type: 'geometric',
      style: 'diamonds',
    },
    colorScheme: {
      primary: '#1A1A2E',
      secondary: '#16213E',
      accent: '#7B68EE',
      background: '#F8F9FA',
      text: '#1A1A2E',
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
    description: 'Classic ornamental scrolls with traditional elegance',
    category: 'graphics',
    pattern: {
      type: 'ornamental',
      style: 'scrolls',
    },
    colorScheme: {
      primary: '#8B4513',
      secondary: '#654321',
      accent: '#D2691E',
      background: '#FFF8DC',
      text: '#3E2723',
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
    description: 'Decorative leaf pattern with natural beauty',
    category: 'graphics',
    pattern: {
      type: 'ornamental',
      style: 'leaves',
    },
    colorScheme: {
      primary: '#556B2F',
      secondary: '#6B8E23',
      accent: '#9ACD32',
      background: '#F5F5DC',
      text: '#3E4A3E',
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

