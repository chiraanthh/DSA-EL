import { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../../api/client';
import type { Task } from '../../types';

export default function Stats() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/tasks/')
            .then(res => setTasks(res.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    // Data Processing
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const pending = total - completed;

    // Pie Data - Priority Breakdown
    const highPriority = tasks.filter(t => (t.importance || 0) >= 8).length;
    const medPriority = tasks.filter(t => (t.importance || 0) >= 5 && (t.importance || 0) < 8).length;
    const lowPriority = tasks.filter(t => (t.importance || 0) < 5).length;

    const priorityData = [
        { name: 'Critical/High', value: highPriority },
        { name: 'Medium', value: medPriority },
        { name: 'Low', value: lowPriority },
    ];
    const COLORS = ['#EF4444', '#F59E0B', '#3B82F6'];

    // Mock Trend Data (since we don't store historical completion dates strictly yet, we'll fake a trend for UI demo)
    const trendData = [
        { name: 'Mon', tasks: 2 },
        { name: 'Tue', tasks: 4 },
        { name: 'Wed', tasks: 3 },
        { name: 'Thu', tasks: 7 },
        { name: 'Fri', tasks: completed > 10 ? completed - 5 : 2 },
        { name: 'Sat', tasks: completed > 5 ? 5 : 1 },
        { name: 'Sun', tasks: completed }, // Current state accumulator
    ];

    if (loading) return <div>Loading statistics...</div>;

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-gray-800">Analytics</h1>
                <p className="text-gray-500 mt-1">Insights into your productivity.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Priority Distribution */}
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <h3 className="font-semibold text-gray-700 mb-6">Task Priority Distribution</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={priorityData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {priorityData.map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Weekly Trend */}
                <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                    <h3 className="font-semibold text-gray-700 mb-6">Productivity Trend (Demo)</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart
                                data={trendData}
                                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                <YAxis axisLine={false} tickLine={false} />
                                <Tooltip />
                                <Area type="monotone" dataKey="tasks" stroke="#8884d8" fill="#8884d8" fillOpacity={0.1} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-3 gap-6">
                <div className="bg-blue-50 p-6 rounded-xl">
                    <div className="text-blue-600 font-medium mb-1">Total Tasks</div>
                    <div className="text-4xl font-bold text-blue-900">{total}</div>
                </div>
                <div className="bg-green-50 p-6 rounded-xl">
                    <div className="text-green-600 font-medium mb-1">Completed</div>
                    <div className="text-4xl font-bold text-green-900">{completed}</div>
                </div>
                <div className="bg-orange-50 p-6 rounded-xl">
                    <div className="text-orange-600 font-medium mb-1">Pending</div>
                    <div className="text-4xl font-bold text-orange-900">{pending}</div>
                </div>
            </div>
        </div>
    );
}
