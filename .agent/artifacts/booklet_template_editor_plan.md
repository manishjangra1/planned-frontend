# Booklet Template Editor Implementation Plan

## Overview
Transform the booklet obituary page from a form-based editor to a template-based visual editor with A4/A5 sheet support, manual element management, and custom features similar to the trifold editor.

## Current State
- Form-based editor with sections (Cover, Content Pages, Back Page)
- Preview mode using BookletView component
- Add/remove pages functionality
- Image upload support
- QR code generation

## Target State
- Template-based visual editor (like trifold)
- Direct on-template editing
- A4 and A5 sheet size toggle
- Manual element management (add, delete, drag, resize)
- Graphic image insertion
- Custom features similar to trifold
- Preserve existing "Add Page" functionality

---

## Implementation Steps

### Phase 1: Core Template Components

#### 1.1 Create EditableBookletTemplate Component
**File**: `app/components/obituary/templates/booklet/EditableBookletTemplate.tsx`

**Features**:
- A4/A5 sheet size support with toggle
- Page-based layout (cover, content pages, back)
- Editable elements (text, images, graphics)
- Drag and drop support
- Element resizing
- Layer management (z-index)
- Grid/snap support for alignment

**Data Structure**:
```typescript
interface BookletElement {
  id: string;
  type: 'text' | 'image' | 'graphic' | 'qrcode';
  content: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  style: {
    fontSize?: number;
    fontFamily?: string;
    fontWeight?: string;
    color?: string;
    textAlign?: string;
    backgroundColor?: string;
    border?: string;
    borderRadius?: string;
    padding?: string;
  };
  pageIndex: number; // Which page this element belongs to
  zIndex: number;
}

interface BookletPage {
  id: string;
  type: 'cover' | 'content' | 'back';
  elements: BookletElement[];
  backgroundColor?: string;
  backgroundImage?: string;
}

interface BookletTemplateData {
  pages: BookletPage[];
  pageSize: 'A4' | 'A5';
  showPageNumbers: boolean;
  qrCodeUrl?: string;
  publicSlug?: string;
  type?: string;
}
```

#### 1.2 Create BookletFloatingToolbar Component
**File**: `app/components/obituary/templates/booklet/BookletFloatingToolbar.tsx`

**Features**:
- Text formatting (bold, italic, underline, font size, color)
- Element alignment tools
- Add element buttons (text, image, graphic)
- Delete element
- Duplicate element
- Layer controls (bring forward, send backward)
- Page size toggle (A4/A5)
- Add/Remove page buttons
- Zoom controls

#### 1.3 Create BookletElementEditor Component
**File**: `app/components/obituary/templates/booklet/BookletElementEditor.tsx`

**Features**:
- Individual element editing
- Drag handles
- Resize handles
- Click to edit text
- Image upload/URL input
- Delete button
- Duplicate button
- Style controls

---

### Phase 2: Page Size Support

#### 2.1 A4 and A5 Dimensions
```typescript
const PAGE_SIZES = {
  A4: {
    width: 210, // mm
    height: 297, // mm
    pixelWidth: 794, // at 96 DPI
    pixelHeight: 1123
  },
  A5: {
    width: 148, // mm
    height: 210, // mm
    pixelWidth: 559, // at 96 DPI
    pixelHeight: 794
  }
};
```

#### 2.2 Responsive Scaling
- Scale pages to fit viewport
- Maintain aspect ratio
- Zoom in/out functionality
- Print-ready dimensions

---

### Phase 3: Element Management

#### 3.1 Add Elements
- Text boxes (headings, paragraphs, labels)
- Images (upload or URL)
- Graphics (decorative elements, dividers, borders)
- QR codes (auto-generated)
- Predefined sections (like trifold)

#### 3.2 Delete Elements
- Click delete button on element
- Keyboard delete key
- Confirmation for important elements

#### 3.3 Drag and Drop
- Drag elements within page
- Snap to grid
- Visual guides for alignment
- Prevent dragging outside page bounds

#### 3.4 Resize Elements
- Corner and edge handles
- Maintain aspect ratio (optional)
- Min/max size constraints
- Visual feedback during resize

---

### Phase 4: Graphics Library

#### 4.1 Graphic Categories
- Borders and frames
- Dividers and lines
- Decorative elements (flowers, crosses, doves)
- Backgrounds and patterns
- Icons and symbols

#### 4.2 Graphics Sidebar
**File**: `app/components/obituary/templates/booklet/GraphicsLibrary.tsx`

**Features**:
- Category tabs
- Search/filter
- Preview thumbnails
- Drag to add
- Click to add at center

#### 4.3 Custom Graphics Upload
- User can upload custom graphics
- SVG, PNG, JPG support
- Size optimization
- Storage in booklet data

---

### Phase 5: Page Management

#### 5.1 Add Page Functionality
- Add content page between existing pages
- Default template for new pages
- Copy from existing page
- Blank page option

#### 5.2 Remove Page
- Delete content pages (not cover/back)
- Confirmation dialog
- Update page numbers

#### 5.3 Reorder Pages
- Drag to reorder content pages
- Visual feedback
- Update page numbers automatically

#### 5.4 Page Templates
- Predefined layouts for common sections:
  - Biography page
  - Photo collage page
  - Service information page
  - Family tree page
  - Memories/tributes page

---

### Phase 6: Integration with Existing Code

#### 6.1 Update page.tsx
- Replace form sections with template editor
- Keep save/load functionality
- Maintain backward compatibility with existing data
- Data migration for old booklets

