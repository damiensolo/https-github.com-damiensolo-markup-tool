
import React, { useState, useRef } from 'react';
import type { Rectangle, LinkableItemType, RfiData, ActiveTool } from './types';
import { useAppData, itemTypeToKeyMap } from './hooks/useAppData';
import { useBlueprintInteraction } from './hooks/useBlueprintInteraction';

import { BlueprintCanvas } from './components/BlueprintCanvas';
import { Toolbar } from './components/Toolbar';
import { LinkMenuSheet } from './sheets/LinkMenuSheet';
import { DataListSheet } from './sheets/DataListSheet';
import { RfiFormSheet } from './sheets/RfiFormSheet';
import { LinkedDataSheet } from './sheets/LinkedDataSheet';
import { LayersSheet } from './sheets/LayersSheet';
import { UploadIcon, ChevronLeftIcon } from './components/Icons';

const MIN_ZOOM = 0.2;
const MAX_ZOOM = 11;

const easeInOutCubic = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const App: React.FC = () => {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isLinkMenuOpen, setIsLinkMenuOpen] = useState(false);
  const [isRfiFormOpen, setIsRfiFormOpen] = useState(false);
  const [isDataListOpen, setIsDataListOpen] = useState<LinkableItemType | null>(null);
  const [isLayersSheetOpen, setIsLayersSheetOpen] = useState(false);
  const [viewingLinksForRectId, setViewingLinksForRectId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);

  const { appData, addRfi } = useAppData();

  const {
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
  } = useBlueprintInteraction(imageContainerRef);

  const openLayersSheet = () => {
    setViewingLinksForRectId(null);
    setIsLayersSheetOpen(true);
  };

  const openLinkedDataSheet = (rectId: string) => {
    setIsLayersSheetOpen(false);
    setViewingLinksForRectId(rectId);
  };

  const resetStateForNewImage = () => {
    setRectangles([]);
    setSelectedRectId(null);
    resetInteractionState();
    setImageSrc(null);
    setFileName(null);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        resetStateForNewImage();
        setImageSrc(e.target?.result as string);
        setFileName(file.name);
      };
      reader.readAsDataURL(file);
      event.target.value = '';
    }
  };
  
  const handleBack = () => {
    resetStateForNewImage();
  };

  const handleLinkItem = (item: any, type: LinkableItemType) => {
      if (!selectedRectId) return;
      setRectangles(prevRectangles => {
          return prevRectangles.map(rect => {
              if (rect.id === selectedRectId) {
                  const key = itemTypeToKeyMap[type];
                  const existingItems = (rect as any)[key] || [];
                  
                  if (existingItems.some((existingItem: any) => existingItem.id === item.id)) {
                      return rect;
                  }
                  
                  return {
                      ...rect,
                      [key]: [...existingItems, item]
                  };
              }
              return rect;
          });
      });
      setIsDataListOpen(null);
      setIsLinkMenuOpen(false);
  };
  
  const handleSaveRfi = (newRfi: RfiData) => {
      addRfi(newRfi);
      handleLinkItem(newRfi, 'rfi');
      setIsRfiFormOpen(false);
  };

  const handleUpdateRectangle = (rectId: string, updates: Partial<Omit<Rectangle, 'id'>>) => {
    setRectangles(prev =>
        prev.map(rect =>
            rect.id === rectId ? { ...rect, ...updates } : rect
        )
    );
  };
  
  const handleDeleteRectangle = (rectId: string) => {
    const rectToDelete = rectangles.find(r => r.id === rectId);
    if (rectToDelete?.isLocked) return;

    setRectangles(prev => prev.filter(r => r.id !== rectId));
    if (selectedRectId === rectId) {
      setSelectedRectId(null);
    }
  };
  
  const handleSelectLinkType = (type: LinkableItemType) => {
    setIsLinkMenuOpen(false);
    setIsDataListOpen(type);
  };

  const handleCreateRfiClick = () => {
    setIsDataListOpen(null);
    setIsRfiFormOpen(true);
  };

  const zoomToRectangle = (rectId: string) => {
    let rect = rectangles.find(r => r.id === rectId);
    if (!rect || !imageContainerRef.current) return;

    setSelectedRectId(rectId);

    if (!rect.isVisible) {
      const updatedRect = { ...rect, isVisible: true };
      setRectangles(prev => prev.map(r => r.id === rectId ? updatedRect : r));
      rect = updatedRect; // use the updated rect for calculations
    }
    
    const container = imageContainerRef.current.getBoundingClientRect();
    if (container.width === 0 || container.height === 0 || rect.width === 0 || rect.height === 0) return;

    const targetScale = Math.min(
      container.width / ((rect.width / 100) * container.width),
      container.height / ((rect.height / 100) * container.height)
    ) * 0.8;
    const clampedTargetScale = Math.max(MIN_ZOOM, Math.min(targetScale, MAX_ZOOM));
    
    const rectCenterX = (rect.x + rect.width / 2) / 100 * container.width;
    const rectCenterY = (rect.y + rect.height / 2) / 100 * container.height;
    
    // The sheet takes up roughly the bottom 50%. We want to center the rectangle
    // in the visible area (top 50%), so the vertical center is at 25% of the container height.
    const visibleCenterY = container.height * 0.25;

    const targetTranslateX = (container.width / 2) - (rectCenterX * clampedTargetScale);
    const targetTranslateY = visibleCenterY - (rectCenterY * clampedTargetScale);

    const startTransform = viewTransform;
    const duration = 500;
    let startTime: number | null = null;

    const animate = (currentTime: number) => {
      if (startTime === null) startTime = currentTime;
      const elapsedTime = currentTime - startTime;
      const progress = Math.min(elapsedTime / duration, 1);
      const easedProgress = easeInOutCubic(progress);

      const newScale = startTransform.scale + (clampedTargetScale - startTransform.scale) * easedProgress;
      const newTranslateX = startTransform.translateX + (targetTranslateX - startTransform.translateX) * easedProgress;
      const newTranslateY = startTransform.translateY + (targetTranslateY - startTransform.translateY) * easedProgress;
      
      setViewTransform({ scale: newScale, translateX: newTranslateX, translateY: newTranslateY });

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  };

  const selectedRectangle = selectedRectId ? rectangles.find(r => r.id === selectedRectId) : null;
  const viewingRectangle = viewingLinksForRectId ? rectangles.find(r => r.id === viewingLinksForRectId) : null;

  return (
    <div className="w-full h-full bg-white dark:bg-gray-900 flex flex-col overflow-hidden relative">
        <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" ref={fileInputRef} />
        
        <header className="flex-shrink-0 pt-16 pb-2 bg-gray-100/80 dark:bg-gray-800/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-700 flex items-center z-20 px-4">
            <div className="flex-1">
              {imageSrc && (
                  <button onClick={handleBack} className="flex items-center text-blue-500 dark:text-blue-400 -ml-2 p-2 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition-colors">
                      <ChevronLeftIcon className="w-6 h-6" />
                      <span className="text-lg font-medium">Back</span>
                  </button>
              )}
            </div>
            <div className="flex-1 text-center">
              <h1 className="font-semibold text-gray-900 dark:text-white truncate">
                  {fileName || ''}
              </h1>
            </div>
            <div className="flex-1 flex justify-end">
                {imageSrc && (
                    <button
                        onClick={() => alert('Save functionality not implemented yet.')}
                        className="text-lg font-medium text-blue-500 dark:text-blue-400 p-2 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                    >
                        Save
                    </button>
                )}
            </div>
        </header>

        <main className="flex-grow relative bg-gray-200 dark:bg-gray-800">
            {!imageSrc ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                    <UploadIcon className="w-16 h-16 text-gray-400 dark:text-gray-500 mb-4" />
                    <h2 className="text-xl font-semibold mb-2 text-gray-800 dark:text-gray-100">Upload Blueprint</h2>
                    <p className="text-gray-500 dark:text-gray-400 mb-6">Tap to select an image to start marking up.</p>
                    <button onClick={() => fileInputRef.current?.click()} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-6 rounded-full transition-colors duration-200">
                        Choose Image
                    </button>
                </div>
            ) : (
                <BlueprintCanvas
                    ref={imageContainerRef}
                    imageSrc={imageSrc}
                    rectangles={rectangles}
                    selectedRectId={selectedRectId}
                    viewTransform={viewTransform}
                    currentRect={currentRect}
                    activeTool={activeTool}
                    eventHandlers={eventHandlers}
                    onViewLinks={openLinkedDataSheet}
                />
            )}
        </main>

        {imageSrc && (
            <Toolbar 
                activeTool={activeTool} 
                onToolChange={setActiveTool} 
                selectedRect={selectedRectangle} 
                onLink={() => setIsLinkMenuOpen(true)} 
                onDelete={deleteSelected}
                onInfo={() => selectedRectId && openLinkedDataSheet(selectedRectId)}
                onLayers={openLayersSheet}
            />
        )}
        
        <LinkMenuSheet isOpen={isLinkMenuOpen} onClose={() => setIsLinkMenuOpen(false)} onSelectItem={handleSelectLinkType} />
        <DataListSheet 
            isOpen={!!isDataListOpen} 
            onClose={() => setIsDataListOpen(null)} 
            type={isDataListOpen} 
            items={isDataListOpen ? appData[itemTypeToKeyMap[isDataListOpen]] : []}
            onSelect={handleLinkItem} 
            onCreateRfi={handleCreateRfiClick} 
        />
        <RfiFormSheet 
            isOpen={isRfiFormOpen} 
            onClose={() => setIsRfiFormOpen(false)} 
            onSave={handleSaveRfi} 
        />
        <LinkedDataSheet isOpen={!!viewingRectangle} onClose={() => setViewingLinksForRectId(null)} rectangle={viewingRectangle} />
        <LayersSheet 
          isOpen={isLayersSheetOpen} 
          onClose={() => setIsLayersSheetOpen(false)}
          rectangles={rectangles}
          selectedRectId={selectedRectId}
          onUpdateRectangle={handleUpdateRectangle}
          onSelectMarkup={zoomToRectangle}
          onDeleteMarkup={handleDeleteRectangle}
        />
    </div>
  );
};

export default App;
