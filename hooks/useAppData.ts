import { useState } from 'react';
import { initialAppData } from '../data/mockData';
import type { RfiData, LinkableItemType, LinkableItemKey } from '../types';

export const itemTypeToKeyMap: Record<LinkableItemType, LinkableItemKey> = {
    rfi: 'rfis',
    submittal: 'submittals',
    punch: 'punches',
    drawing: 'drawings',
    photo: 'photos'
};

export const useAppData = () => {
    const [appData, setAppData] = useState(initialAppData);

    const addRfi = (newRfi: RfiData) => {
        setAppData(prev => ({ ...prev, rfis: [...prev.rfis, newRfi] }));
    };

    return { appData, addRfi };
};
