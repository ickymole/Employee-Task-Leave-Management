
import { useEffect, useState } from "react";
import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
} from "../api/notificationApi";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
  });

  const fetchNotifications = async (page = 1) => {
    try {
      setLoading(true);
      setError("");

      const data = await getNotifications({ page, limit: 10 });

      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
      setPagination({
        currentPage: data.pagination.currentPage,
        totalPages: data.pagination.totalPages,
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load notifications"
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const data = await getUnreadCount();
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      console.error("Failed to load unread count:", err);
    }
  };

  useEffect(() => {
    fetchNotifications(1);
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      setActionLoading(true);
      setMessage("");
      await markAsRead(id);
      window.dispatchEvent(new Event("notificationsUpdated"));

      setMessage("Notification marked as read");
      await fetchNotifications(pagination.currentPage);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update notification"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      setActionLoading(true);
      setMessage("");
      await markAllAsRead();
      window.dispatchEvent(new Event("notificationsUpdated"));

      setMessage("All notifications marked as read");
      await fetchNotifications(pagination.currentPage);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update notifications"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handlePageChange = async (page) => {
    if (page < 1 || page > pagination.totalPages) return;
    await fetchNotifications(page);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Kolkata",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Stay updated about your tasks and leaves.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            Unread: {unreadCount}
          </span>

          <button
            onClick={handleMarkAllAsRead}
            disabled={actionLoading || unreadCount === 0}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Mark All as Read
          </button>
        </div>
      </div>

      {message && (
        <div className="rounded-lg bg-green-100 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-100 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl bg-white p-8 text-center text-gray-500 shadow">
          Loading notifications...
        </div>
      ) : notifications.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center shadow">
          <h2 className="text-lg font-semibold text-gray-700">
            No notifications yet
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            New task and leave updates will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {notifications.map((notification) => (
              <div
                key={notification._id}
                className={`rounded-xl border p-5 shadow-sm ${
                  notification.isRead
                    ? "border-gray-200 bg-white"
                    : "border-blue-200 bg-blue-50"
                }`}
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row">
                  <div className="flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-gray-800">
                        {notification.title}
                      </h3>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          notification.type === "Task"
                            ? "bg-purple-100 text-purple-700"
                            : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {notification.type}
                      </span>

                      {!notification.isRead && (
                        <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white">
                          New
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-gray-600">
                      {notification.message}
                    </p>

                    <p className="mt-3 text-xs text-gray-400">
                      {formatDate(notification.createdAt)}
                    </p>
                  </div>

                  {!notification.isRead && (
                    <button
                      onClick={() => handleMarkAsRead(notification._id)}
                      disabled={actionLoading}
                      className="h-fit rounded-lg border border-blue-600 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-600 hover:text-white disabled:opacity-50"
                    >
                      Mark as Read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm">
            <button
              onClick={() =>
                handlePageChange(pagination.currentPage - 1)
              }
              disabled={pagination.currentPage === 1 || loading}
              className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-gray-600">
              Page {pagination.currentPage} of {pagination.totalPages}
            </span>

            <button
              onClick={() =>
                handlePageChange(pagination.currentPage + 1)
              }
              disabled={
                pagination.currentPage === pagination.totalPages ||
                loading
              }
              className="rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default Notifications;
