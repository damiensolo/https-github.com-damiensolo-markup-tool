import React, { useState, useEffect } from 'react';
import type { LinkableItemType } from '../types';
import { BottomSheet } from '../components/BottomSheet';

interface DataListSheetProps {
    isOpen: boolean;
    onClose: () => void;
    type: LinkableItemType | null;
    items: any[];
    onSelect: (item: any, type: LinkableItemType) => void;
    onCreateRfi: () => void;
}

export const DataListSheet: React.FC<DataListSheetProps> = ({ isOpen, onClose, type, items, onSelect, onCreateRfi }) => {
    const [searchTerm, setSearchTerm] = useState('');
    useEffect(() => {
        if (isOpen) {
            setSearchTerm('');
        }
    }, [isOpen]);

    if (!type) return null;

    const filteredItems = items.filter(item => item.title.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const titleType = type.charAt(0).toUpperCase() + type.slice(1);
    
    return (
        <BottomSheet isOpen={isOpen} onClose={onClose} title={`Link ${titleType}`}>
            <div className="flex-grow flex flex-col min-h-0">
                <div className="px-4 pt-2 pb-4 border-b border-gray-200 dark:border-gray-700">
                    <input type="search" placeholder="Search..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full bg-gray-200 dark:bg-gray-700 border-none rounded-lg px-3 py-2 text-gray-900 dark:text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500" />
                </div>
                
                <div className="flex-grow overflow-y-auto">
                    {type === 'rfi' && (
                        <div className="p-2 border-b border-gray-200 dark:border-gray-700">
                            <button onClick={onCreateRfi} className="w-full text-left p-2 text-blue-500 dark:text-blue-400 font-semibold rounded-lg hover:bg-blue-500/10 transition-colors">Create New RFI</button>
                        </div>
                    )}
                    <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                        {filteredItems.map(item => (
                            <li key={item.id}>
                                <button onClick={() => onSelect(item, type)} className="w-full text-left px-4 py-3 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                                    <p className="font-semibold text-gray-800 dark:text-gray-200">{item.id}</p>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">{item.title}</p>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </BottomSheet>
    );
};