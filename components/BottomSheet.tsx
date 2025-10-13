import React from 'react';
import { XMarkIcon } from './Icons';

interface BottomSheetProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    isModal?: boolean;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({ isOpen, onClose, title, children, isModal = true }) => {
    const sheetContent = (
        <div
            onClick={isModal ? e => e.stopPropagation() : undefined}
            className={`absolute bottom-0 left-0 right-0 z-30 bg-gray-100 dark:bg-gray-800 rounded-t-2xl shadow-2xl transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}
            style={{ maxHeight: '60%' }}
        >
            <div className="flex-shrink-0 p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <div className="w-8"></div>
                <h2 className="font-semibold text-lg text-gray-900 dark:text-white">{title}</h2>
                <button onClick={onClose} className="p-1 rounded-full bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200"><XMarkIcon className="w-5 h-5" /></button>
            </div>
            {children}
        </div>
    );

    if (isModal) {
        return (
            <div
                className={`absolute inset-0 z-30 transition-colors duration-300 ${isOpen ? 'bg-black/50' : 'pointer-events-none'}`}
                onClick={onClose}
            >
                {sheetContent}
            </div>
        );
    }
    
    return sheetContent;
};