import { useEffect, useState } from "react";
import { getStats } from "../services/api";

export default function Insights() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  // Load stats when page opens
  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await getStats();
      setStats(res.data);
    } catch (err) {
      setError("Could not load insights");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">
        Insights
      </h1>

      {error && (
        <div className="text-red-600 mb-4">
          {error}
        </div>
      )}

      {!stats && !error && (
        <p className="text-gray-500">Loading insights...</p>
      )}

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            title="Average Completion Time"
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
    </div>
  );
}

// Reusable stat card component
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
