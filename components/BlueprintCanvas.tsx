import React, { forwardRef } from 'react';
import type { Rectangle, LinkableItemType, ActiveTool } from '../types';
import { getTagInfo } from '../utils/helpers';

interface BlueprintCanvasProps {
    imageSrc: string;
    rectangles: Rectangle[];
    selectedRectId: string | null;
    viewTransform: { scale: number; translateX: number; translateY: number };
    currentRect: Omit<Rectangle, 'id' | 'name' | 'shape' | 'isVisible' | 'isLocked'> | null;
    activeTool: ActiveTool;
    eventHandlers: {
        onMouseDown: (e: React.MouseEvent) => void;
        onMouseMove: (e: React.MouseEvent) => void;
        onMouseUp: (e: React.MouseEvent) => void;
        onMouseLeave: (e: React.MouseEvent) => void;
        onTouchStart: (e: React.TouchEvent) => void;
        onTouchMove: (e: React.TouchEvent) => void;
        onTouchEnd: (e: React.TouchEvent) => void;
        onWheel: (e: React.WheelEvent) => void;
    };
    onViewLinks: (rectId: string) => void;
}

const normalizeRect = (rect: Omit<Rectangle, 'id' | 'name' | 'shape'| 'isVisible' | 'isLocked'> | Rectangle): Rectangle => {
    const newRect = { ...rect, id: 'id' in rect ? rect.id : '', name: 'name' in rect ? rect.name : '', shape: 'shape' in rect ? rect.shape : 'rectangle' as const, isVisible: 'isVisible' in rect ? rect.isVisible : true, isLocked: 'isLocked' in rect ? rect.isLocked : false };
    if (newRect.width < 0) {
      newRect.x += newRect.width;
      newRect.width = Math.abs(newRect.width);
    }
    if (newRect.height < 0) {
      newRect.y += newRect.height;
      newRect.height = Math.abs(newRect.height);
    }
    return newRect;
};

const getResizeCursor = (handle: 'tl' | 'tr' | 'bl' | 'br') => {
    switch(handle) {
        case 'tl': case 'br': return 'nwse-resize';
        case 'tr': case 'bl': return 'nesw-resize';
        default: return 'auto';
    }
};

export const BlueprintCanvas = forwardRef<HTMLDivElement, BlueprintCanvasProps>(({
    imageSrc,
    rectangles,
    selectedRectId,
    viewTransform,
    currentRect,
    activeTool,
    eventHandlers,
    onViewLinks,
}, ref) => {

    const currentScreenRect = currentRect ? (() => {
        if (!(ref as React.RefObject<HTMLDivElement>).current) return null;
        const containerRect = (ref as React.RefObject<HTMLDivElement>).current!.getBoundingClientRect();
        const norm = normalizeRect(currentRect);
        const pixelX = (norm.x / 100) * containerRect.width;
        const pixelY = (norm.y / 100) * containerRect.height;
        const pixelWidth = (norm.width / 100) * containerRect.width;
        const pixelHeight = (norm.height / 100) * containerRect.height;
        return {
          left: pixelX * viewTransform.scale + viewTransform.translateX,
          top: pixelY * viewTransform.scale + viewTransform.translateY,
          width: pixelWidth * viewTransform.scale,
          height: pixelHeight * viewTransform.scale,
        };
    })() : null;
    
    const visibleRects = rectangles.filter(rect => rect.isVisible);

    return (
        <div
            ref={ref}
            className="w-full h-full overflow-hidden select-none touch-none"
            {...eventHandlers}
        >
            <div
                className="absolute top-0 left-0 w-full h-full pointer-events-none"
                style={{ transform: `translate(${viewTransform.translateX}px, ${viewTransform.translateY}px) scale(${viewTransform.scale})`, transformOrigin: '0 0' }}
            >
                <img src={imageSrc} alt="Blueprint" className="w-full h-full object-contain" />
                {visibleRects.map(rect => {
                    const norm = normalizeRect(rect);
                    const isSelected = selectedRectId === rect.id;
                    
                    const linkedItemCounts: { [key in LinkableItemType]?: number } = {
                        rfi: rect.rfis?.length || 0,
                        submittal: rect.submittals?.length || 0,
                        punch: rect.punches?.length || 0,
                        drawing: rect.drawings?.length || 0,
                        photo: rect.photos?.length || 0,
                    };

                    const linkedItemTypes = Object.keys(linkedItemCounts) as LinkableItemType[];
                    const hasLinks = linkedItemTypes.some(type => linkedItemCounts[type]! > 0);
                    
                    return (
                        <div
                            key={rect.id}
                            className="absolute"
                            style={{ left: `${norm.x}%`, top: `${norm.y}%`, width: `${norm.width}%`, height: `${norm.height}%` }}
                        >
                            <div 
                                className="w-full h-full pointer-events-none"
                                style={{ 
                                    border: `${1.5 / viewTransform.scale}px solid ${isSelected ? '#0ea5e9' : '#ef4444'}`, 
                                    backgroundColor: 'transparent',
                                    borderRadius: rect.shape === 'ellipse' ? '50%' : '0'
                                }}
                            />
                            {hasLinks && (
                                <div
                                    className="absolute top-0 left-full flex flex-col items-start gap-1 z-10 cursor-pointer"
                                    style={{
                                        transform: `scale(${1 / viewTransform.scale})`,
                                        transformOrigin: 'top left',
                                        paddingLeft: `${4 / viewTransform.scale}px`,
                                        pointerEvents: 'auto'
                                    }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onViewLinks(rect.id);
                                    }}
                                >
                                    {linkedItemTypes.map(type => {
                                        const count = linkedItemCounts[type];
                                        if (!count || count === 0) return null;

                                        const tag = getTagInfo(type);
                                        const label = `${tag.abbr}${count}`;
                                        
                                        return (
                                            <div key={type} title={`${count} ${tag.label}${count > 1 ? 's' : ''}`} className={`rounded py-1 px-3 flex items-center justify-center font-bold shadow-md ${tag.color} ${tag.textColor}`} style={{ fontSize: '10px', lineHeight: '1' }}>
                                                {label}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                            {isSelected && (['tl', 'tr', 'bl', 'br'] as const).map(handle => {
                                const handleSize = 16 / viewTransform.scale;
                                const handleOffset = handleSize / 2;
                                const style: React.CSSProperties = {
                                    width: `${handleSize}px`, height: `${handleSize}px`, cursor: getResizeCursor(handle),
                                    pointerEvents: 'auto',
                                    top: handle.includes('t') ? `-${handleOffset}px` : undefined, bottom: handle.includes('b') ? `-${handleOffset}px` : undefined,
                                    left: handle.includes('l') ? `-${handleOffset}px` : undefined, right: handle.includes('r') ? `-${handleOffset}px` : undefined,
                                };
                                return <div key={handle} data-handle={handle} className="absolute bg-white border-2 border-blue-500 rounded-full" style={style} />;
                            })}
                        </div>
                    );
                })}
            </div>
            {currentScreenRect && (
                <div 
                    className="absolute border-2 border-dashed border-red-500 pointer-events-none"
                    style={{
                        ...currentScreenRect,
                        borderRadius: activeTool === 'ellipse' ? '50%' : '0'
                    }}
                />
            )}
        </div>
    );
});