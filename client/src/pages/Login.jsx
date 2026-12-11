import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../hooks/useAuth";
import {
  WorkNestLogo,
  Alert,
  Button,
  FormField,
  Input,
  EyeIcon,
  CheckCircleIcon,
} from "../components/ui";

const HIGHLIGHTS = [
  "Task assignment and progress tracking",
  "Daily attendance and work-hour logs",
  "Leave requests with approval workflow",
];

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const { token, user } = response.data;

      login(user, token);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to login. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F4F7FB]">
      {/* Brand panel */}
      <aside className="relative hidden w-1/2 max-w-[640px] flex-col justify-between overflow-hidden bg-[#0F172A] p-12 text-slate-300 lg:flex">
        <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-indigo-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-purple-600/25 blur-3xl" />

        <WorkNestLogo light className="h-10 w-10" />

        <div className="relative">
          <h2 className="text-3xl leading-tight font-bold tracking-tight text-white">
            Run your team's work
            <br />
            from one calm workspace.
          </h2>
          <ul className="mt-8 space-y-3.5">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm">
                <CheckCircleIcon className="h-5 w-5 shrink-0 text-indigo-400" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-slate-500">
          &copy; {new Date().getFullYear()} WorkNest. All rights reserved.
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex justify-center lg:hidden">
            <WorkNestLogo className="h-10 w-10" />
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-8 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.06)]">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Sign in to your WorkNest account
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <FormField label="Email Address" htmlFor="email">
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  autoComplete="email"
                  required
                />
              </FormField>

              <FormField label="Password" htmlFor="password">
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className={`absolute inset-y-0 right-0 flex w-11 items-center justify-center transition-colors ${
                      showPassword
                        ? "text-indigo-600"
                        : "text-slate-400 hover:text-slate-600"
                    }`}
                  >
                    <EyeIcon className="h-4 w-4" />
                  </button>
                </div>
              </FormField>

              <Alert type="error" message={error} />

              <Button
                type="submit"
                size="lg"
                loading={loading}
                className="w-full"
              >
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Login;
