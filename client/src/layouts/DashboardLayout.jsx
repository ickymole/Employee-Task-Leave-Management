import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getUnreadCount } from "../api/notificationApi";
import { getInitials } from "../utils/formatters";
import {
  WorkNestLogo,
  DashboardIcon,
  UsersIcon,
  TasksIcon,
  CheckSquareIcon,
  CalendarIcon,
  ClockIcon,
  BellIcon,
  LogoutIcon,
  MenuIcon,
  CloseIcon,
  ChevronDownIcon,
  RoleBadge,
  Dropdown,
} from "../components/ui";

const PAGE_TITLES = [
  { prefix: "/dashboard", title: "Dashboard", subtitle: "Workspace overview & analytics" },
  { prefix: "/employees/", title: "Employee Profile", subtitle: "Detailed employee record" },
  { prefix: "/employees", title: "Employees", subtitle: "Manage workforce directory" },
  { prefix: "/tasks/", title: "Task Details", subtitle: "Task progress & assignment" },
  { prefix: "/tasks", title: "Task Management", subtitle: "Create, assign & track tasks" },
  { prefix: "/my-tasks/", title: "Task Details", subtitle: "Task specification & status" },
  { prefix: "/my-tasks", title: "My Tasks", subtitle: "Assigned deliverables & status" },
  { prefix: "/leaves", title: "Leave Management", subtitle: "Review employee leave requests" },
  { prefix: "/my-leaves", title: "My Leaves", subtitle: "Apply & track leave requests" },
  { prefix: "/attendance-management", title: "Attendance Management", subtitle: "Organization attendance logs" },
  { prefix: "/attendance", title: "My Attendance", subtitle: "Daily check-in & work hours" },
  { prefix: "/notifications", title: "Notifications", subtitle: "Task & leave updates" },
];

function DashboardLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isManagerOrAdmin = user?.role === "Admin" || user?.role === "Manager";
  const isEmployee = user?.role === "Employee";

  useEffect(() => {
    if (!isEmployee) return undefined;

    let active = true;
    const fetchUnreadCount = async () => {
      try {
        const data = await getUnreadCount();
        if (active) {
          setUnreadCount(data.unreadCount || 0);
        }
      } catch (error) {
        console.error("Failed to fetch unread notifications:", error);
      }
    };

    fetchUnreadCount();
    window.addEventListener("notificationsUpdated", fetchUnreadCount);

    return () => {
      active = false;
      window.removeEventListener("notificationsUpdated", fetchUnreadCount);
    };
  }, [isEmployee, location.pathname]);

  const currentMeta =
    PAGE_TITLES.find((item) => location.pathname.startsWith(item.prefix)) || {
      title: "WorkNest",
      subtitle: "Employee Task & Attendance Management",
    };

  const todayFormatted = new Date().toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const navSections = [
    {
      label: "Overview",
      items: [
        {
          to: "/dashboard",
          label: "Dashboard",
          icon: DashboardIcon,
          visible: true,
        },
        {
          to: "/employees",
          label: "Employees",
          icon: UsersIcon,
          visible: isManagerOrAdmin,
        },
      ],
    },
    {
      label: "Operations",
      items: [
        {
          to: "/tasks",
          label: "Tasks",
          icon: TasksIcon,
          visible: isManagerOrAdmin,
        },
        {
          to: "/my-tasks",
          label: "My Tasks",
          icon: CheckSquareIcon,
          visible: isEmployee,
        },
        {
          to: "/leaves",
          label: "Leave Requests",
          icon: CalendarIcon,
          visible: isManagerOrAdmin,
        },
        {
          to: "/my-leaves",
          label: "My Leaves",
          icon: CalendarIcon,
          visible: isEmployee,
        },
        {
          to: "/attendance-management",
          label: "Attendance",
          icon: ClockIcon,
          visible: isManagerOrAdmin,
        },
        {
          to: "/attendance",
          label: "My Attendance",
          icon: ClockIcon,
          visible: isEmployee,
        },
        {
          to: "/notifications",
          label: "Notifications",
          icon: BellIcon,
          visible: isEmployee,
          badge: unreadCount,
        },
      ],
    },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-[#0F172A] text-slate-300">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
        <NavLink
          to="/dashboard"
          onClick={() => setMobileMenuOpen(false)}
          className="focus:outline-none"
        >
          <WorkNestLogo light className="h-9 w-9" />
        </NavLink>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <CloseIcon className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 space-y-6 overflow-y-auto px-3.5 py-6">
        {navSections.map((section) => {
          const visibleItems = section.items.filter((item) => item.visible);
          if (visibleItems.length === 0) return null;

          return (
            <div key={section.label}>
              <p className="mb-2.5 px-3 text-[11px] font-semibold tracking-widest text-slate-500 uppercase">
                {section.label}
              </p>

              <nav className="space-y-1">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                          isActive
                            ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-indigo-950/50"
                            : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span className="flex items-center gap-3">
                            <Icon
                              className={`h-[18px] w-[18px] transition-colors ${
                                isActive
                                  ? "text-white"
                                  : "text-slate-400 group-hover:text-indigo-400"
                              }`}
                            />
                            <span>{item.label}</span>
                          </span>

                          {item.badge > 0 && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                                isActive
                                  ? "bg-white/20 text-white"
                                  : "bg-indigo-500 text-white"
                              }`}
                            >
                              {item.badge > 99 ? "99+" : item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          );
        })}
      </div>

      {/* Bottom User Card */}
      <div className="border-t border-slate-800/80 p-3.5">
        <div className="flex items-center gap-3 rounded-xl bg-slate-800/60 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 text-xs font-bold text-white shadow-sm">
            {getInitials(user?.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              {user?.name || "User"}
            </p>
            <p className="truncate text-xs text-slate-400">{user?.role}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            aria-label="Sign out"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-500/20 hover:text-rose-300"
          >
            <LogoutIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F4F7FB]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-800 lg:sticky lg:top-0 lg:block lg:h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[82vw] shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top White Navigation Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-xl border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 lg:hidden"
            >
              <MenuIcon className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-slate-900 sm:text-lg">
                {currentMeta.title}
              </h2>
              <p className="hidden truncate text-xs text-slate-500 sm:block">
                {currentMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Date Pill */}
            <div className="hidden items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 md:flex">
              <CalendarIcon className="h-3.5 w-3.5 text-indigo-500" />
              <span>{todayFormatted}</span>
            </div>

            {/* Notification Indicator (Employee) */}
            {isEmployee && (
              <button
                type="button"
                onClick={() => navigate("/notifications")}
                aria-label="View notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-indigo-600"
              >
                <BellIcon className="h-[18px] w-[18px]" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>
            )}

            {/* Profile Dropdown */}
            <Dropdown
              trigger={(open) => (
                <button
                  type="button"
                  className={`flex items-center gap-2.5 rounded-xl border px-2.5 py-1.5 text-left transition-colors ${
                    open
                      ? "border-indigo-300 bg-indigo-50/40"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 text-xs font-bold text-white">
                    {getInitials(user?.name)}
                  </div>
                  <div className="hidden text-left sm:block">
                    <p className="max-w-[130px] truncate text-xs font-semibold text-slate-800">
                      {user?.name || "User"}
                    </p>
                    <p className="text-[11px] text-slate-500">{user?.role}</p>
                  </div>
                  <ChevronDownIcon className="hidden h-4 w-4 text-slate-400 sm:block" />
                </button>
              )}
            >
              <div className="border-b border-slate-100 px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {user?.name}
                  </p>
                  <RoleBadge role={user?.role} />
                </div>
                {user?.email && (
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {user.email}
                  </p>
                )}
              </div>

              <div className="py-1">
                <button
                  type="button"
                  onClick={() => navigate("/dashboard")}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                >
                  <DashboardIcon className="h-4 w-4 text-slate-400" />
                  Dashboard
                </button>

                {isEmployee && (
                  <>
                    <button
                      type="button"
                      onClick={() => navigate("/attendance")}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <ClockIcon className="h-4 w-4 text-slate-400" />
                      My Attendance
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/notifications")}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <span className="flex items-center gap-2.5">
                        <BellIcon className="h-4 w-4 text-slate-400" />
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                          {unreadCount}
                        </span>
                      )}
                    </button>
                  </>
                )}

                {isManagerOrAdmin && (
                  <>
                    <button
                      type="button"
                      onClick={() => navigate("/employees")}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <UsersIcon className="h-4 w-4 text-slate-400" />
                      Employees
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/tasks")}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <TasksIcon className="h-4 w-4 text-slate-400" />
                      Task Board
                    </button>
                  </>
                )}
              </div>

              <div className="border-t border-slate-100 pt-1">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50"
                >
                  <LogoutIcon className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </Dropdown>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
