import type { LinkableItemType } from '../types';

export const getTagInfo = (type: LinkableItemType | string): { label: string; abbr: string; color: string; textColor: string } => {
    switch (type) {
        case 'rfi':
        case 'RFIs':
            return { label: 'RFI', abbr: 'R', color: 'bg-blue-100 dark:bg-blue-900', textColor: 'text-blue-800 dark:text-blue-200' };
        case 'submittal':
        case 'Submittals':
            return { label: 'Submittal', abbr: 'S', color: 'bg-green-100 dark:bg-green-900', textColor: 'text-green-800 dark:text-green-200' };
        case 'punch':
        case 'Punch Lists':
            return { label: 'Punch', abbr: 'P', color: 'bg-yellow-100 dark:bg-yellow-900', textColor: 'text-yellow-800 dark:text-yellow-200' };
        case 'drawing':
        case 'Drawings':
            return { label: 'Drawing', abbr: 'D', color: 'bg-purple-100 dark:bg-purple-900', textColor: 'text-purple-800 dark:text-purple-200' };
        case 'photo':
        case 'Photos':
            return { label: 'Photo', abbr: 'Ph', color: 'bg-pink-100 dark:bg-pink-900', textColor: 'text-pink-800 dark:text-pink-200' };
        default:
            return { label: 'Data', abbr: '?', color: 'bg-gray-100 dark:bg-gray-700', textColor: 'text-gray-800 dark:text-gray-200' };
    }
};