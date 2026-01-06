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
          fieldArrangement: 'centered',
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
            gap: '0.18in',
            sectionGap: '0.4in'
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
            gap: '0.18in',
            sectionGap: '0.4in'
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
  pink: {
    id: 'pink',
    name: 'Amara Glow',
    description: 'Gentle and compassionate with soft pink fading from white - tender and loving memorial design',
    category: 'design',
    colorScheme: {
      primary: '#FFB6C1',  // Very Soft Pink (Headings)
      secondary: '#FFC0CB', // Very Light Pink (Secondary Text)
      accent: '#FFE4E6',    // Extremely Light Pink (Accent)
      background: '#FFF9FA', // Soft Pink Tinted Background
      text: '#2F1F1F',     // Dark Charcoal (Primary Text)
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

