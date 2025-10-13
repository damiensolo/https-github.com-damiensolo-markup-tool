import type { LinkableItemType } from '../types';

export const getTagInfo = (type: LinkableItemType | string): { label: string; abbr: string; color: string; textColor: string } => {
    switch (type) {
        case 'rfi':
        case 'RFIs':
            return { label: 'RFI', abbr: 'R', color: 'bg-teal-500', textColor: 'text-white' };
        case 'submittal':
        case 'Submittals':
            return { label: 'Submittal', abbr: 'S', color: 'bg-green-500', textColor: 'text-white' };
        case 'punch':
        case 'Punch Lists':
            return { label: 'Punch', abbr: 'P', color: 'bg-orange-500', textColor: 'text-white' };
        case 'drawing':
        case 'Drawings':
            return { label: 'Drawing', abbr: 'D', color: 'bg-indigo-500', textColor: 'text-white' };
        case 'photo':
        case 'Photos':
            return { label: 'Photo', abbr: 'Ph', color: 'bg-blue-500', textColor: 'text-white' };
        default:
            return { label: 'Data', abbr: '?', color: 'bg-gray-500', textColor: 'text-white' };
    }
};