# Booklet Template Editor - Feature Documentation

## Overview
The Booklet Template Editor has been completely redesigned from a form-based editor to a powerful template-based visual editor with drag-and-drop functionality, manual element management, and professional design capabilities.

## 🎨 Key Features

### 1. **Template-Based Visual Editing**
- Direct on-canvas editing instead of forms
- WYSIWYG (What You See Is What You Get) interface
- Real-time preview of changes
- Professional layout tools

### 2. **A4 and A5 Page Size Support**
- Toggle between A4 (210 × 297 mm) and A5 (148 × 210 mm) formats
- Automatic scaling and responsive design
- Print-ready dimensions
- PDF export in selected size

### 3. **Element Management**
#### Add Elements
- **Text Boxes**: Regular paragraphs and content
- **Headings**: Large, bold titles
- **Images**: Photos and pictures
- **Graphics**: Decorative elements from library
- **QR Codes**: Auto-generated memorial links

#### Edit Elements
- **Drag & Drop**: Move elements anywhere on the page
- **Resize**: Drag handles to adjust size
- **Text Formatting**: Bold, italic, underline, font size, color
- **Alignment**: Left, center, right text alignment
- **Styling**: Background colors, borders, padding

#### Delete Elements
- Click delete button on selected element
- Keyboard delete key support
- Confirmation for important elements

### 4. **Graphics Library**
Extensive collection of decorative elements:
- **Borders & Frames**: Classic, double, rounded borders
- **Dividers**: Simple lines, double lines, decorative separators
- **Religious Symbols**: Crosses, ornate crosses
- **Decorative Elements**: Flowers, hearts, doves, stars
- **Corner Ornaments**: Flourishes and floral corners
- **Background Patterns**: Dots, lines, textures

### 5. **Page Management**
- **Add Pages**: Insert new content pages
- **Delete Pages**: Remove unwanted pages (except cover/back)
- **Duplicate Pages**: Copy existing pages with all elements
- **Reorder Pages**: Visual page sidebar with drag support
- **Page Types**: Cover, Content, and Back pages

### 6. **Advanced Features**
- **Floating Toolbar**: Context-sensitive formatting tools
- **Page Sidebar**: Visual page navigation and management
- **Zoom Controls**: Zoom in/out for precise editing
- **Layer Management**: Bring to front, send to back
- **Element Duplication**: Quick copy of elements
- **Auto-save**: Changes saved automatically

### 7. **Backward Compatibility**
- Automatic migration from old form-based format
- No data loss during migration
- Seamless transition for existing booklets
- One-time migration notice to users

## 📐 Page Sizes

### A4 Format
- **Dimensions**: 210 × 297 mm
- **Pixels**: 794 × 1123 px (at 96 DPI)
- **Best for**: Standard memorial booklets
- **Print**: Compatible with most printers

### A5 Format
- **Dimensions**: 148 × 210 mm
- **Pixels**: 559 × 794 px (at 96 DPI)
- **Best for**: Compact memorial booklets
- **Print**: Half the size of A4

## 🎯 How to Use

### Getting Started
1. Navigate to `/obituary/booklet`
2. The editor opens with a default template
3. Three pages created automatically: Cover, Content, Back

### Adding Elements
1. Click element type in floating toolbar (Text, Heading, Image, Graphic)
2. Element appears in center of current page
3. Drag to desired position
4. Resize using corner/edge handles

### Editing Elements
1. Click element to select
2. Formatting toolbar appears at bottom
3. For text: Use bold, italic, underline, font size, color
4. For images: Upload new image or paste URL
5. Double-click text to edit content inline

### Managing Pages
1. Use left sidebar to view all pages
2. Click page thumbnail to navigate
3. Click "Add Page" to insert new content page
4. Click "Duplicate" to copy a page
5. Click trash icon to delete (content pages only)

### Using Graphics
1. Click "Graphic" button in toolbar
2. Browse graphics library by category
3. Search for specific graphics
4. Click graphic to add to current page
5. Resize and position as needed

### Changing Page Size
1. Click A4 or A5 button in floating toolbar
2. All pages resize automatically
3. Elements maintain relative positions
4. Preview updates in real-time

### Saving & Exporting
1. Click "Save Changes" in header
2. Booklet saved to database
3. Click "Preview & Export" to view final result
4. Download PDF in selected page size

## 🔄 Data Migration

### Automatic Migration
When you open an old booklet:
1. System detects old format
2. Automatically converts to template format
3. Creates pages with positioned elements
4. Preserves all content and images
5. Shows migration success message

### Migration Mapping
- **Cover (Section 1)** → Cover Page with elements
  - Heading → Heading element
  - Tagline → Text element
  - Image → Image element
  - Name → Name element
  - Dates → Date element

- **Content (Section 2)** → Content Pages
  - Each item becomes a separate page
  - Label → Heading element
  - Image → Image element
  - Description → Text element

- **Back (Section 3)** → Back Page
  - Label → Heading element
  - Description → Text element
  - Service info → Text element
  - QR Code → QR Code element

## 🎨 Design Tips

### Layout Best Practices
1. **White Space**: Don't overcrowd pages
2. **Alignment**: Use consistent alignment
3. **Hierarchy**: Larger headings, smaller body text
4. **Balance**: Distribute elements evenly
5. **Contrast**: Ensure text is readable

