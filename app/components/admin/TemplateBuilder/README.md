# Template Builder System - Implementation Guide

## Overview
A comprehensive template editor for creating custom trifold obituary templates with full WYSIWYG capabilities.

## Features Implemented

### 1. **State Management** (`TemplateBuilderContext.tsx`)
- **React Context + useReducer** for centralized state management
- **Undo/Redo functionality** with history tracking
- **Auto-save capability** (ready for API integration)
- **Type-safe actions** for all template modifications

### 2. **Core Panels**

#### General Settings Panel
- Template name and description
- Category selection (Design/Graphics)
- Active/Draft status toggle
- Validation for required fields

#### Color Settings Panel
- **5 Color Scheme Properties**:
  - Primary (headings)
  - Secondary (subheadings)
  - Accent (decorative elements)
  - Background (page background)
  - Text (body content)
- Live color preview
- Color picker + hex input
- Reset to defaults option

#### Font Settings Panel
- **10+ Google Fonts** included
- Separate heading and body font selection
- Live typography preview
- **Pre-configured font pairings**:
  - Classic Elegance
  - Refined Serif
  - Modern Clean
  - Elegant Script

#### Elements Panel
- **4 Element Types**:
  1. **Text Field** - Editable text areas
  2. **Image Placeholder** - Photo containers
  3. **Shape** - Decorative boxes
  4. **Divider** - Separator lines
- One-click element addition
- Current panel elements list
- Element count display

#### Properties Panel
- **Position & Size Controls**:
  - X/Y coordinates
  - Width/Height dimensions
  - Numeric inputs with live updates
- **Text Properties** (for text elements):
  - Content editing
  - Font family selection
  - Font size and weight
  - Text alignment (left/center/right)
- **Color Controls**:
  - Text color (for text elements)
  - Background color (for shapes/dividers)
  - Color picker + hex input
- **Border & Spacing**:
  - Border radius
  - Padding
- **Element Actions**:
  - Duplicate
  - Lock/Unlock
  - Delete (with confirmation)

#### Canvas Panel
- **Visual Editor**:
  - 3-panel trifold layout
  - Active panel highlighting
  - Grid overlay (toggleable)
  - Zoom controls (25% - 200%)
- **Element Rendering**:
  - Live preview of all elements
  - Selection handles
  - Hover labels
  - Drag indicators (ready for drag-and-drop)
- **Empty State**:
  - Helpful prompts when no elements exist

### 3. **Top Toolbar**
- **Navigation**:
  - Back button
  - Template name display
  - Status indicator
- **Actions**:
  - Undo/Redo (with disabled states)
  - Export to JSON
  - Preview (ready for implementation)
  - Save template
- **Visual Feedback**:
  - Toast notifications for all actions
  - Disabled states for unavailable actions

### 4. **Bottom Controls**
- **Zoom Controls**:
  - Zoom in/out (25% increments)
  - Current zoom percentage
  - Reset to 100%
- **View Options**:
  - Toggle grid overlay
  - Maximize view
- **Panel Switcher**:
  - Quick switch between Back/Service/Front panels
  - Active panel highlighting

## Data Structure

### Template Schema
```typescript
{
  name: string;
  description: string;
  category: 'design' | 'graphics';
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
  isActive: boolean;
}
```

### Element Schema
```typescript
{
  id: string;
  type: 'text' | 'image' | 'shape' | 'divider';
  label: string;
  position: { x, y, width, height };
  styles: {
    fontSize, fontFamily, fontWeight,
    color, backgroundColor,
    borderRadius, border, padding,
    textAlign
  };
  content?: string;
  locked?: boolean;
}
```

## User Workflow

1. **Create New Template**
   - Navigate to `/manage-templates`
   - Click "Create New Template"
   - Enter template details in General Settings

2. **Design Template**
   - Select Colors tab → Configure color scheme
   - Select Fonts tab → Choose typography
   - Select Elements tab → Add elements to panels

3. **Customize Elements**
   - Click element on canvas to select
   - Edit properties in right panel
   - Adjust position, size, colors, text

4. **Save & Export**
   - Click "Save Template" to persist
   - Click "Export" to download JSON
   - Toggle "Active" to make available to users

## Integration Points

### API Endpoints (Ready for Implementation)
- `POST /api/admin/templates` - Create template
- `PUT /api/admin/templates/:id` - Update template
- `GET /api/admin/templates/:id` - Load template
- `DELETE /api/admin/templates/:id` - Delete template

### User-Facing Integration
Templates created here will automatically appear in:
- `/obituary/trifold/select-template` (user template selection)
- Template list will include custom templates alongside predefined ones

## Next Steps for Enhancement

1. **Drag & Drop**
   - Implement element dragging on canvas
   - Snap-to-grid functionality
   - Resize handles

2. **Advanced Features**
   - Layer ordering (bring to front/send to back)
   - Element grouping
   - Copy/paste between panels
   - Template duplication

3. **Preview Mode**
   - Full-screen preview
   - Print preview
   - Mobile preview

4. **Asset Management**
   - Upload custom graphics
   - Pattern library
   - Border/frame presets

## File Structure
```
app/components/admin/TemplateBuilder/
├── TemplateBuilder.tsx          # Main component
├── TemplateBuilderContext.tsx   # State management
├── types.ts                      # TypeScript definitions
└── panels/
    ├── GeneralSettingsPanel.tsx
    ├── ColorSettingsPanel.tsx
    ├── FontSettingsPanel.tsx
    ├── ElementsPanel.tsx
    ├── PropertiesPanel.tsx
    └── CanvasPanel.tsx
```

## Usage Example

```tsx
import TemplateBuilder from '@/app/components/admin/TemplateBuilder/TemplateBuilder';

// In your page component
export default function CreateTemplatePage() {
  return <TemplateBuilder />;
}
```

The TemplateBuilder is fully self-contained with its own context provider and doesn't require external state management.
