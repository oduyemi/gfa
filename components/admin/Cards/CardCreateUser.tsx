
"use client";

import { useState } from "react";
import {
  UserPlus,
  ShieldCheck,
  UserRound,
  Mail,
  Phone,
  User,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowUpRight,
  LockKeyhole,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

type AccountRole = "admin" | "user";

interface FormData {
  fname: string;
  lname: string;
  email: string;
  phone: string;
  role: AccountRole;
}

interface ApiResponse {
  success?: boolean;
  message?: string;
  data?: {
    id: string;
    email: string;
    role: AccountRole;
    expiresAt: string;
  };
  development?: {
    otp?: string;
    setupUrl?: string;
  };
}

const initialForm: FormData = {
  fname: "",
  lname: "",
  email: "",
  phone: "",
  role: "user",
};

export default function CardCreateAdmin() {
  const [form, setForm] = useState<FormData>(initialForm);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<ApiResponse | null>(null);
  const [error, setError] = useState("");

  const updateField = <K extends keyof FormData>(
    field: K,
    value: FormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
    setResponse(null);
  };

  const validateForm = () => {
    if (!form.fname.trim() || !form.lname.trim()) {
      return "Please enter the person's full name.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return "Please enter a valid email address.";
    }

    if (!form.phone.trim()) {
      return "Please enter a phone number.";
    }

    return "";
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError("");
    setResponse(null);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          fname: form.fname.trim(),
          lname: form.lname.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
        }),
      });

      const data: ApiResponse = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Unable to send the invitation.");
      }

      setResponse(data);
      setForm(initialForm);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = form.role === "admin";

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#11151d]"
    >
      <div className="relative overflow-hidden border-b border-slate-200 bg-slate-50 px-6 py-6 dark:border-white/10 dark:bg-[#171e2a] sm:px-8">
        <div className="pointer-events-none absolute -right-12 -top-20 h-48 w-48 rounded-full bg-[#1265f4]/10 blur-3xl" />

        <div className="relative flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#1265f4] text-white shadow-lg shadow-blue-600/20">
            <UserPlus size={22} />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1265f4]">
              Account management
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-2xl">
              Create an account
            </h2>
            <p className="mt-1 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Invite someone to join Go Far Agency. They will receive an email
              to verify their invitation and create their password.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-7 p-6 sm:p-8">
        <div>
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Personal information
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Enter the details of the person you want to invite.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="create-fname"
                className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                First name
              </label>
              <div className="relative">
                <User
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="create-fname"
                  type="text"
                  autoComplete="given-name"
                  value={form.fname}
                  onChange={(e) => updateField("fname", e.target.value)}
                  placeholder="First name"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1265f4] focus:ring-4 focus:ring-[#1265f4]/10 dark:border-white/10 dark:bg-[#0c1119] dark:text-white dark:placeholder:text-slate-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="create-lname"
                className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Last name
              </label>
              <div className="relative">
                <User
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="create-lname"
                  type="text"
                  autoComplete="family-name"
                  value={form.lname}
                  onChange={(e) => updateField("lname", e.target.value)}
                  placeholder="Last name"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1265f4] focus:ring-4 focus:ring-[#1265f4]/10 dark:border-white/10 dark:bg-[#0c1119] dark:text-white dark:placeholder:text-slate-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="create-email"
                className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Email address
              </label>
              <div className="relative">
                <Mail
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="create-email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  placeholder="name@example.com"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1265f4] focus:ring-4 focus:ring-[#1265f4]/10 dark:border-white/10 dark:bg-[#0c1119] dark:text-white dark:placeholder:text-slate-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="create-phone"
                className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Phone number
              </label>
              <div className="relative">
                <Phone
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="create-phone"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  placeholder="Phone number"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1265f4] focus:ring-4 focus:ring-[#1265f4]/10 dark:border-white/10 dark:bg-[#0c1119] dark:text-white dark:placeholder:text-slate-500"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6 dark:border-white/10">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Account permissions
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Choose the level of access this person should have.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => updateField("role", "user")}
              aria-pressed={form.role === "user"}
              className={`rounded-xl border p-4 text-left transition ${
                form.role === "user"
                  ? "border-[#1265f4] bg-[#1265f4]/[0.06] ring-2 ring-[#1265f4]/10 dark:bg-[#1265f4]/10"
                  : "border-slate-200 bg-white hover:border-slate-300 dark:border-white/10 dark:bg-[#0c1119] dark:hover:border-white/20"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-200">
                  <UserRound size={19} />
                </div>
                {form.role === "user" && (
                  <CheckCircle2 size={19} className="text-[#1265f4]" />
                )}
              </div>
              <p className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                Regular user
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                Standard account access without administrative permissions.
              </p>
            </button>

            <button
              type="button"
              onClick={() => updateField("role", "admin")}
              aria-pressed={form.role === "admin"}
              className={`rounded-xl border p-4 text-left transition ${
                form.role === "admin"
                  ? "border-[#1265f4] bg-[#1265f4]/[0.06] ring-2 ring-[#1265f4]/10 dark:bg-[#1265f4]/10"
                  : "border-slate-200 bg-white hover:border-slate-300 dark:border-white/10 dark:bg-[#0c1119] dark:hover:border-white/20"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#f4be28]/15 text-[#9b7100] dark:text-[#f4be28]">
                  <ShieldCheck size={19} />
                </div>
                {form.role === "admin" && (
                  <CheckCircle2 size={19} className="text-[#1265f4]" />
                )}
              </div>
              <p className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                Administrator
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                Administrative access to manage the agency dashboard.
              </p>
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={form.role}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="mt-4 flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.03]"
            >
              <LockKeyhole
                size={17}
                className="mt-0.5 shrink-0 text-[#1265f4]"
              />
              <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">
                {isAdmin
                  ? "Administrators can access the admin dashboard and manage agency records. Only grant this role to trusted team members."
                  : "Regular users do not receive administrative dashboard permissions. You can change their role later from user management."}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          {response?.success && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/10"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2
                  size={19}
                  className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                />
                <div>
                  <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                    Invitation sent successfully
                  </p>
                  <p className="mt-1 text-xs leading-5 text-emerald-700 dark:text-emerald-200/80">
                    {response.message} The recipient can follow the email
                    instructions to complete their account setup.
                  </p>
                  {response.data?.email && (
                    <p className="mt-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                      Sent to: {response.data.email}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            An invitation email will be sent after submission.
          </p>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1265f4] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/15 transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-[#1265f4]/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Sending invitation...
              </>
            ) : (
              <>
                <UserPlus size={17} />
                Send invitation
                <ArrowUpRight size={16} />
              </>
            )}
          </button>
        </div>
      </form>
    </motion.section>
  );
}
