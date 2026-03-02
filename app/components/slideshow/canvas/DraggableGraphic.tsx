'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { SlideGraphic } from '@/app/types/slideshow.types';

interface DraggableGraphicProps {
    graphic: SlideGraphic;
    onUpdate: (g: SlideGraphic) => void;
    onDelete: (id: string) => void;
    isSelected: boolean;
    onSelect: (id: string) => void;
    parentRef: React.RefObject<HTMLDivElement>;
    disabled?: boolean;
}

const DraggableGraphic: React.FC<DraggableGraphicProps> = ({
    graphic,
    onUpdate,
    onDelete,
    isSelected,
    onSelect,
    parentRef,
    disabled = false,
}) => {
    const [isDragging, setIsDragging] = useState(false);
    const [isResizing, setIsResizing] = useState(false);
    const dragStartRef = useRef({ x: 0, y: 0 });
    const graphicStartRef = useRef({ x: 0, y: 0, width: 0, height: 0 });
    const resizeHandleRef = useRef<string | null>(null);

    const handleMouseDown = (e: React.MouseEvent) => {
        if (disabled) return;
        e.stopPropagation();
        e.preventDefault();
        onSelect(graphic.id);
        setIsDragging(true);
        dragStartRef.current = { x: e.clientX, y: e.clientY };
        graphicStartRef.current = { x: graphic.x, y: graphic.y, width: 0, height: 0 };
    };

    const handleResizeStart = (e: React.MouseEvent, handle: string) => {
        if (disabled) return;
        e.stopPropagation();
        e.preventDefault();
        onSelect(graphic.id);
        setIsResizing(true);
        resizeHandleRef.current = handle;
        dragStartRef.current = { x: e.clientX, y: e.clientY };
        graphicStartRef.current = {
            x: graphic.x,
            y: graphic.y,
            width: graphic.width,
            height: graphic.height,
        };
    };

    const graphicRef = useRef(graphic);
    const onUpdateRef = useRef(onUpdate);
    graphicRef.current = graphic;
    onUpdateRef.current = onUpdate;

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!parentRef.current) return;
            const parentRect = parentRef.current.getBoundingClientRect();

            if (isDragging) {
                const dx = ((e.clientX - dragStartRef.current.x) / parentRect.width) * 100;
                const dy = ((e.clientY - dragStartRef.current.y) / parentRect.height) * 100;

                onUpdateRef.current({
                    ...graphicRef.current,
                    x: graphicStartRef.current.x + dx,
                    y: graphicStartRef.current.y + dy,
                });
            } else if (isResizing && resizeHandleRef.current) {
                const dxPx = e.clientX - dragStartRef.current.x;
                const dyPx = e.clientY - dragStartRef.current.y;

                const dxPercent = (dxPx / parentRect.width) * 100;
                const dyPercent = (dyPx / parentRect.height) * 100;

                let newWidth = graphicStartRef.current.width;
                let newHeight = graphicStartRef.current.height;
                let newX = graphicStartRef.current.x;
                let newY = graphicStartRef.current.y;

                switch (resizeHandleRef.current) {
                    case 'se':
                        newWidth += dxPx;
                        newHeight += dyPx;
                        newX += dxPercent / 2;
                        newY += dyPercent / 2;
                        break;
                    case 'sw':
                        newWidth -= dxPx;
                        newHeight += dyPx;
                        newX += dxPercent / 2;
                        newY += dyPercent / 2;
                        break;
                    case 'ne':
                        newWidth += dxPx;
                        newHeight -= dyPx;
                        newX += dxPercent / 2;
                        newY += dyPercent / 2;
                        break;
                    case 'nw':
                        newWidth -= dxPx;
                        newHeight -= dyPx;
                        newX += dxPercent / 2;
                        newY += dyPercent / 2;
                        break;
                }

                onUpdateRef.current({
                    ...graphicRef.current,
                    width: Math.max(20, newWidth),
                    height: Math.max(20, newHeight),
                    x: newX,
                    y: newY,
                });
            }
        };

        const handleMouseUp = () => {
            setIsDragging(false);
            setIsResizing(false);
            resizeHandleRef.current = null;
        };

        if (isDragging || isResizing) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging, isResizing, parentRef]);

    return (
        <div
            style={{
                position: 'absolute',
                top: `${graphic.y}%`,
                left: `${graphic.x}%`,
                width: `${graphic.width}px`,
                height: `${graphic.height}px`,
                transform: `translate(-50%, -50%) rotate(${graphic.rotation || 0}deg)`,
                cursor: disabled ? 'default' : isDragging ? 'grabbing' : 'grab',
                zIndex: isSelected ? 30 : 20,
            }}
            onMouseDown={handleMouseDown}
            onClick={(e) => e.stopPropagation()}
            className="group"
        >
            <img
                src={graphic.url}
                alt="Graphic"
                className={`w-full h-full object-contain pointer-events-none transition ${isSelected ? 'drop-shadow-lg' : ''}`}
                draggable={false}
            />

            {isSelected && !disabled && (
                <div className="absolute inset-0 border-2 border-blue-500 rounded-sm pointer-events-none"></div>
            )}

            {isSelected && !disabled && (
                <>
                    <button
                        className="absolute -top-3 -right-3 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md hover:bg-red-600 z-50 pointer-events-auto cursor-pointer"
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete(graphic.id);
                        }}
                    >
                        <X size={14} />
                    </button>

                    {['nw', 'ne', 'sw', 'se'].map((handle) => (
                        <div
                            key={handle}
                            className={`absolute w-3 h-3 bg-white border-2 border-blue-500 rounded-full z-40 pointer-events-auto
                ${handle === 'nw' ? '-top-1.5 -left-1.5 cursor-nw-resize' : ''}
                ${handle === 'ne' ? '-top-1.5 -right-1.5 cursor-ne-resize' : ''}
                ${handle === 'sw' ? '-bottom-1.5 -left-1.5 cursor-sw-resize' : ''}
                ${handle === 'se' ? '-bottom-1.5 -right-1.5 cursor-se-resize' : ''}
              `}
                            onMouseDown={(e) => handleResizeStart(e, handle)}
                        />
                    ))}
                </>
            )}
        </div>
    );
};

export default DraggableGraphic;
