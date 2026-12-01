
import { useEffect, useState } from "react";
import {
  getAllLeaves,
  reviewLeave,
} from "../api/leaveApi";

function AdminLeaves() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      setError("");

      const params = {};

      if (statusFilter) params.status = statusFilter;
      if (typeFilter) params.leaveType = typeFilter;

      const response = await getAllLeaves(params);
      setLeaves(response.leaves || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load leave applications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, [statusFilter, typeFilter]);

  const handleReview = async (id, status) => {
    const action = status === "Approved" ? "approve" : "reject";

    if (!window.confirm(`Are you sure you want to ${action} this leave?`)) {
      return;
    }

    try {
      setMessage("");
      setError("");

      const response = await reviewLeave(id, status);

      setMessage(response.message || `Leave ${action}d successfully.`);
      fetchLeaves();
    } catch (err) {
      setError(
        err.response?.data?.message || `Failed to ${action} leave.`
      );
    }
  };

  const statusClass = (status) => {
    if (status === "Approved") return "bg-green-100 text-green-700";
    if (status === "Rejected") return "bg-red-100 text-red-700";
    return "bg-yellow-100 text-yellow-700";
  };

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-gray-800">
        Leave Management
      </h1>

      <p className="mb-6 text-gray-600">
        Review and manage employee leave applications.
      </p>

      {message && (
        <div className="mb-4 rounded-lg bg-green-100 p-3 text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
          {error}
        </div>
      )}

      <div className="mb-6 flex flex-wrap gap-4">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border bg-white px-4 py-2"
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-lg border bg-white px-4 py-2"
        >
          <option value="">All Leave Types</option>
          <option value="Casual">Casual</option>
          <option value="Sick">Sick</option>
          <option value="Earned">Earned</option>
          <option value="Unpaid">Unpaid</option>
        </select>
      </div>

      {loading ? (
        <p className="text-gray-600">Loading leave applications...</p>
      ) : leaves.length === 0 ? (
        <div className="rounded-lg bg-white p-6 text-center text-gray-500 shadow">
          No leave applications found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg bg-white shadow">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-4">Employee</th>
                <th className="p-4">Leave Type</th>
                <th className="p-4">Start Date</th>
                <th className="p-4">End Date</th>
                <th className="p-4">Reason</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {leaves.map((leave) => (
                <tr key={leave._id} className="border-t">
                  <td className="p-4">
                    <p className="font-semibold">
                      {leave.employee?.user?.name ||
                        leave.employee?.name ||
                        "Unknown"}
                    </p>
                    <p className="text-xs text-gray-500">
                      {leave.employee?.user?.email ||
                        leave.employee?.email ||
                        ""}
                    </p>
                  </td>

                  <td className="p-4">{leave.leaveType}</td>

                  <td className="p-4">
                    {new Date(leave.startDate).toLocaleDateString()}
                  </td>

                  <td className="p-4">
                    {new Date(leave.endDate).toLocaleDateString()}
                  </td>

                  <td className="max-w-xs p-4">{leave.reason}</td>

                  <td className="p-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(
                        leave.status
                      )}`}
                    >
                      {leave.status}
                    </span>
                  </td>

                  <td className="p-4">
                    {leave.status === "Pending" ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() =>
                            handleReview(leave._id, "Approved")
                          }
                          className="rounded bg-green-600 px-3 py-1 text-white hover:bg-green-700"
                        >
                          Approve
                        </button>

                        <button
                          onClick={() =>
                            handleReview(leave._id, "Rejected")
                          }
                          className="rounded bg-red-600 px-3 py-1 text-white hover:bg-red-700"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-gray-400">Reviewed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminLeaves;
