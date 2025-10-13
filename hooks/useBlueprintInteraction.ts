import { useState } from 'react';
import type React from 'react';
import type { Rectangle, ActiveTool } from '../types';

type ResizeHandle = 'tl' | 'tr' | 'bl' | 'br';
export interface ViewTransform { scale: number; translateX: number; translateY: number; }
interface InteractionState {
  type: 'none' | 'drawing' | 'moving' | 'resizing' | 'panning' | 'pinching';
  startPoint?: { x: number; y: number };
  startCenter?: { x: number; y: number };
  initialRects?: Rectangle[];
  handle?: ResizeHandle;
  initialTransform?: ViewTransform;
  initialPinchDistance?: number;
}

const MIN_ZOOM = 0.2;
const MAX_ZOOM = 12;

const normalizeRect = (rect: Omit<Rectangle, 'id' | 'name' | 'shape' | 'isVisible' | 'isLocked'> | Rectangle): Rectangle => {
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

export const useBlueprintInteraction = (
    imageContainerRef: React.RefObject<HTMLDivElement>
) => {
    const [rectangles, setRectangles] = useState<Rectangle[]>([]);
    const [selectedRectId, setSelectedRectId] = useState<string | null>(null);
    const [activeTool, setActiveTool] = useState<ActiveTool>('select');
    const [viewTransform, setViewTransform] = useState<ViewTransform>({ scale: 1, translateX: 0, translateY: 0 });
    const [currentRect, setCurrentRect] = useState<Omit<Rectangle, 'id' | 'name' | 'shape' | 'isVisible' | 'isLocked'> | null>(null);
    const [interaction, setInteraction] = useState<InteractionState>({ type: 'none' });

    const getCoordsFromEvent = (e: MouseEvent | TouchEvent): { x: number, y: number } | null => {
        if (!imageContainerRef.current) return null;
        const rect = imageContainerRef.current.getBoundingClientRect();
        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
        return { x: clientX - rect.left, y: clientY - rect.top };
    };

    const getRelativeCoords = (coords: { x: number, y: number }): { x: number, y: number } | null => {
        if (!imageContainerRef.current) return null;
        const rect = imageContainerRef.current.getBoundingClientRect();
        const imageX = (coords.x - viewTransform.translateX) / viewTransform.scale;
        const imageY = (coords.y - viewTransform.translateY) / viewTransform.scale;
        return { x: (imageX / rect.width) * 100, y: (imageY / rect.height) * 100 };
    };

    const handleInteractionStart = (e: React.MouseEvent | React.TouchEvent) => {
        e.preventDefault();
        const screenCoords = getCoordsFromEvent(e.nativeEvent);
        if (!screenCoords || !imageContainerRef.current) return;

        const target = e.nativeEvent.target as HTMLElement;
        const handle = target.dataset.handle as ResizeHandle | undefined;
        const selectedRect = selectedRectId ? rectangles.find(r => r.id === selectedRectId) : null;

        if (handle && selectedRect && !selectedRect.isLocked) {
            const relCoords = getRelativeCoords(screenCoords);
            if (!relCoords) return;
            setInteraction({ type: 'resizing', startPoint: relCoords, initialRects: [selectedRect], handle });
            return;
        }
        
        if ('touches' in e.nativeEvent && e.nativeEvent.touches.length === 2) {
            const t1 = e.nativeEvent.touches[0];
            const t2 = e.nativeEvent.touches[1];
            const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
            const rect = imageContainerRef.current.getBoundingClientRect();
            const startCenter = { x: (t1.clientX + t2.clientX) / 2 - rect.left, y: (t1.clientY + t2.clientY) / 2 - rect.top };
            setInteraction({ type: 'pinching', initialPinchDistance: dist, initialTransform: viewTransform, startCenter });
            return;
        }
        
        const relCoords = getRelativeCoords(screenCoords);
        if (!relCoords) return;

        const clickedRect = [...rectangles].reverse().find(rect => {
            if (!rect.isVisible) return false;
            const norm = normalizeRect(rect);
            return relCoords.x >= norm.x && relCoords.x <= norm.x + norm.width &&
                   relCoords.y >= norm.y && relCoords.y <= norm.y + norm.height;
        });
        
        if (clickedRect) {
            setSelectedRectId(clickedRect.id);
            if (!clickedRect.isLocked) {
                setInteraction({ type: 'moving', startPoint: relCoords, initialRects: [clickedRect] });
            }
        } else {
            if (activeTool !== 'select') {
                setSelectedRectId(null);
                setInteraction({ type: 'drawing', startPoint: relCoords });
                setCurrentRect({ x: relCoords.x, y: relCoords.y, width: 0, height: 0 });
            } else { // activeTool === 'select'
                setSelectedRectId(null);
                setInteraction({ type: 'panning', startPoint: screenCoords, initialTransform: viewTransform });
            }
        }
    };

    const handleInteractionMove = (e: React.MouseEvent | React.TouchEvent) => {
        e.preventDefault();
        if (interaction.type === 'none' || !imageContainerRef.current) return;
        
        if (interaction.type === 'pinching' && 'touches' in e.nativeEvent && e.nativeEvent.touches.length === 2) {
            if (!interaction.initialPinchDistance || !interaction.initialTransform || !interaction.startCenter) return;
            const t1 = e.nativeEvent.touches[0];
            const t2 = e.nativeEvent.touches[1];
            const newDist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
            const scaleRatio = newDist / interaction.initialPinchDistance;
            const newScale = Math.max(MIN_ZOOM, Math.min(interaction.initialTransform.scale * scaleRatio, MAX_ZOOM));
            const rect = imageContainerRef.current.getBoundingClientRect();
            const currentCenter = { x: (t1.clientX + t2.clientX) / 2 - rect.left, y: (t1.clientY + t2.clientY) / 2 - rect.top };
            const imagePoint = {
                x: (interaction.startCenter.x - interaction.initialTransform.translateX) / interaction.initialTransform.scale,
                y: (interaction.startCenter.y - interaction.initialTransform.translateY) / interaction.initialTransform.scale,
            };
            const newTranslateX = currentCenter.x - imagePoint.x * newScale;
            const newTranslateY = currentCenter.y - imagePoint.y * newScale;
            setViewTransform({ scale: newScale, translateX: newTranslateX, translateY: newTranslateY });
            return;
        }

        const screenCoords = getCoordsFromEvent(e.nativeEvent);
        if (!screenCoords) return;

        if (interaction.type === 'panning') {
            if (!interaction.startPoint || !interaction.initialTransform) return;
            const dx = screenCoords.x - interaction.startPoint.x;
            const dy = screenCoords.y - interaction.startPoint.y;
            setViewTransform({ scale: interaction.initialTransform.scale, translateX: interaction.initialTransform.translateX + dx, translateY: interaction.initialTransform.translateY + dy });
            return;
        }

        const relCoords = getRelativeCoords(screenCoords);
        if (!relCoords || !interaction.startPoint) return;
        const dx = relCoords.x - interaction.startPoint.x;
        const dy = relCoords.y - interaction.startPoint.y;

        switch (interaction.type) {
            case 'drawing':
                setCurrentRect({ x: interaction.startPoint.x, y: interaction.startPoint.y, width: dx, height: dy });
                break;
            case 'moving':
                if (!interaction.initialRects) return;
                setRectangles(rects => rects.map(r => r.id === interaction.initialRects![0].id ? { ...r, x: interaction.initialRects![0].x + dx, y: interaction.initialRects![0].y + dy } : r));
                break;
            case 'resizing':
                if (!interaction.initialRects || !interaction.handle) return;
                const initialRect = interaction.initialRects[0];
                let { x, y, width, height } = initialRect;
                
                switch (interaction.handle) {
                    case 'tr': width = initialRect.width + dx; y = initialRect.y + dy; height = initialRect.height - dy; break;
                    case 'bl': x = initialRect.x + dx; width = initialRect.width - dx; height = initialRect.height + dy; break;
                    case 'tl': x = initialRect.x + dx; y = initialRect.y + dy; width = initialRect.width - dx; height = initialRect.height - dy; break;
                    case 'br': width = initialRect.width + dx; height = initialRect.height + dy; break;
                }
                setRectangles(rects => rects.map(r => r.id === initialRect.id ? { ...r, x, y, width, height } : r));
                break;
        }
    };

    const handleInteractionEnd = () => {
        if (interaction.type === 'drawing' && currentRect && activeTool !== 'select') {
            const normalized = normalizeRect(currentRect);
            if (Math.abs(normalized.width) > 1 && Math.abs(normalized.height) > 1) {
                const newMarkup: Rectangle = {
                     ...normalized,
                     id: Date.now().toString(),
                     name: `${activeTool.charAt(0).toUpperCase() + activeTool.slice(1)} ${rectangles.filter(r => r.shape === activeTool).length + 1}`,
                     shape: activeTool,
                     isVisible: true,
                     isLocked: false,
                };
                setRectangles(prev => [...prev, newMarkup]);
                setSelectedRectId(newMarkup.id);
            }
        } else if ((interaction.type === 'moving' || interaction.type === 'resizing') && selectedRectId) {
            setRectangles(rects => rects.map(r => r.id === selectedRectId ? normalizeRect(r) : r));
        }
        setInteraction({ type: 'none' });
        setCurrentRect(null);
    };
  
    const handleWheel = (e: React.WheelEvent) => {
        e.preventDefault();
        if (!imageContainerRef.current) return;
        const rect = imageContainerRef.current.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        // The previous implementation used a fixed zoom factor, which felt jerky and too sensitive.
        // This new implementation bases the zoom amount on the scroll wheel's deltaY,
        // making it proportional to how fast the user is scrolling.
        // Math.exp() is used to create a smoother, more natural exponential zoom.
        
        // This factor controls how much the wheel delta affects the zoom.
        // A smaller number means less sensitivity.
        const zoomSensitivity = 0.0025; 
        
        const scaleMultiplier = Math.exp(e.deltaY * -zoomSensitivity);
        const newScale = viewTransform.scale * scaleMultiplier;
        
        const clampedScale = Math.max(MIN_ZOOM, Math.min(newScale, MAX_ZOOM));
        
        // If zoom is maxed/minned out, do nothing to prevent panning issues.
        if (clampedScale === viewTransform.scale) return;
        
        // Determine the point on the image under the cursor before the zoom
        const mousePointX = (mouseX - viewTransform.translateX) / viewTransform.scale;
        const mousePointY = (mouseY - viewTransform.translateY) / viewTransform.scale;
        
        // Calculate the new translation to keep the same point under the cursor after the zoom
        const newTranslateX = mouseX - mousePointX * clampedScale;
        const newTranslateY = mouseY - mousePointY * clampedScale;
        
        setViewTransform({ scale: clampedScale, translateX: newTranslateX, translateY: newTranslateY });
    };

    const deleteSelected = () => {
        if (!selectedRectId) return;
        const selectedRect = rectangles.find(r => r.id === selectedRectId);
        if (selectedRect?.isLocked) return;
        setRectangles(rects => rects.filter(r => r.id !== selectedRectId));
        setSelectedRectId(null);
    };

    const resetInteractionState = () => {
        setInteraction({ type: 'none' });
        setViewTransform({ scale: 1, translateX: 0, translateY: 0 });
        setCurrentRect(null);
    }

    const eventHandlers = {
        onMouseDown: handleInteractionStart,
        onMouseMove: handleInteractionMove,
        onMouseUp: handleInteractionEnd,
        onMouseLeave: handleInteractionEnd,
        onTouchStart: handleInteractionStart,
        onTouchMove: handleInteractionMove,
        onTouchEnd: handleInteractionEnd,
        onWheel: handleWheel,
    };

    return {
        rectangles,
        setRectangles,
        selectedRectId,
        setSelectedRectId,
        activeTool,
        setActiveTool,
        viewTransform,
        setViewTransform,
        currentRect,
        eventHandlers,
        deleteSelected,
        resetInteractionState,
    };
};