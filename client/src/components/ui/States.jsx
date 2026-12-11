import { AlertTriangleIcon, CheckCircleIcon, CloseIcon, XCircleIcon } from "./Icons";
import { Button } from "./Button";
import { Card } from "./Card";

const ALERT_STYLES = {
  error: {
    wrap: "border-rose-200 bg-rose-50/90 text-rose-800",
    Icon: XCircleIcon,
  },
  success: {
    wrap: "border-emerald-200 bg-emerald-50/90 text-emerald-800",
    Icon: CheckCircleIcon,
  },
  warning: {
    wrap: "border-amber-200 bg-amber-50/90 text-amber-800",
    Icon: AlertTriangleIcon,
  },
  info: {
    wrap: "border-blue-200 bg-blue-50/90 text-blue-800",
    Icon: CheckCircleIcon,
  },
};

export function Alert({ type = "info", message, onDismiss, className = "" }) {
  if (!message) return null;
  const { wrap, Icon } = ALERT_STYLES[type] || ALERT_STYLES.info;

  return (
    <div
      role="alert"
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${wrap} ${className}`}
    >
      <div className="flex items-start gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
        <span className="leading-snug">{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="rounded p-0.5 opacity-70 transition-opacity hover:opacity-100"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function LoadingSpinner({ label = "Loading...", className = "" }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 py-12 ${className}`}>
      <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-indigo-100 border-t-indigo-600" />
      {label && <p className="text-sm font-medium text-slate-500">{label}</p>}
    </div>
  );
}

export function PageLoader({ label = "Loading workspace..." }) {
  return (
    <Card className="p-8">
      <LoadingSpinner label={label} />
    </Card>
  );
}

export function EmptyState({
  icon: Icon,
  title = "No items found",
  description = "There are no records matching your current view.",
  action,
  className = "",
}) {
  return (
    <Card className={`px-6 py-12 text-center ${className}`}>
      {Icon && (
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-base font-semibold text-slate-800">{title}</h3>
      {description && (
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">{description}</p>
      )}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </Card>
  );
}

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
}) {
  return (
    <Card className="border-rose-200/80 px-6 py-10 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
        <XCircleIcon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {message && <p className="mx-auto mt-1.5 max-w-md text-sm text-rose-600">{message}</p>}
      {onRetry && (
        <div className="mt-5 flex justify-center">
          <Button variant="outline" size="sm" onClick={onRetry}>
            Try Again
          </Button>
        </div>
      )}
    </Card>
  );
}

export function PageHeader({ title, description, actions, badge, className = "" }) {
  return (
    <div className={`flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between ${className}`}>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px]">
            {title}
          </h1>
          {badge}
        </div>
        {description && (
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}
