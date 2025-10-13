import type { RfiData, SubmittalData, PunchData, DrawingData, PhotoData } from '../types';

export type AppData = {
    rfis: RfiData[];
    submittals: SubmittalData[];
    punches: PunchData[];
    drawings: DrawingData[];
    photos: PhotoData[];
};

export const initialAppData: AppData = {
    rfis: [
        { id: 1, title: 'Clarification on beam connection', type: 'Design Clarification', question: 'Please clarify the bolt spec for connection at grid line B-2.'},
        { id: 2, title: 'Window flashing detail', type: 'Field Condition', question: 'Existing condition differs from drawing A-5.1. Please advise on new flashing detail.'},
    ],
    submittals: [
        { id: 'SUB-001', title: 'Structural Steel Shop Drawings', specSection: '05 12 00', status: 'In Review' },
        { id: 'SUB-002', title: 'Concrete Mix Design', specSection: '03 30 00', status: 'Open' },
    ],
    punches: [
        { id: 'PUNCH-101', title: 'Drywall crack in Corridor A', status: 'Open', assignee: 'John Doe' },
        { id: 'PUNCH-102', title: 'Incorrect paint color in Room 203', status: 'Ready for Review', assignee: 'Jane Smith' },
    ],
    drawings: [
        { id: 'A-2.1', title: 'Architectural Floor Plan - Level 2', thumbnailUrl: 'https://i.imgur.com/gZ3J4f3.png' },
        { id: 'S-5.0', title: 'Structural Details - Column Connections', thumbnailUrl: 'https://i.imgur.com/K81f2i2.png' },
    ],
    photos: [
        { id: 'PHOTO-01', title: 'Site Condition - West Wing', url: 'https://images.pexels.com/photos/1115804/pexels-photo-1115804.jpeg?auto=compress&cs=tinysrgb&w=600', source: 'linarc' },
        { id: 'PHOTO-02', title: 'Pre-pour inspection formwork', url: 'https://images.pexels.com/photos/302804/pexels-photo-302804.jpeg?auto=compress&cs=tinysrgb&w=600', source: 'linarc' },
    ],
};
