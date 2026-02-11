# Video Editor Interface - User Guide

## Overview
The Video Editor Interface provides professional video editing capabilities for obituary videos, including:
- **Timeline Controls**: Play, pause, seek, and control video playback
- **Graphics & Stickers**: Add memorial graphics and decorative elements
- **Frame Shapes**: Apply various frame styles to videos
- **Background Screens**: Choose from memorial-themed backgrounds

## Features

### 1. Timeline Controls
- **Play/Pause**: Click the video or use the play button
- **Seek**: Drag the timeline slider to jump to any point
- **Skip**: Use skip buttons to jump forward/backward 10 seconds
- **Volume**: Adjust volume or mute audio

### 2. Graphics Panel
Add graphics and stickers to your video:
- Click the "Graphics" button in the toolbar
- Browse available graphics (religious symbols, nature, decorative elements)
- Click any graphic to add it to the video
- Click on added graphics to select and remove them

### 3. Frames Panel
Apply frame shapes to your video:
- **None**: No frame (default)
- **Rounded**: Soft rounded corners
- **Circle**: Circular frame
- **Vignette**: Soft fade at edges
- **Cross**: Christian cross shape
- **Halo**: Circular with glow effect

### 4. Background Screens
Choose memorial-themed backgrounds:
- **None**: No background (default)
- **Library/Office**: Scholarly, peaceful setting
- **Sky with Angels**: Heavenly atmosphere
- **Cross/Church**: Sacred, spiritual setting
- **Paradise**: Garden of peace

## How to Use

1. **Open the Video Editor**
   - Navigate to `/obituary/video`
   - Add a video segment
   - The editor will appear with your video

2. **Edit Your Video**
   - Use timeline controls to preview
   - Click toolbar buttons to open editing panels
   - Add graphics, frames, or backgrounds as desired

3. **Save Your Edits**
   - Click the "Save Edits" button
   - Your changes will be applied to the video segment

## Integration

The Video Editor Interface is integrated into the Video Obituary page and can be used when editing video segments. The component is located at:

```
app/components/obituary/VideoEditorInterface.tsx
```

## Technical Details

### Props
```typescript
interface VideoEditorProps {
  videoUrl: string;              // URL of the video to edit
  onSave?: (edits: VideoEdits) => void;  // Callback when edits are saved
  initialEdits?: VideoEdits;     // Initial state of edits
}
```

### Video Edits Structure
```typescript
interface VideoEdits {
  graphics: GraphicElement[];    // Array of graphics overlays
  frameShape?: string;           // Selected frame shape
  backgroundScreen?: string;     // Selected background
}
```

## Future Enhancements
- Drag and drop for graphics positioning
- Resize and rotate graphics
- Custom background upload
- Video filters (brightness, contrast, saturation)
- Text overlays
- Transition effects
