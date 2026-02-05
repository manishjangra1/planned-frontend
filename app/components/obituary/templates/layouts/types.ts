/**
 * Layout Types and Interfaces
 * Defines the structure for template-specific layouts
 */

import { TrifoldTemplateConfig } from '../trifoldTemplates';

export type FieldArrangement = 'centered' | 'grid' | 'asymmetric' | 'minimal' | 'traditional' | 'decorative';

export interface FieldPosition {
  top?: string;
  left?: string;
  right?: string;
  bottom?: string;
  width?: string;
  height?: string;
  gridColumn?: string;
  gridRow?: string;
  opacity?: string;
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  borderRadius?: string;
  fontWeight?: string;
  fontStyle?: 'normal' | 'italic';
  borderLeft?: string;
  borderRight?: string;
  borderTop?: string;
  borderBottom?: string;
  border?: string;
  padding?: string;
  paddingLeft?: string;
  paddingRight?: string;
  paddingTop?: string;
  paddingBottom?: string;
  zIndex?: string;
  justifySelf?: 'start' | 'end' | 'center' | 'stretch';
  fontSize?: string;
  transform?: string;
  letterSpacing?: string;
  lineHeight?: string;
}

export interface SpacingConfig {
  padding: string;
  margin: string;
  gap?: string;
  sectionGap?: string;
}

export interface VisualHierarchy {
  primaryFields: string[];
  secondaryFields: string[];
  decorativeElements?: string[];
}

export interface SectionLayoutConfig {
  fieldArrangement: FieldArrangement;
  fieldPositions?: { [fieldName: string]: FieldPosition };
  visualHierarchy: VisualHierarchy;
  spacing: SpacingConfig;
  borderStyle?: 'none' | 'solid' | 'ornate' | 'decorative';
  alignment?: 'left' | 'center' | 'right' | 'justify';
}

export interface LayoutStructure {
  page1: {
    section1: SectionLayoutConfig; // Back Cover
    section2: SectionLayoutConfig; // Order of Service
    section3: SectionLayoutConfig; // Front Cover
  };
  page2: {
    section1: SectionLayoutConfig; // Obituary / Life Story
    section2: SectionLayoutConfig; // Family Acknowledgments
    section3: SectionLayoutConfig; // Poem / Scripture
  };
}

/** Frame shape for template images only (not graphics) */
export type ImageFrameType = 'square' | 'rectangle' | 'oval' | 'circle';

export interface TrifoldLayoutProps {
  content: any; // TrifoldContent
  config: TrifoldTemplateConfig;
  memorialUrl: string;
  showPage?: 'outside' | 'inside' | 'both';
  backgroundColor?: string; // Optional background color override
  /** Frame shape for images only (not graphics) */
  imageFrame?: ImageFrameType;
  formatting?: {
    [fieldPath: string]: {
      fontFamily?: string;
      fontSize?: string;
      fontColor?: string;
      lineHeight?: string;
      letterSpacing?: string;
    };
  };
}



