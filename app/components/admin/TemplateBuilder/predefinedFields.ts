/**
 * Predefined Fields for Trifold Templates
 * Comprehensive list of all trifold content fields with default configurations
 */

import { TemplateElement } from './types';

export interface PredefinedSection {
  id: string;
  label: string;
  description?: string;
  category: 'personal' | 'service' | 'orderOfService' | 'obituary' | 'acknowledgments' | 'poem' | 'interment';
  elements: {
    type: 'text' | 'image' | 'shape' | 'divider';
    label: string;
    contentPath?: string;
    content?: string;
    position: { x: number; y: number; width: number; height: number };
    styles: Partial<TemplateElement['styles']>;
  }[];
}

export const PREDEFINED_SECTIONS: PredefinedSection[] = [
  {
    id: 'section-dates-boxed',
    label: 'Date Section (Boxed)',
    category: 'personal',
    description: 'A styled container with Birth and Passing dates',
    elements: [
      {
        type: 'shape',
        label: 'Date Background',
        position: { x: 20, y: 0, width: 326, height: 110 },
        styles: { backgroundColor: '#ffffff', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', border: '1px solid #F1F5F9' }
      },
      {
        type: 'text',
        label: 'Date Title',
        content: 'Date:',
        position: { x: 45, y: 15, width: 275, height: 25 },
        styles: { fontSize: '15px', fontWeight: '800', color: '#64748B', fontFamily: "'Playfair Display', serif" }
      },
      {
        type: 'text',
        label: 'Birth Date',
        contentPath: 'page1.section3.DOB',
        content: 'Born: [Date of Birth]',
        position: { x: 45, y: 40, width: 275, height: 22 },
        styles: { fontSize: '13px', color: '#1F2937', fontFamily: "'Lato', sans-serif" }
      },
      {
        type: 'text',
        label: 'Passing Date',
        contentPath: 'page1.section3.DOD',
        content: '[Date of Passing]',
        position: { x: 45, y: 62, width: 275, height: 22 },
        styles: { fontSize: '13px', color: '#1F2937', fontFamily: "'Lato', sans-serif" }
      }
    ]
  },
  {
    id: 'section-service-boxed',
    label: 'Service Details (Boxed)',
    category: 'service',
    description: 'A styled container with complete service information',
    elements: [
      {
        type: 'shape',
        label: 'Service Background',
        position: { x: 20, y: 0, width: 326, height: 160 },
        styles: { backgroundColor: '#ffffff', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', border: '1px solid #F1F5F9' }
      },
      {
        type: 'text',
        label: 'Service Title',
        content: 'Service:',
        position: { x: 45, y: 15, width: 275, height: 25 },
        styles: { fontSize: '15px', fontWeight: '800', color: '#64748B', fontFamily: "'Playfair Display', serif" }
      },
      {
        type: 'text',
        label: 'Service Date',
        contentPath: 'page1.section2.date',
        content: 'Service Date: [Date]',
        position: { x: 45, y: 40, width: 275, height: 22 },
        styles: { fontSize: '13px', color: '#1F2937', fontFamily: "'Lato', sans-serif" }
      },
      {
        type: 'text',
        label: 'Service Time',
        contentPath: 'page1.section2.service',
        content: 'Time: [Time]',
        position: { x: 45, y: 62, width: 275, height: 22 },
        styles: { fontSize: '13px', color: '#1F2937', fontFamily: "'Lato', sans-serif" }
      },
      {
        type: 'text',
        label: 'Service Location',
        contentPath: 'page1.section2.location',
        content: 'Location: [Location]',
        position: { x: 45, y: 84, width: 275, height: 60 },
        styles: { fontSize: '13px', color: '#1F2937', fontFamily: "'Lato', sans-serif" }
      }
    ]
  },
  {
    id: 'section-location-visitation-boxed',
    label: 'Location & Visitation (Boxed)',
    category: 'service',
    description: 'A styled container for Location and Visitation details',
    elements: [
      {
        type: 'shape',
        label: 'LocVis Background',
        position: { x: 20, y: 0, width: 326, height: 150 },
        styles: { backgroundColor: '#ffffff', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', border: '1px solid #F1F5F9' }
      },
      {
        type: 'text',
        label: 'Location Title',
        content: 'Location:',
        position: { x: 45, y: 15, width: 275, height: 25 },
        styles: { fontSize: '15px', fontWeight: '800', color: '#64748B', fontFamily: "'Playfair Display', serif" }
      },
      {
        type: 'text',
        label: 'Location Details',
        contentPath: 'page1.section1.intermentLocationName',
        content: 'Location Name',
        position: { x: 45, y: 40, width: 275, height: 25 },
        styles: { fontSize: '13px', color: '#94A3B8', fontStyle: 'italic', fontFamily: "'Lato', sans-serif" }
      },
      {
        type: 'text',
        label: 'Visitation Title',
        content: 'Visitation:',
        position: { x: 45, y: 75, width: 275, height: 25 },
        styles: { fontSize: '15px', fontWeight: '800', color: '#64748B', fontFamily: "'Playfair Display', serif" }
      },
      {
        type: 'text',
        label: 'Visitation Info',
        contentPath: 'page1.section2.visitation',
        content: 'Time',
        position: { x: 45, y: 100, width: 275, height: 25 },
        styles: { fontSize: '13px', color: '#94A3B8', fontStyle: 'italic', fontFamily: "'Lato', sans-serif" }
      }
    ]
  },
  {
    id: 'section-master-template',
    label: 'Master Info Sheet (All-in-One)',
    category: 'service',
    description: 'Complete integrated layout as shown in the trifold designs',
    elements: [
      {
        type: 'shape',
        label: 'Master Sheet Background',
        position: { x: 15, y: 0, width: 336, height: 500 },
        styles: { backgroundColor: '#ffffff', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)', border: '1px solid #E2E8F0' }
      },
      // Date Group
      {
        type: 'text',
        label: 'Date Title',
        content: 'Date:',
        position: { x: 45, y: 25, width: 100, height: 25 },
        styles: { fontSize: '15px', fontWeight: '800', color: '#64748B', fontFamily: "'Playfair Display', serif" }
      },
      {
        type: 'text',
        label: 'Birth Date',
        contentPath: 'page1.section3.DOB',
        content: 'Born: [Date of Birth]',
        position: { x: 45, y: 50, width: 275, height: 22 },
        styles: { fontSize: '13px', color: '#1F2937', fontFamily: "'Lato', sans-serif" }
      },
      // Service Group
      {
        type: 'text',
        label: 'Service Title',
        content: 'Service:',
        position: { x: 45, y: 90, width: 100, height: 25 },
        styles: { fontSize: '15px', fontWeight: '800', color: '#64748B', fontFamily: "'Playfair Display', serif" }
      },
      {
        type: 'text',
        label: 'Service Date Content',
        contentPath: 'page1.section2.date',
        content: 'Service Date: [Date]',
        position: { x: 45, y: 115, width: 275, height: 22 },
        styles: { fontSize: '13px', color: '#1F2937', fontFamily: "'Lato', sans-serif" }
      },
      {
        type: 'text',
        label: 'Service Time Content',
        contentPath: 'page1.section2.service',
        content: 'Time: [Time]',
        position: { x: 45, y: 137, width: 275, height: 22 },
        styles: { fontSize: '13px', color: '#1F2937', fontFamily: "'Lato', sans-serif" }
      },
      {
        type: 'text',
        label: 'Service Location Content',
        contentPath: 'page1.section2.location',
        content: 'Location: [Location]',
        position: { x: 45, y: 159, width: 275, height: 40 },
        styles: { fontSize: '13px', color: '#1F2937', fontFamily: "'Lato', sans-serif" }
      },
      // Location Group
      {
        type: 'text',
        label: 'Location Header',
        content: 'Location:',
        position: { x: 45, y: 220, width: 100, height: 25 },
        styles: { fontSize: '15px', fontWeight: '800', color: '#64748B', fontFamily: "'Playfair Display', serif" }
      },
      {
        type: 'text',
        label: 'Location Content Details',
        contentPath: 'page1.section1.intermentLocationName',
        content: 'Location Name',
        position: { x: 45, y: 245, width: 275, height: 25 },
        styles: { fontSize: '13px', color: '#94A3B8', fontStyle: 'italic', fontFamily: "'Lato', sans-serif" }
      },
      // Visitation Group
      {
        type: 'text',
        label: 'Visitation Header',
        content: 'Visitation:',
        position: { x: 45, y: 290, width: 100, height: 25 },
        styles: { fontSize: '15px', fontWeight: '800', color: '#64748B', fontFamily: "'Playfair Display', serif" }
      },
      {
        type: 'text',
        label: 'Visitation Details Content',
        contentPath: 'page1.section2.visitation',
        content: 'Time',
        position: { x: 45, y: 315, width: 275, height: 25 },
        styles: { fontSize: '13px', color: '#94A3B8', fontStyle: 'italic', fontFamily: "'Lato', sans-serif" }
      }
    ]
  },
  {
    id: 'section-event-item',
    label: 'Order of Service Event',
    category: 'orderOfService',
    description: 'Event Label + Description block',
    elements: [
      {
        type: 'text',
        label: 'Event Label',
        content: 'Event Label',
        position: { x: 50, y: 50, width: 280, height: 30 },
        styles: { fontSize: '16px', fontStyle: 'italic', color: '#94A3B8', textAlign: 'center', fontFamily: "'Playfair Display', serif" }
      },
      {
        type: 'text',
        label: 'Event Description',
        content: 'Event Description',
        position: { x: 50, y: 80, width: 280, height: 25 },
        styles: { fontSize: '13px', color: '#6B7280', textAlign: 'center', fontFamily: "'Lato', sans-serif" }
      }
    ]
  },
  {
    id: 'section-pallbearers',
    label: 'Pallbearers List',
    category: 'orderOfService',
    description: 'Title + Individual Pallbearer fields',
    elements: [
      {
        type: 'text',
        label: 'Pallbearers Title',
        content: 'Pallbearers',
        position: { x: 50, y: 50, width: 280, height: 35 },
        styles: { fontSize: '18px', fontWeight: 'bold', color: '#64748B', textAlign: 'center', fontFamily: "'Playfair Display', serif" }
      },
      {
        type: 'text',
        label: 'Pallbearer 1',
        content: 'Pallbearer 1',
        position: { x: 50, y: 90, width: 280, height: 35 },
        styles: { fontSize: '14px', color: '#4B5563', textAlign: 'center', fontFamily: "'Lato', sans-serif", border: '1px solid #F3F4F6', borderRadius: '4px' }
      },
      {
        type: 'text',
        label: 'Pallbearer 2',
        content: 'Pallbearer 2',
        position: { x: 50, y: 130, width: 280, height: 35 },
        styles: { fontSize: '14px', color: '#4B5563', textAlign: 'center', fontFamily: "'Lato', sans-serif", border: '1px solid #F3F4F6', borderRadius: '4px' }
      }
    ]
  },
  {
    id: 'section-acknowledgments',
    label: 'Acknowledgments Section',
    category: 'acknowledgments',
    description: 'Header + Long text block for family thanks',
    elements: [
      {
        type: 'text',
        label: 'Ack Heading',
        content: 'Acknowledgments',
        position: { x: 50, y: 50, width: 280, height: 35 },
        styles: { fontSize: '20px', fontWeight: 'bold', color: '#1F2937', textAlign: 'center', fontFamily: "'Playfair Display', serif" }
      },
      {
        type: 'text',
        label: 'Ack Content',
        contentPath: 'page2.section2.description',
        content: '[Enter family acknowledgment message here...]',
        position: { x: 50, y: 95, width: 280, height: 300 },
        styles: { fontSize: '14px', color: '#374151', textAlign: 'center', lineHeight: '1.6', fontFamily: "'Lato', sans-serif" }
      }
    ]
  },
  {
    id: 'section-poem',
    label: 'Poem/Scripture Block',
    category: 'poem',
    description: 'Italic text block with Author field',
    elements: [
      {
        type: 'text',
        label: 'Poem Content',
        contentPath: 'page2.section3.content',
        content: '[Poem or scripture text goes here...]',
        position: { x: 50, y: 50, width: 280, height: 200 },
        styles: { fontSize: '14px', color: '#4B5563', textAlign: 'center', lineHeight: '1.8', fontStyle: 'italic', fontFamily: "'Lato', sans-serif" }
      },
      {
        type: 'text',
        label: 'Poem Author',
        contentPath: 'page2.section3.author',
        content: '— [Author Name]',
        position: { x: 50, y: 260, width: 280, height: 25 },
        styles: { fontSize: '12px', color: '#9CA3AF', textAlign: 'right', fontStyle: 'italic', fontFamily: "'Lato', sans-serif" }
      }
    ]
  },
  {
    id: 'section-final-message',
    label: 'Final Message (Footer)',
    category: 'interment',
    description: 'Special footer quote or message',
    elements: [
      {
        type: 'shape',
        label: 'Divider Line',
        position: { x: 100, y: 20, width: 80, height: 1 },
        styles: { backgroundColor: '#E5E7EB' }
      },
      {
        type: 'text',
        label: 'Final Note',
        contentPath: 'page1.section1.finalMessage',
        content: '[Your final message or quote here]',
        position: { x: 40, y: 40, width: 300, height: 60 },
        styles: { fontSize: '14px', color: '#6B7280', textAlign: 'center', fontStyle: 'italic', fontFamily: "'Lato', sans-serif" }
      }
    ]
  }
];

export interface PredefinedField {
  id: string;
  label: string;
  contentPath: string;
  type: 'text' | 'image';
  category: 'personal' | 'service' | 'orderOfService' | 'obituary' | 'acknowledgments' | 'poem' | 'interment';
  defaultPosition: { x: number; y: number; width: number; height: number };
  defaultStyles: Partial<TemplateElement['styles']>;
  placeholder?: string;
  description?: string;
}

export const PREDEFINED_FIELDS: PredefinedField[] = [
  // Personal Information
  {
    id: 'full-name',
    label: 'Full Name',
    contentPath: 'page1.section3.name',
    type: 'text',
    category: 'personal',
    defaultPosition: { x: 50, y: 200, width: 280, height: 50 },
    defaultStyles: {
      fontSize: '32px',
      fontWeight: 'bold',
      textAlign: 'center',
      color: '#1F2937',
    },
    placeholder: '[Full Name]',
    description: 'Deceased person\'s full name',
  },
  {
    id: 'date-of-birth',
    label: 'Date of Birth',
    contentPath: 'page1.section3.DOB',
    type: 'text',
    category: 'personal',
    defaultPosition: { x: 50, y: 260, width: 200, height: 30 },
    defaultStyles: {
      fontSize: '16px',
      textAlign: 'left',
      color: '#4B5563',
    },
    placeholder: 'Born: [Date of Birth]',
    description: 'Date of birth',
  },
  {
    id: 'date-of-passing',
    label: 'Date of Passing',
    contentPath: 'page1.section3.DOD',
    type: 'text',
    category: 'personal',
    defaultPosition: { x: 50, y: 300, width: 200, height: 30 },
    defaultStyles: {
      fontSize: '16px',
      textAlign: 'left',
      color: '#4B5563',
    },
    placeholder: 'Passed: [Date of Passing]',
    description: 'Date of death',
  },
  {
    id: 'bible-verse',
    label: 'Bible Verse',
    contentPath: 'page1.section3.bibleVerse',
    type: 'text',
    category: 'personal',
    defaultPosition: { x: 50, y: 400, width: 280, height: 80 },
    defaultStyles: {
      fontSize: '14px',
      fontStyle: 'italic',
      textAlign: 'center',
      color: '#6B7280',
    },
    placeholder: '[Bible Verse]',
    description: 'Bible verse text',
  },
  {
    id: 'bible-verse-reference',
    label: 'Bible Verse Reference',
    contentPath: 'page1.section3.bibleVerseReference',
    type: 'text',
    category: 'personal',
    defaultPosition: { x: 50, y: 490, width: 280, height: 25 },
    defaultStyles: {
      fontSize: '12px',
      textAlign: 'center',
      color: '#9CA3AF',
    },
    placeholder: '[Bible Reference]',
    description: 'Bible verse reference',
  },
  {
    id: 'front-cover-image',
    label: 'Front Cover Image',
    contentPath: 'page1.section3.bgImg',
    type: 'image',
    category: 'personal',
    defaultPosition: { x: 50, y: 50, width: 280, height: 150 },
    defaultStyles: {
      borderRadius: '8px',
    },
    description: 'Main photo for front cover',
  },

  // Service Information
  {
    id: 'service-date',
    label: 'Service Date',
    contentPath: 'page1.section2.date',
    type: 'text',
    category: 'service',
    defaultPosition: { x: 50, y: 100, width: 280, height: 30 },
    defaultStyles: {
      fontSize: '16px',
      fontWeight: '600',
      textAlign: 'left',
      color: '#1F2937',
    },
    placeholder: 'Date: [Service Date]',
    description: 'Date of the service',
  },
  {
    id: 'service-time',
    label: 'Service Time',
    contentPath: 'page1.section2.service',
    type: 'text',
    category: 'service',
    defaultPosition: { x: 50, y: 140, width: 280, height: 30 },
    defaultStyles: {
      fontSize: '16px',
      textAlign: 'left',
      color: '#4B5563',
    },
    placeholder: 'Time: [Service Time]',
    description: 'Time of the service',
  },
  {
    id: 'service-location',
    label: 'Service Location',
    contentPath: 'page1.section2.location',
    type: 'text',
    category: 'service',
    defaultPosition: { x: 50, y: 180, width: 280, height: 50 },
    defaultStyles: {
      fontSize: '14px',
      textAlign: 'left',
      color: '#4B5563',
    },
    placeholder: 'Location: [Service Location]',
    description: 'Location of the service',
  },
  {
    id: 'visitation',
    label: 'Visitation Details',
    contentPath: 'page1.section2.visitation',
    type: 'text',
    category: 'service',
    defaultPosition: { x: 50, y: 240, width: 280, height: 40 },
    defaultStyles: {
      fontSize: '14px',
      textAlign: 'left',
      color: '#4B5563',
    },
    placeholder: 'Visitation: [Details]',
    description: 'Visitation information',
  },

  // Order of Service
  {
    id: 'order-heading',
    label: 'Order of Service Heading',
    contentPath: 'page1.section2.heading',
    type: 'text',
    category: 'orderOfService',
    defaultPosition: { x: 50, y: 50, width: 280, height: 40 },
    defaultStyles: {
      fontSize: '24px',
      fontWeight: 'bold',
      textAlign: 'center',
      color: '#1F2937',
    },
    placeholder: 'Order of Service',
    description: 'Main heading for order of service',
  },
  {
    id: 'survived-by',
    label: 'Survived By',
    contentPath: 'page1.section2.survivedBy',
    type: 'text',
    category: 'orderOfService',
    defaultPosition: { x: 50, y: 400, width: 280, height: 60 },
    defaultStyles: {
      fontSize: '14px',
      textAlign: 'left',
      color: '#4B5563',
    },
    placeholder: 'Survived by: [Names]',
    description: 'List of surviving family members',
  },
  {
    id: 'preceded-by',
    label: 'Preceded By',
    contentPath: 'page1.section2.precededBy',
    type: 'text',
    category: 'orderOfService',
    defaultPosition: { x: 50, y: 470, width: 280, height: 60 },
    defaultStyles: {
      fontSize: '14px',
      textAlign: 'left',
      color: '#4B5563',
    },
    placeholder: 'Preceded by: [Names]',
    description: 'List of predeceased family members',
  },
  {
    id: 'acknowledgement',
    label: 'Acknowledgement',
    contentPath: 'page1.section2.acknowledgement',
    type: 'text',
    category: 'orderOfService',
    defaultPosition: { x: 50, y: 540, width: 280, height: 80 },
    defaultStyles: {
      fontSize: '12px',
      textAlign: 'left',
      color: '#6B7280',
      fontStyle: 'italic',
    },
    placeholder: '[Acknowledgement message]',
    description: 'Acknowledgement text',
  },

  // Obituary
  {
    id: 'obituary-heading',
    label: 'Obituary Heading',
    contentPath: 'page2.section1.heading',
    type: 'text',
    category: 'obituary',
    defaultPosition: { x: 50, y: 50, width: 280, height: 40 },
    defaultStyles: {
      fontSize: '24px',
      fontWeight: 'bold',
      textAlign: 'center',
      color: '#1F2937',
    },
    placeholder: 'Obituary',
    description: 'Obituary section heading',
  },
  {
    id: 'obituary-description',
    label: 'Obituary Text',
    contentPath: 'page2.section1.description',
    type: 'text',
    category: 'obituary',
    defaultPosition: { x: 50, y: 100, width: 280, height: 600 },
    defaultStyles: {
      fontSize: '14px',
      textAlign: 'justify',
      color: '#1F2937',
      lineHeight: '1.6',
      padding: '10px',
    },
    placeholder: '[Enter obituary text here...]',
    description: 'Main obituary content',
  },
  {
    id: 'obituary-image-1',
    label: 'Obituary Image 1',
    contentPath: 'page2.section1.bgImg1',
    type: 'image',
    category: 'obituary',
    defaultPosition: { x: 50, y: 50, width: 130, height: 150 },
    defaultStyles: {
      borderRadius: '8px',
    },
    description: 'First obituary photo',
  },
  {
    id: 'obituary-image-2',
    label: 'Obituary Image 2',
    contentPath: 'page2.section1.bgImg2',
    type: 'image',
    category: 'obituary',
    defaultPosition: { x: 200, y: 50, width: 130, height: 150 },
    defaultStyles: {
      borderRadius: '8px',
    },
    description: 'Second obituary photo',
  },

  // Family Acknowledgments
  {
    id: 'acknowledgments-heading',
    label: 'Acknowledgments Heading',
    contentPath: 'page2.section2.heading',
    type: 'text',
    category: 'acknowledgments',
    defaultPosition: { x: 50, y: 50, width: 280, height: 40 },
    defaultStyles: {
      fontSize: '24px',
      fontWeight: 'bold',
      textAlign: 'center',
      color: '#1F2937',
    },
    placeholder: 'Acknowledgments',
    description: 'Acknowledgments section heading',
  },
  {
    id: 'acknowledgments-description',
    label: 'Acknowledgments Text',
    contentPath: 'page2.section2.description',
    type: 'text',
    category: 'acknowledgments',
    defaultPosition: { x: 50, y: 100, width: 280, height: 600 },
    defaultStyles: {
      fontSize: '14px',
      textAlign: 'left',
      color: '#1F2937',
      lineHeight: '1.6',
      padding: '10px',
    },
    placeholder: '[Acknowledgments message]',
    description: 'Acknowledgments content',
  },
  {
    id: 'acknowledgments-image',
    label: 'Acknowledgments Image',
    contentPath: 'page2.section2.bgImg',
    type: 'image',
    category: 'acknowledgments',
    defaultPosition: { x: 50, y: 50, width: 200, height: 250 },
    defaultStyles: {
      borderRadius: '8px',
    },
    description: 'Acknowledgments photo',
  },

  // Poem/Scripture
  {
    id: 'poem-title',
    label: 'Poem/Scripture Title',
    contentPath: 'page2.section3.title',
    type: 'text',
    category: 'poem',
    defaultPosition: { x: 50, y: 50, width: 280, height: 40 },
    defaultStyles: {
      fontSize: '20px',
      fontWeight: 'bold',
      textAlign: 'center',
      color: '#1F2937',
    },
    placeholder: '[Poem Title]',
    description: 'Title of poem or scripture',
  },
  {
    id: 'poem-content',
    label: 'Poem/Scripture Content',
    contentPath: 'page2.section3.content',
    type: 'text',
    category: 'poem',
    defaultPosition: { x: 50, y: 100, width: 280, height: 600 },
    defaultStyles: {
      fontSize: '14px',
      textAlign: 'center',
      color: '#4B5563',
      lineHeight: '1.8',
      fontStyle: 'italic',
      padding: '10px',
    },
    placeholder: '[Poem or scripture text]',
    description: 'Poem or scripture content',
  },
  {
    id: 'poem-author',
    label: 'Poem/Scripture Author',
    contentPath: 'page2.section3.author',
    type: 'text',
    category: 'poem',
    defaultPosition: { x: 50, y: 710, width: 280, height: 30 },
    defaultStyles: {
      fontSize: '12px',
      textAlign: 'right',
      color: '#9CA3AF',
      fontStyle: 'italic',
    },
    placeholder: '— [Author Name]',
    description: 'Author of poem or scripture',
  },

  // Interment
  {
    id: 'interment-title',
    label: 'Interment Title',
    contentPath: 'page1.section1.intermentTitle',
    type: 'text',
    category: 'interment',
    defaultPosition: { x: 50, y: 50, width: 280, height: 40 },
    defaultStyles: {
      fontSize: '24px',
      fontWeight: 'bold',
      textAlign: 'center',
      color: '#1F2937',
    },
    placeholder: 'Final Resting Place',
    description: 'Interment section title',
  },
  {
    id: 'interment-location',
    label: 'Interment Location',
    contentPath: 'page1.section1.intermentLocationName',
    type: 'text',
    category: 'interment',
    defaultPosition: { x: 50, y: 100, width: 280, height: 30 },
    defaultStyles: {
      fontSize: '16px',
      fontWeight: '600',
      textAlign: 'left',
      color: '#1F2937',
    },
    placeholder: '[Location Name]',
    description: 'Interment location name',
  },
  {
    id: 'interment-address',
    label: 'Interment Address',
    contentPath: 'page1.section1.intermentAddress',
    type: 'text',
    category: 'interment',
    defaultPosition: { x: 50, y: 140, width: 280, height: 60 },
    defaultStyles: {
      fontSize: '14px',
      textAlign: 'left',
      color: '#4B5563',
    },
    placeholder: '[Full Address]',
    description: 'Interment address',
  },
  {
    id: 'reception-details',
    label: 'Reception Details',
    contentPath: 'page1.section1.receptionDetails',
    type: 'text',
    category: 'interment',
    defaultPosition: { x: 50, y: 300, width: 280, height: 100 },
    defaultStyles: {
      fontSize: '14px',
      textAlign: 'left',
      color: '#4B5563',
      backgroundColor: 'rgba(255,255,255,0.1)',
      padding: '12px',
      borderRadius: '8px',
      border: '1px solid rgba(0,0,0,0.1)',
    },
    placeholder: 'Reception: [Details]',
    description: 'Reception information',
  },
  {
    id: 'final-message',
    label: 'Final Message',
    contentPath: 'page1.section1.finalMessage',
    type: 'text',
    category: 'interment',
    defaultPosition: { x: 50, y: 500, width: 280, height: 200 },
    defaultStyles: {
      fontSize: '14px',
      textAlign: 'center',
      color: '#4B5563',
      fontStyle: 'italic',
      lineHeight: '1.8',
      padding: '10px',
    },
    placeholder: '[Final message or quote]',
    description: 'Final message or quote',
  },
];

/**
 * Get predefined fields by category
 */
export const getFieldsByCategory = (category: PredefinedField['category']): PredefinedField[] => {
  return PREDEFINED_FIELDS.filter(field => field.category === category);
};

/**
 * Get predefined field by content path
 */
export const getFieldByContentPath = (contentPath: string): PredefinedField | undefined => {
  return PREDEFINED_FIELDS.find(field => field.contentPath === contentPath);
};

/**
 * Get all available content paths
 */
export const getAllContentPaths = (): string[] => {
  return PREDEFINED_FIELDS.map(field => field.contentPath);
};