#### 6.2 Data Transformation
```typescript
// Convert old form data to new template data
function migrateBookletData(oldData: BookletData): BookletTemplateData {
  // Transform section1 (cover) to cover page with elements
  // Transform section2 (content) to content pages with elements
  // Transform section3 (back) to back page with elements
}

// Convert template data to old format for backward compatibility
function convertToLegacyFormat(templateData: BookletTemplateData): BookletData {
  // For API compatibility if needed
}
```

#### 6.3 Preview and Export
- Update BookletView to render template data
- PDF export with proper page sizes
- Print-ready output
- Share/publish functionality

---

### Phase 7: Advanced Features

#### 7.1 Custom Trifold-like Features
- Predefined sections library
- Section templates
- Master info sheet integration
- Style presets

#### 7.2 Collaboration Features
- Element locking
- Comments on elements
- Version history
- Undo/redo

#### 7.3 Accessibility
- Alt text for images
- Proper heading hierarchy
- Color contrast checking
- Screen reader support

---

## File Structure

```
app/
├── (dashboard)/
│   └── obituary/
│       └── booklet/
│           ├── page.tsx (updated - main editor page)
│           └── BookletView.tsx (updated - preview/export)
│
└── components/
    └── obituary/
        └── templates/
            └── booklet/
                ├── EditableBookletTemplate.tsx (new)
                ├── BookletFloatingToolbar.tsx (new)
                ├── BookletElementEditor.tsx (new)
                ├── GraphicsLibrary.tsx (new)
                ├── PageSizeToggle.tsx (new)
                ├── PageManager.tsx (new)
                └── predefined/
                    ├── CoverTemplates.tsx (new)
                    ├── ContentTemplates.tsx (new)
                    └── BackTemplates.tsx (new)
```

---

## UI/UX Considerations

### Layout
```
┌─────────────────────────────────────────────────────────┐
│ Header: Booklet Editor | [A4/A5 Toggle] [Save] [Preview]│
├──────────┬──────────────────────────────────┬───────────┤
│          │                                  │           │
│ Sidebar  │        Canvas Area               │ Properties│
│          │                                  │           │
│ - Pages  │   ┌────────────────────┐        │ Element   │
│ - Elements│   │                    │        │ Settings  │
│ - Graphics│   │    Current Page    │        │           │
│ - Templates│  │                    │        │ - Position│
│          │   │                    │        │ - Size    │
│ [Add Page]│  └────────────────────┘        │ - Style   │
│          │                                  │           │
└──────────┴──────────────────────────────────┴───────────┘
│ Floating Toolbar: [B] [I] [U] [Font] [Color] [Align]...│
└─────────────────────────────────────────────────────────┘
```

### Interactions
1. **Click** element to select
2. **Double-click** text to edit
3. **Drag** to move
4. **Drag handles** to resize
5. **Right-click** for context menu
6. **Ctrl+C/V** to copy/paste
7. **Delete** key to remove
8. **Ctrl+Z/Y** for undo/redo

---

## Testing Checklist

- [ ] A4 page size renders correctly
- [ ] A5 page size renders correctly
- [ ] Toggle between A4 and A5 works
- [ ] Add text element
- [ ] Add image element
- [ ] Add graphic element
- [ ] Delete element
- [ ] Drag element within page
- [ ] Resize element
- [ ] Add new page
- [ ] Remove page
- [ ] Reorder pages
- [ ] Save booklet
- [ ] Load existing booklet
- [ ] Migrate old booklet data
- [ ] Export to PDF (A4)
- [ ] Export to PDF (A5)
- [ ] Print preview
- [ ] Mobile responsiveness
- [ ] Undo/redo functionality
- [ ] Copy/paste elements
- [ ] QR code generation
- [ ] Image upload
- [ ] Graphics library
- [ ] Predefined templates

---

## Migration Strategy

### Backward Compatibility
1. Detect old format data on load
2. Auto-migrate to new template format
3. Save in new format
4. Keep old format as backup (optional)

### User Communication
1. Show migration notice on first load
2. Highlight new features
3. Provide tutorial/guide
4. Offer to restore from backup if needed

---

## Performance Considerations

1. **Lazy loading** for graphics library
2. **Virtualization** for many pages
3. **Debounced** auto-save
4. **Optimized** image rendering
5. **Efficient** drag/resize calculations
6. **Memoized** components where appropriate

---

## Next Steps

1. Review and approve this plan
2. Create EditableBookletTemplate component
3. Create BookletFloatingToolbar component
4. Implement A4/A5 page size support
5. Add element management (add, delete, drag, resize)
6. Create graphics library
7. Integrate with existing page.tsx
8. Test and refine
9. Deploy

---

## Estimated Timeline

- **Phase 1**: 2-3 days (Core components)
- **Phase 2**: 1 day (Page sizes)
- **Phase 3**: 2 days (Element management)
- **Phase 4**: 2 days (Graphics library)
- **Phase 5**: 1-2 days (Page management)
- **Phase 6**: 2 days (Integration)
- **Phase 7**: 2-3 days (Advanced features)

**Total**: ~12-15 days

---

## Questions to Clarify

1. Should we maintain the old form view as an option, or completely replace it?
2. What graphics should be included in the initial library?
3. Should pages be limited to a maximum number?
4. Do you want real-time collaboration features?
5. Should we support landscape orientation for A4/A5?
6. Do you want templates for different memorial styles (religious, secular, military, etc.)?