### Element Positioning
1. **Grid Alignment**: Elements snap to invisible grid
2. **Margins**: Leave space around edges
3. **Grouping**: Related elements close together
4. **Flow**: Natural reading order (top to bottom)

### Color Schemes
1. **Consistency**: Use 2-3 main colors
2. **Contrast**: Dark text on light background
3. **Accent**: One accent color for highlights
4. **Professional**: Avoid bright, garish colors
5. **Memorial**: Subdued, respectful tones

### Typography
1. **Font Size**: 
   - Headings: 24-36px
   - Body: 14-18px
   - Captions: 10-12px
2. **Line Height**: 1.4-1.6 for readability
3. **Text Length**: Max 60-80 characters per line
4. **Alignment**: Left-align body text, center headings

## 🛠️ Technical Details

### Component Architecture
```
BookletObituaryPage (Main Editor)
├── PageManager (Left Sidebar)
│   ├── Page thumbnails
│   ├── Add/Delete/Duplicate
│   └── Page navigation
├── EditableBookletTemplate (Canvas)
│   ├── Page rendering
│   ├── Element rendering
│   ├── Drag & drop
│   ├── Resize handles
│   └── Zoom controls
├── BookletFloatingToolbar (Bottom Toolbar)
│   ├── Page size toggle
│   ├── Add element buttons
│   ├── Text formatting
│   ├── Color pickers
│   └── Image upload
└── GraphicsLibrary (Modal)
    ├── Category tabs
    ├── Search
    └── Graphics grid
```

### Data Structure
```typescript
BookletTemplateData {
  pages: BookletPage[]
  pageSize: 'A4' | 'A5'
  showPageNumbers: boolean
  qrCodeUrl?: string
  publicSlug?: string
  type?: string
}

BookletPage {
  id: string
  type: 'cover' | 'content' | 'back'
  elements: BookletElement[]
  backgroundColor?: string
  backgroundImage?: string
}

BookletElement {
  id: string
  type: 'text' | 'image' | 'graphic' | 'qrcode' | 'heading' | 'date' | 'name'
  content: string
  position: { x: number; y: number }
  size: { width: number; height: number }
  style: { /* CSS properties */ }
  pageIndex: number
  zIndex: number
  locked?: boolean
}
```

### File Structure
```
app/
├── (dashboard)/obituary/booklet/
│   ├── page.tsx                    # Main editor page
│   └── BookletView.tsx             # Preview/export component
├── components/obituary/templates/booklet/
│   ├── EditableBookletTemplate.tsx # Canvas editor
│   ├── BookletFloatingToolbar.tsx  # Formatting toolbar
│   ├── PageManager.tsx             # Page sidebar
│   └── GraphicsLibrary.tsx         # Graphics modal
└── utils/
    └── bookletMigration.ts         # Data migration
```

## 🚀 Future Enhancements

### Planned Features
1. **Predefined Templates**: Ready-made layouts
2. **Custom Fonts**: Google Fonts integration
3. **Advanced Graphics**: More decorative elements
4. **Collaboration**: Multi-user editing
5. **Version History**: Undo/redo system
6. **Element Locking**: Prevent accidental changes
7. **Grid & Guides**: Alignment helpers
8. **Copy/Paste**: Between pages and booklets
9. **Keyboard Shortcuts**: Power user features
10. **Mobile Editor**: Touch-optimized interface

### Enhancement Ideas
- Background images for pages
- Gradient backgrounds
- Text effects (shadows, outlines)
- Shape tools (rectangles, circles)
- Line drawing tool
- Photo filters and effects
- Template marketplace
- AI-powered layout suggestions

## 📝 Keyboard Shortcuts (Planned)

| Shortcut | Action |
|----------|--------|
| `Ctrl + S` | Save booklet |
| `Ctrl + Z` | Undo |
| `Ctrl + Y` | Redo |
| `Ctrl + C` | Copy element |
| `Ctrl + V` | Paste element |
| `Ctrl + D` | Duplicate element |
| `Delete` | Delete selected element |
| `Ctrl + B` | Toggle bold |
| `Ctrl + I` | Toggle italic |
| `Ctrl + U` | Toggle underline |
| `Ctrl + +` | Zoom in |
| `Ctrl + -` | Zoom out |
| `Ctrl + 0` | Reset zoom |
| `Arrow Keys` | Move element (1px) |
| `Shift + Arrow` | Move element (10px) |

## 🐛 Troubleshooting

### Common Issues

**Elements not dragging**
- Ensure element is selected (blue outline)
- Check if element is locked
- Try clicking element again

**Text not editable**
- Double-click text element
- Ensure element is selected
- Check if element is locked

**Images not uploading**
- Check file size (max 5MB)
- Ensure file is image format
- Try different image

**Pages not saving**
- Check internet connection
- Ensure logged in
- Try saving again

**PDF export fails**
- Check browser compatibility
- Disable ad blockers
- Try different browser

### Browser Compatibility
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ⚠️ IE 11 (not supported)

## 📞 Support

For issues or questions:
1. Check this documentation
2. Review implementation plan
3. Check browser console for errors
4. Contact development team

## 📄 License

© 2025 My Life, My Story - All Rights Reserved
