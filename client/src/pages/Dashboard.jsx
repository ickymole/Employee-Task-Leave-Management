import { useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useAuth } from "../hooks/useAuth";
import { getDashboardOverview } from "../api/dashboardApi";
import { formatDate } from "../utils/formatters";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  StatCard,
  PageHeader,
  PageLoader,
  ErrorState,
  EmptyState,
  StatusBadge,
  PriorityBadge,
  RoleBadge,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  Th,
  Td,
  UsersIcon,
  TasksIcon,
  CheckSquareIcon,
  CheckCircleIcon,
  AlertTriangleIcon,
  ClockIcon,
  CalendarIcon,
  XCircleIcon,
} from "../components/ui";

// Hoisted constants (stable references, no per-render allocation)
const LEAVE_COLORS = ["#f59e0b", "#10b981", "#f43f5e"];
const EMPLOYEE_COLORS = ["#10b981", "#f43f5e"];
const TASK_COLORS = ["#f59e0b", "#6366f1", "#10b981"];

const TOOLTIP_STYLE = {
  borderRadius: 12,
  border: "1px solid #e2e8f0",
  boxShadow: "0 4px 12px rgba(15,23,42,0.08)",
  fontSize: 12,
};

const GRID_CLASS = "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3";

function SectionHeading({ title, description }) {
  return (
    <div className="mt-2">
      <h2 className="text-lg font-semibold tracking-tight text-slate-900">
        {title}
      </h2>
      {description && (
        <p className="mt-0.5 text-sm text-slate-500">{description}</p>
      )}
    </div>
  );
}

