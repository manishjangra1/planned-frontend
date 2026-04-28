import React from 'react';
import { Line, Group } from 'react-konva';

interface AlignmentGuidesProps {
  verticalGuides: number[];
  horizontalGuides: number[];
  stageWidth: number;
  stageHeight: number;
  color?: string;
  dash?: number[];
}

/**
 * Reusable Konva component for rendering alignment guides (smart guides).
 * Designed to be used within a Konva Layer.
 */
export const AlignmentGuides: React.FC<AlignmentGuidesProps> = ({
  verticalGuides,
  horizontalGuides,
  stageWidth,
  stageHeight,
  color = '#3b82f6', // Blue
  dash = [4, 4],
}) => {
  return (
    <Group listening={false}>
      {/* Vertical Guides */}
      {verticalGuides.map((x, i) => (
        <Line
          key={`v-guide-${i}-${x}`}
          points={[x, 0, x, stageHeight]}
          stroke={color}
          strokeWidth={1}
          dash={dash}
        />
      ))}
      
      {/* Horizontal Guides */}
      {horizontalGuides.map((y, i) => (
        <Line
          key={`h-guide-${i}-${y}`}
          points={[0, y, stageWidth, y]}
          stroke={color}
          strokeWidth={1}
          dash={dash}
        />
      ))}
    </Group>
  );
};
