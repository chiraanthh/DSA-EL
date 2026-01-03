import { useState } from 'react';
import TaskList from '../../components/tasks/TaskList';
import TaskForm from '../../components/tasks/TaskForm';
import { Filter } from 'lucide-react';

export default function Tasks() {
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">My Tasks</h1>
                    <p className="text-gray-500 mt-1">Manage and organize your work.</p>
                </div>

                <button className="flex items-center gap-2 text-gray-600 hover:bg-gray-100 px-3 py-2 rounded-lg transition">
                    <Filter className="h-4 w-4" />
                    <span className="text-sm font-medium">Filter</span>
                </button>
            </div>

            {/* Styled to match the page width */}
            <div className="max-w-3xl">
                <TaskForm onTaskCreated={() => setRefreshTrigger(prev => prev + 1)} />
            </div>

            <div className="border-t border-gray-100 pt-6">
                <TaskList refreshTrigger={refreshTrigger} />
            </div>
        </div>
    );
}
