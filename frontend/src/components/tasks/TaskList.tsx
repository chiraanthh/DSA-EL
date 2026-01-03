import { useEffect, useState } from 'react';
import api from '../../api/client';
import type { Task } from '../../types';
import { CheckCircle2, Circle, Clock, Trash2, Calendar as CalendarIcon } from 'lucide-react';
import clsx from 'clsx';
import { useGoogleLogin } from '@react-oauth/google';
import { useAuthStore } from '../../store/useAuthStore';

export default function TaskList({ refreshTrigger }: { refreshTrigger: number }) {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [syncingId, setSyncingId] = useState<number | null>(null);
    const { user } = useAuthStore();

    const fetchTasks = async () => {
        try {
            const response = await api.get('/tasks/');
            setTasks(response.data);
        } catch (error) {
            console.error('Failed to fetch tasks', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, [refreshTrigger]);

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure?')) return;
        try {
            await api.delete(`/tasks/${id}`);
            setTasks(tasks.filter(t => t.id !== id));
        } catch (error) {
            console.error('Failed to delete', error);
        }
    };

    const handleToggleStatus = async (task: Task) => {
        try {
            const newStatus = task.status === 'completed' ? 'todo' : 'completed';
            // Optimistic update
            setTasks(tasks.map(t => t.id === task.id ? { ...t, status: newStatus } : t));
            await api.put(`/tasks/${task.id}`, { status: newStatus });
        } catch (error) {
            console.error('Failed to toggle status', error);
            fetchTasks(); // Revert on error
        }
    };

    const loginForCalendar = useGoogleLogin({
        scope: 'https://www.googleapis.com/auth/calendar.events',
        hint: user?.email,
        onSuccess: async (tokenResponse) => {
            if (syncingId) {
                try {
                    // Call backend to sync
                    await api.post(`/calendar/sync/${syncingId}`, {
                        access_token: tokenResponse.access_token
                    });
                    alert('Task synced to Google Calendar!');
                    fetchTasks();
                } catch (err) {
                    console.error(err);
                    alert('Failed to sync to calendar');
                } finally {
                    setSyncingId(null);
                }
            }
        },
        onError: () => {
            alert('Calendar permission failed');
            setSyncingId(null);
        }
    });

    const handleSyncClick = (id: number) => {
        setSyncingId(id);
        loginForCalendar();
    };

    // Safe priority calculation that handles potentially missing values
    const calculatePriority = (t: Task) => {
        return ((t.importance || 5) * 0.6) + ((t.urgency || 5) * 0.4);
    };

    // Sort by backend priority_score if available, otherwise fallback to frontend calc
    const sortedTasks = [...tasks].sort((a, b) => {
        const scoreA = a.priority_score ?? calculatePriority(a);
        const scoreB = b.priority_score ?? calculatePriority(b);
        return scoreB - scoreA;
    });

    if (loading) return <div>Loading tasks...</div>;

    return (
        <div className="space-y-4">
            {sortedTasks.length === 0 && (
                <p className="text-gray-500 text-center py-8">No tasks found. Create one!</p>
            )}

            {sortedTasks.map((task) => (
                <div key={task.id} className="bg-white p-4 rounded-lg shadow border border-gray-100 flex items-start justify-between">
                    <div className="flex gap-3">
                        <button
                            onClick={() => handleToggleStatus(task)}
                            aria-label="Toggle status"
                            className="mt-1"
                        >
                            {task.status === 'completed' ? (
                                <CheckCircle2 className="text-green-500 h-6 w-6" />
                            ) : (
                                <Circle className="text-gray-300 h-6 w-6" />
                            )}
                        </button>

                        <div>
                            <h3 className={clsx("font-medium", task.status === 'completed' && "line-through text-gray-400")}>{task.title}</h3>
                            {task.description && <p className="text-sm text-gray-600 mt-1">{task.description}</p>}

                            <div className="flex gap-4 mt-2 text-xs text-gray-500">
                                <span className="flex items-center gap-1 font-semibold text-blue-600">
                                    Smart Score: {(task.priority_score ?? calculatePriority(task)).toFixed(1)}
                                </span>
                                <span className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" /> Created: {new Date(task.created_at).toLocaleDateString()}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <button
                            onClick={() => handleSyncClick(task.id)}
                            className={clsx(
                                "p-2 rounded transition",
                                task.calendar_event_id ? "text-green-600 bg-green-50" : "text-gray-400 hover:text-blue-500 hover:bg-blue-50"
                            )}
                            title={task.calendar_event_id ? "Synced to Calendar" : "Sync to Google Calendar"}
                            disabled={!!task.calendar_event_id}
                        >
                            <CalendarIcon className="h-5 w-5" />
                        </button>
                        <button
                            onClick={() => handleDelete(task.id)}
                            className="p-2 text-gray-400 hover:text-red-500 transition hover:bg-red-50 rounded"
                            aria-label="Delete task"
                        >
                            <Trash2 className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}
