import { useState } from 'react';
import api from '../../api/client';
import { Plus } from 'lucide-react';
import { useGoogleStore } from '../../store/useGoogleStore';

export default function TaskForm({ onTaskCreated }: { onTaskCreated: () => void }) {
    const [isOpen, setIsOpen] = useState(false);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [importance, setImportance] = useState(5);
    const [urgency, setUrgency] = useState(5);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = {
                title,
                description,
                importance,
                urgency,
                status: 'todo'
            };

            const response = await api.post('/tasks/', payload);

            // Auto-Sync Logic
            const { autoSyncEnabled, accessToken } = useGoogleStore.getState();
            if (autoSyncEnabled && accessToken) {
                try {
                    // Removed extra spaces in the URL
                    await api.post(`/calendar/sync/${response.data.id}`, { access_token: accessToken });
                    console.log("Auto-synced to calendar");
                } catch (e) {
                    console.error("Auto-sync failed", e);
                }
            }

            setTitle('');
            setDescription('');
            setImportance(5);
            setUrgency(5);
            setIsOpen(false);
            onTaskCreated();
        } catch (error) {
            console.error('Failed to create task', error);
        }
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-500 hover:text-blue-500 transition flex items-center justify-center gap-2 font-medium"
            >
                <Plus className="h-5 w-5" />
                Add New Task
            </button>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="bg-white p-4 rounded-lg shadow border border-blue-100 mb-6">
            <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Task Title</label>
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="What needs to be done?"
                    required
                />
            </div>

            <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Details..."
                    rows={2}
                />
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Importance (1-10)</label>
                    <input
                        type="range"
                        min="1"
                        max="10"
                        value={importance}
                        onChange={(e) => setImportance(parseInt(e.target.value))}
                        className="w-full"
                    />
                    <div className="text-right text-xs text-gray-500">{importance}</div>
                </div>
                <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Urgency (1-10)</label>
                    <input
                        type="range"
                        min="1"
                        max="10"
                        value={urgency}
                        onChange={(e) => setUrgency(parseInt(e.target.value))}
                        className="w-full"
                    />
                    <div className="text-right text-xs text-gray-500">{urgency}</div>
                </div>
            </div>

            <div className="flex gap-2 justify-end">
                <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                    Add Task
                </button>
            </div>
        </form>
    );
}
