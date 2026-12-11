import { ChevronLeftIcon, ChevronRightIcon } from "./Icons";
import { Button } from "./Button";
import { Card } from "./Card";

export function TableContainer({ children, className = "" }) {
  return (
    <Card className={`overflow-hidden ${className}`}>
      <div className="overflow-x-auto">{children}</div>
    </Card>
  );
}

export function Table({ children, className = "" }) {
  return (
    <table className={`w-full border-collapse text-left text-sm ${className}`}>
      {children}
    </table>
  );
}

export function TableHead({ children }) {
  return (
    <thead className="border-b border-slate-200/80 bg-slate-50/90 text-xs font-semibold tracking-wider text-slate-500 uppercase">
      {children}
    </thead>
  );
}

export function TableRow({ children, className = "", onClick }) {
  return (
    <tr
      onClick={onClick}
      className={`border-b border-slate-100 last:border-b-0 transition-colors hover:bg-slate-50/80 ${
        onClick ? "cursor-pointer" : ""
      } ${className}`}
    >
      {children}
    </tr>
  );
}

export function Th({ children, className = "" }) {
  return <th className={`px-5 py-3.5 whitespace-nowrap ${className}`}>{children}</th>;
}

export function Td({ children, className = "" }) {
  return <td className={`px-5 py-3.5 text-slate-700 ${className}`}>{children}</td>;
}

export function Pagination({
  currentPage = 1,
  totalPages = 1,
  totalItems,
  itemLabel = "records",
  onPageChange,
  disabled = false,
}) {
  const safeTotalPages = Math.max(1, totalPages || 1);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <p className="text-sm text-slate-500">
        {totalItems !== undefined ? (
          <>
            Showing page{" "}
            <span className="font-semibold text-slate-800">{currentPage}</span> of{" "}
            <span className="font-semibold text-slate-800">{safeTotalPages}</span>{" "}
            <span className="text-slate-400">
              ({totalItems} {itemLabel})
            </span>
          </>
        ) : (
          <>
            Page <span className="font-semibold text-slate-800">{currentPage}</span> of{" "}
            <span className="font-semibold text-slate-800">{safeTotalPages}</span>
          </>
        )}
      </p>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={disabled || currentPage <= 1}
        >
          <ChevronLeftIcon className="h-4 w-4" />
          Previous
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={disabled || currentPage >= safeTotalPages}
        >
          Next
          <ChevronRightIcon className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
