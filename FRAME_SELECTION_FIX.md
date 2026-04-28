# Frame Selection Bug Fix - Per-Template Storage

## Problem Summary
Frame selection in custom templates was shared globally across all templates instead of being template-specific. When switching between custom templates, the frame selection from the previous template would persist.

## Root Cause
The `imageFrame` state was stored as a single global variable in the component state, shared across all template selections:
```typescript
// OLD - BROKEN
const [imageFrame, setImageFrame] = useState<ImageFrameType>('rectangle');
```

When users switched templates via `previewTemplate`, the same `imageFrame` value persisted instead of being template-specific.

## Solution Implemented
Converted frame storage from a single global variable to a per-template map stored in `trifoldData`:

### 1. Data Structure Update
Added `imageFrames` field to `TrifoldData` interface:
```typescript
interface TrifoldData {
  // ... other fields
  imageFrames?: {
    [templateId: string]: 'square' | 'rectangle' | 'oval' | 'circle'
  }
}
```

### 2. State Management Changes
Replaced global frame state with computed per-template state:
```typescript
// NEW - FIXED
const imageFrame: ImageFrameType = useMemo(() => {
    return trifoldData.imageFrames?.[previewTemplate] || 'square';
}, [previewTemplate, trifoldData.imageFrames]);

const setImageFrame = useCallback((frame: ImageFrameType) => {
    setTrifoldData(prev => ({
        ...prev,
        imageFrames: {
            ...prev.imageFrames,
            [previewTemplate]: frame,
        },
    }));
}, [previewTemplate]);
```

### 3. Key Behaviors
- **Per-Template Storage**: Each template ID now has its own frame selection stored in `imageFrames` map
- **Default Value**: Frame defaults to 'square' when no saved value exists for that template
- **Automatic Persistence**: When `trifoldData` is saved to the API, `imageFrames` is included automatically
- **Template Switch**: Changing `previewTemplate` triggers `imageFrame` recomputation via useMemo dependency
- **Data Loading**: When loading obituary data, `imageFrames` is automatically loaded with other data

## Files Modified
1. [app/(dashboard)/obituary/trifold/page.tsx](app/(dashboard)/obituary/trifold/page.tsx)
   - Updated TrifoldData interface
   - Replaced global imageFrame state with computed useMemo
   - Updated setImageFrame callback to store per template
   - Initialize imageFrames in initial trifoldData
   - Updated data loading to preserve imageFrames

2. [app/(dashboard)/obituary/trifold/edit/page.tsx](app/(dashboard)/obituary/trifold/edit/page.tsx)
   - Applied identical changes for consistency
   - Removed old frame loading logic that referenced singular imageFrame

## Testing Checklist
- [ ] Open trifold editor with multiple custom templates
- [ ] Select a frame in template A (e.g., 'oval')
- [ ] Switch to template B and select different frame (e.g., 'circle')
- [ ] Switch back to template A → verify 'oval' frame is still selected
- [ ] Switch back to template B → verify 'circle' frame is still selected
- [ ] Save obituary
- [ ] Close and reopen obituary
- [ ] Verify frame selections persisted correctly for each template
- [ ] Test with new custom template (should default to 'square')

## Implementation Details

### Why Computed Instead of State?
Using `useMemo` for the frame getter allows the frame value to be computed from `trifoldData`, ensuring it's always in sync with the actual data structure that gets persisted. This eliminates sync issues between state and persisted data.

### Why Callback Pattern?
The `useCallback` setter ensures frame updates are integrated into the `trifoldData` mutation pattern used in both editors, maintaining consistency with how other template properties are modified.

### Backward Compatibility
- Old single-frame value (`trifoldData.imageFrame`) is ignored
- New multi-frame structure (`trifoldData.imageFrames`) takes precedence
- Fallback to 'square' ensures graceful handling of missing frame data

## Notes
- The Zustand store ([app/stores/obituary/trifoldStore.ts](app/stores/obituary/trifoldStore.ts)) was NOT modified as it's not used by the main editors
- The default frame was changed from 'rectangle' to 'square' as part of the requirements
- Frame rendering is handled by [FloatingToolbar.tsx](app/components/obituary/templates/FloatingToolbar.tsx) which already supports the `onImageFrameChange` callback pattern
