import { NavLink } from "react-router-dom";

export default function Sidebar() {
  return (
    <div className="h-screen w-64 bg-gray-900 text-gray-100 flex flex-col">
      {/* App Title */}
      <div className="px-6 py-5 text-xl font-semibold border-b border-gray-800">
        Task Scheduler
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `block px-4 py-2 rounded-md transition ${
              isActive
                ? "bg-blue-600 text-white"
                : "text-gray-300 hover:bg-gray-800"
            }`
          }
        >
          Dashboard
        </NavLink>

        <NavLink
          to="/tasks"
          className={({ isActive }) =>
            `block px-4 py-2 rounded-md transition ${
              isActive
                ? "bg-blue-600 text-white"
                : "text-gray-300 hover:bg-gray-800"
            }`
          }
        >
          Tasks
        </NavLink>
	<NavLink
  to="/schedule"
  className={({ isActive }) =>
    `block px-4 py-2 rounded-md transition ${
      isActive
        ? "bg-blue-600 text-white"
        : "text-gray-300 hover:bg-gray-800"
    }`
  }
>
  Today’s Schedule
</NavLink>


        <NavLink
          to="/insights"
          className={({ isActive }) =>
            `block px-4 py-2 rounded-md transition ${
              isActive
                ? "bg-blue-600 text-white"
                : "text-gray-300 hover:bg-gray-800"
            }`
          }
        >
          Insights
        </NavLink>
      </nav>

      {/* Logout */}
<div className="px-4 py-4 border-t border-gray-800">
  <button
    onClick={() => {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }}
    className="w-full text-left px-4 py-2 rounded-md text-red-400 hover:bg-gray-800 hover:text-red-300 transition"
  >
    Logout
  </button>
</div>

    </div>
  );
}
