import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Eye,
  EyeOff,
  LayoutDashboard,
  LockKeyhole,
  Mail,
  Rocket,
  ShieldCheck,
  UserRound,
  UserRoundCog,
  Users,
} from "lucide-react";

import { useAuth } from "../Context/WorkspaceContext";

const WORKSPACES = [
  { role: "Manager", icon: UserRoundCog },
  { role: "HR", icon: Users },
  { role: "Employee", icon: UserRound },
];

// Demo credentials: ensure these accounts exist in your backend.
const TEST_ACCOUNTS = [
  {
    role: "Manager",
    email: "manager@apms.com",
    password: "Manager@123",
    icon: UserRoundCog,
  },
  {
    role: "HR",
    email: "hr@apms.com",
    password: "Hr@123",
    icon: Users,
  },
  {
    role: "Employee",
    email: "employee@apms.com",
    password: "Employee@123",
    icon: UserRound,
  },
];

const FEATURES = [
  { label: "Role-based dashboards", icon: LayoutDashboard },
  { label: "Project and task management", icon: ClipboardList },
  { label: "Employee directory", icon: Users },
  { label: "Team analytics and notifications", icon: BarChart3 },
];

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

const getLoginErrorMessage = (message) => {
  const normalizedMessage = String(message || "").toLowerCase();

  if (normalizedMessage.includes("invalid email or password")) {
    return "Invalid email or password. Please try again.";
  }

  if (normalizedMessage.includes("cannot connect")) {
    return "Unable to connect to the server. Please check your connection and try again.";
  }

  if (normalizedMessage.includes("server error")) {
    return "We couldn't sign you in right now. Please try again later.";
  }

  return message || "Unable to sign in. Please try again.";
};

