import { useCallback, useEffect, useState } from "react";
import { applyLeave, getMyLeaves } from "../api/leaveApi";
import { calculateLeaveDays, formatDate } from "../utils/formatters";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CalendarIcon,
  EmptyState,
  FormField,
  Input,
  LoadingSpinner,
  PageHeader,
  Select,
  StatusBadge,
  Table,
  TableContainer,
  TableHead,
  TableRow,
  Td,
  Textarea,
  Th,
} from "../components/ui";

const LEAVE_TYPES = ["Casual", "Sick", "Earned", "Unpaid"];

const INITIAL_FORM = {
  leaveType: "Casual",
  startDate: "",
  endDate: "",
  reason: "",
};

function EmployeeLeaves() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [formData, setFormData] = useState(INITIAL_FORM);

  // No synchronous setState before the first await (safe to call from effects).
  const fetchLeaves = useCallback(async () => {
    try {
      const response = await getMyLeaves();
      setLeaves(response.leaves || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load leave applications"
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
      if (!cancelled) fetchLeaves();
    });
    return () => {
      cancelled = true;
    };
  }, [fetchLeaves]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      await applyLeave(formData);

      setSuccess("Leave application submitted successfully.");
      setFormData(INITIAL_FORM);
      await fetchLeaves();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to submit leave application"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const requestedDays = calculateLeaveDays(
    formData.startDate,
    formData.endDate
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Leaves"
        description="Apply for leave and track your applications."
      />

      <Alert type="error" message={error} onDismiss={() => setError("")} />
      <Alert type="success" message={success} onDismiss={() => setSuccess("")} />

      <Card>
        <CardHeader>
          <CardTitle>Apply for Leave</CardTitle>
          <CardDescription>
            Submit a request for your manager to review.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <FormField label="Leave Type" htmlFor="leaveType" required>
                <Select
                  id="leaveType"
                  name="leaveType"
                  value={formData.leaveType}
                  onChange={handleChange}
                  required
                >
                  {LEAVE_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField label="Start Date" htmlFor="startDate" required>
                <Input
                  id="startDate"
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  required
                />
              </FormField>

              <FormField
                label="End Date"
                htmlFor="endDate"
                required
                hint={
                  requestedDays > 0
                    ? `${requestedDays} day${requestedDays > 1 ? "s" : ""} requested`
                    : undefined
                }
              >
                <Input
                  id="endDate"
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  min={formData.startDate || undefined}
                  required
                />
              </FormField>
            </div>

            <FormField
              label="Reason"
              htmlFor="reason"
              required
              hint={`${formData.reason.length}/500 characters`}
            >
              <Textarea
                id="reason"
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                rows={4}
                maxLength={500}
                placeholder="Enter your reason for leave..."
                required
              />
            </FormField>

            <div className="flex justify-end">
              <Button type="submit" loading={submitting}>
                {submitting ? "Submitting..." : "Submit Leave Application"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900">
          My Leave Applications
        </h2>
        <Badge tone="indigo">Total: {leaves.length}</Badge>
      </div>

      {loading ? (
        <Card className="p-8">
          <LoadingSpinner label="Loading leave applications..." />
        </Card>
      ) : leaves.length === 0 ? (
        <EmptyState
          icon={CalendarIcon}
          title="No leave applications"
          description="You have not applied for any leave yet."
        />
      ) : (
        <>
          <div className="hidden md:block">
            <TableContainer>
              <Table>
                <TableHead>
                  <tr>
                    <Th>Leave Type</Th>
                    <Th>Start Date</Th>
                    <Th>End Date</Th>
                    <Th>Reason</Th>
                    <Th>Status</Th>
                  </tr>
                </TableHead>
                <tbody>
                  {leaves.map((leave) => (
                    <TableRow key={leave._id}>
                      <Td className="font-semibold text-slate-900">
                        {leave.leaveType}
                      </Td>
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
                    </TableRow>
                  ))}
                </tbody>
              </Table>
            </TableContainer>
          </div>

          <div className="space-y-3 md:hidden">
            {leaves.map((leave) => (
              <Card key={leave._id} className="p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-slate-900">
                    {leave.leaveType}
                  </p>
                  <StatusBadge status={leave.status} />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {formatDate(leave.startDate)} – {formatDate(leave.endDate)}
                </p>
                <p className="mt-2 text-sm text-slate-600">{leave.reason}</p>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default EmployeeLeaves;
