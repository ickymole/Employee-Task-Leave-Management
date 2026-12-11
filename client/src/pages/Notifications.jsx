import { useCallback, useEffect, useState } from "react";
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
} from "../api/notificationApi";
import { formatDateTime } from "../utils/formatters";
import {
  Alert,
  Badge,
  BellIcon,
  Button,
  Card,
  EmptyState,
  LoadingSpinner,
  PageHeader,
  Pagination,
} from "../components/ui";

function Notifications() {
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

  // No synchronous setState before the first await (safe to call from effects).
  const fetchNotifications = useCallback(async (page = 1) => {
    try {
      const data = await getNotifications({ page, limit: 10 });

      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
      setPagination({
        currentPage: data.pagination.currentPage,
        totalPages: data.pagination.totalPages,
      });
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load notifications");
    } finally {
      setLoading(false);
    }
  }, []);

  // Deferred to a microtask so the initial fetch never sets state synchronously
  // inside the effect body (react-hooks/set-state-in-effect).
  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) fetchNotifications(1);
    });
    return () => {
      cancelled = true;
    };
  }, [fetchNotifications]);

  const handleMarkAsRead = async (id) => {
    try {
      setActionLoading(true);
      setMessage("");
      await markAsRead(id);
      window.dispatchEvent(new Event("notificationsUpdated"));

      setMessage("Notification marked as read");
      await fetchNotifications(pagination.currentPage);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update notification");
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

  const handlePageChange = (page) => {
    if (page < 1 || page > pagination.totalPages) return;
    setLoading(true);
    fetchNotifications(page);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Stay updated about your tasks and leaves."
        badge={
          <Badge tone="indigo" dot>
            Unread: {unreadCount}
          </Badge>
        }
        actions={
          <Button
            onClick={handleMarkAllAsRead}
            disabled={actionLoading || unreadCount === 0}
          >
            Mark All as Read
          </Button>
        }
      />

      <Alert type="success" message={message} onDismiss={() => setMessage("")} />
      <Alert type="error" message={error} onDismiss={() => setError("")} />

      {loading ? (
        <Card className="p-8">
          <LoadingSpinner label="Loading notifications..." />
        </Card>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={BellIcon}
          title="No notifications yet"
          description="New task and leave updates will appear here."
        />
      ) : (
        <>
          <div className="space-y-3">
            {notifications.map((notification) => (
              <Card
                key={notification._id}
                className={`p-5 ${
                  notification.isRead
                    ? ""
                    : "border-indigo-200 bg-indigo-50/50"
                }`}
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-900">
                        {notification.title}
                      </h3>
                      <Badge
                        tone={notification.type === "Task" ? "purple" : "blue"}
                      >
                        {notification.type}
                      </Badge>
                      {!notification.isRead && (
                        <Badge tone="indigo" dot>
                          New
                        </Badge>
                      )}
                    </div>

                    <p className="text-sm text-slate-600">
                      {notification.message}
                    </p>

                    <p className="mt-2.5 text-xs text-slate-400">
                      {formatDateTime(notification.createdAt)}
                    </p>
                  </div>

                  {!notification.isRead && (
                    <Button
                      variant="softPrimary"
                      size="sm"
                      onClick={() => handleMarkAsRead(notification._id)}
                      disabled={actionLoading}
                      className="shrink-0"
                    >
                      Mark as Read
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>

          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onPageChange={handlePageChange}
            disabled={loading}
          />
        </>
      )}
    </div>
  );
}

export default Notifications;
