'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Text, Image as KonvaImage, Transformer, Group } from 'react-konva';
import { DeathNoticeElement as ElementType, CANVAS_WIDTH, CANVAS_HEIGHT } from '@/app/types/deathNotice';

interface DeathNoticeElementProps {
  element: ElementType;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onChange: (element: ElementType) => void;
  onDragMove?: (e: any) => void;
  onDragEnd?: (e: any) => void;
}

export const DeathNoticeElement: React.FC<DeathNoticeElementProps> = ({
  element,
  isSelected,
  onSelect,
  onChange,
  onDragMove,
  onDragEnd,
}) => {
  const shapeRef = useRef<any>(null);
  const trRef = useRef<any>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (element.type === 'image' || element.type === 'graphic') {
      const img = new window.Image();
      img.crossOrigin = "anonymous"; // Fix CORS issues and black boxes
      img.src = element.src || '';
      img.onload = () => setImage(img);
      img.onerror = () => {
        console.error(`Failed to load image: ${element.src}`);
        // Optionally set a fallback or error state
      };
    }
  }, [element.src, element.type]);

  useEffect(() => {
    if (isSelected && trRef.current && shapeRef.current) {
      // We need to attach transformer manually
      trRef.current.nodes([shapeRef.current]);
      trRef.current.getLayer().batchDraw();
    }
  }, [isSelected]);

  const handleDragEnd = (e: any) => {
    if (onDragEnd) {
      onDragEnd(e);
    } else {
      onChange({
        ...element,
        x: e.target.x(),
        y: e.target.y(),
      });
    }
  };

  const handleTransformEnd = (e: any) => {
    const node = shapeRef.current;
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();

    // Reset scale to 1 and update width/height
    node.scaleX(1);
    node.scaleY(1);

    onChange({
      ...element,
      x: node.x(),
      y: node.y(),
      width: Math.max(5, node.width() * scaleX),
      height: Math.max(5, node.height() * scaleY),
      rotation: node.rotation(),
    });
  };

  if (element.type === 'text') {
    return (
      <>
        <Text
          ref={shapeRef}
          {...element}
          id={element.id}
          name={element.type}
          width={element.width}
          draggable
          onClick={() => onSelect(element.id)}
          onTap={() => onSelect(element.id)}
          onDragMove={onDragMove}
          onDragEnd={handleDragEnd}
          onTransformEnd={handleTransformEnd}
          // If align is center, we need to offset by half the width (explicit or calculated)
          // to ensure the element's 'x' position acts as its center point
          offsetX={element.align === 'center' ? (element.width ? element.width / 2 : (shapeRef.current?.width() / 2 || 0)) : 0}
          align={element.align || 'left'}
          // Add standard padding and wrap
          wrap="word"
          dragBoundFunc={(pos) => {
            const node = shapeRef.current;
            if (!node) return pos;
            const stage = node.getStage();
            if (!stage) return pos;

            const scale = stage.scaleX() || 1;
            const w = node.width() || 0;
            const h = node.height() || 0;
            const isCentered = element.align === 'center';
            const halfW = w / 2;

            const localX = pos.x / scale;
            const localY = pos.y / scale;

            let newLocalX = localX;
            if (isCentered) {
              if (halfW < CANVAS_WIDTH / 2) {
                newLocalX = Math.max(halfW, Math.min(CANVAS_WIDTH - halfW, localX));
              } else {
                newLocalX = CANVAS_WIDTH / 2;
              }
            } else {
              if (w < CANVAS_WIDTH) {
                newLocalX = Math.max(0, Math.min(CANVAS_WIDTH - w, localX));
              } else {
                newLocalX = 0;
              }
            }

            let newLocalY = localY;
            if (h < CANVAS_HEIGHT) {
              newLocalY = Math.max(0, Math.min(CANVAS_HEIGHT - h, localY));
            } else {
              newLocalY = 0;
            }

            return {
              x: newLocalX * scale,
              y: newLocalY * scale,
            };
          }}
        />
        {isSelected && (
          <Transformer
            ref={trRef}
            boundBoxFunc={(oldBox, newBox) => {
              // Limit resize
              if (newBox.width < 5 || newBox.height < 5) {
                return oldBox;
              }
              return newBox;
            }}
          />
        )}
      </>
    );
  }

  if (element.type === 'image' || element.type === 'graphic') {
    return (
      <>
        <KonvaImage
          ref={shapeRef}
          {...element}
          id={element.id}
          name={element.type}
          image={image || undefined}
          draggable
          onClick={() => onSelect(element.id)}
          onTap={() => onSelect(element.id)}
          onDragMove={onDragMove}
          onDragEnd={handleDragEnd}
          onTransformEnd={handleTransformEnd}
          offsetX={element.width ? element.width / 2 : 0}
          offsetY={element.height ? element.height / 2 : 0}
          dragBoundFunc={(pos) => {
            const node = shapeRef.current;
            if (!node) return pos;
            const stage = node.getStage();
            if (!stage) return pos;

            const scale = stage.scaleX() || 1;
            const w = element.width || 0;
            const h = element.height || 0;
            const halfW = w / 2;
            const halfH = h / 2;

            const localX = pos.x / scale;
            const localY = pos.y / scale;

            let newLocalX = localX;
            if (halfW < CANVAS_WIDTH / 2) {
              newLocalX = Math.max(halfW, Math.min(CANVAS_WIDTH - halfW, localX));
            } else {
              newLocalX = CANVAS_WIDTH / 2;
            }

            let newLocalY = localY;
            if (halfH < CANVAS_HEIGHT / 2) {
              newLocalY = Math.max(halfH, Math.min(CANVAS_HEIGHT - halfH, localY));
            } else {
              newLocalY = CANVAS_HEIGHT / 2;
            }

            return {
              x: newLocalX * scale,
              y: newLocalY * scale,
            };
          }}
        />
        {isSelected && (
          <Transformer
            ref={trRef}
            boundBoxFunc={(oldBox, newBox) => {
              if (newBox.width < 5 || newBox.height < 5) {
                return oldBox;
              }
              return newBox;
            }}
          />
        )}
      </>
    );
  }

  return null;
};
