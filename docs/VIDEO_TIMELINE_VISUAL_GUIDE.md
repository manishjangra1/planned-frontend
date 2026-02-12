# Video Timeline Editor - Visual Guide

## Interface Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  Video Memorial Creator                          [Create][Preview]│
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Video Timeline                                                   │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  📹 My Memorial Video                                    │    │
│  │  Description: A beautiful tribute                        │    │
│  │  Duration: 30 sec                                        │    │
│  │                                                           │    │
│  │  [Change Media]  [Edit Video] ← Click this!             │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  ✏️ Edit Video: My Memorial Video                    [X]│    │
│  ├─────────────────────────────────────────────────────────┤    │
│  │                                                           │    │
│  │  ┌─────────────────────────────────────────────────┐    │    │
│  │  │                                                   │    │    │
│  │  │           [VIDEO PREVIEW AREA]                   │    │    │
│  │  │                                                   │    │    │
│  │  │  • Shows video with active graphics              │    │    │
│  │  │  • Shows active frame shape                      │    │    │
│  │  │  • Shows active background                       │    │    │
│  │  │                                                   │    │    │
│  │  │                          Time: 0:05 / 0:30        │    │    │
│  │  └─────────────────────────────────────────────────┘    │    │
│  │                                                           │    │
│  │  ┌─────────────────────────────────────────────────┐    │    │
│  │  │ ●━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │    │    │
│  │  │ 0:00                                        0:30 │    │    │
│  │  └─────────────────────────────────────────────────┘    │    │
│  │                                                           │    │
│  │  [◄◄]  [▶]  [►►]                          [🔊] ▬▬▬▬▬    │    │
│  │                                                           │    │
│  │  ┌─────────────────────────────────────────────────┐    │    │
│  │  │ [✨ Graphics] [🖼️ Frames] [🎨 Backgrounds]      │    │    │
│  │  ├─────────────────────────────────────────────────┤    │    │
│  │  │                                                   │    │    │
│  │  │  Add Graphics at 0:05                            │    │    │
│  │  │  ┌──┬──┬──┬──┬──┬──┬──┬──┐                      │    │    │
│  │  │  │✝️│👼│🕊️│🌸│❤️│🙏│📖│⭐│                      │    │    │
│  │  │  └──┴──┴──┴──┴──┴──┴──┴──┘                      │    │    │
│  │  │                                                   │    │    │
│  │  │  Graphics Timeline:                              │    │    │
│  │  │  ┌─────────────────────────────────────────┐    │    │    │
│  │  │  │ 🕊️ Dove    0:05 - 0:10           [🗑️]  │    │    │    │
│  │  │  │ ✝️ Cross   0:15 - 0:20           [🗑️]  │    │    │    │
│  │  │  └─────────────────────────────────────────┘    │    │    │
│  │  │                                                   │    │    │
│  │  └─────────────────────────────────────────────────┘    │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                               │
│  [Save Video]                                                 │
└───────────────────────────────────────────────────────────────┘
```

## Timeline Visualization

### How Elements Appear Over Time

```
Video Duration: 0:00 ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 0:30

Graphics:
         ┌─────┐                    ┌─────┐
    Dove │█████│                    │     │
         └─────┘                    └─────┘
         0:05  0:10                 

                  ┌─────┐
   Cross          │█████│
                  └─────┘
                  0:15  0:20

                                    ┌─────┐
   Angel                            │█████│
                                    └─────┘
                                    0:25  0:30

Frames:
┌───────────────┐         ┌──────────────┐
│ Rounded       │         │ Halo         │
└───────────────┘         └──────────────┘
0:00          0:15        0:20         0:30

Backgrounds:
                  ┌───────────────┐
                  │ Sky + Angels  │
                  └───────────────┘
                  0:10          0:25
```

### Real-Time Preview Example

**At 0:05 seconds:**
```
┌─────────────────────────┐
│                         │
│    🕊️ [Dove graphic]    │
│                         │
│   [Video playing]       │
│   with Rounded frame    │
│                         │
│                         │
└─────────────────────────┘
```

**At 0:15 seconds:**
```
┌─────────────────────────┐
│                         │
│    ✝️ [Cross graphic]   │
│                         │
│   [Video playing]       │
│   with Rounded frame    │
│   Sky background (30%)  │
│                         │
└─────────────────────────┘
```

**At 0:25 seconds:**
```
┌─────────────────────────┐
│                         │
│    👼 [Angel graphic]   │
│                         │
│   [Video playing]       │
│   with Halo frame       │
│   Sky background (30%)  │
│                         │
└─────────────────────────┘
```

## Workflow Diagram

```
┌─────────────┐
│ Upload Video│
└──────┬──────┘
       │
       v
