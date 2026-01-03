import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    CheckSquare,
    Calendar as CalendarIcon,
    LogOut,
    User as UserIcon
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import clsx from 'clsx';
import { useGoogleStore } from '../store/useGoogleStore';

export default function DashboardLayout() {
    const { user, logout } = useAuthStore();
    const { autoSyncEnabled } = useGoogleStore();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { icon: LayoutDashboard, label: 'Overview', path: '/' },
        { icon: CheckSquare, label: 'Tasks', path: '/tasks' },
        { icon: CalendarIcon, label: 'Calendar', path: '/calendar' },
    ];

    return (
        <div className="flex h-screen bg-[#FBFBFB]">
            {/* Sidebar */}
            <aside className="w-64 bg-[#F7F7F5] border-r border-[#EFEFED] flex flex-col">
                <div className="p-4 flex items-center gap-3 mb-4">
                    <div className="w-6 h-6 bg-orange-500 rounded text-white flex items-center justify-center font-bold text-xs">T</div>
                    <span className="font-semibold text-gray-700">TaskFlow</span>
                </div>

                <nav className="flex-1 px-2 space-y-1">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) => clsx(
                                "flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors",
                                isActive
                                    ? "bg-[#EFEFED] text-gray-900 font-medium"
                                    : "text-gray-600 hover:bg-[#EFEFED] hover:text-gray-900"
                            )}
                        >
                            <item.icon className="h-4 w-4" />
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="p-4 border-t border-[#EFEFED]">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-3 py-2 text-sm text-gray-600 hover:text-red-600 hover:bg-red-50 w-full rounded-md transition-colors"
                    >
                        <LogOut className="h-4 w-4" />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* TopBar */}
                <header className="h-12 border-b border-[#EFEFED] bg-white flex items-center justify-between px-6">
                    <div className="text-sm text-gray-500 breadcrumbs">
                        Dashboard / <span className="text-gray-800 font-medium">Overview</span>
                    </div>

                    <div className="flex items-center gap-4">
                        {autoSyncEnabled && (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                                Sync Active
                            </span>
                        )}
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <UserIcon className="h-4 w-4" />
                            {user?.username}
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto p-8">
                    <div className="max-w-5xl mx-auto">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
