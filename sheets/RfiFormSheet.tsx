import React, { useState } from 'react';
import type { RfiData } from '../types';
import { BottomSheet } from '../components/BottomSheet';

interface RfiFormSheetProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (rfi: RfiData) => void;
}

export const RfiFormSheet: React.FC<RfiFormSheetProps> = ({ isOpen, onClose, onSave }) => {
    const [formData, setFormData] = useState({ title: '', type: 'General Inquiry', question: '' });
    
    const handleSave = () => {
        if (!formData.title.trim() || !formData.question.trim()) {
            return;
        }
        const newRfi: RfiData = { id: Date.now(), ...formData };
        onSave(newRfi);
        setFormData({ title: '', type: 'General Inquiry', question: '' });
    };

    return (
        <BottomSheet isOpen={isOpen} onClose={onClose} title="Create RFI">
            <div className="p-4 space-y-4">
                <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Title</label>
                    <input type="text" value={formData.title} onChange={e => setFormData(p => ({...p, title: e.target.value}))} className="mt-1 w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-2 text-gray-900 dark:text-white" />
                </div>
                <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Type</label>
                    <select value={formData.type} onChange={e => setFormData(p => ({...p, type: e.target.value}))} className="mt-1 w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-2 text-gray-900 dark:text-white">
                        <option>General Inquiry</option>
                        <option>Design Clarification</option>
                    </select>
                </div>
                <div>
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Question</label>
                    <textarea value={formData.question} onChange={e => setFormData(p => ({...p, question: e.target.value}))} rows={4} className="mt-1 w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg p-2 text-gray-900 dark:text-white" />
                </div>
                <button onClick={handleSave} className="w-full bg-blue-500 text-white font-bold p-3 rounded-lg disabled:opacity-50" disabled={!formData.title.trim() || !formData.question.trim()}>Save Draft</button>
            </div>
        </BottomSheet>
    );
};
