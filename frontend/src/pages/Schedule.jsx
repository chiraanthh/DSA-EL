import { useEffect, useState } from "react";
import { getSchedule } from "../services/api";

export default function Schedule() {
  const [schedule, setSchedule] = useState([]);
  const [error, setError] = useState("");

  // Load schedule when page opens
  useEffect(() => {
    fetchSchedule();
  }, []);

  const fetchSchedule = async () => {
    try {
      const res = await getSchedule();
      setSchedule(res.data);
    } catch (err) {
      setError("Could not load schedule");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">
        Today’s Schedule
      </h1>

      {error && (
        <div className="text-red-600 mb-4">
          {error}
        </div>
      )}

      <div className="bg-white rounded shadow divide-y">
        {schedule.length === 0 && (
          <div className="p-4 text-gray-500">
            No scheduled tasks
          </div>
        )}

        {schedule.map((task, index) => (
          <div
            key={task.id}
            className="flex items-center justify-between p-4"
          >
            <div>
              <p className="font-medium">
                {index + 1}. {task.title}
              </p>
              <p className="text-sm text-gray-500">
                Deadline:{" "}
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

// Risk indicator
function RiskBadge({ risk }) {
  let color = "bg-green-500";
  let label = "Low Risk";

  if (risk === "medium") {
    color = "bg-yellow-500";
    label = "Medium Risk";
  }

  if (risk === "high") {
    color = "bg-red-500";
    label = "High Risk";
  }

  return (
    <span
      className={`${color} text-white px-3 py-1 rounded-full text-sm`}
    >
      {label}
    </span>
  );
}
