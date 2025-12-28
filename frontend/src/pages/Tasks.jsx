import { useEffect, useState } from "react";
import { getTasks, createTask } from "../services/api";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [error, setError] = useState("");

  // Fetch tasks when page loads
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await getTasks();
      setTasks(res.data);
    } catch (err) {
      setError("Could not load tasks");
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await createTask({ title, deadline });
      setTitle("");
      setDeadline("");
      fetchTasks();
    } catch (err) {
      setError("Failed to create task");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Tasks</h1>

      {/* Add Task Form */}
      <form
        onSubmit={handleAddTask}
        className="flex gap-4 mb-6"
      >
        <input
          type="text"
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border px-3 py-2 rounded w-1/2"
          required
        />

        <input
          type="datetime-local"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          className="border px-3 py-2 rounded"
          required
        />

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Add
        </button>
      </form>

      {error && (
        <div className="text-red-600 mb-4">
          {error}
        </div>
      )}

      {/* Task Table */}
      <div className="bg-white rounded shadow">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b">
              <th className="p-3">Task</th>
              <th className="p-3">Deadline</th>
              <th className="p-3">Risk</th>
            </tr>
          </thead>

          <tbody>
            {tasks.length === 0 && (
              <tr>
                <td colSpan="3" className="p-4 text-gray-500">
                  No tasks yet
                </td>
              </tr>
            )}

            {tasks.map((task) => (
              <tr key={task.id} className="border-b">
                <td className="p-3">{task.title}</td>
                <td className="p-3">
                  {new Date(task.deadline).toLocaleString()}
                </td>
                <td className="p-3">
                  <RiskBadge risk={task.risk} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Risk badge component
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
      className={`${color} text-white px-2 py-1 rounded text-sm`}
    >
      {label}
    </span>
  );
}
