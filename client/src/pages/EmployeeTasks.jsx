
import { useEffect, useState } from "react";
import {
  getMyTasks,
  updateMyTaskStatus,
} from "../api/employeeTaskApi";

function EmployeeTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingTask, setUpdatingTask] = useState(null);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyTasks();
      setTasks(response.tasks || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load your tasks"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleStatusChange = async (taskId, status) => {
    try {
      setUpdatingTask(taskId);
      setError("");

      await updateMyTaskStatus(taskId, status);
      await fetchTasks();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update task status"
      );
    } finally {
      setUpdatingTask(null);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Completed":
        return "bg-green-100 text-green-700";
      case "In Progress":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case "Urgent":
        return "bg-red-100 text-red-700";
      case "High":
        return "bg-orange-100 text-orange-700";
      case "Medium":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          My Tasks
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          View your assigned tasks and update their progress.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-100 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">
            Assigned Tasks
          </h2>

          <span className="rounded-lg bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
            Total: {tasks.length}
          </span>
        </div>

        {loading ? (
          <p className="py-8 text-center text-gray-500">
            Loading tasks...
          </p>
        ) : tasks.length === 0 ? (
          <p className="py-8 text-center text-gray-500">
            No tasks assigned to you yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="p-3">Task</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3">Due Date</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Update Status</th>
                </tr>
              </thead>

              <tbody>
                {tasks.map((task) => (
                  <tr
                    key={task._id}
                    className="border-b border-gray-100"
                  >
                    <td className="p-3">
                      <p className="font-medium text-gray-800">
                        {task.title}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {task.description}
                      </p>
                    </td>

                    <td className="p-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${getPriorityStyle(task.priority)}`}
                      >
                        {task.priority}
                      </span>
                    </td>

                    <td className="p-3 text-gray-600">
                      {new Date(task.dueDate).toLocaleDateString()}
                    </td>

                    <td className="p-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(task.status)}`}
                      >
                        {task.status}
                      </span>
                    </td>

                    <td className="p-3">
                      <select
                        value={task.status}
                        disabled={updatingTask === task._id}
                        onChange={(e) =>
                          handleStatusChange(task._id, e.target.value)
                        }
                        className="rounded-lg border border-gray-300 px-2 py-2 text-sm focus:border-blue-500 focus:outline-none disabled:opacity-50"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default EmployeeTasks;
