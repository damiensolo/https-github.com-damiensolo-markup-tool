import React, { useState, useEffect, useRef } from 'react';
import type { Rectangle } from '../types';
import { BottomSheet } from '../components/BottomSheet';
import { EyeIcon, EyeSlashIcon, LockClosedIcon, LockOpenIcon, PencilIcon, MarkupRectangleIcon, MarkupEllipseIcon, TrashIcon } from '../components/Icons';

interface LayersSheetProps {
    isOpen: boolean;
    onClose: () => void;
    rectangles: Rectangle[];
    selectedRectId: string | null;
    onUpdateRectangle: (rectId: string, updates: Partial<Omit<Rectangle, 'id'>>) => void;
    onSelectMarkup: (rectId: string) => void;
    onDeleteMarkup: (rectId: string) => void;
}

const MarkupItem: React.FC<{
    rectangle: Rectangle;
    isSelected: boolean;
    onUpdate: (updates: Partial<Omit<Rectangle, 'id'>>) => void;
    onSelect: () => void;
    onDelete: () => void;
}> = ({ rectangle, isSelected, onUpdate, onSelect, onDelete }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState(rectangle.name);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isEditing) {
            inputRef.current?.focus();
            inputRef.current?.select();
        }
    }, [isEditing]);

    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setName(e.target.value);
    };

    const handleNameSave = () => {
        if (name.trim()) {
            onUpdate({ name: name.trim() });
        } else {
            setName(rectangle.name); // Reset if empty
        }
        setIsEditing(false);
    };

    const MarkupIcon = () => {
      const className = "w-6 h-6 text-gray-500 dark:text-gray-400 flex-shrink-0";
      switch (rectangle.shape) {
        case 'ellipse':
          return <MarkupEllipseIcon className={className} />;
        case 'rectangle':
        default:
          return <MarkupRectangleIcon className={className} />;
      }
    };

    return (
        <li
            onClick={onSelect}
            className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${isSelected ? 'bg-blue-500/20' : 'hover:bg-gray-200 dark:hover:bg-gray-700'}`}
        >
            <MarkupIcon />
            <div className="flex-grow">
                {isEditing ? (
                    <input
                        ref={inputRef}
                        type="text"
                        value={name}
                        onClick={(e) => e.stopPropagation()}
                        onChange={handleNameChange}
                        onBlur={handleNameSave}
                        onKeyDown={e => e.key === 'Enter' && handleNameSave()}
                        className="w-full bg-transparent text-gray-900 dark:text-white p-1 -m-1 rounded"
                    />
                ) : (
                    <span className="text-gray-900 dark:text-white">{rectangle.name}</span>
                )}
            </div>
            
            <button onClick={(e) => { e.stopPropagation(); setIsEditing(true); }} className="p-2 text-gray-500 hover:text-gray-900 dark:hover:text-white"><PencilIcon className="w-5 h-5" /></button>
            <button onClick={(e) => { e.stopPropagation(); onUpdate({ isVisible: !rectangle.isVisible }); }} className="p-2 text-gray-500 hover:text-gray-900 dark:hover:text-white">
                {rectangle.isVisible ? <EyeIcon className="w-5 h-5" /> : <EyeSlashIcon className="w-5 h-5 opacity-50" />}
            </button>
            <button onClick={(e) => { e.stopPropagation(); onUpdate({ isLocked: !rectangle.isLocked }); }} className="p-2 text-gray-500 hover:text-gray-900 dark:hover:text-white">
                {rectangle.isLocked ? <LockClosedIcon className="w-5 h-5" /> : <LockOpenIcon className="w-5 h-5" />}
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); if (!rectangle.isLocked) onDelete(); }}
              className={`p-2 transition-colors ${rectangle.isLocked ? 'text-gray-700 cursor-not-allowed' : 'text-gray-500 hover:text-red-500'}`}
              title={rectangle.isLocked ? "Unlock to delete" : "Delete"}
              disabled={rectangle.isLocked}
            >
              <TrashIcon className="w-5 h-5" />
            </button>
        </li>
    );
};

export const LayersSheet: React.FC<LayersSheetProps> = ({ isOpen, onClose, rectangles, selectedRectId, onUpdateRectangle, onSelectMarkup, onDeleteMarkup }) => {
    return (
        <BottomSheet isOpen={isOpen} onClose={onClose} title="Markup Manager" isModal={false}>
            <div className="flex-grow overflow-y-auto p-4 space-y-4">
                {rectangles.length > 0 ? (
                    <ul className="space-y-2">
                        {[...rectangles].reverse().map(rect => (
                            <MarkupItem
                                key={rect.id}
                                rectangle={rect}
                                isSelected={rect.id === selectedRectId}
                                onUpdate={(updates) => onUpdateRectangle(rect.id, updates)}
                                onSelect={() => onSelectMarkup(rect.id)}
                                onDelete={() => onDeleteMarkup(rect.id)}
                            />
                        ))}
                    </ul>
                ) : (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                        No markups yet. Use a drawing tool to create one.
                    </p>
                )}
            </div>
        </BottomSheet>
    );
};