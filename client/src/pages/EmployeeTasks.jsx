import { useCallback, useEffect, useState } from "react";
import { getMyTasks, updateMyTaskStatus } from "../api/employeeTaskApi";
import { formatDate } from "../utils/formatters";
import {
  Alert,
  Badge,
  Card,
  CardTitle,
  CheckSquareIcon,
  EmptyState,
  LoadingSpinner,
  PageHeader,
  PriorityBadge,
  Select,
  StatusBadge,
  Table,
  TableContainer,
  TableHead,
  TableRow,
  Td,
  Th,
} from "../components/ui";

const STATUS_OPTIONS = ["Pending", "In Progress", "Completed"];

function EmployeeTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingTask, setUpdatingTask] = useState(null);

  // No synchronous setState before the first await (safe to call from effects).
  const fetchTasks = useCallback(async () => {
    try {
      const response = await getMyTasks();
      setTasks(response.tasks || []);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load your tasks");
    } finally {
      setLoading(false);
    }
  }, []);

  // Deferred to a microtask so the initial fetch never sets state synchronously
  // inside the effect body (react-hooks/set-state-in-effect).
  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) fetchTasks();
    });
    return () => {
      cancelled = true;
    };
  }, [fetchTasks]);

  const handleStatusChange = async (taskId, status) => {
    try {
      setUpdatingTask(taskId);
      setError("");

      await updateMyTaskStatus(taskId, status);
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update task status");
    } finally {
      setUpdatingTask(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Tasks"
        description="View your assigned tasks and update their progress."
        badge={<Badge tone="indigo">Total: {tasks.length}</Badge>}
      />

      <Alert type="error" message={error} onDismiss={() => setError("")} />

      {loading ? (
        <Card className="p-8">
          <LoadingSpinner label="Loading tasks..." />
        </Card>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquareIcon}
          title="No tasks assigned"
          description="No tasks assigned to you yet."
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block">
            <TableContainer>
              <Table>
                <TableHead>
                  <tr>
                    <Th>Task</Th>
                    <Th>Priority</Th>
                    <Th>Due Date</Th>
                    <Th>Status</Th>
                    <Th>Update Status</Th>
                  </tr>
                </TableHead>
                <tbody>
                  {tasks.map((task) => (
                    <TableRow key={task._id}>
                      <Td className="max-w-md">
                        <p className="font-semibold text-slate-900">
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                            {task.description}
                          </p>
                        )}
                      </Td>
                      <Td>
                        <PriorityBadge priority={task.priority} />
                      </Td>
                      <Td className="whitespace-nowrap text-slate-600">
                        {formatDate(task.dueDate)}
                      </Td>
                      <Td>
                        <StatusBadge status={task.status} />
                      </Td>
                      <Td>
                        <Select
                          aria-label={`Update status for ${task.title}`}
                          value={task.status}
                          disabled={updatingTask === task._id}
                          onChange={(e) =>
                            handleStatusChange(task._id, e.target.value)
                          }
                          className="!w-40 !py-2"
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </Select>
                      </Td>
                    </TableRow>
                  ))}
                </tbody>
              </Table>
            </TableContainer>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {tasks.map((task) => (
              <Card key={task._id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <CardTitle className="min-w-0 break-words">
                    {task.title}
                  </CardTitle>
                  <PriorityBadge priority={task.priority} />
                </div>
                {task.description && (
                  <p className="mt-1 text-sm text-slate-500">
                    {task.description}
                  </p>
                )}
                <div className="mt-3 flex items-center justify-between gap-3 text-xs text-slate-500">
                  <span>Due {formatDate(task.dueDate)}</span>
                  <StatusBadge status={task.status} />
                </div>
                <Select
                  aria-label={`Update status for ${task.title}`}
                  value={task.status}
                  disabled={updatingTask === task._id}
                  onChange={(e) => handleStatusChange(task._id, e.target.value)}
                  className="mt-3"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default EmployeeTasks;
