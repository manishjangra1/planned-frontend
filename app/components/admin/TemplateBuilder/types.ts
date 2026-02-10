/**
 * Template Builder Types
 * Defines the structure for custom template creation
 */

import { TrifoldTemplateConfig, TrifoldTemplateCategory } from '@/app/components/obituary/templates/trifoldTemplates';

export interface TemplateElement {
    id: string;
    type: 'text' | 'image' | 'shape' | 'divider' | 'graphic';
    label: string;
    position: {
        x: number;
        y: number;
        width: number;
        height: number;
    };
    styles: {
        fontSize?: string;
        fontFamily?: string;
        fontWeight?: string;
        fontStyle?: string;
        letterSpacing?: string;
        lineHeight?: string;
        color?: string;
        backgroundColor?: string;
        borderRadius?: string;
        border?: string;
        padding?: string;
        textAlign?: 'left' | 'center' | 'right' | 'justify';
        // Shape specific styles
        opacity?: number;
        boxShadow?: string;
        clipPath?: string;
        transform?: string;
        maskImage?: string;
        WebkitMaskImage?: string;
        maskSize?: string;
        WebkitMaskSize?: string;
        maskRepeat?: string;
        WebkitMaskRepeat?: string;
        maskPosition?: string;
        WebkitMaskPosition?: string;
    };
    content?: string;
    locked?: boolean;
    contentPath?: string; // The trifold content path this element binds to
    fieldType?: string; // The type of predefined field (for reference)
}

export interface PanelConfig {
    id: string;
    name: string;
    elements: TemplateElement[];
    styles?: {
        backgroundColor?: string;
        background?: string;
        border?: string;
        padding?: string;
    };
}

export interface CustomTemplateData {
    id?: string;
    _id?: string; // MongoDB ObjectId
    name: string;
    description: string;
    category: TrifoldTemplateCategory;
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
    panels: {
        backCover: PanelConfig;
        orderOfService: PanelConfig;
        frontCover: PanelConfig;
        obituary: PanelConfig;
        familyAcknowledgments: PanelConfig;
        poemScripture: PanelConfig;
    };
    previewImage?: string;
    createdAt?: string;
    updatedAt?: string;
    isActive?: boolean;
    isTemporary?: boolean;
    sortOrder?: number; // Order for drag and drop sorting
}

export interface TemplateBuilderState {
    template: CustomTemplateData;
    activePanel: keyof CustomTemplateData['panels'];
    selectedElement: string | null;
    zoom: number;
    showGrid: boolean;
    showRulers: boolean;
    history: CustomTemplateData[];
    historyIndex: number;
    editorMode: 'builder' | 'editor'; // Builder mode (element-based) or Editor mode (trifold view)
    sampleContent?: any; // Sample content for preview in editor mode
}
