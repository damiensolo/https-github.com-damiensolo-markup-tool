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
    
    const buttonClass = "flex flex-col items-center justify-center w-16 rounded-lg p-1 transition-colors";
    const textClass = "text-xs mt-0.5";

    return (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20">
            <div className="flex items-center gap-1 bg-gray-900/90 backdrop-blur-xl p-2 rounded-xl shadow-lg border border-gray-700">
                {selectedRect ? (
                    <>
                        <button onClick={onLink} title="Link Item" className={`${buttonClass} text-gray-100 hover:bg-gray-700`}>
                            <LinkIcon className="w-6 h-6" />
                            <span className={textClass}>Link</span>
                        </button>
                        <div className="w-px h-10 bg-gray-600" />
                        <button onClick={onInfo} title="View Linked Items" className={`${buttonClass} text-gray-100 hover:bg-gray-700`}>
                            <InfoIcon className="w-6 h-6" />
                            <span className={textClass}>Info</span>
                        </button>
                        <div className="w-px h-10 bg-gray-600" />
                        <button onClick={onDelete} title="Delete" className={`${buttonClass} text-red-500 hover:bg-gray-700`}>
                            <TrashIcon className="w-6 h-6" />
                            <span className={textClass}>Delete</span>
                        </button>
                    </>
                ) : (
                    <>
                        <button onClick={handleSelectToolClick} title="Select" className={`${buttonClass} ${activeTool === 'select' ? 'bg-blue-500 text-white' : 'text-gray-100 hover:bg-gray-700'}`}>
                            <SelectIcon className="w-6 h-6" />
                            <span className={textClass}>Select</span>
                        </button>
                        
                        <MultiToolButton
                            tools={drawingTools}
                            selectedTool={currentDrawingTool}
                            onSelect={handleDrawingToolSelect}
                            isActive={activeTool !== 'select'}
                            isOpen={isDrawingMenuOpen}
                            onToggle={() => setIsDrawingMenuOpen(prev => !prev)}
                        />

                        <div className="w-px h-10 bg-gray-600" />
                        <button onClick={handleLayersClick} title="Markup" className={`${buttonClass} text-gray-100 hover:bg-gray-700`}>
                            <LayersIcon className="w-6 h-6" />
                            <span className={textClass}>Markup</span>
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};