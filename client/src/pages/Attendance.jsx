import { useCallback, useEffect, useMemo, useState } from "react";
import { checkIn, checkOut, getMyAttendance } from "../api/attendanceApi";
import { formatDate, formatTime, toISTDateKey, getTodayIST } from "../utils/formatters";
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ClockIcon,
  EmptyState,
  LoadingSpinner,
  PageHeader,
  StatCard,
  StatusBadge,
  Table,
  TableContainer,
  TableHead,
  TableRow,
  Td,
  Th,
  CheckCircleIcon,
  CalendarIcon,
} from "../components/ui";

function Attendance() {
  const [attendance, setAttendance] = useState([]);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // No synchronous setState before the first await, so it is safe to call
  // from an effect. Initial `loading` is already true.
  const fetchAttendance = useCallback(async () => {
    try {
      const response = await getMyAttendance();
      const records = response.attendance || [];

      setAttendance(records);

      const today = getTodayIST();
      const todayRecord = records.find(
        (record) => toISTDateKey(record.date) === today
      );

      setTodayAttendance(todayRecord || null);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load attendance records."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Deferred to a microtask so the initial fetch never sets state synchronously
  // inside the effect body (react-hooks/set-state-in-effect).
  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) fetchAttendance();
    });
    return () => {
      cancelled = true;
    };
  }, [fetchAttendance]);

  const runAction = async (action, successMessage, failureMessage) => {
    try {
      setActionLoading(true);
      setError("");
      setMessage("");

      const response = await action();

      setMessage(response.message || successMessage);
      await fetchAttendance();
    } catch (err) {
      setError(err.response?.data?.message || failureMessage);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckIn = () =>
    runAction(checkIn, "Check-in successful.", "Check-in failed.");

  const handleCheckOut = () =>
    runAction(checkOut, "Check-out successful.", "Check-out failed.");

  const summary = useMemo(() => {
    const counts = { Present: 0, Late: 0, Absent: 0 };
    let hours = 0;

    attendance.forEach((record) => {
      if (counts[record.status] !== undefined) counts[record.status] += 1;
      hours += Number(record.totalHours) || 0;
    });

    return { ...counts, hours: Math.round(hours * 100) / 100 };
  }, [attendance]);

  const canCheckIn = !(actionLoading || loading || todayAttendance);
  const canCheckOut = !(
    actionLoading ||
    loading ||
    !todayAttendance ||
    todayAttendance.checkOut
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Attendance"
        description="Mark your daily attendance and view your attendance history."
      />

      {message && (
        <Alert type="success" message={message} onDismiss={() => setMessage("")} />
      )}
      {error && (
        <Alert type="error" message={error} onDismiss={() => setError("")} />
      )}

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Today&apos;s Attendance</CardTitle>
              <CardDescription>{formatDate(new Date())}</CardDescription>
            </div>
            {todayAttendance && <StatusBadge status={todayAttendance.status} />}
          </div>
        </CardHeader>

        <CardContent>
          {todayAttendance ? (
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Check In
                </p>
                <p className="mt-1.5 text-xl font-bold text-slate-900 tabular-nums">
                  {formatTime(todayAttendance.checkIn)}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Check Out
                </p>
                <p className="mt-1.5 text-xl font-bold text-slate-900 tabular-nums">
                  {formatTime(todayAttendance.checkOut)}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Total Hours
                </p>
                <p className="mt-1.5 text-xl font-bold text-slate-900 tabular-nums">
                  {todayAttendance.totalHours ?? 0} hours
                </p>
              </div>
            </div>
          ) : (
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
              You have not checked in today.
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              variant="success"
              onClick={handleCheckIn}
              disabled={!canCheckIn}
              loading={actionLoading}
            >
              {actionLoading ? "Processing..." : "Check In"}
            </Button>

            <Button
              variant="primary"
              onClick={handleCheckOut}
              disabled={!canCheckOut}
              loading={actionLoading}
            >
              {actionLoading ? "Processing..." : "Check Out"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {!loading && attendance.length > 0 && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard title="Present" value={summary.Present} icon={CheckCircleIcon} accent="emerald" />
          <StatCard title="Late" value={summary.Late} icon={ClockIcon} accent="amber" />
          <StatCard title="Absent" value={summary.Absent} icon={CalendarIcon} accent="rose" />
          <StatCard title="Total Hours" value={summary.hours} icon={ClockIcon} accent="indigo" />
        </div>
      )}

      <div>
        <h2 className="mb-3 text-base font-semibold text-slate-900">
          Attendance History
        </h2>

        {loading ? (
          <Card>
            <LoadingSpinner label="Loading attendance..." />
          </Card>
        ) : attendance.length === 0 ? (
          <EmptyState
            icon={ClockIcon}
            title="No attendance records found"
            description="Your daily check-ins will appear here."
          />
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <tr>
                  <Th>Date</Th>
                  <Th>Check In</Th>
                  <Th>Check Out</Th>
                  <Th>Total Hours</Th>
                  <Th>Status</Th>
                </tr>
              </TableHead>

              <tbody>
                {attendance.map((record) => (
                  <TableRow key={record._id}>
                    <Td className="font-medium text-slate-900">
                      {formatDate(record.date)}
                    </Td>
                    <Td className="tabular-nums">{formatTime(record.checkIn)}</Td>
                    <Td className="tabular-nums">{formatTime(record.checkOut)}</Td>
                    <Td className="tabular-nums">{record.totalHours ?? 0} hours</Td>
                    <Td>
                      <StatusBadge status={record.status} />
                    </Td>
                  </TableRow>
                ))}
              </tbody>
            </Table>
          </TableContainer>
        )}
      </div>
    </div>
  );
}

export default Attendance;
