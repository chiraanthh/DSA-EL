import { useEffect, useState } from "react";
import { getSchedule, getStats } from "../services/api";

export default function Dashboard() {
  const [schedule, setSchedule] = useState([]);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [scheduleRes, statsRes] = await Promise.all([
        getSchedule(),
        getStats(),
      ]);
      setSchedule(scheduleRes.data.slice(0, 3)); // show top 3 tasks
      setStats(statsRes.data);
    } catch (err) {
      setError("Could not load dashboard data");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">
        Dashboard
      </h1>

      {error && (
        <div className="text-red-600 mb-4">
          {error}
        </div>
      )}

      {/* Notification Banner */}
      {schedule.some((t) => t.risk === "high") && (
        <div className="bg-red-100 text-red-700 p-4 rounded mb-6">
          ⚠️ You have tasks at high risk today. Consider starting early.
        </div>
      )}

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard
            title="Avg Completion Time"
            value={`${stats.avg_completion_time} hrs`}
          />
          <StatCard
            title="On-Time Probability"
            value={`${stats.on_time_probability}%`}
          />
          <StatCard
            title="Tasks At Risk"
            value={stats.tasks_at_risk}
          />
        </div>
      )}

      {/* Today’s Schedule Preview */}
      <div className="bg-white rounded shadow">
        <div className="border-b p-4 font-medium">
          Today’s Top Priorities
        </div>

        {schedule.length === 0 && (
          <div className="p-4 text-gray-500">
            No tasks scheduled
          </div>
        )}

        {schedule.map((task, index) => (
          <div
            key={task.id}
            className="flex justify-between items-center p-4 border-b"
          >
            <div>
              <p className="font-medium">
                {index + 1}. {task.title}
              </p>
              <p className="text-sm text-gray-500">
                {new Date(task.deadline).toLocaleString()}
              </p>
            </div>
            <RiskBadge risk={task.risk} />
          </div>
        ))}
      </div>
    </div>
  );
}

// Small reusable components
function StatCard({ title, value }) {
  return (
    <div className="bg-white p-6 rounded shadow">
      <p className="text-sm text-gray-500 mb-1">
        {title}
      </p>
      <p className="text-2xl font-semibold">
        {value}
      </p>
    </div>
  );
}

function RiskBadge({ risk }) {
  let color = "bg-green-500";
  let label = "Low";

  if (risk === "medium") {
    color = "bg-yellow-500";
    label = "Medium";
  }

  if (risk === "high") {
    color = "bg-red-500";
    label = "High";
  }

  return (
    <span
      className={`${color} text-white px-3 py-1 rounded-full text-sm`}
    >
      {label}
    </span>
  );
}
