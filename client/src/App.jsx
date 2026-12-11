import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "./routes/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";
import { PageLoader } from "./components/ui";

// Route-level code splitting: each page (and heavy deps such as recharts)
// is only downloaded when first visited.
const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Employees = lazy(() => import("./pages/Employees"));
const Tasks = lazy(() => import("./pages/Tasks"));
const Unauthorized = lazy(() => import("./pages/Unauthorized"));
const EmployeeTasks = lazy(() => import("./pages/EmployeeTasks"));
const EmployeeLeaves = lazy(() => import("./pages/EmployeeLeaves"));
const AdminLeaves = lazy(() => import("./pages/AdminLeaves"));
const Attendance = lazy(() => import("./pages/Attendance"));
const AdminAttendance = lazy(() => import("./pages/AdminAttendance"));
const Notifications = lazy(() => import("./pages/Notifications"));

function App() {
  return (
    <Suspense fallback={<PageLoader label="Loading..." />}>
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
    </Suspense>
  );
}

export default App;
