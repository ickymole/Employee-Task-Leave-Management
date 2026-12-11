import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from "../api/employeeApi";
import { getInitials } from "../utils/formatters";
import {
  Alert,
  Button,
  ConfirmModal,
  EditIcon,
  EmptyState,
  ErrorState,
  FormField,
  Input,
  LoadingSpinner,
  Modal,
  PageHeader,
  Pagination,
  PlusIcon,
  SearchIcon,
  Select,
  StatusBadge,
  Table,
  TableContainer,
  TableHead,
  TableRow,
  Td,
  Th,
  TrashIcon,
  UsersIcon,
  Badge,
} from "../components/ui";

const PAGE_LIMIT = 5;
const SEARCH_DEBOUNCE_MS = 350;

const DEPARTMENTS = [
  "IT",
  "Finance",
  "Human Resources",
  "Artificial Intelligence",
  "Information Technology",
];

const EMPTY_FORM = {
  name: "",
  email: "",
  password: "",
  employeeId: "",
  department: "",
  designation: "",
  phone: "",
  joiningDate: "",
};

const INITIAL_PAGINATION = {
  currentPage: 1,
  totalPages: 1,
  totalEmployees: 0,
};

function Employees() {
  // Filters
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);

  // Fetched data, tagged with the request key it belongs to so that
  // "loading" can be derived instead of set synchronously inside an effect.
  const [result, setResult] = useState({
    key: null,
    employees: [],
    pagination: INITIAL_PAGINATION,
    error: "",
  });

  // Form / modal state
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);

  // Deactivate confirmation
  const [employeeToDeactivate, setEmployeeToDeactivate] = useState(null);
  const [deactivating, setDeactivating] = useState(false);
  const [actionError, setActionError] = useState("");

  // Debounce the search box so we don't hit the API on every keystroke.
  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedSearch(search),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
  }, [search]);

  const requestKey = `${debouncedSearch}|${department}|${status}|${page}|${refresh}`;
  const loading = result.key !== requestKey;

  useEffect(() => {
    let active = true;

    const fetchEmployees = async () => {
      try {
        const data = await getEmployees({
          search: debouncedSearch,
          department,
          status,
          page,
          limit: PAGE_LIMIT,
        });

        if (!active) return;
        setResult({
          key: requestKey,
          employees: data.employees || [],
          pagination: data.pagination || INITIAL_PAGINATION,
          error: "",
        });
      } catch (err) {
        if (!active) return;
        setResult({
          key: requestKey,
          employees: [],
          pagination: INITIAL_PAGINATION,
          error: err.response?.data?.message || "Failed to fetch employees",
        });
      }
    };

    fetchEmployees();

    return () => {
      active = false;
    };
  }, [debouncedSearch, department, status, page, requestKey]);

  const { employees, pagination, error } = result;

  const handleFieldChange = useCallback((field) => (e) => {
    const value = e.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const closeForm = useCallback(() => {
    if (saving) return;
    setShowForm(false);
    setEditingEmployee(null);
    setFormError("");
    setFormData(EMPTY_FORM);
  }, [saving]);

  const openCreateForm = () => {
    setEditingEmployee(null);
    setFormError("");
    setFormData(EMPTY_FORM);
    setShowForm(true);
  };

  const handleEditEmployee = (employee) => {
    setEditingEmployee(employee);

    setFormData({
      name: employee.user?.name || "",
      email: employee.user?.email || "",
      password: "",
      employeeId: employee.employeeId || "",
      department: employee.department || "",
      designation: employee.designation || "",
      phone: employee.phone || "",
      joiningDate: employee.joiningDate
        ? employee.joiningDate.split("T")[0]
        : "",
    });

    setShowForm(true);
    setFormError("");
  };

  const handleCreateEmployee = async () => {
    try {
      setSaving(true);
      setFormError("");

      await createEmployee(formData);

      setFormData(EMPTY_FORM);
      setShowForm(false);
      setSearch("");
      setDebouncedSearch("");
      setDepartment("");
      setStatus("");
      setPage(1);
      setRefresh((prev) => prev + 1);
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to create employee");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateEmployee = async () => {
    try {
      setSaving(true);
      setFormError("");

      await updateEmployee(editingEmployee._id, {
        name: formData.name,
        department: formData.department,
        designation: formData.designation,
        phone: formData.phone,
        joiningDate: formData.joiningDate,
      });

      setEditingEmployee(null);
      setShowForm(false);
      setFormError("");
      setFormData(EMPTY_FORM);
      setRefresh((prev) => prev + 1);
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to update employee");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingEmployee) {
      handleUpdateEmployee();
    } else {
      handleCreateEmployee();
    }
  };

  const handleConfirmDeactivate = async () => {
    if (!employeeToDeactivate) return;

    try {
      setDeactivating(true);
      setActionError("");
      await deleteEmployee(employeeToDeactivate._id);
      setEmployeeToDeactivate(null);
      setRefresh((prev) => prev + 1);
    } catch (err) {
      setEmployeeToDeactivate(null);
      setActionError(
        err.response?.data?.message || "Failed to deactivate employee",
      );
    } finally {
      setDeactivating(false);
    }
  };

  const hasFilters = Boolean(search || department || status);

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setDepartment("");
    setStatus("");
    setPage(1);
  };

  const formFooter = useMemo(
    () => (
      <>
        <Button variant="outline" onClick={closeForm} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" form="employee-form" loading={saving}>
          {saving
            ? "Saving..."
            : editingEmployee
              ? "Update Employee"
              : "Create Employee"}
        </Button>
      </>
    ),
    [closeForm, saving, editingEmployee],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employee Management"
        description="Create, update and deactivate employee records."
        badge={
          !loading && !error ? (
            <Badge tone="indigo">{pagination.totalEmployees} total</Badge>
          ) : null
        }
        actions={
          <Button onClick={openCreateForm}>
            <PlusIcon />
            Add Employee
          </Button>
        }
      />

      {actionError && (
        <Alert
          type="error"
          message={actionError}
          onDismiss={() => setActionError("")}
        />
      )}

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:grid-cols-2 lg:grid-cols-[1fr_220px_180px_auto]">
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">
            <SearchIcon />
          </span>
          <Input
            type="text"
            placeholder="Search by name, email or employee ID..."
            aria-label="Search employees"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-10"
          />
        </div>

        <Select
          aria-label="Filter by department"
          value={department}
          onChange={(e) => {
            setDepartment(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Departments</option>
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </Select>

        <Button
          variant="ghost"
          onClick={clearFilters}
          disabled={!hasFilters}
          className="sm:col-span-2 lg:col-span-1"
        >
          Clear
        </Button>
      </div>

      {/* Content */}
      {loading && employees.length === 0 && !error ? (
        <LoadingSpinner label="Loading employees..." className="rounded-2xl border border-slate-200/80 bg-white" />
      ) : error ? (
        <ErrorState
          title="Unable to load employees"
          message={error}
          onRetry={() => setRefresh((prev) => prev + 1)}
        />
      ) : employees.length === 0 ? (
        <EmptyState
          icon={UsersIcon}
          title="No employees found"
          description={
            hasFilters
              ? "No employees match your current search or filters."
              : "Add your first employee to get started."
          }
          action={
            hasFilters ? (
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : (
              <Button onClick={openCreateForm}>
                <PlusIcon />
                Add Employee
              </Button>
            )
          }
        />
      ) : (
        <div
          className={`space-y-4 transition-opacity ${
            loading ? "pointer-events-none opacity-60" : ""
          }`}
        >
          <TableContainer>
            <Table>
              <TableHead>
                <tr>
                  <Th>Employee</Th>
                  <Th>Employee ID</Th>
                  <Th>Department</Th>
                  <Th>Designation</Th>
                  <Th>Phone</Th>
                  <Th>Status</Th>
                  <Th className="text-right">Actions</Th>
                </tr>
              </TableHead>
              <tbody>
                {employees.map((employee) => {
                  const inactive = employee.status === "Inactive";
                  return (
                    <TableRow key={employee._id}>
                      <Td>
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 text-xs font-bold text-white">
                            {getInitials(employee.user?.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">
                              {employee.user?.name}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {employee.user?.email}
                            </p>
                          </div>
                        </div>
                      </Td>
                      <Td className="font-mono text-xs whitespace-nowrap">
                        {employee.employeeId}
                      </Td>
                      <Td>{employee.department}</Td>
                      <Td>{employee.designation}</Td>
                      <Td className="whitespace-nowrap">{employee.phone}</Td>
                      <Td>
                        <StatusBadge status={employee.status} />
                      </Td>
                      <Td>
                        <div className="flex items-center justify-end gap-2 whitespace-nowrap">
                          <Button
                            variant="softPrimary"
                            size="sm"
                            onClick={() => handleEditEmployee(employee)}
                            disabled={inactive}
                          >
                            <EditIcon />
                            Edit
                          </Button>
                          <Button
                            variant="softDanger"
                            size="sm"
                            onClick={() => setEmployeeToDeactivate(employee)}
                            disabled={inactive}
                          >
                            <TrashIcon />
                            Deactivate
                          </Button>
                        </div>
                      </Td>
                    </TableRow>
                  );
                })}
              </tbody>
            </Table>
          </TableContainer>

          <Pagination
            currentPage={page}
            totalPages={pagination.totalPages}
            totalItems={pagination.totalEmployees}
            itemLabel="employees"
            onPageChange={setPage}
            disabled={loading}
          />
        </div>
      )}

      {/* Add / Edit modal */}
      <Modal
        open={showForm}
        onClose={closeForm}
        size="lg"
        title={editingEmployee ? "Edit Employee" : "Add New Employee"}
        subtitle={
          editingEmployee
            ? "Email and employee ID cannot be changed."
            : "Create a login and employee record in one step."
        }
        footer={formFooter}
      >
        <form id="employee-form" onSubmit={handleSubmit} className="space-y-4">
          {formError && <Alert type="error" message={formError} />}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField label="Full Name" htmlFor="emp-name" required>
              <Input
                id="emp-name"
                type="text"
                placeholder="Full Name"
                value={formData.name}
                onChange={handleFieldChange("name")}
                required
              />
            </FormField>

            <FormField label="Email" htmlFor="emp-email" required>
              <Input
                id="emp-email"
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleFieldChange("email")}
                disabled={!!editingEmployee}
                required
              />
            </FormField>

            {!editingEmployee && (
              <FormField label="Temporary Password" htmlFor="emp-password" required>
                <Input
                  id="emp-password"
                  type="password"
                  placeholder="Temporary Password"
                  value={formData.password}
                  onChange={handleFieldChange("password")}
                  required
                />
              </FormField>
            )}

            <FormField label="Employee ID" htmlFor="emp-id" required>
              <Input
                id="emp-id"
                type="text"
                placeholder="Employee ID (e.g. EMP008)"
                value={formData.employeeId}
                onChange={handleFieldChange("employeeId")}
                disabled={!!editingEmployee}
                required
              />
            </FormField>

            <FormField label="Department" htmlFor="emp-department" required>
              <Input
                id="emp-department"
                type="text"
                placeholder="Department"
                value={formData.department}
                onChange={handleFieldChange("department")}
                required
              />
            </FormField>

            <FormField label="Designation" htmlFor="emp-designation" required>
              <Input
                id="emp-designation"
                type="text"
                placeholder="Designation"
                value={formData.designation}
                onChange={handleFieldChange("designation")}
                required
              />
            </FormField>

            <FormField label="Phone Number" htmlFor="emp-phone" required>
              <Input
                id="emp-phone"
                type="tel"
                placeholder="Phone Number"
                value={formData.phone}
                onChange={handleFieldChange("phone")}
                required
              />
            </FormField>

            <FormField label="Joining Date" htmlFor="emp-joining" required>
              <Input
                id="emp-joining"
                type="date"
                value={formData.joiningDate}
                onChange={handleFieldChange("joiningDate")}
                required
              />
            </FormField>
          </div>
        </form>
      </Modal>

      {/* Deactivate confirmation */}
      <ConfirmModal
        open={!!employeeToDeactivate}
        onClose={() => setEmployeeToDeactivate(null)}
        onConfirm={handleConfirmDeactivate}
        loading={deactivating}
        title="Deactivate employee"
        confirmText="Deactivate"
        message={`Are you sure you want to deactivate ${
          employeeToDeactivate?.user?.name || "this employee"
        }? They will no longer be able to log in, but their historical records will be preserved.`}
      />
    </div>
  );
}

export default Employees;
