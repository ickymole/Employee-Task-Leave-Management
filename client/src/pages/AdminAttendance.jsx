import { useEffect, useMemo, useState } from "react";
import { getAllAttendance } from "../api/attendanceApi";
import { getEmployees } from "../api/employeeApi";
import { formatDate, formatTime } from "../utils/formatters";
import {
  Alert,
  Button,
  Card,
  CardContent,
  ClockIcon,
  EmptyState,
  FormField,
  Input,
  LoadingSpinner,
  PageHeader,
  Pagination,
  Select,
  StatusBadge,
  Table,
  TableContainer,
  TableHead,
  TableRow,
  Td,
  Th,
  Badge,
} from "../components/ui";

const LIMIT = 10;

const EMPTY_PAGINATION = {
  currentPage: 1,
  totalPages: 1,
  totalRecords: 0,
};

function AdminAttendance() {
  const [attendance, setAttendance] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [pagination, setPagination] = useState(EMPTY_PAGINATION);

  const [page, setPage] = useState(1);
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [employeeFilter, setEmployeeFilter] = useState("");

  // Loading is derived: a request is "in flight" until the response for the
  // current query key has arrived. Avoids synchronous setState inside effects.
  const [loadedKey, setLoadedKey] = useState(null);
  const [error, setError] = useState("");

  const queryKey = `${page}|${dateFilter}|${statusFilter}|${employeeFilter}`;
  const loading = loadedKey !== queryKey;

  useEffect(() => {
    let active = true;

    const fetchEmployees = async () => {
      try {
        const response = await getEmployees();
        if (active) setEmployees(response.employees || []);
      } catch (err) {
        console.error("Failed to load employees:", err);
      }
    };

    fetchEmployees();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const fetchAttendance = async () => {
      try {
        const params = { page, limit: LIMIT };

        if (dateFilter) params.date = dateFilter;
        if (statusFilter) params.status = statusFilter;
        if (employeeFilter) params.employee = employeeFilter;

        const response = await getAllAttendance(params);
        if (!active) return;

        setAttendance(response.attendance || []);
        setPagination(response.pagination || EMPTY_PAGINATION);
        setError("");
      } catch (err) {
        if (!active) return;
        setError(
          err.response?.data?.message || "Failed to load attendance records."
        );
      } finally {
        if (active) setLoadedKey(queryKey);
      }
    };

    fetchAttendance();

    return () => {
      active = false;
    };
  }, [page, dateFilter, statusFilter, employeeFilter, queryKey]);

  const handleFilterChange = (setter, value) => {
    setPage(1);
    setter(value);
  };

  const hasFilters = Boolean(dateFilter || statusFilter || employeeFilter);

  const clearFilters = () => {
    setPage(1);
    setDateFilter("");
    setStatusFilter("");
    setEmployeeFilter("");
  };

  const employeeOptions = useMemo(
    () =>
      employees.map((employee) => (
        <option key={employee._id} value={employee._id}>
          {employee.user?.name || employee.employeeId}
          {employee.employeeId ? ` (${employee.employeeId})` : ""}
        </option>
      )),
    [employees]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Management"
        description="Monitor and manage employee attendance records."
        badge={
          <Badge tone="indigo">{pagination.totalRecords} records</Badge>
        }
      />

      <Card>
        <CardContent className="!p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
            <FormField label="Filter by Date" htmlFor="attendance-date">
              <Input
                id="attendance-date"
                type="date"
                value={dateFilter}
                onChange={(e) =>
                  handleFilterChange(setDateFilter, e.target.value)
                }
              />
            </FormField>

            <FormField label="Filter by Status" htmlFor="attendance-status">
              <Select
                id="attendance-status"
                value={statusFilter}
                onChange={(e) =>
                  handleFilterChange(setStatusFilter, e.target.value)
                }
              >
                <option value="">All Statuses</option>
                <option value="Present">Present</option>
                <option value="Late">Late</option>
                <option value="Absent">Absent</option>
              </Select>
            </FormField>

            <FormField label="Filter by Employee" htmlFor="attendance-employee">
              <Select
                id="attendance-employee"
                value={employeeFilter}
                onChange={(e) =>
                  handleFilterChange(setEmployeeFilter, e.target.value)
                }
              >
                <option value="">All Employees</option>
                {employeeOptions}
              </Select>
            </FormField>

            <div>
              <Button
                variant="outline"
                onClick={clearFilters}
                disabled={!hasFilters}
                className="w-full"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {error && (
        <Alert type="error" message={error} onDismiss={() => setError("")} />
      )}

      {loading ? (
        <Card>
          <LoadingSpinner label="Loading attendance records..." />
        </Card>
      ) : attendance.length === 0 ? (
        <EmptyState
          icon={ClockIcon}
          title="No attendance records found"
          description={
            hasFilters
              ? "Try adjusting or clearing your filters."
              : "Attendance records will appear here once employees check in."
          }
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHead>
              <tr>
                <Th>Employee</Th>
                <Th>Employee ID</Th>
                <Th>Department</Th>
                <Th>Date</Th>
                <Th>Check In</Th>
                <Th>Check Out</Th>
                <Th>Total Hours</Th>
                <Th>Status</Th>
              </tr>
            </TableHead>

            <tbody>
              {attendance.map((record) => {
                const employee = record.employee;

                return (
                  <TableRow key={record._id}>
                    <Td className="font-medium text-slate-900">
                      {employee?.user?.name || "Unknown"}
                    </Td>
                    <Td>{employee?.employeeId || "-"}</Td>
                    <Td>{employee?.department || "-"}</Td>
                    <Td className="whitespace-nowrap">{formatDate(record.date)}</Td>
                    <Td className="tabular-nums">{formatTime(record.checkIn)}</Td>
                    <Td className="tabular-nums">{formatTime(record.checkOut)}</Td>
                    <Td className="tabular-nums">{record.totalHours ?? 0} hours</Td>
                    <Td>
                      <StatusBadge status={record.status} />
                    </Td>
                  </TableRow>
                );
              })}
            </tbody>
          </Table>
        </TableContainer>
      )}

      <Pagination
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalRecords}
        itemLabel="records"
        onPageChange={setPage}
        disabled={loading}
      />
    </div>
  );
}

export default AdminAttendance;
