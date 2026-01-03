import { useState } from 'react';
import TaskList from '../components/tasks/TaskList';
import TaskForm from '../components/tasks/TaskForm';
import { useAuthStore } from '../store/useAuthStore';
import { useGoogleStore } from '../store/useGoogleStore';
import { LogOut, LayoutDashboard, Calendar } from 'lucide-react';
import { useGoogleLogin } from '@react-oauth/google';
import clsx from 'clsx';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
    const { user, logout } = useAuthStore();
    const { autoSyncEnabled, setAccessToken, setAutoSyncEnabled } = useGoogleStore();
    const navigate = useNavigate();
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const loginForCalendar = useGoogleLogin({
        scope: 'https://www.googleapis.com/auth/calendar.events',
        hint: user?.email, // Ensure they sign in with the same account
        onSuccess: (tokenResponse) => {
            setAccessToken(tokenResponse.access_token);
            setAutoSyncEnabled(true);
        },
        onError: () => {
            alert('Failed to enable auto-sync');
            setAutoSyncEnabled(false);
        }
    });

    const toggleAutoSync = () => {
        if (autoSyncEnabled) {
            setAutoSyncEnabled(false);
        } else {
            loginForCalendar();
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center gap-2">
                            <LayoutDashboard className="h-6 w-6 text-blue-600" />
                            <h1 className="text-xl font-bold text-gray-900">TaskFlow</h1>
                        </div>
                        <div className="flex items-center gap-6">
                            <button
                                onClick={toggleAutoSync}
                                className={clsx(
                                    "flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition",
                                    autoSyncEnabled ? "bg-green-100 text-green-700 hover:bg-green-200" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                )}
                            >
                                <Calendar className="h-4 w-4" />
                                {autoSyncEnabled ? "Auto-Sync ON" : "Enable Auto-Sync"}
                            </button>

                            <div className="flex items-center gap-4">
                                <span className="text-sm text-gray-700">Welcome, {user?.username}</span>
                                <button
                                    onClick={handleLogout}
                                    className="p-2 text-gray-400 hover:text-gray-600 transition"
                                    title="Logout"
                                >
                                    <LogOut className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 sticky top-8">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">Create Task</h2>
                            <TaskForm onTaskCreated={() => setRefreshTrigger(prev => prev + 1)} />
                        </div>
                    </div>

                    <div className="lg:col-span-2">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-full">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-lg font-semibold text-gray-900">Your Tasks</h2>
                                <div className="text-sm text-gray-500">Sorted by Smart Priority</div>
                            </div>
                            <TaskList refreshTrigger={refreshTrigger} />
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
