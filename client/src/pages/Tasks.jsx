import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../api/taskApi";
import { getEmployees } from "../api/employeeApi";
import { formatDate } from "../utils/formatters";
import {
  Alert,
  Button,
  ConfirmModal,
  EditIcon,
  EmptyState,
  FormField,
  Input,
  LoadingSpinner,
  Modal,
  PageHeader,
  Pagination,
  PlusIcon,
  PriorityBadge,
  Select,
  StatCard,
  StatusBadge,
  Table,
  TableContainer,
  TableHead,
  TableRow,
  TasksIcon,
  TrashIcon,
  Td,
  Textarea,
  Th,
} from "../components/ui";

const PAGE_SIZE = 5;

const EMPTY_FORM = {
  title: "",
  description: "",
  assignedTo: "",
  priority: "Medium",
  dueDate: "",
};

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);

  // Loading is derived: a request is in flight until the response for the
  // current (page, reload) pair has arrived. No synchronous setState in effects.
  const [loadedKey, setLoadedKey] = useState(null);
  const [error, setError] = useState("");

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalTasks: 0,
  });

  const [page, setPage] = useState(1);
  const [reloadToken, setReloadToken] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [editingTask, setEditingTask] = useState(null);

  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const queryKey = `${page}|${reloadToken}`;
  const loading = loadedKey !== queryKey;

  useEffect(() => {
    let active = true;

    const fetchTasks = async () => {
      try {
        const response = await getTasks({ page, limit: PAGE_SIZE });
        if (!active) return;

        setTasks(response.tasks || []);
        setPagination(response.pagination);
        setError("");
      } catch (err) {
        if (!active) return;
        setError(err.response?.data?.message || "Failed to load tasks.");
      } finally {
        if (active) setLoadedKey(queryKey);
      }
    };

    fetchTasks();

    return () => {
      active = false;
    };
  }, [page, queryKey]);

  useEffect(() => {
    let active = true;

    const fetchEmployees = async () => {
      try {
        const response = await getEmployees({ limit: 100 });
        if (active) setEmployees(response.employees || []);
      } catch (err) {
        console.error("Failed to load employees:", err);
      }
    };

    fetchEmployees();

    return () => {
      active = false;
    };
  }, []);

  const reload = useCallback(() => setReloadToken((t) => t + 1), []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = useCallback(() => {
    setFormData(EMPTY_FORM);
    setEditingTask(null);
    setShowForm(false);
  }, []);

  const openCreate = () => {
    setFormData(EMPTY_FORM);
    setEditingTask(null);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      if (editingTask) {
        await updateTask(editingTask._id, formData);
      } else {
        await createTask(formData);
      }

      resetForm();
      reload();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save task.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);

    setFormData({
      title: task.title,
      description: task.description,
      assignedTo: task.assignedTo?._id || "",
      priority: task.priority,
      dueDate: task.dueDate
        ? new Date(task.dueDate).toISOString().split("T")[0]
        : "",
    });

    setShowForm(true);
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;

    try {
      setDeleting(true);
      setError("");

      await deleteTask(taskToDelete._id);

      setTaskToDelete(null);
      reload();
    } catch (err) {
      setTaskToDelete(null);
      setError(err.response?.data?.message || "Failed to delete task.");
    } finally {
      setDeleting(false);
    }
  };

  const employeeOptions = useMemo(
    () =>
      employees.map((employee) => (
        <option key={employee._id} value={employee._id}>
          {employee.user?.name || "Unknown"} - {employee.employeeId}
        </option>
      )),
    [employees]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Task Management"
        description="Create, assign and manage employee tasks."
        actions={
          <Button onClick={openCreate}>
            <PlusIcon />
            Add Task
          </Button>
        }
      />

      {error && (
        <Alert type="error" message={error} onDismiss={() => setError("")} />
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Tasks"
          value={pagination.totalTasks ?? 0}
          icon={TasksIcon}
          accent="indigo"
        />
      </div>

      {loading && tasks.length === 0 ? (
        <LoadingSpinner label="Loading tasks..." />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={TasksIcon}
          title="No tasks found"
          description="Create a task and assign it to an employee to get started."
          action={
            <Button onClick={openCreate}>
              <PlusIcon />
              Add Task
            </Button>
          }
        />
      ) : (
        <div className={loading ? "opacity-60 transition-opacity" : ""}>
          <TableContainer>
            <Table>
              <TableHead>
                <tr>
                  <Th>Title</Th>
                  <Th>Assigned To</Th>
                  <Th>Priority</Th>
                  <Th>Status</Th>
                  <Th>Due Date</Th>
                  <Th className="text-right">Actions</Th>
                </tr>
              </TableHead>

              <tbody>
                {tasks.map((task) => (
                  <TableRow key={task._id}>
                    <Td className="max-w-xs">
                      <p className="truncate font-semibold text-slate-900">
                        {task.title}
                      </p>
                    </Td>
                    <Td>{task.assignedTo?.user?.name || "Unknown"}</Td>
                    <Td>
                      <PriorityBadge priority={task.priority} />
                    </Td>
                    <Td>
                      <StatusBadge status={task.status} />
                    </Td>
                    <Td className="whitespace-nowrap">
                      {formatDate(task.dueDate)}
                    </Td>
                    <Td>
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="softPrimary"
                          size="xs"
                          onClick={() => handleEdit(task)}
                        >
                          <EditIcon />
                          Edit
                        </Button>
                        <Button
                          variant="softDanger"
                          size="xs"
                          onClick={() => setTaskToDelete(task)}
                        >
                          <TrashIcon />
                          Delete
                        </Button>
                      </div>
                    </Td>
                  </TableRow>
                ))}
              </tbody>
            </Table>
          </TableContainer>
        </div>
      )}

      {pagination.totalPages > 1 && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalTasks}
          itemLabel="tasks"
          disabled={loading}
          onPageChange={(next) => {
            if (next >= 1 && next <= pagination.totalPages) setPage(next);
          }}
        />
      )}

      {/* Add / Edit Task */}
      <Modal
        open={showForm}
        onClose={resetForm}
        size="lg"
        title={editingTask ? "Edit Task" : "Add New Task"}
        subtitle={
          editingTask
            ? "Update the details of this task."
            : "Create a task and assign it to an employee."
        }
        footer={
          <>
            <Button variant="outline" onClick={resetForm} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="task-form" loading={saving}>
              {editingTask ? "Update Task" : "Create Task"}
            </Button>
          </>
        }
      >
        <form id="task-form" onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Task Title" htmlFor="title" required>
            <Input
              id="title"
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="Enter task title"
            />
          </FormField>

          <FormField label="Description" htmlFor="description" required>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={3}
              placeholder="Enter task description"
            />
          </FormField>

          <FormField label="Assign Employee" htmlFor="assignedTo" required>
            <Select
              id="assignedTo"
              name="assignedTo"
              value={formData.assignedTo}
              onChange={handleChange}
              required
            >
              <option value="">Select Employee</option>
              {employeeOptions}
            </Select>
          </FormField>

          <div className="grid gap-4 md:grid-cols-2">
            <FormField label="Priority" htmlFor="priority">
              <Select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </Select>
            </FormField>

            <FormField label="Due Date" htmlFor="dueDate" required>
              <Input
                id="dueDate"
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
                required
              />
            </FormField>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={!!taskToDelete}
        onClose={() => setTaskToDelete(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete Task"
        message={`Are you sure you want to delete "${
          taskToDelete?.title || "this task"
        }"? This action cannot be undone.`}
        confirmText="Delete"
      />
    </div>
  );
}

export default Tasks;
