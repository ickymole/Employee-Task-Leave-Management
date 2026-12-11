import { useCallback, useEffect, useState } from "react";
import { getAllLeaves, reviewLeave } from "../api/leaveApi";
import { formatDate } from "../utils/formatters";
import {
  Alert,
  Badge,
  Button,
  Card,
  CalendarIcon,
  ConfirmModal,
  EmptyState,
  LoadingSpinner,
  PageHeader,
  Select,
  StatusBadge,
  Table,
  TableContainer,
  TableHead,
  TableRow,
  Td,
  Th,
} from "../components/ui";

const getEmployeeName = (leave) =>
  leave.employee?.user?.name || leave.employee?.name || "Unknown";

const getEmployeeEmail = (leave) =>
  leave.employee?.user?.email || leave.employee?.email || "";

function ReviewActions({ leave, onReview }) {
  if (leave.status !== "Pending") {
    return <span className="text-xs text-slate-400">Reviewed</span>;
  }

  return (
    <div className="flex gap-2">
      <Button
        size="sm"
        variant="softSuccess"
        onClick={() => onReview(leave._id, "Approved")}
      >
        Approve
      </Button>
      <Button
        size="sm"
        variant="softDanger"
        onClick={() => onReview(leave._id, "Rejected")}
      >
        Reject
      </Button>
    </div>
  );
}

function AdminLeaves() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [pendingReview, setPendingReview] = useState(null); // { id, status }
  const [reviewing, setReviewing] = useState(false);

  // No synchronous setState before the first await (safe to call from effects).
  const fetchLeaves = useCallback(async () => {
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (typeFilter) params.leaveType = typeFilter;

      const response = await getAllLeaves(params);
      setLeaves(response.leaves || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load leave applications."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, typeFilter]);

  // Deferred to a microtask so the initial fetch never sets state synchronously
  // inside the effect body (react-hooks/set-state-in-effect).
  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) fetchLeaves();
    });
    return () => {
      cancelled = true;
    };
  }, [fetchLeaves]);

  const handleStatusFilter = (e) => {
    setLoading(true);
    setStatusFilter(e.target.value);
  };

  const handleTypeFilter = (e) => {
    setLoading(true);
    setTypeFilter(e.target.value);
  };

  const requestReview = useCallback(
    (id, status) => setPendingReview({ id, status }),
    []
  );

  const confirmReview = async () => {
    if (!pendingReview) return;

    const { id, status } = pendingReview;
    const action = status === "Approved" ? "approve" : "reject";

    try {
      setReviewing(true);
      setMessage("");
      setError("");

      const response = await reviewLeave(id, status);

      setMessage(response.message || `Leave ${action}d successfully.`);
      fetchLeaves();
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${action} leave.`);
    } finally {
      setReviewing(false);
      setPendingReview(null);
    }
  };

  const pendingAction =
    pendingReview?.status === "Approved" ? "approve" : "reject";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leave Management"
        description="Review and manage employee leave applications."
        badge={<Badge tone="indigo">{leaves.length} shown</Badge>}
        actions={
          <>
            <Select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={handleStatusFilter}
              className="!w-40"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </Select>
            <Select
              aria-label="Filter by leave type"
              value={typeFilter}
              onChange={handleTypeFilter}
              className="!w-44"
            >
              <option value="">All Leave Types</option>
              <option value="Casual">Casual</option>
              <option value="Sick">Sick</option>
              <option value="Earned">Earned</option>
              <option value="Unpaid">Unpaid</option>
            </Select>
          </>
        }
      />

      <Alert type="success" message={message} onDismiss={() => setMessage("")} />
      <Alert type="error" message={error} onDismiss={() => setError("")} />

      {loading ? (
        <Card className="p-8">
          <LoadingSpinner label="Loading leave applications..." />
        </Card>
      ) : leaves.length === 0 ? (
        <EmptyState
          icon={CalendarIcon}
          title="No leave applications found"
          description="Try changing the filters, or check back later."
        />
      ) : (
        <>
          <div className="hidden md:block">
            <TableContainer>
              <Table>
                <TableHead>
                  <tr>
                    <Th>Employee</Th>
                    <Th>Leave Type</Th>
                    <Th>Start Date</Th>
                    <Th>End Date</Th>
                    <Th>Reason</Th>
                    <Th>Status</Th>
                    <Th>Actions</Th>
                  </tr>
                </TableHead>
                <tbody>
                  {leaves.map((leave) => (
                    <TableRow key={leave._id}>
                      <Td>
                        <p className="font-semibold text-slate-900">
                          {getEmployeeName(leave)}
                        </p>
                        <p className="text-xs text-slate-500">
                          {getEmployeeEmail(leave)}
                        </p>
                      </Td>
                      <Td>{leave.leaveType}</Td>
                      <Td className="whitespace-nowrap">
                        {formatDate(leave.startDate)}
                      </Td>
                      <Td className="whitespace-nowrap">
                        {formatDate(leave.endDate)}
                      </Td>
                      <Td className="max-w-xs text-slate-600">
                        <span className="line-clamp-2">{leave.reason}</span>
                      </Td>
                      <Td>
                        <StatusBadge status={leave.status} />
                      </Td>
                      <Td>
                        <ReviewActions leave={leave} onReview={requestReview} />
                      </Td>
                    </TableRow>
                  ))}
                </tbody>
              </Table>
            </TableContainer>
          </div>

          <div className="space-y-3 md:hidden">
            {leaves.map((leave) => (
              <Card key={leave._id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">
                      {getEmployeeName(leave)}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {getEmployeeEmail(leave)}
                    </p>
                  </div>
                  <StatusBadge status={leave.status} />
                </div>
                <p className="mt-3 text-xs font-medium text-slate-600">
                  {leave.leaveType} · {formatDate(leave.startDate)} –{" "}
                  {formatDate(leave.endDate)}
                </p>
                <p className="mt-1 text-sm text-slate-600">{leave.reason}</p>
                <div className="mt-3">
                  <ReviewActions leave={leave} onReview={requestReview} />
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      <ConfirmModal
        open={!!pendingReview}
        onClose={() => setPendingReview(null)}
        onConfirm={confirmReview}
        loading={reviewing}
        title={pendingAction === "approve" ? "Approve Leave" : "Reject Leave"}
        message={`Are you sure you want to ${pendingAction} this leave?`}
        confirmText={pendingAction === "approve" ? "Approve" : "Reject"}
        variant={pendingAction === "approve" ? "success" : "danger"}
      />
    </div>
  );
}

export default AdminLeaves;
