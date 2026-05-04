import React, { useEffect, useState } from 'react';
import { Stage, Layer, Rect, Image as KonvaImage } from 'react-konva';
import { DeathNoticeElement } from './DeathNoticeElement';
import { AlignmentGuides } from '../../shared/AlignmentGuides';
import { 
  DeathNoticeElement as ElementType, 
  DeathNoticeBackground, 
  CANVAS_WIDTH, 
  CANVAS_HEIGHT 
} from '@/app/types/deathNotice';

interface DeathNoticeCanvasProps {
  elements: ElementType[];
  background: DeathNoticeBackground;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onElementChange: (element: ElementType) => void;
  scale?: number;
}

const SNAP_THRESHOLD = 5;

export const DeathNoticeCanvas = React.forwardRef<any, DeathNoticeCanvasProps>(({
  elements,
  background,
  selectedId,
  onSelect,
  onElementChange,
  scale = 1,
}, ref) => {
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);
  const [guides, setGuides] = useState<{ vertical: number[], horizontal: number[] }>({ vertical: [], horizontal: [] });

  useEffect(() => {
    const img = new window.Image();
    img.src = '/img/logo1.png';
    img.onload = () => setLogoImg(img);
  }, []);

  const handleStageClick = (e: any) => {
    // If clicked on empty space (the background rect or the stage itself)
    const clickedOnEmpty = e.target === e.target.getStage() || e.target.name() === 'background';
    if (clickedOnEmpty) {
      onSelect(null);
    }
  };

  const getElementSnappingPoints = (el: ElementType) => {
    const width = el.width || 0;
    const height = el.height || 0;
    
    // Note: DeathNoticeElement uses offsetX/Y for centering in some cases
    // For images, x/y is the center. For text with align=center, x is center.
    let left = el.x;
    let top = el.y;
    let centerX = el.x;
    let centerY = el.y;

    const isCenteredX = el.type === 'image' || el.type === 'graphic' || (el.type === 'text' && el.align === 'center');
    const isCenteredY = el.type === 'image' || el.type === 'graphic';

    if (isCenteredX) {
      left = el.x - width / 2;
    } else {
      centerX = el.x + width / 2;
    }

    if (isCenteredY) {
      top = el.y - height / 2;
    } else {
      centerY = el.y + height / 2;
    }

    const right = left + width;
    const bottom = top + height;

    return {
      vertical: [left, centerX, right],
      horizontal: [top, centerY, bottom]
    };
  };

  const handleDragMove = (e: any) => {
    const target = e.target;
    const targetId = target.attrs.id;
    const draggingElement = elements.find(el => el.id === targetId);
    if (!draggingElement) return;

    const width = draggingElement.width || 0;
    const height = draggingElement.height || 0;
    
    const isCenteredX = draggingElement.type === 'image' || draggingElement.type === 'graphic' || (draggingElement.type === 'text' && draggingElement.align === 'center');
    const isCenteredY = draggingElement.type === 'image' || draggingElement.type === 'graphic';

    // Calculate current bounds of the dragging element
    let curX = target.x();
    let curY = target.y();
    
    let curLeft = isCenteredX ? curX - width / 2 : curX;
    let curCenterX = isCenteredX ? curX : curX + width / 2;
    let curRight = curLeft + width;

    let curTop = isCenteredY ? curY - height / 2 : curY;
    let curCenterY = isCenteredY ? curY : curY + height / 2;
    let curBottom = curTop + height;

    const newGuides: { vertical: number[], horizontal: number[] } = { vertical: [], horizontal: [] };
    let snappedX: number | null = null;
    let snappedY: number | null = null;

    // 1. Check against Canvas bounds and center
    const canvasPoints = {
      vertical: [0, CANVAS_WIDTH / 2, CANVAS_WIDTH],
      horizontal: [0, CANVAS_HEIGHT / 2, CANVAS_HEIGHT]
    };

    // 2. Check against other elements
    const otherElementsPoints = elements
      .filter(el => el.id !== targetId)
      .map(getElementSnappingPoints);

    const allVerticalPoints = [...canvasPoints.vertical, ...otherElementsPoints.flatMap(p => p.vertical)];
    const allHorizontalPoints = [...canvasPoints.horizontal, ...otherElementsPoints.flatMap(p => p.horizontal)];

    // Check vertical snapping
    for (const x of allVerticalPoints) {
      if (Math.abs(curLeft - x) < SNAP_THRESHOLD) {
        snappedX = isCenteredX ? x + width / 2 : x;
        newGuides.vertical.push(x);
        break;
      }
      if (Math.abs(curCenterX - x) < SNAP_THRESHOLD) {
        snappedX = isCenteredX ? x : x - width / 2;
        newGuides.vertical.push(x);
        break;
      }
      if (Math.abs(curRight - x) < SNAP_THRESHOLD) {
        snappedX = isCenteredX ? x - width / 2 : x - width;
        newGuides.vertical.push(x);
        break;
      }
    }

    // Check horizontal snapping
    for (const y of allHorizontalPoints) {
      if (Math.abs(curTop - y) < SNAP_THRESHOLD) {
        snappedY = isCenteredY ? y + height / 2 : y;
        newGuides.horizontal.push(y);
        break;
      }
      if (Math.abs(curCenterY - y) < SNAP_THRESHOLD) {
        snappedY = isCenteredY ? y : y - height / 2;
        newGuides.horizontal.push(y);
        break;
      }
      if (Math.abs(curBottom - y) < SNAP_THRESHOLD) {
        snappedY = isCenteredY ? y - height / 2 : y - height;
        newGuides.horizontal.push(y);
        break;
      }
    }

    if (snappedX !== null) target.x(snappedX);
    if (snappedY !== null) target.y(snappedY);

    setGuides(newGuides);
  };

  const handleDragEnd = (e: any) => {
    setGuides({ vertical: [], horizontal: [] });
    const target = e.target;
    const targetId = target.attrs.id;
    const element = elements.find(el => el.id === targetId);
    if (element) {
      onElementChange({
        ...element,
        x: target.x(),
        y: target.y(),
      });
    }
  };

  const renderBackground = () => {
    if (background.type === 'solid') {
      return (
        <Rect
          name="background"
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          fill={background.color || '#FFFFFF'}
        />
      );
    } else if (background.type === 'gradient' && background.gradient) {
      return (
        <Rect
          name="background"
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          fillLinearGradientStartPoint={{ x: 0, y: 0 }}
          fillLinearGradientEndPoint={{ x: 0, y: CANVAS_HEIGHT }}
          fillLinearGradientColorStops={[0, background.gradient[0], 1, background.gradient[1]]}
        />
      );
    }
    return null;
  };

  return (
    <div className="shadow-2xl border border-gray-200 bg-white overflow-hidden" style={{ width: CANVAS_WIDTH * scale, height: CANVAS_HEIGHT * scale }}>
      <Stage
        ref={ref}
        width={CANVAS_WIDTH * scale}
        height={CANVAS_HEIGHT * scale}
        scaleX={scale}
        scaleY={scale}
        onClick={handleStageClick}
        onTap={handleStageClick}
      >
        <Layer>
          {renderBackground()}
          {elements.map((el) => (
            <DeathNoticeElement
              key={el.id}
              element={el}
              isSelected={el.id === selectedId}
              onSelect={onSelect}
              onChange={onElementChange}
              onDragMove={handleDragMove}
              onDragEnd={handleDragEnd}
            />
          ))}
          {logoImg && (
            <KonvaImage
              image={logoImg}
              x={CANVAS_WIDTH - 45}
              y={CANVAS_HEIGHT - 45}
              width={30}
              height={30}
              opacity={0.6}
              listening={false} // Ensure it doesn't interfere with clicks
            />
          )}
          <AlignmentGuides
            verticalGuides={guides.vertical}
            horizontalGuides={guides.horizontal}
            stageWidth={CANVAS_WIDTH}
            stageHeight={CANVAS_HEIGHT}
          />
        </Layer>
      </Stage>
    </div>
  );
});

DeathNoticeCanvas.displayName = 'DeathNoticeCanvas';
