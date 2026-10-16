import { useState } from "react";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Rocket,
  UserRoundCog,
  Users,
  UserRound,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../Context/WorkspaceContext";

const WORKSPACES = [
  {
    role: "Manager",
    description: "Manage projects and teams",
    icon: UserRoundCog,
  },
  {
    role: "HR",
    description: "Manage people and HR",
    icon: Users,
  },
  {
    role: "Employee",
    description: "View tasks and projects",
    icon: UserRound,
  },
];

export default function Login() {
  const navigate = useNavigate();
  const { user, login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getDashboardPath = (role) => {
    switch (String(role || "").toLowerCase()) {
      case "manager":
        return "/dashboard";
      case "hr":
        return "/hr-dashboard";
      case "employee":
        return "/employee-dashboard";
      default:
        return "/dashboard";
    }
  };

  if (user) {
    return (
      <Navigate
        to={getDashboardPath(user.role)}
        replace
      />
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Authenticate using your existing backend integration.
      const result = await login(email.trim(), password);

      if (result === false) {
        setError("Invalid email or password. Please try again.");
        return;
      }

      const authenticatedUser = result?.user || result;
      const authenticatedRole = String(
        authenticatedUser?.role || ""
      ).toLowerCase();

      if (authenticatedRole) {
        // The actual database role determines the destination.
        navigate(getDashboardPath(authenticatedRole), {
          replace: true,
        });
      }

      // If login() manages authentication and navigation itself,
      // leave that existing behavior unchanged.
    } catch (err) {
      setError(
        err?.message || "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-sky-50 via-white to-indigo-50 px-4 py-8 text-slate-800 sm:px-6 lg:px-8">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-sky-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-24 h-[30rem] w-[30rem] rounded-full bg-indigo-200/40 blur-3xl" />

      <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Left branding section */}
        <section className="hidden lg:block">
          <div className="mb-12 flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-500/25">
              <Rocket size={28} />
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                TaskFlow
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Advanced Project Management System
              </p>
            </div>
          </div>

          <div className="max-w-lg">
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/80 px-4 py-2 text-sm font-medium text-sky-700 shadow-sm">
              <CheckCircle2 size={16} />
              Your team's workspace
            </span>

            <h2 className="mt-7 text-5xl font-extrabold leading-tight tracking-tight text-slate-900 xl:text-6xl">
              Manage projects.
              <span className="mt-2 block bg-gradient-to-r from-sky-500 to-indigo-600 bg-clip-text text-transparent">
                Empower teams.
              </span>
            </h2>

            <p className="mt-6 max-w-md text-base leading-8 text-slate-600">
              A centralized workspace for managing projects,
              tasks, employees, HR activities, and team performance.
            </p>

            <div className="mt-9 space-y-5">
              {[
                "Role-based dashboards",
                "Project and task management",
                "Employee directory",
                "Team analytics and notifications",
              ].map((feature) => (
                <div
                  key={feature}
                  className="flex items-center gap-3 text-sm font-medium text-slate-700"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sky-100 text-sky-600">
                    <CheckCircle2 size={15} />
                  </span>
                  {feature}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 flex items-center gap-3 text-sm text-slate-500">
            <ShieldCheck size={19} className="text-sky-600" />
            Secure, role-based access to your workspace
          </div>
        </section>

        {/* Login section */}
        <section className="mx-auto w-full max-w-lg">
          {/* Mobile branding */}
          <div className="mb-7 flex items-center justify-center gap-3 lg:hidden">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-md">
              <Rocket size={24} />
            </div>

            <div>
              <h1 className="text-xl font-extrabold text-slate-900">
                TaskFlow
              </h1>
              <p className="text-xs text-slate-500">
                Advanced Project Management System
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-white/80 bg-white/90 p-6 shadow-2xl shadow-slate-300/40 backdrop-blur-xl sm:p-9">
            <div className="mb-8">
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-sky-600">
                Welcome to TaskFlow
              </p>

              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Welcome back
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Sign in with your registered account to continue.
              </p>
            </div>

            {/* Workspace role selection */}
            <div className="mb-7">
              <div className="mb-4">
                <h3 className="text-sm font-bold text-slate-800">
                  Choose Your Workspace
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Select the role assigned to your account.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {WORKSPACES.map((workspace) => {
                  const Icon = workspace.icon;
                  const isSelected = selectedRole === workspace.role;

                  return (
                    <button
                      key={workspace.role}
                      type="button"
                      onClick={() => {
                        setSelectedRole(workspace.role);
                        setError("");
                      }}
                      aria-pressed={isSelected}
                      className={`group relative flex min-h-24 flex-col items-center justify-center rounded-2xl border p-3 text-center transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                        isSelected
                          ? "border-sky-400 bg-sky-50 text-sky-700 shadow-sm shadow-sky-100"
                          : "border-slate-200 bg-slate-50/80 text-slate-600 hover:border-sky-200 hover:bg-sky-50/60"
                      }`}
                    >
                      <Icon
                        size={23}
                        strokeWidth={1.8}
                        className={`mb-2 ${
                          isSelected
                            ? "text-sky-600"
                            : "text-slate-500 group-hover:text-sky-600"
                        }`}
                      />

                      <span className="text-sm font-bold">
                        {workspace.role}
                      </span>

                      {isSelected && (
                        <span className="absolute right-2 top-2">
                          <CheckCircle2
                            size={14}
                            className="text-sky-600"
                          />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Email and password form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email address
                </label>

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your registered email"
                  autoComplete="username"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((previous) => !previous)
                    }
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-sky-600"
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-500/20 transition duration-200 hover:-translate-y-0.5 hover:from-sky-600 hover:to-blue-700 hover:shadow-xl hover:shadow-sky-500/25 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign in"}

                {!loading && (
                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>
            </form>

            <div className="mt-7 flex items-center justify-center gap-2 border-t border-slate-100 pt-5 text-center text-xs text-slate-500">
              <ShieldCheck size={15} className="text-sky-600" />
              Secure access to your workspace
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-500">
            © {new Date().getFullYear()} TaskFlow · Advanced Project Management
            System
          </p>
        </section>
      </div>
    </main>
  );
}