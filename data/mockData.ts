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
        { id: 3, title: 'Electrical outlet location', type: 'Design Clarification', question: 'Outlet in Room 101 conflicts with millwork. Propose new location?'},
        { id: 4, title: 'HVAC Duct Size', type: 'Coordination', question: 'Duct size shown on M-2.1 seems too large for ceiling plenum.'},
        { id: 5, title: 'Paint Finish Spec', type: 'Specification', question: 'Confirm finish for accent wall in main lobby. Spec says eggshell, but owner mentioned matte.'},
    ],
    submittals: [
        { id: 'SUB-001', title: 'Structural Steel Shop Drawings', specSection: '05 12 00', status: 'In Review' },
        { id: 'SUB-002', title: 'Concrete Mix Design', specSection: '03 30 00', status: 'Open' },
        { id: 'SUB-003', title: 'Light Fixture Package LF-01', specSection: '26 51 00', status: 'Closed' },
        { id: 'SUB-004', title: 'Flooring Material - LVT-1', specSection: '09 65 19', status: 'In Review' },
        { id: 'SUB-005', title: 'Fire Alarm System Components', specSection: '28 31 00', status: 'Open' },
    ],
    punches: [
        { id: 'PUNCH-101', title: 'Drywall crack in Corridor A', status: 'Open', assignee: 'John Doe' },
        { id: 'PUNCH-102', title: 'Incorrect paint color in Room 203', status: 'Ready for Review', assignee: 'Jane Smith' },
        { id: 'PUNCH-103', title: 'Scuffed baseboard in Office 101', status: 'Open', assignee: 'Drywall Sub' },
        { id: 'PUNCH-104', title: 'Leaky faucet in Restroom B', status: 'Closed', assignee: 'Plumbing Sub' },
        { id: 'PUNCH-105', title: 'Misaligned ceiling tile, Grid C4', status: 'Ready for Review', assignee: 'Ceiling Sub' },
    ],
    drawings: [
        { id: 'A-2.1', title: 'Architectural Floor Plan - Level 2', thumbnailUrl: 'https://images.pexels.com/photos/1115804/pexels-photo-1115804.jpeg?auto=compress&cs=tinysrgb&w=600' },
        { id: 'S-5.0', title: 'Structural Details - Column Connections', thumbnailUrl: 'https://images.pexels.com/photos/302804/pexels-photo-302804.jpeg?auto=compress&cs=tinysrgb&w=600' },
        { id: 'E-1.0', title: 'Electrical Plan - Lighting', thumbnailUrl: 'https://images.pexels.com/photos/1115804/pexels-photo-1115804.jpeg?auto=compress&cs=tinysrgb&w=600' },
        { id: 'M-2.0', title: 'Mechanical Plan - HVAC', thumbnailUrl: 'https://images.pexels.com/photos/302804/pexels-photo-302804.jpeg?auto=compress&cs=tinysrgb&w=600' },
        { id: 'P-1.0', title: 'Plumbing Plan - Risers', thumbnailUrl: 'https://images.pexels.com/photos/1115804/pexels-photo-1115804.jpeg?auto=compress&cs=tinysrgb&w=600' },
    ],
    photos: [
        { id: 'PHOTO-01', title: 'Site Condition - West Wing', url: 'https://images.pexels.com/photos/1115804/pexels-photo-1115804.jpeg?auto=compress&cs=tinysrgb&w=600', source: 'linarc' },
        { id: 'PHOTO-02', title: 'Pre-pour inspection formwork', url: 'https://images.pexels.com/photos/302804/pexels-photo-302804.jpeg?auto=compress&cs=tinysrgb&w=600', source: 'linarc' },
        { id: 'PHOTO-03', title: 'Completed drywall installation, Corridor C', url: 'https://images.pexels.com/photos/1115804/pexels-photo-1115804.jpeg?auto=compress&cs=tinysrgb&w=600', source: 'upload' },
        { id: 'PHOTO-04', title: 'View from main conference room window', url: 'https://images.pexels.com/photos/302804/pexels-photo-302804.jpeg?auto=compress&cs=tinysrgb&w=600', source: 'linarc' },
        { id: 'PHOTO-05', title: 'Exterior brickwork detail', url: 'https://images.pexels.com/photos/1115804/pexels-photo-1115804.jpeg?auto=compress&cs=tinysrgb&w=600', source: 'upload' },
    ],
};