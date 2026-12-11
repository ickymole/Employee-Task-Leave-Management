const TONE_CLASSES = {
  slate: "bg-slate-100 text-slate-700 ring-slate-200/80",
  blue: "bg-blue-50 text-blue-700 ring-blue-200/80",
  indigo: "bg-indigo-50 text-indigo-700 ring-indigo-200/80",
  purple: "bg-purple-50 text-purple-700 ring-purple-200/80",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  amber: "bg-amber-50 text-amber-700 ring-amber-200/80",
  orange: "bg-orange-50 text-orange-700 ring-orange-200/80",
  rose: "bg-rose-50 text-rose-700 ring-rose-200/80",
};

const DOT_CLASSES = {
  slate: "bg-slate-500",
  blue: "bg-blue-500",
  indigo: "bg-indigo-500",
  purple: "bg-purple-500",
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  orange: "bg-orange-500",
  rose: "bg-rose-500",
};

export function Badge({ children, tone = "slate", dot = false, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset whitespace-nowrap ${
        TONE_CLASSES[tone] || TONE_CLASSES.slate
      } ${className}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            DOT_CLASSES[tone] || DOT_CLASSES.slate
          }`}
        />
      )}
      {children}
    </span>
  );
}

const STATUS_TONE_MAP = {
  Pending: "amber",
  "In Progress": "indigo",
  Completed: "emerald",
  Approved: "emerald",
  Rejected: "rose",
  Active: "emerald",
  Inactive: "slate",
  Present: "emerald",
  Late: "amber",
  Absent: "rose",
  Task: "purple",
  Leave: "blue",
  Overdue: "rose",
};

export function StatusBadge({ status, dot = true, className = "" }) {
  const tone = STATUS_TONE_MAP[status] || "slate";
  return (
    <Badge tone={tone} dot={dot} className={className}>
      {status || "Unknown"}
    </Badge>
  );
}

const PRIORITY_TONE_MAP = {
  Low: "slate",
  Medium: "blue",
  High: "orange",
  Urgent: "rose",
};

export function PriorityBadge({ priority, className = "" }) {
  const tone = PRIORITY_TONE_MAP[priority] || "slate";
  return (
    <Badge tone={tone} dot className={className}>
      {priority || "Medium"}
    </Badge>
  );
}

const ROLE_TONE_MAP = {
  Admin: "purple",
  Manager: "indigo",
  Employee: "blue",
};

export function RoleBadge({ role, className = "" }) {
  const tone = ROLE_TONE_MAP[role] || "slate";
  return (
    <Badge tone={tone} className={className}>
      {role || "User"}
    </Badge>
  );
}
