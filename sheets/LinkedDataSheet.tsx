import React from 'react';
import type { Rectangle, LinkableItemType } from '../types';
import { BottomSheet } from '../components/BottomSheet';
import { getTagInfo } from '../utils/helpers';

interface LinkedDataSheetProps {
    isOpen: boolean;
    onClose: () => void;
    rectangle: Rectangle | null;
}

export const LinkedDataSheet: React.FC<LinkedDataSheetProps> = ({ isOpen, onClose, rectangle }) => {
    if (!rectangle) return null;
    const allLinks = [
        { type: 'RFIs', items: rectangle.rfis, itemType: 'rfi' as LinkableItemType }, 
        { type: 'Submittals', items: rectangle.submittals, itemType: 'submittal' as LinkableItemType }, 
        { type: 'Punch Lists', items: rectangle.punches, itemType: 'punch' as LinkableItemType }, 
        { type: 'Drawings', items: rectangle.drawings, itemType: 'drawing' as LinkableItemType }, 
        { type: 'Photos', items: rectangle.photos, itemType: 'photo' as LinkableItemType },
    ].filter(group => group.items && group.items.length > 0);

    return (
        <BottomSheet isOpen={isOpen} onClose={onClose} title="Linked Items">
            <div className="overflow-y-auto">
                {allLinks.length === 0 ? (<p className="p-8 text-center text-gray-500">No items linked to this markup.</p>) : (
                    <div className="p-4 space-y-6">
                        {allLinks.map(group => {
                            const tagInfo = getTagInfo(group.itemType);
                            return (
                                <div key={group.type}>
                                    <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-2 px-1">{group.type}</h3>
                                    <div className="space-y-2">
                                        {group.items?.map(item => (
                                            <div key={item.id} className="bg-white dark:bg-gray-900/50 rounded-lg p-3 border border-gray-200 dark:border-gray-700 shadow-sm">
                                                <div className="flex items-center gap-2">
                                                    <span className={`px-2 py-0.5 text-xs font-bold rounded-md ${tagInfo.color} ${tagInfo.textColor}`}>{tagInfo.label}</span>
                                                    <p className="font-medium text-gray-900 dark:text-gray-100">{item.id}</p>
                                                </div>
                                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">{item.title}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </BottomSheet>
    );
};