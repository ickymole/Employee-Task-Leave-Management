
import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getUnreadCount } from "../api/notificationApi";

function DashboardLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user?.role !== "Employee") {
      setUnreadCount(0);
      return;
    }

    const fetchUnreadCount = async () => {
      try {
        const data = await getUnreadCount();
        setUnreadCount(data.unreadCount || 0);
      } catch (error) {
        console.error("Failed to fetch unread notifications:", error);
      }
    };

    fetchUnreadCount();

    window.addEventListener("notificationsUpdated", fetchUnreadCount);

    return () => {
      window.removeEventListener(
        "notificationsUpdated",
        fetchUnreadCount
      );
    };
  }, [user?.role, location.pathname]);

  const linkClass = ({ isActive }) =>
    `block rounded-lg px-4 py-3 ${
      isActive ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-gray-200"
    }`;

  return (
    <div className="flex min-h-screen bg-gray-100">
      <aside className="w-64 bg-white p-5 shadow-md">
        <h2 className="mb-8 text-xl font-bold text-blue-700">
          Employee Management
        </h2>

        <nav className="space-y-2">
          <NavLink to="/dashboard" className={linkClass}>
            Dashboard
          </NavLink>

          <NavLink to="/employees" className={linkClass}>
            Employees
          </NavLink>

          {["Admin", "Manager"].includes(user?.role) && (
            <NavLink to="/tasks" className={linkClass}>
              Tasks
            </NavLink>
          )}

          {user?.role === "Employee" && (
            <NavLink to="/my-tasks" className={linkClass}>
              My Tasks
            </NavLink>
          )}

          {user?.role === "Employee" && (
            <NavLink to="/my-leaves" className={linkClass}>
              My Leaves
            </NavLink>
          )}

          {["Admin", "Manager"].includes(user?.role) && (
            <NavLink to="/leaves" className={linkClass}>
              Leaves
            </NavLink>
          )}

          {user?.role === "Employee" && (
            <NavLink to="/attendance" className={linkClass}>
              Attendance
            </NavLink>
          )}

          {["Admin", "Manager"].includes(user?.role) && (
            <NavLink to="/attendance-management" className={linkClass}>
              Attendance Management
            </NavLink>
          )}

          {user?.role === "Employee" && (
            <NavLink to="/notifications" className={linkClass}>
              <div className="flex items-center justify-between">
                <span>Notifications</span>

                {unreadCount > 0 && (
                  <span className="rounded-full bg-red-600 px-2 py-1 text-xs font-bold text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </div>
            </NavLink>
          )}
        </nav>

        <div className="mt-10 border-t pt-5">
          <p className="font-semibold">{user?.name}</p>
          <p className="mb-4 text-sm text-gray-500">{user?.role}</p>

          <button
            onClick={logout}
            className="w-full rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 p-8">
        <Outlet />
      </main>
    </div>
  );
}

export default DashboardLayout;
