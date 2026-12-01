
import { useEffect, useState } from "react";
import { getAllAttendance } from "../api/attendanceApi";
import { getEmployees } from "../api/employeeApi";

function AdminAttendance() {
  const [attendance, setAttendance] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalRecords: 0,
  });

  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [employeeFilter, setEmployeeFilter] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const limit = 10;

  const fetchEmployees = async () => {
    try {
      const response = await getEmployees();
      setEmployees(response.employees || []);
    } catch (err) {
      console.error("Failed to load employees:", err);
    }
  };

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page: pagination.currentPage,
        limit,
      };

      if (dateFilter) params.date = dateFilter;
      if (statusFilter) params.status = statusFilter;
      if (employeeFilter) params.employee = employeeFilter;

      const response = await getAllAttendance(params);

      setAttendance(response.attendance || []);
      setPagination(
        response.pagination || {
          currentPage: 1,
          totalPages: 1,
          totalRecords: 0,
        }
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load attendance records."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    fetchAttendance();
  }, [
    pagination.currentPage,
    dateFilter,
    statusFilter,
    employeeFilter,
  ]);

  const handleFilterChange = (setter, value) => {
    setPagination((previous) => ({
      ...previous,
      currentPage: 1,
    }));
    setter(value);
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const statusClass = (status) => {
    if (status === "Present") return "bg-green-100 text-green-700";
    if (status === "Late") return "bg-yellow-100 text-yellow-700";
    if (status === "Absent") return "bg-red-100 text-red-700";

    return "bg-gray-100 text-gray-700";
  };

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-gray-800">
        Attendance Management
      </h1>

      <p className="mb-6 text-gray-600">
        Monitor and manage employee attendance records.
      </p>

      <div className="mb-6 grid gap-4 rounded-xl bg-white p-5 shadow sm:grid-cols-3">
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Filter by Date
          </label>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) =>
              handleFilterChange(setDateFilter, e.target.value)
            }
            className="w-full rounded-lg border px-3 py-2"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Filter by Status
          </label>
          <select
            value={statusFilter}
            onChange={(e) =>
              handleFilterChange(setStatusFilter, e.target.value)
            }
            className="w-full rounded-lg border px-3 py-2"
          >
            <option value="">All Statuses</option>
            <option value="Present">Present</option>
            <option value="Late">Late</option>
            <option value="Absent">Absent</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Filter by Employee
          </label>
          <select
            value={employeeFilter}
            onChange={(e) =>
              handleFilterChange(setEmployeeFilter, e.target.value)
            }
            className="w-full rounded-lg border px-3 py-2"
          >
            <option value="">All Employees</option>

            {employees.map((employee) => (
              <option key={employee._id} value={employee._id}>
                {employee.user?.name || employee.employeeId}
                {employee.employeeId ? ` (${employee.employeeId})` : ""}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-4 rounded-lg bg-blue-50 p-4">
        <p className="font-semibold text-blue-800">
          Total Records: {pagination.totalRecords}
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl bg-white shadow">
        {loading ? (
          <p className="p-6 text-gray-500">
            Loading attendance records...
          </p>
        ) : attendance.length === 0 ? (
          <p className="p-6 text-center text-gray-500">
            No attendance records found.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="p-4">Employee</th>
                <th className="p-4">Employee ID</th>
                <th className="p-4">Department</th>
                <th className="p-4">Date</th>
                <th className="p-4">Check In</th>
                <th className="p-4">Check Out</th>
                <th className="p-4">Total Hours</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>

            <tbody>
              {attendance.map((record) => {
                const employee = record.employee;

                return (
                  <tr key={record._id} className="border-t">
                    <td className="p-4 font-medium">
                      {employee?.user?.name || "Unknown"}
                    </td>

                    <td className="p-4">
                      {employee?.employeeId || "-"}
                    </td>

                    <td className="p-4">
                      {employee?.department || "-"}
                    </td>

                    <td className="p-4">
                      {formatDate(record.date)}
                    </td>

                    <td className="p-4">
                      {formatTime(record.checkIn)}
                    </td>

                    <td className="p-4">
                      {formatTime(record.checkOut)}
                    </td>

                    <td className="p-4">
                      {record.totalHours ?? 0} hours
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(
                          record.status
                        )}`}
                      >
                        {record.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between">
        <button
          onClick={() =>
            setPagination((previous) => ({
              ...previous,
              currentPage: previous.currentPage - 1,
            }))
          }
          disabled={pagination.currentPage <= 1 || loading}
          className="rounded-lg bg-gray-200 px-4 py-2 disabled:opacity-50"
        >
          Previous
        </button>

        <p className="text-sm text-gray-600">
          Page {pagination.currentPage} of {pagination.totalPages}
        </p>

        <button
          onClick={() =>
            setPagination((previous) => ({
              ...previous,
              currentPage: previous.currentPage + 1,
            }))
          }
          disabled={
            pagination.currentPage >= pagination.totalPages || loading
          }
          className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default AdminAttendance;