function DonutCard({ title, description, data, colors }) {
  const hasData = data.some((item) => item.value > 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        {hasData ? (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={3}
                  stroke="none"
                  label
                >
                  {data.map((entry, index) => (
                    <Cell key={entry.name} fill={colors[index]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="py-16 text-center text-sm text-slate-500">
            No data to display yet.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function Dashboard() {
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchDashboard = async () => {
      try {
        const data = await getDashboardOverview();
        if (active) {
          setDashboard(data.dashboard);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Unable to load dashboard data.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchDashboard();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  };

  const charts = useMemo(() => {
    if (!dashboard) return null;
    const { tasks, leaves, employees } = dashboard;

    return {
      taskBar: [
        { status: "Pending", count: tasks.pending },
        { status: "In Progress", count: tasks.inProgress },
        { status: "Completed", count: tasks.completed },
      ],
      leaveDonut: [
        { name: "Pending", value: leaves.pending },
        { name: "Approved", value: leaves.approved },
        { name: "Rejected", value: leaves.rejected },
      ],
      employeeDonut: [
        { name: "Active", value: employees?.active ?? 0 },
        { name: "Inactive", value: employees?.inactive ?? 0 },
      ],
      taskDonut: [
        { name: "Pending", value: tasks.pending },
        { name: "In Progress", value: tasks.inProgress },
        { name: "Completed", value: tasks.completed },
      ],
    };
  }, [dashboard]);

  if (loading) {
    return <PageLoader label="Loading dashboard..." />;
  }

  if (error || !dashboard) {
    return (
      <ErrorState
        title="Unable to load dashboard"
        message={error || "Unable to load dashboard data."}
        onRetry={handleRetry}
      />
    );
  }

  const isEmployee = user?.role === "Employee";
  const isManagerOrAdmin = user?.role === "Admin" || user?.role === "Manager";
  const recentTasks = dashboard.recentTasks || [];
  const recentLeaves = dashboard.recentLeaves || [];

  const taskStats = (
    <div className={GRID_CLASS}>
      <StatCard
        title="Total Tasks"
        value={dashboard.tasks.total}
        icon={TasksIcon}
        accent="blue"
      />
      <StatCard
        title="Pending Tasks"
        value={dashboard.tasks.pending}
        icon={ClockIcon}
        accent="amber"
      />
      <StatCard
        title="In Progress"
        value={dashboard.tasks.inProgress}
        icon={CheckSquareIcon}
        accent="indigo"
      />
      <StatCard
        title="Completed Tasks"
        value={dashboard.tasks.completed}
        icon={CheckCircleIcon}
        accent="emerald"
      />
      <StatCard
        title="Overdue Tasks"
        value={dashboard.tasks.overdue}
        icon={AlertTriangleIcon}
        accent="rose"
      />
    </div>
  );

  const leaveStats = (
    <div className={GRID_CLASS}>
      <StatCard
        title="Total Leaves"
        value={dashboard.leaves.total}
        icon={CalendarIcon}
        accent="blue"
      />
      <StatCard
        title="Pending Leaves"
        value={dashboard.leaves.pending}
        icon={ClockIcon}
        accent="amber"
      />
      <StatCard
        title="Approved Leaves"
        value={dashboard.leaves.approved}
        icon={CheckCircleIcon}
        accent="emerald"
      />
      <StatCard
        title="Rejected Leaves"
        value={dashboard.leaves.rejected}
        icon={XCircleIcon}
        accent="rose"
      />
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.name || "User"}`}
        description="Here's what's happening across your workspace today."
        badge={<RoleBadge role={user?.role} />}
      />

      {isEmployee && (
        <>
          <SectionHeading title="My Tasks" />
          {taskStats}

          <Card>
            <CardHeader>
              <CardTitle>Task Status Distribution</CardTitle>
              <CardDescription>Your tasks grouped by status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={charts.taskBar}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#e2e8f0"
                    />
                    <XAxis
                      dataKey="status"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "#64748b", fontSize: 12 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "#64748b", fontSize: 12 }}
                    />
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      cursor={{ fill: "#f1f5f9" }}
                    />
                    <Bar
                      dataKey="count"
                      fill="#6366f1"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={64}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <SectionHeading title="My Leaves" />
          {leaveStats}

          <DonutCard
            title="Leave Status Distribution"
            description="Your leave requests grouped by status"
            data={charts.leaveDonut}
            colors={LEAVE_COLORS}
          />
        </>
      )}

      {isManagerOrAdmin && (
        <>
          <SectionHeading title="Employee Overview" />
          <div className={GRID_CLASS}>
            <StatCard
              title="Total Employees"
              value={dashboard.employees.total}
              icon={UsersIcon}
              accent="blue"
            />
            <StatCard
              title="Active Employees"
              value={dashboard.employees.active}
              icon={CheckCircleIcon}
              accent="emerald"
            />
            <StatCard
              title="Inactive Employees"
              value={dashboard.employees.inactive}
              icon={XCircleIcon}
              accent="rose"
            />
          </div>

          <SectionHeading title="Task Overview" />
          {taskStats}

          <SectionHeading title="Leave Overview" />
          {leaveStats}

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
            <DonutCard
              title="Employee Status"
              description="Active vs inactive workforce"
              data={charts.employeeDonut}
              colors={EMPLOYEE_COLORS}
            />
            <DonutCard
              title="Task Status"
              description="Distribution across all tasks"
              data={charts.taskDonut}
              colors={TASK_COLORS}
            />
            <DonutCard
              title="Leave Status"
              description="Distribution across all requests"
              data={charts.leaveDonut}
              colors={LEAVE_COLORS}
            />
          </div>
        </>
      )}

      <div className="grid grid-cols-1 gap-6 2xl:grid-cols-2">
        <section>
          <SectionHeading title="Recent Tasks" />
          <div className="mt-3">
            {recentTasks.length > 0 ? (
              <TableContainer>
                <Table>
                  <TableHead>
                    <tr>
                      <Th>Task</Th>
                      <Th>Priority</Th>
                      <Th>Status</Th>
                      <Th>Due Date</Th>
                    </tr>
                  </TableHead>
                  <tbody>
                    {recentTasks.map((task) => (
                      <TableRow key={task._id}>
                        <Td className="font-medium text-slate-900">
                          {task.title}
                        </Td>
                        <Td>
                          <PriorityBadge priority={task.priority} />
                        </Td>
                        <Td>
                          <StatusBadge status={task.status} />
                        </Td>
                        <Td className="whitespace-nowrap">
                          {formatDate(task.dueDate)}
                        </Td>
                      </TableRow>
                    ))}
                  </tbody>
                </Table>
              </TableContainer>
            ) : (
              <EmptyState
                icon={TasksIcon}
                title="No recent tasks found."
                description=""
              />
            )}
          </div>
        </section>

        <section>
          <SectionHeading title="Recent Leaves" />
          <div className="mt-3">
            {recentLeaves.length > 0 ? (
              <TableContainer>
                <Table>
                  <TableHead>
                    <tr>
                      <Th>Leave Type</Th>
                      <Th>Start Date</Th>
                      <Th>End Date</Th>
                      <Th>Status</Th>
                    </tr>
                  </TableHead>
                  <tbody>
                    {recentLeaves.map((leave) => (
                      <TableRow key={leave._id}>
                        <Td className="font-medium text-slate-900">
                          {leave.leaveType}
                        </Td>
                        <Td className="whitespace-nowrap">
                          {formatDate(leave.startDate)}
                        </Td>
                        <Td className="whitespace-nowrap">
                          {formatDate(leave.endDate)}
                        </Td>
                        <Td>
                          <StatusBadge status={leave.status} />
                        </Td>
                      </TableRow>
                    ))}
                  </tbody>
                </Table>
              </TableContainer>
            ) : (
              <EmptyState
                icon={CalendarIcon}
                title="No recent leaves found."
                description=""
              />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Dashboard;
