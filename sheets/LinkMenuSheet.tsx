import React from 'react';
import type { LinkableItemType } from '../types';
import { BottomSheet } from '../components/BottomSheet';
import { ChevronRightIcon } from '../components/Icons';

interface LinkMenuSheetProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectItem: (type: LinkableItemType) => void;
}

export const LinkMenuSheet: React.FC<LinkMenuSheetProps> = ({ isOpen, onClose, onSelectItem }) => {
    const items: { type: LinkableItemType, label: string }[] = [
        { type: 'rfi', label: 'RFI' },
        { type: 'submittal', label: 'Submittal' },
        { type: 'punch', label: 'Punch List' },
        { type: 'drawing', label: 'Drawing' },
        { type: 'photo', label: 'Photo' }
    ];

    return (
        <BottomSheet isOpen={isOpen} onClose={onClose} title="Link Item">
            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                {items.map(item => (
                    <li key={item.type}>
                        <button onClick={() => onSelectItem(item.type)} className="w-full flex justify-between items-center text-left p-4 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                            <span className="text-gray-800 dark:text-gray-100">{item.label}</span>
                            <ChevronRightIcon className="w-5 h-5 text-gray-400" />
                        </button>
                    </li>
                ))}
            </ul>
        </BottomSheet>
    );
};
