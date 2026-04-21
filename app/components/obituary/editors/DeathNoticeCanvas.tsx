import React, { useEffect, useState } from 'react';
import { Stage, Layer, Rect, Image as KonvaImage } from 'react-konva';
import { DeathNoticeElement } from './DeathNoticeElement';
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

export const DeathNoticeCanvas = React.forwardRef<any, DeathNoticeCanvasProps>(({
  elements,
  background,
  selectedId,
  onSelect,
  onElementChange,
  scale = 1,
}, ref) => {
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new window.Image();
    img.src = '/favicon.ico';
    img.onload = () => setLogoImg(img);
  }, []);

  const handleStageClick = (e: any) => {
    // If clicked on empty space (the background rect or the stage itself)
    const clickedOnEmpty = e.target === e.target.getStage() || e.target.name() === 'background';
    if (clickedOnEmpty) {
      onSelect(null);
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
        </Layer>
      </Stage>
    </div>
  );
});

DeathNoticeCanvas.displayName = 'DeathNoticeCanvas';