┌─────────────────┐
│ Click Edit Video│
└──────┬──────────┘
       │
       v
┌──────────────────────────────┐
│ Timeline Editor Opens        │
│ (on main page, not modal)    │
└──────┬───────────────────────┘
       │
       v
┌──────────────────────────────┐
│ Scrub to Timestamp           │
│ (e.g., 0:05)                 │
└──────┬───────────────────────┘
       │
       v
┌──────────────────────────────┐
│ Click Graphics Panel         │
└──────┬───────────────────────┘
       │
       v
┌──────────────────────────────┐
│ Select Graphic (e.g., Dove)  │
└──────┬───────────────────────┘
       │
       v
┌──────────────────────────────┐
│ Graphic Added to Timeline    │
│ Shows: 0:05 - 0:10           │
└──────┬───────────────────────┘
       │
       v
┌──────────────────────────────┐
│ Repeat for More Elements     │
└──────┬───────────────────────┘
       │
       v
┌──────────────────────────────┐
│ Play Video to Preview        │
│ (elements appear/disappear)  │
└──────┬───────────────────────┘
       │
       v
┌──────────────────────────────┐
│ Close Editor (Auto-saves)    │
└──────┬───────────────────────┘
       │
       v
┌──────────────────────────────┐
│ Go to Preview Tab            │
│ See Final Video with Edits   │
└──────────────────────────────┘
```

## Button States

### Before Adding Video:
```
┌────────────────────────────┐
│ 📹 New video segment       │
│                            │
│ [Add Media]                │
└────────────────────────────┘
```

### After Adding Video:
```
┌────────────────────────────┐
│ 📹 My Memorial Video       │
│ Duration: 30 sec           │
│                            │
│ [Change Media] [Edit Video]│
└────────────────────────────┘
           ↑          ↑
        Blue      Purple
```

### Edit Video Button Clicked:
```
┌────────────────────────────┐
│ 📹 My Memorial Video       │
│ Duration: 30 sec           │
│                            │
│ [Change Media] [Edit Video]│
└────────────────────────────┘
           
           ↓ Opens below ↓

┌────────────────────────────┐
│ ✏️ Edit Video: ...     [X] │
├────────────────────────────┤
│                            │
│  [Video Preview]           │
│  [Timeline Controls]       │
│  [Graphics/Frames/BG]      │
│                            │
└────────────────────────────┘
```

## Mobile vs Desktop Layout

### Desktop (Wide Screen):
```
┌─────────────────────────────────────────┐
│  Segments List                          │
│  ┌─────────────────────────────────┐   │
│  │ Video 1  [Change] [Edit Video]  │   │
│  └─────────────────────────────────┘   │
│                                         │
│  Timeline Editor (Full Width)          │
│  ┌─────────────────────────────────┐   │
│  │ [Video Preview - Large]         │   │
│  │ [Controls]                      │   │
│  │ [Graphics] [Frames] [BG]        │   │
│  │ [Grid of Options - 10 columns]  │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

### Mobile (Narrow Screen):
```
┌──────────────────┐
│  Segments List   │
│  ┌────────────┐  │
│  │ Video 1    │  │
│  │ [Change]   │  │
│  │ [Edit]     │  │
│  └────────────┘  │
│                  │
│  Timeline Editor │
│  ┌────────────┐  │
│  │ [Video]    │  │
│  │ [Preview]  │  │
│  ├────────────┤  │
│  │ [Controls] │  │
│  ├────────────┤  │
│  │ [Graphics] │  │
│  │ [Frames]   │  │
│  │ [BG]       │  │
│  ├────────────┤  │
│  │ Grid 6 col │  │
│  └────────────┘  │
└──────────────────┘
```

This visual guide shows exactly how the timeline editor works and integrates seamlessly into the main page!
