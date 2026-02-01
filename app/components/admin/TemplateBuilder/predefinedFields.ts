/**
 * Predefined Fields for Trifold Templates
 * Comprehensive list of all trifold content fields with default configurations
 */

import { TemplateElement } from './types';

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

