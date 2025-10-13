import React from 'react';
import type { ActiveTool } from '../types';

type DrawingToolName = Exclude<ActiveTool, 'select'>;

interface Tool {
  name: DrawingToolName;
  icon: React.ReactNode;
  title: string;
}

interface MultiToolButtonProps {
    tools: Tool[];
    selectedTool: Tool;
    onSelect: (tool: DrawingToolName) => void;
    isActive: boolean;
    isOpen: boolean;
    onToggle: () => void;
}

export const MultiToolButton: React.FC<MultiToolButtonProps> = ({ tools, selectedTool, onSelect, isActive, isOpen, onToggle }) => {
    
    return (
        <div className="relative">
            <button
                onClick={onToggle}
                title={selectedTool.title}
                className={`flex flex-col items-center justify-center w-16 rounded-lg p-1 transition-colors ${isActive ? 'bg-blue-500 text-white' : 'text-gray-100 hover:bg-gray-700'}`}
            >
                {selectedTool.icon}
                <span className="text-xs mt-0.5">{selectedTool.title}</span>
            </button>
            {isOpen && (
                 <div
                    className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-gray-700/90 backdrop-blur-xl p-2 rounded-full shadow-lg border border-gray-600 animate-fade-in-up"
                >
                    {tools.map(tool => (
                        <button
                            key={tool.name}
                            onClick={() => onSelect(tool.name)}
                            data-tool-name={tool.name}
                            className={`p-2 rounded-full cursor-pointer transition-colors ${selectedTool.name === tool.name && isActive ? 'bg-blue-500' : 'hover:bg-gray-600'}`}
                            title={tool.title}
                        >
                             {React.cloneElement(tool.icon as React.ReactElement<{ className?: string }>, { className: 'w-6 h-6 text-white' })}
                        </button>
                    ))}
                </div>
            )}
            <style>{`
                @keyframes fade-in-up {
                    from { opacity: 0; transform: translateY(10px) translateX(-50%); }
                    to { opacity: 1; transform: translateY(0) translateX(-50%); }
                }
                .animate-fade-in-up {
                    animation: fade-in-up 0.15s ease-out;
                }
            `}</style>
        </div>
    );
};