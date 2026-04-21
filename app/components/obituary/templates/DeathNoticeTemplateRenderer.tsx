'use client';

import React, { useEffect, useState } from 'react';
import { Stage, Layer, Rect, Text, Image as KonvaImage } from 'react-konva';
import { DeathNoticeElement, DeathNoticeBackground, CANVAS_WIDTH, CANVAS_HEIGHT } from '@/app/types/deathNotice';

interface DeathNoticeTemplateRendererProps {
  elements: DeathNoticeElement[];
  background: DeathNoticeBackground;
  scale?: number;
  onReady?: (stage: any) => void;
}

const RenderElement: React.FC<{ element: DeathNoticeElement }> = ({ element }) => {
  const [image, setImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (element.type === 'image' || element.type === 'graphic') {
      const img = new window.Image();
      img.src = element.src || '';
      img.onload = () => setImage(img);
    }
  }, [element.src, element.type]);

  if (element.type === 'text') {
    return (
      <Text
        {...element}
        width={element.width}
        offsetX={element.align === 'center' ? (element.width ? element.width / 2 : 0) : 0} 
        align={element.align || 'left'}
        wrap="word"
      />
    );
  }

  if (element.type === 'image' || element.type === 'graphic') {
    return (
      <KonvaImage
        {...element}
        image={image || undefined}
        offsetX={element.width ? element.width / 2 : 0}
        offsetY={element.height ? element.height / 2 : 0}
      />
    );
  }

  return null;
};

export const DeathNoticeTemplateRenderer: React.FC<DeathNoticeTemplateRendererProps> = ({
  elements,
  background,
  scale = 1,
  onReady,
}) => {
  const stageRef = React.useRef<any>(null);
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new window.Image();
    img.src = '/favicon.ico';
    img.onload = () => setLogoImg(img);
  }, []);

  useEffect(() => {
    if (stageRef.current && onReady) {
      onReady(stageRef.current);
    }
  }, [onReady]);

  const renderBackground = () => {
    if (!background) return null;
    if (background.type === 'solid') {
      return (
        <Rect
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          fill={background.color || '#FFFFFF'}
        />
      );
    } else if (background.type === 'gradient' && background.gradient) {
      return (
        <Rect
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
    <div style={{ width: CANVAS_WIDTH * scale, height: CANVAS_HEIGHT * scale }}>
      <Stage
        ref={stageRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        scaleX={scale}
        scaleY={scale}
      >
        <Layer>
          {renderBackground()}
          {elements.map((el) => (
            <RenderElement key={el.id} element={el} />
          ))}
          {logoImg && (
            <KonvaImage
              image={logoImg}
              x={CANVAS_WIDTH - 45}
              y={CANVAS_HEIGHT - 45}
              width={30}
              height={30}
              opacity={0.6}
            />
          )}
        </Layer>
      </Stage>
    </div>
  );
};

export default DeathNoticeTemplateRenderer;
