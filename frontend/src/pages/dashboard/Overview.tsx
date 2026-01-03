import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import api from '../../api/client';
import type { Task } from '../../types';
import TaskList from '../../components/tasks/TaskList';
import { Plus, Zap, Clock } from 'lucide-react';
import { useGoogleStore } from '../../store/useGoogleStore';

export default function Overview() {
    const { user } = useAuthStore();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [quickTitle, setQuickTitle] = useState('');

    // Quick Add Params for Smart Score
    const [importance, setImportance] = useState(5);
    const [urgency, setUrgency] = useState(5);

    // Stats
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const pending = total - completed;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    const fetchTasks = async () => {
        try {
            const res = await api.get('/tasks/');
            setTasks(res.data);
        } catch (err) { console.error(err); }
    };

    useEffect(() => { fetchTasks(); }, []);

    const handleQuickAdd = async () => {
        if (!quickTitle.trim()) return;

        try {
            const payload = {
                title: quickTitle,
                importance,
                urgency,
                description: '',
                status: 'todo'
            };

            const res = await api.post('/tasks/', payload);

            // Auto-Sync
            const { autoSyncEnabled, accessToken } = useGoogleStore.getState();
            if (autoSyncEnabled && accessToken) {
                api.post(`/calendar/sync/${res.data.id}`, { access_token: accessToken })
                    .catch(console.error);
            }

            setQuickTitle('');
            setImportance(5);
            setUrgency(5);
            fetchTasks();
        } catch (err) {
            console.error(err);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') handleQuickAdd();
    };

    return (
        <div className="space-y-8">
            {/* Greeting */}
            <div>
                <h1 className="text-3xl font-bold text-gray-800">Good afternoon, {user?.username}</h1>
                <p className="text-gray-500 mt-1">Here is what's on your plate today.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-4 gap-4">
                <StatCard label="Total Tasks" value={total} color="bg-blue-50 text-blue-700" />
                <StatCard label="Completed" value={completed} color="bg-green-50 text-green-700" />
                <StatCard label="Pending" value={pending} color="bg-orange-50 text-orange-700" />
                <StatCard label="Completion" value={`${percentage}%`} color="bg-purple-50 text-purple-700" />
            </div>

            {/* Quick Add Bar */}
            <div className="bg-white p-2 pl-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
                <div className="flex-1 flex items-center gap-3">
                    <Plus className="text-gray-400 h-5 w-5" />
                    <input
                        type="text"
                        placeholder="What needs to be done?"
                        className="flex-1 outline-none text-gray-700 placeholder-gray-400 py-2"
                        value={quickTitle}
                        onChange={(e) => setQuickTitle(e.target.value)}
                        onKeyDown={handleKeyDown}
                    />
                </div>

                {/* Smart Inputs */}
                <div className="flex items-center gap-3 border-l border-gray-100 pl-4 pr-2">
                    <div className="flex items-center gap-1" title="Importance">
                        <Zap className="h-4 w-4 text-amber-500" />
                        <select
                            value={importance}
                            onChange={(e) => setImportance(Number(e.target.value))}
                            className="bg-transparent text-sm font-medium text-gray-600 outline-none cursor-pointer hover:bg-gray-50 rounded py-1"
                        >
                            <option value="2">Low Imp</option>
                            <option value="5">Medium Imp</option>
                            <option value="8">High Imp</option>
                            <option value="10">Critical</option>
                        </select>
                    </div>

                    <div className="flex items-center gap-1" title="Urgency">
                        <Clock className="h-4 w-4 text-red-500" />
                        <select
                            value={urgency}
                            onChange={(e) => setUrgency(Number(e.target.value))}
                            className="bg-transparent text-sm font-medium text-gray-600 outline-none cursor-pointer hover:bg-gray-50 rounded py-1"
                        >
                            <option value="2">Whenever</option>
                            <option value="5">Soonish</option>
                            <option value="8">Urgent</option>
                            <option value="10">Immediate</option>
                        </select>
                    </div>

                    <button
                        onClick={handleQuickAdd}
                        className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 transition"
                    >
                        Add
                    </button>
                </div>
            </div>

            {/* Upcoming Tasks */}
            <div>
                <h2 className="text-lg font-semibold text-gray-700 mb-4">Upcoming Tasks</h2>
                <TaskList refreshTrigger={total} />
            </div>
        </div>
    );
}

function StatCard({ label, value, color }: { label: string, value: string | number, color: string }) {
    return (
        <div className={`p-4 rounded-xl border border-gray-100 ${color} bg-opacity-50`}>
            <div className="text-2xl font-bold mb-1">{value}</div>
            <div className="text-xs font-medium opacity-80 uppercase tracking-wide">{label}</div>
        </div>
    );
}
