export type DeathNoticeElementType = 'text' | 'image' | 'graphic';

export type DeathNoticeRole = 'name' | 'dates' | 'location' | 'heading' | 'body';

export interface DeathNoticeElement {
  id: string;
  type: DeathNoticeElementType;
  role?: DeathNoticeRole;

  x: number;
  y: number;
  width?: number;
  height?: number;
  rotation?: number;

  // Text properties
  text?: string;
  fontSize?: number;
  fontFamily?: string;
  fontStyle?: string; // e.g., 'bold', 'italic', 'bold italic'
  fill?: string;
  align?: 'left' | 'center' | 'right';

  // Image/Graphic properties
  src?: string;
}

export interface DeathNoticeBackground {
  type: 'solid' | 'gradient';
  color?: string;
  gradient?: [string, string]; // [start, end]
}

export interface DeathNoticeTemplate {
  id: string;
  name: string;
  background: DeathNoticeBackground;
  elements: DeathNoticeElement[];
}

export interface DeathNoticeState {
  elements: DeathNoticeElement[];
  background: DeathNoticeBackground;
  templateId?: string;
}

export const CANVAS_WIDTH = 500;
export const CANVAS_HEIGHT = 700;
export const ASPECT_RATIO = 5 / 7;
