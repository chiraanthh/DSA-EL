import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import DashboardLayout from "./layout/DashboardLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Tasks from "./pages/Tasks";
import Schedule from "./pages/Schedule";
import Insights from "./pages/Insights";
import Dashboard from "./pages/Dashboard";


export default function App() {
  return (
    <Router>
      <Routes>
        {/* Login first */}
        <Route path="/login" element={<Login />} />

	<Route path="/signup" element={<Signup />} />


        {/* Protected routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <Dashboard />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/tasks"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <Tasks />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
	<Route
  path="/schedule"
  element={
    <ProtectedRoute>
      <DashboardLayout>
        <Schedule />
      </DashboardLayout>
    </ProtectedRoute>
  }
/>


        <Route
          path="/insights"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <Insights />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* Default redirect */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}
