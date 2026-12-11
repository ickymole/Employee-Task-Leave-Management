const baseFieldClasses =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500";

export function FormField({ label, htmlFor, required, hint, error, children, className = "" }) {
  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-700"
        >
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
      )}
      {children}
      {hint && !error && (
        <p className="mt-1 text-xs text-slate-400">{hint}</p>
      )}
      {error && <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}

export function Input({ className = "", hasError = false, ...props }) {
  return (
    <input
      className={`${baseFieldClasses} ${
        hasError ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/10" : ""
      } ${className}`}
      {...props}
    />
  );
}

export function Select({ className = "", hasError = false, children, ...props }) {
  return (
    <select
      className={`${baseFieldClasses} ${
        hasError ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/10" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}

export function Textarea({ className = "", hasError = false, ...props }) {
  return (
    <textarea
      className={`${baseFieldClasses} resize-y ${
        hasError ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/10" : ""
      } ${className}`}
      {...props}
    />
  );
}