export default function Login() {
  const navigate = useNavigate();
  const { user, login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showDemoAccounts, setShowDemoAccounts] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const clearError = () => setError("");

  const selectWorkspace = (role) => {
    setSelectedRole(role);
    clearError();
  };

  const useTestAccount = (account) => {
    setSelectedRole(account.role);
    setEmail(account.email);
    setPassword(account.password);
    setShowPassword(false);
    clearError();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    clearError();

    if (!email.trim() || !password) {
      setError("Please enter your email address and password.");
      return;
    }

    setLoading(true);

    try {
      // Preserve the existing authentication function.
      const result = await login(email.trim(), password);

      if (result === false || result == null || result.success === false) {
        setError(getLoginErrorMessage(result?.error));
        return;
      }

      // Support common login return shapes.
      const authenticatedUser =
        result?.user ||
        result?.data?.user ||
        (result?.role ? result : null);

      const role = String(
        authenticatedUser?.role || ""
      ).toLowerCase();

      if (role) {
        if (
          selectedRole &&
          role !== selectedRole.toLowerCase()
        ) {
          setError(
            `This account belongs to the ${role} workspace.`
          );
          return;
        }

        navigate(getDashboardPath(role), { replace: true });
      }
      // If login updates the context asynchronously, the user
      // state below will redirect after the context updates.
    } catch (err) {
      setError(getLoginErrorMessage(err?.message));
    } finally {
      setLoading(false);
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

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-sky-100 via-sky-50 to-indigo-100 px-3 py-4 sm:px-5 sm:py-6 lg:flex lg:items-center lg:justify-center lg:px-8">
      {/* Background decoration */}
      <div className="pointer-events-none fixed -left-32 -top-32 h-80 w-80 rounded-full bg-white/70 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-32 -right-20 h-96 w-96 rounded-full bg-blue-200/50 blur-3xl" />

      <div className="relative mx-auto grid w-full max-w-7xl overflow-hidden rounded-3xl border border-white/80 bg-white shadow-2xl shadow-sky-900/10 lg:grid-cols-2">
        {/* LEFT: BRANDING */}
        <section className="relative flex flex-col overflow-hidden bg-gradient-to-br from-sky-50 via-white to-blue-50 p-6 sm:p-9 lg:min-h-[720px] lg:p-10 xl:p-12">
          {/* Decorative circles */}
          <div className="pointer-events-none absolute -left-24 top-44 h-64 w-64 rounded-full bg-sky-100/70" />
          <div className="pointer-events-none absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-blue-100/60" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-lg shadow-blue-500/25">
              <Rocket size={26} />
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                TaskFlow
              </h1>
              <p className="text-xs text-slate-500 sm:text-sm">
                Advanced Project Management System
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-8 sm:mt-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/90 px-3 py-1.5 text-xs font-semibold text-sky-700 shadow-sm">
              <CheckCircle2 size={15} />
              Your team's workspace
            </span>

            <h2 className="mt-5 text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl xl:text-[3.5rem]">
              Manage projects.
              <span className="mt-1 block bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Empower teams.
              </span>
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
              A centralized workspace for managing projects,
              tasks, employees, HR activities, and team performance.
            </p>
          </div>

          {/* Feature cards */}
          <div className="relative z-10 mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.label}
                  className="flex min-h-[72px] items-center gap-3 rounded-2xl border border-sky-100/90 bg-white/90 p-3 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-md"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
                    <Icon size={21} />
                  </span>

                  <span className="text-sm font-semibold leading-5 text-slate-700">
                    {feature.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Dashboard illustration made with UI elements */}
          <div className="relative z-10 mt-7 hidden flex-1 items-end md:flex lg:mt-8">
            <div className="relative mx-auto w-full max-w-md rounded-2xl border border-white bg-white/90 p-3 shadow-xl shadow-sky-900/10">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
                  <LayoutDashboard size={17} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Team overview
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Your workspace at a glance
                  </p>
                </div>
                <div className="ml-auto flex gap-1">
                  <span className="h-2 w-2 rounded-full bg-sky-300" />
                  <span className="h-2 w-2 rounded-full bg-indigo-300" />
                  <span className="h-2 w-2 rounded-full bg-emerald-300" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-3">
                {[
                  { label: "Projects", value: "12", color: "bg-sky-500" },
                  { label: "Tasks", value: "28", color: "bg-indigo-500" },
                  { label: "Team", value: "08", color: "bg-emerald-500" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-slate-50 p-3"
                  >
                    <div className={`mb-2 h-1 w-7 rounded-full ${item.color}`} />
                    <p className="text-xl font-extrabold text-slate-800">
                      {item.value}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-3 rounded-xl bg-sky-50/80 p-3">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    Weekly progress
                  </span>
                  <BarChart3 size={16} className="text-sky-600" />
                </div>

                <div className="flex h-14 items-end gap-2">
                  {[35, 55, 42, 78, 60, 92, 70, 100, 76, 88, 62, 96].map(
                    (height, index) => (
                      <div
                        key={index}
                        className="flex-1 rounded-t-md bg-gradient-to-t from-sky-500 to-blue-400"
                        style={{ height: `${height}%` }}
                      />
                    )
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-6 flex items-center gap-3 text-xs text-slate-500">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-sky-200 bg-white text-sky-600">
              <ShieldCheck size={19} />
            </span>
            <div>
              <p className="font-bold text-slate-700">
                Secure workspace
              </p>
              <p>Role-based access for your team</p>
            </div>
          </div>
        </section>

        {/* RIGHT: LOGIN */}
        <section className="flex items-center justify-center bg-white p-5 sm:p-8 lg:p-9 xl:p-11">
          <div className="w-full max-w-xl">
            <div className="mb-6">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-sky-600">
                Welcome to TaskFlow
              </p>

              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Welcome back
              </h2>

              <p className="mt-2 text-sm text-slate-500 sm:text-base">
                Sign in to your workspace
              </p>
            </div>

            {/* Role selection */}
            <div className="mb-4">
              <h3 className="mb-2.5 text-sm font-bold text-slate-800">
                Choose your role
              </h3>

              <div className="grid grid-cols-3 gap-2.5">
                {WORKSPACES.map((workspace) => {
                  const Icon = workspace.icon;
                  const active = selectedRole === workspace.role;

                  return (
                    <button
                      key={workspace.role}
                      type="button"
                      onClick={() => selectWorkspace(workspace.role)}
                      aria-pressed={active}
                      className={`flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-xl border px-1.5 py-3 transition duration-200 ${
                        active
                          ? "border-blue-500 bg-sky-50 text-blue-700 ring-2 ring-blue-100"
                          : "border-slate-200 bg-slate-50/60 text-slate-600 hover:border-sky-300 hover:bg-sky-50"
                      }`}
                    >
                      <Icon size={23} strokeWidth={1.8} />
                      <span className="text-xs font-bold sm:text-sm">
                        {workspace.role}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick demo access */}
            <div className="mb-5 rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-50 to-blue-50/70 p-3 sm:p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100 text-sky-600">
                    <Users size={18} />
                  </span>
                  <h3 className="text-sm font-bold text-slate-800">
                    Quick Demo Access
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setShowDemoAccounts((previous) => !previous)
                  }
                  aria-expanded={showDemoAccounts}
                  className="text-xs font-semibold text-sky-700 hover:text-blue-800"
                >
                  {showDemoAccounts ? "Hide" : "Show"}
                </button>
              </div>

              <p className="mb-3 text-xs text-slate-500">
                Use a demo account to explore the application.
              </p>

              {showDemoAccounts && (
                <div className="space-y-2">
                  {TEST_ACCOUNTS.map((account) => {
                    const Icon = account.icon;

                    return (
                      <div
                        key={account.role}
                        className="flex items-center gap-3 rounded-xl border border-white bg-white/95 p-2.5 shadow-sm transition hover:border-sky-200"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                          <Icon size={21} />
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-slate-800 sm:text-sm">
                            {account.role}
                          </p>
                          <p className="break-all text-[11px] text-slate-500 sm:text-xs">
                            {account.email}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => useTestAccount(account)}
                          className="shrink-0 rounded-lg bg-sky-100 px-3 py-2 text-xs font-bold text-sky-700 transition hover:bg-sky-200"
                        >
                          Use account
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              <p className="mt-3 text-[10px] leading-4 text-slate-500">
                Demo accounts must be configured in the backend.
              </p>
            </div>

            {/* Login form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                  Email address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      clearError();
                    }}
                    placeholder="Enter your registered email"
                    autoComplete="username"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      clearError();
                    }}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((previous) => !previous)
                    }
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-600"
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition hover:from-sky-600 hover:to-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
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

            <div className="mt-5 flex items-center justify-center gap-2 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
              <ShieldCheck size={16} className="shrink-0 text-sky-600" />
              Secure, role-based access to your workspace
            </div>

            <p className="mt-4 text-center text-[11px] text-slate-400">
              © {new Date().getFullYear()} TaskFlow · Advanced Project
              Management System
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
