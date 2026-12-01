
import { useEffect, useState } from "react";
import {
  checkIn,
  checkOut,
  getMyAttendance,
} from "../api/attendanceApi";

function Attendance() {
  const [attendance, setAttendance] = useState([]);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyAttendance();
      const records = response.attendance || [];

      setAttendance(records);

      const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
      }).format(new Date());

      const todayRecord = records.find(
        (record) =>
          new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
          }).format(new Date(record.date)) === today
      );

      setTodayAttendance(todayRecord || null);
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
    fetchAttendance();
  }, []);

  const handleCheckIn = async () => {
    try {
      setActionLoading(true);
      setError("");
      setMessage("");

      const response = await checkIn();

      setMessage(response.message || "Check-in successful.");
      await fetchAttendance();
    } catch (err) {
      setError(
        err.response?.data?.message || "Check-in failed."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    try {
      setActionLoading(true);
      setError("");
      setMessage("");

      const response = await checkOut();

      setMessage(response.message || "Check-out successful.");
      await fetchAttendance();
    } catch (err) {
      setError(
        err.response?.data?.message || "Check-out failed."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const formatTime = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
    });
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

  const statusClass = (status) => {
    if (status === "Present") return "bg-green-100 text-green-700";
    if (status === "Late") return "bg-yellow-100 text-yellow-700";
    if (status === "Absent") return "bg-red-100 text-red-700";

    return "bg-gray-100 text-gray-700";
  };

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold text-gray-800">
        My Attendance
      </h1>

      <p className="mb-6 text-gray-600">
        Mark your daily attendance and view your attendance history.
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

      <div className="mb-8 rounded-xl bg-white p-6 shadow">
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          Today's Attendance
        </h2>

        {todayAttendance ? (
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-sm text-gray-500">Check In</p>
              <p className="text-lg font-semibold">
                {formatTime(todayAttendance.checkIn)}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Check Out</p>
              <p className="text-lg font-semibold">
                {formatTime(todayAttendance.checkOut)}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Total Hours</p>
              <p className="text-lg font-semibold">
                {todayAttendance.totalHours ?? 0} hours
              </p>
            </div>
          </div>
        ) : (
          <p className="text-gray-500">
            You have not checked in today.
          </p>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={handleCheckIn}
            disabled={actionLoading || loading || !!todayAttendance}
            className="rounded-lg bg-green-600 px-5 py-2 text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {actionLoading ? "Processing..." : "Check In"}
          </button>

          <button
            onClick={handleCheckOut}
            disabled={
              actionLoading ||
              loading ||
              !todayAttendance ||
              !!todayAttendance.checkOut
            }
            className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {actionLoading ? "Processing..." : "Check Out"}
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-white p-6 shadow">
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          Attendance History
        </h2>

        {loading ? (
          <p className="text-gray-500">Loading attendance...</p>
        ) : attendance.length === 0 ? (
          <p className="text-gray-500">
            No attendance records found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="p-4">Date</th>
                  <th className="p-4">Check In</th>
                  <th className="p-4">Check Out</th>
                  <th className="p-4">Total Hours</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {attendance.map((record) => (
                  <tr key={record._id} className="border-t">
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
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Attendance;
