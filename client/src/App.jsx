import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import Tasks from "./pages/Tasks";
import Unauthorized from "./pages/Unauthorized";
import EmployeeTasks from "./pages/EmployeeTasks";
import EmployeeLeaves from "./pages/EmployeeLeaves";
import AdminLeaves from "./pages/AdminLeaves";
import Attendance from "./pages/Attendance";
import AdminAttendance from "./pages/AdminAttendance";
import Notifications from "./pages/Notifications";
import ProtectedRoute from "./routes/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Protected Routes */}
      <Route
        element={
          <ProtectedRoute allowedRoles={["Admin", "Manager", "Employee"]} />
        }
      >
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/employees" element={<Employees />} />
          <Route path="/attendance" element={<Attendance />} />

          {/* Employee Only */}
          <Route element={<ProtectedRoute allowedRoles={["Employee"]} />}>
            <Route path="/my-tasks" element={<EmployeeTasks />} />
            <Route path="/my-leaves" element={<EmployeeLeaves />} />
            <Route path="/notifications" element={<Notifications />} />
          </Route>

          {/* Admin and Manager Only */}
          <Route
            element={<ProtectedRoute allowedRoles={["Admin", "Manager"]} />}
          >
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/leaves" element={<AdminLeaves />} />
            <Route
              path="/attendance-management"
              element={<AdminAttendance />}
            />
          </Route>
        </Route>
      </Route>

      {/* Default Route */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Unknown Routes */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
