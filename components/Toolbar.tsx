import React, { useState } from 'react';
import type { Rectangle, ActiveTool } from '../types';
import { LinkIcon, InfoIcon, TrashIcon, SelectIcon, RectangleIcon, LayersIcon, EllipseIcon, ArrowIcon } from './Icons';
import { MultiToolButton } from './MultiToolButton';

interface ToolbarProps {
    activeTool: ActiveTool;
    onToolChange: (tool: ActiveTool) => void;
    selectedRect: Rectangle | null;
    onLink: () => void;
    onDelete: () => void;
    onInfo: () => void;
    onLayers: () => void;
}

const drawingTools: { name: Exclude<ActiveTool, 'select'>, icon: React.ReactNode, title: string }[] = [
    { name: 'rectangle', icon: <RectangleIcon className="w-6 h-6" />, title: 'Rectangle' },
    { name: 'ellipse', icon: <EllipseIcon className="w-6 h-6" />, title: 'Ellipse' },
    { name: 'arrow', icon: <ArrowIcon className="w-6 h-6" />, title: 'Arrow' },
];

export const Toolbar: React.FC<ToolbarProps> = ({ activeTool, onToolChange, selectedRect, onLink, onDelete, onInfo, onLayers }) => {
    const [lastDrawingTool, setLastDrawingTool] = useState<Exclude<ActiveTool, 'select'>>('rectangle');
    const [isDrawingMenuOpen, setIsDrawingMenuOpen] = useState(false);

    const handleDrawingToolSelect = (tool: Exclude<ActiveTool, 'select'>) => {
      setLastDrawingTool(tool);
      onToolChange(tool);
      setIsDrawingMenuOpen(false);
    };

    const handleSelectToolClick = () => {
      onToolChange('select');
      setIsDrawingMenuOpen(false);
    }
    
    const handleLayersClick = () => {
        onLayers();
        setIsDrawingMenuOpen(false);
    }

    const currentDrawingTool = drawingTools.find(t => t.name === (activeTool !== 'select' ? activeTool : lastDrawingTool)) || drawingTools[0];
    
    return (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20">
            <div className="flex items-center gap-2 bg-gray-900/90 backdrop-blur-xl p-2 rounded-full shadow-lg border border-gray-700">
                {selectedRect ? (
                    <>
                        <button onClick={onLink} title="Link Item" className="p-2 rounded-full hover:bg-gray-700 transition-colors"><LinkIcon className="w-6 h-6 text-gray-100" /></button>
                        <div className="w-px h-6 bg-gray-600" />
                        <button onClick={onInfo} title="View Linked Items" className="p-2 rounded-full hover:bg-gray-700 transition-colors"><InfoIcon className="w-6 h-6 text-gray-100" /></button>
                        <div className="w-px h-6 bg-gray-600" />
                        <button onClick={onDelete} title="Delete" className="p-2 rounded-full hover:bg-gray-700 transition-colors"><TrashIcon className="w-6 h-6 text-red-500" /></button>
                    </>
                ) : (
                    <>
                        <button onClick={handleSelectToolClick} title="Select" className={`p-2 rounded-full transition-colors ${activeTool === 'select' ? 'bg-blue-500 text-white' : 'text-gray-100 hover:bg-gray-700'}`}><SelectIcon className="w-6 h-6" /></button>
                        
                        <MultiToolButton
                            tools={drawingTools}
                            selectedTool={currentDrawingTool}
                            onSelect={handleDrawingToolSelect}
                            isActive={activeTool !== 'select'}
                            isOpen={isDrawingMenuOpen}
                            onToggle={() => setIsDrawingMenuOpen(prev => !prev)}
                        />

                        <div className="w-px h-6 bg-gray-600" />
                        <button onClick={handleLayersClick} title="Layers" className="p-2 rounded-full text-gray-100 hover:bg-gray-700 transition-colors"><LayersIcon className="w-6 h-6" /></button>
                    </>
                )}
            </div>
        </div>
    );
};