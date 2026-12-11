export function Card({ children, className = "", ...props }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04),0_4px_12px_rgba(15,23,42,0.03)] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = "" }) {
  return (
    <div className={`border-b border-slate-100 px-6 py-4 ${className}`}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className = "" }) {
  return (
    <h3 className={`text-base font-semibold text-slate-900 ${className}`}>
      {children}
    </h3>
  );
}

export function CardDescription({ children, className = "" }) {
  return (
    <p className={`mt-0.5 text-sm text-slate-500 ${className}`}>{children}</p>
  );
}

export function CardContent({ children, className = "" }) {
  return <div className={`p-6 ${className}`}>{children}</div>;
}

const ACCENT_STYLES = {
  blue: {
    iconBg: "bg-blue-50 text-blue-600 ring-1 ring-blue-100",
    bar: "bg-blue-600",
    value: "text-slate-900",
  },
  indigo: {
    iconBg: "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100",
    bar: "bg-indigo-600",
    value: "text-slate-900",
  },
  purple: {
    iconBg: "bg-purple-50 text-purple-600 ring-1 ring-purple-100",
    bar: "bg-purple-600",
    value: "text-slate-900",
  },
  emerald: {
    iconBg: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100",
    bar: "bg-emerald-600",
    value: "text-slate-900",
  },
  amber: {
    iconBg: "bg-amber-50 text-amber-600 ring-1 ring-amber-100",
    bar: "bg-amber-500",
    value: "text-slate-900",
  },
  rose: {
    iconBg: "bg-rose-50 text-rose-600 ring-1 ring-rose-100",
    bar: "bg-rose-600",
    value: "text-slate-900",
  },
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = "blue",
  className = "",
}) {
  const styles = ACCENT_STYLES[accent] || ACCENT_STYLES.blue;

  return (
    <Card className={`relative overflow-hidden p-5 transition-shadow hover:shadow-md ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            {title}
          </p>
          <p className={`mt-2 text-3xl font-bold tracking-tight tabular-nums ${styles.value}`}>
            {value ?? 0}
          </p>
          {subtitle && (
            <p className="mt-1.5 truncate text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${styles.iconBg}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </Card>
  );
}
