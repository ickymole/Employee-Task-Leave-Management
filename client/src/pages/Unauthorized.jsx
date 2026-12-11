import { Link } from "react-router-dom";
import { WorkNestLogo, ShieldIcon } from "../components/ui";

function Unauthorized() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F4F7FB] px-4">
      <div className="mb-8">
        <WorkNestLogo className="h-10 w-10" />
      </div>

      <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-10 text-center shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.06)]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-100">
          <ShieldIcon className="h-7 w-7" />
        </div>

        <p className="mt-5 text-5xl font-bold tracking-tight text-slate-900">
          403
        </p>
        <h1 className="mt-2 text-xl font-semibold text-slate-800">
          Access Denied
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          You do not have permission to access this page.
        </p>

        <Link
          to="/"
          className="mt-7 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}

export default Unauthorized;
