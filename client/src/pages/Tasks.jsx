import { useEffect, useState } from "react";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../api/taskApi";
import { getEmployees } from "../api/employeeApi";

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalTasks: 0,
  });

  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);

const [formData, setFormData] = useState({
  title: "",
  description: "",
  assignedTo: "",
  priority: "Medium",
  dueDate: "",
});

const [editingTask, setEditingTask] = useState(null);

  const fetchTasks = async () => {
  try {
    setLoading(true);
    setError("");

    const response = await getTasks({
      page,
      limit: 5,
    });

    setTasks(response.tasks || []);
    setPagination(response.pagination);
  } catch (err) {
    setError(
      err.response?.data?.message || "Failed to load tasks."
    );
  } finally {
    setLoading(false);
  }
};
const handleChange = (e) => {
  const { name, value } = e.target;

  setFormData((prev) => ({
    ...prev,
    [name]: value,
  }));
};

const resetForm = () => {
  setFormData({
    title: "",
    description: "",
    assignedTo: "",
    priority: "Medium",
    dueDate: "",
  });

  setEditingTask(null);
  setShowForm(false);
};

const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    setError("");

    if (editingTask) {
      await updateTask(editingTask._id, formData);
    } else {
      await createTask(formData);
    }

    resetForm();
    fetchTasks();
  } catch (err) {
    setError(
      err.response?.data?.message || "Failed to save task."
    );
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

const handleDelete = async (id) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this task?"
  );

  if (!confirmed) return;

  try {
    setError("");

    await deleteTask(id);

    fetchTasks();
  } catch (err) {
    setError(
      err.response?.data?.message || "Failed to delete task."
    );
  }
};

useEffect(() => {
  fetchTasks();
}, [page]);
useEffect(() => {
  const fetchEmployees = async () => {
    try {
      const response = await getEmployees({
        limit: 100,
      });

      setEmployees(response.employees || []);
    } catch (err) {
      console.error("Failed to load employees:", err);
    }
  };

  fetchEmployees();
}, []);

 return (
  <div className="min-h-screen bg-gray-100 p-6">
    <div className="mx-auto max-w-7xl">

      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Task Management
          </h1>
          <p className="mt-1 text-gray-500">
            Create, assign and manage employee tasks.
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
        >
          + Add Task
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
          {error}
        </div>
      )}

      {/* Add/Edit Task Form */}
{showForm && (
  <div className="mb-6 rounded-xl bg-white p-6 shadow-sm">
    <h2 className="mb-5 text-xl font-bold text-gray-800">
      {editingTask ? "Edit Task" : "Add New Task"}
    </h2>

    <form onSubmit={handleSubmit} className="space-y-4">

      <div>
        <label className="mb-1 block text-sm font-medium">
          Task Title
        </label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          required
          className="w-full rounded-lg border p-3"
          placeholder="Enter task title"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">
          Description
        </label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          required
          rows="3"
          className="w-full rounded-lg border p-3"
          placeholder="Enter task description"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">
          Assign Employee
        </label>
        <select
          name="assignedTo"
          value={formData.assignedTo}
          onChange={handleChange}
          required
          className="w-full rounded-lg border p-3"
        >
          <option value="">Select Employee</option>

          {employees.map((employee) => (
            <option key={employee._id} value={employee._id}>
              {employee.user?.name || "Unknown"} - {employee.employeeId}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium">
            Priority
          </label>
          <select
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            className="w-full rounded-lg border p-3"
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Urgent">Urgent</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Due Date
          </label>
          <input
            type="date"
            name="dueDate"
            value={formData.dueDate}
            onChange={handleChange}
            required
            className="w-full rounded-lg border p-3"
          />
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
        >
          {editingTask ? "Update Task" : "Create Task"}
        </button>

        <button
          type="button"
          onClick={resetForm}
          className="rounded-lg bg-gray-200 px-5 py-3 font-medium text-gray-700 hover:bg-gray-300"
        >
          Cancel
        </button>
      </div>

    </form>
  </div>
)}

      {/* Task count */}
      <div className="mb-6 rounded-xl bg-white p-5 shadow-sm">
        <p className="text-sm text-gray-500">Total Tasks</p>
        <h2 className="mt-1 text-3xl font-bold text-gray-800">
          {pagination.totalTasks}
        </h2>
      </div>

      {/* Loading */}
      {loading ? (
        <p className="py-10 text-center text-gray-500">
          Loading tasks...
        </p>
      ) : tasks.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center shadow-sm">
          <p className="text-gray-500">No tasks found.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-sm text-gray-600">
              <tr>
                <th className="p-4">Title</th>
                <th className="p-4">Assigned To</th>
                <th className="p-4">Priority</th>
                <th className="p-4">Status</th>
                <th className="p-4">Due Date</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {tasks.map((task) => (
                <tr key={task._id} className="border-t">
                  <td className="p-4 font-medium text-gray-800">
                    {task.title}
                  </td>

                  <td className="p-4 text-gray-600">
                    {task.assignedTo?.user?.name || "Unknown"}
                  </td>

                  <td className="p-4">
                    {task.priority}
                  </td>

                  <td className="p-4">
                    {task.status}
                  </td>

                  <td className="p-4">
                    {new Date(task.dueDate).toLocaleDateString()}
                  </td>

                  <td className="p-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(task)}
                        className="rounded-lg bg-blue-100 px-3 py-2 text-sm text-blue-700 hover:bg-blue-200"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(task._id)}
                        className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-700 hover:bg-red-200"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {!loading && pagination.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            disabled={page === 1}
            onClick={() => setPage((prev) => prev - 1)}
            className="rounded-lg bg-white px-4 py-2 shadow disabled:opacity-40"
          >
            Previous
          </button>

          <span className="text-gray-600">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>

          <button
            disabled={page === pagination.totalPages}
            onClick={() => setPage((prev) => prev + 1)}
            className="rounded-lg bg-white px-4 py-2 shadow disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

    </div>
  </div>
);
}
export default Tasks;
