"use client";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  Sun,
  Moon,
  Monitor,
  CheckCircle2,
  AlertCircle,
  Loader2,
  KeyRound,
  Info,
  Check,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

type Theme = "light" | "dark";

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const initialPasswordForm: PasswordForm = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

type Notice = {
  type: "success" | "error";
  message: string;
};

export function CardSettings() {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  const [theme, setTheme] = useState<Theme>("light");
  const [themeLoaded, setThemeLoaded] = useState(false);

  const [passwordForm, setPasswordForm] =
    useState<PasswordForm>(initialPasswordForm);

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [savingPassword, setSavingPassword] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  // Load the existing GFA workspace theme preference.
  useEffect(() => {
    const savedTheme = localStorage.getItem("gfa-theme");

    const initialTheme: Theme =
      savedTheme === "dark" ? "dark" : "light";

    setTheme(initialTheme);
    document.documentElement.classList.toggle(
      "dark",
      initialTheme === "dark"
    );

    setThemeLoaded(true);
  }, []);

  const handleThemeChange = (nextTheme: Theme) => {
    setTheme(nextTheme);

    localStorage.setItem("gfa-theme", nextTheme);

    document.documentElement.classList.toggle(
      "dark",
      nextTheme === "dark"
    );

    // Notify other components if they listen for theme changes.
    window.dispatchEvent(
      new CustomEvent("gfa-theme-change", {
        detail: nextTheme,
      })
    );
  };

  const handlePasswordChange = (
    field: keyof PasswordForm,
    value: string
  ) => {
    setPasswordForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    if (notice) setNotice(null);
  };

  const togglePasswordVisibility = (
    field: keyof typeof showPasswords
  ) => {
    setShowPasswords((previous) => ({
      ...previous,
      [field]: !previous[field],
    }));
  };

  const handleUpdatePassword = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setNotice(null);

    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = passwordForm;

    if (!currentPassword || !newPassword || !confirmPassword) {
      setNotice({
        type: "error",
        message: "Please complete all password fields.",
      });
      return;
    }

    if (newPassword.length < 12 || newPassword.length > 128) {
      setNotice({
        type: "error",
        message: "Your new password must be between 12 and 128 characters.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setNotice({
        type: "error",
        message: "Your new passwords do not match.",
      });
      return;
    }

    if (newPassword === currentPassword) {
      setNotice({
        type: "error",
        message: "Your new password must be different from your current password.",
      });
      return;
    }

    setSavingPassword(true);

    try {
      const response = await fetch("/api/auth/update-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error || "Unable to update your password."
        );
      }

      setPasswordForm(initialPasswordForm);

      setNotice({
        type: "success",
        message:
          data.message ||
          "Your password has been updated successfully.",
      });

      // The API clears the authentication cookie.
      // Send the administrator to the login page.
      router.replace("/login");
      router.refresh();
    } catch (error) {
      setNotice({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Something went wrong while updating your password.",
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const passwordChecks = [
    {
      label: "At least 12 characters",
      valid: passwordForm.newPassword.length >= 12,
    },
    {
      label: "No more than 128 characters",
      valid:
        passwordForm.newPassword.length > 0 &&
        passwordForm.newPassword.length <= 128,
    },
    {
      label: "Passwords match",
      valid:
        passwordForm.confirmPassword.length > 0 &&
        passwordForm.newPassword === passwordForm.confirmPassword,
    },
  ];

  const animationProps = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.4 },
      };

  return (
    <motion.div
      {...animationProps}
      className="w-full px-4 pb-8"
    >
      <div className="overflow-hidden rounded-3xl border border-[#E8EBF0] bg-white shadow-[0_12px_45px_rgba(15,23,42,0.045)] dark:border-white/10 dark:bg-[#15171D]">
        <div className="border-b border-[#EDF0F4] px-6 py-6 sm:px-8 dark:border-white/10">
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#1265f4]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1265f4]">
              Preferences & security
            </span>
          </div>

          <h2 className="text-xl font-bold tracking-tight text-[#191c23] dark:text-white sm:text-2xl">
            Account settings
          </h2>

          <p className="mt-1 text-sm text-[#687181] dark:text-[#A4ADBB]">
            Manage your password, security, and workspace preferences.
          </p>
        </div>

        <div className="space-y-10 p-6 sm:p-8">

          {/* Feedback */}
          {notice && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              role="status"
              aria-live="polite"
              className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 ${
                notice.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400"
                  : "border-red-200 bg-red-50 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400"
              }`}
            >
              {notice.type === "success" ? (
                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              ) : (
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
              )}

              <p className="text-sm font-medium">
                {notice.message}
              </p>
            </motion.div>
          )}

          {/* Password and security */}
          <section>
            <div className="mb-6 flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF1FF] text-[#1265f4] dark:bg-[#1265f4]/15">
                <LockKeyhole size={21} />
              </div>

              <div>
                <h3 className="font-bold text-[#191c23] dark:text-white">
                  Password & security
                </h3>
                <p className="mt-1 text-sm leading-6 text-[#687181] dark:text-[#A4ADBB]">
                  Keep your account secure by using a strong password
                  and updating it periodically.
                </p>
              </div>
            </div>

            <form
              onSubmit={handleUpdatePassword}
              className="rounded-2xl border border-[#E8EBF0] bg-[#FAFBFD] p-5 sm:p-6 dark:border-white/10 dark:bg-[#1B1E26]"
            >
              <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h4 className="text-sm font-bold text-[#191c23] dark:text-white">
                    Change password
                  </h4>
                  <p className="mt-1 text-xs text-[#8992A0]">
                    Enter your current password before choosing a new one.
                  </p>
                </div>

                <div className="flex w-fit items-center gap-2 rounded-full bg-[#EAF1FF] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#1265f4] dark:bg-[#1265f4]/15">
                  <ShieldCheck size={13} />
                  Secure update
                </div>
              </div>

              <div className="space-y-5">

                <PasswordField
                  id="currentPassword"
                  label="Current password"
                  value={passwordForm.currentPassword}
                  visible={showPasswords.current}
                  onChange={(value) =>
                    handlePasswordChange("currentPassword", value)
                  }
                  onToggle={() =>
                    togglePasswordVisibility("current")
                  }
                  disabled={savingPassword}
                  autoComplete="current-password"
                />

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <PasswordField
                    id="newPassword"
                    label="New password"
                    value={passwordForm.newPassword}
                    visible={showPasswords.new}
                    onChange={(value) =>
                      handlePasswordChange("newPassword", value)
                    }
                    onToggle={() =>
                      togglePasswordVisibility("new")
                    }
                    disabled={savingPassword}
                    autoComplete="new-password"
                  />

                  <PasswordField
                    id="confirmPassword"
                    label="Confirm new password"
                    value={passwordForm.confirmPassword}
                    visible={showPasswords.confirm}
                    onChange={(value) =>
                      handlePasswordChange("confirmPassword", value)
                    }
                    onToggle={() =>
                      togglePasswordVisibility("confirm")
                    }
                    disabled={savingPassword}
                    autoComplete="new-password"
                  />
                </div>
              </div>

              {/* Password requirements */}
              <div className="mt-6 rounded-xl border border-[#E5E8EE] bg-white p-4 dark:border-white/10 dark:bg-[#222630]">
                <div className="mb-3 flex items-center gap-2">
                  <Info size={15} className="text-[#1265f4]" />
                  <p className="text-xs font-bold text-[#555d6b] dark:text-[#C0C7D2]">
                    Password requirements
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {passwordChecks.map((check) => (
                    <div
                      key={check.label}
                      className="flex items-center gap-2"
                    >
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full ${
                          check.valid
                            ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
                            : "bg-[#F0F2F5] text-[#A0A8B4] dark:bg-[#303540] dark:text-[#8992A0]"
                        }`}
                      >
                        <Check size={10} />
                      </span>

                      <span className="text-xs text-[#687181] dark:text-[#A4ADBB]">
                        {check.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-4 border-t border-[#E8EBF0] pt-5 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
                <p className="max-w-sm text-xs leading-5 text-[#8992A0]">
                  You will be signed out after changing your password
                  and will need to log in again.
                </p>

                <button
                  type="submit"
                  disabled={savingPassword}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1265f4] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/15 transition hover:bg-[#0954d8] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingPassword ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <KeyRound size={16} />
                  )}

                  {savingPassword
                    ? "Updating password..."
                    : "Update password"}
                </button>
              </div>
            </form>
          </section>

          {/* Workspace appearance */}
          <section className="border-t border-[#EDF0F4] pt-9 dark:border-white/10">
            <div className="mb-6 flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFF6DD] text-[#B88913] dark:bg-[#f4be28]/10 dark:text-[#f4be28]">
                <Monitor size={21} />
              </div>

              <div>
                <h3 className="font-bold text-[#191c23] dark:text-white">
                  Workspace appearance
                </h3>
                <p className="mt-1 text-sm leading-6 text-[#687181] dark:text-[#A4ADBB]">
                  Choose the appearance you prefer when using your
                  admin workspace.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E8EBF0] bg-[#FAFBFD] p-5 dark:border-white/10 dark:bg-[#1B1E26]">
              <div className="mb-4">
                <p className="text-sm font-semibold text-[#191c23] dark:text-white">
                  Interface theme
                </p>
                <p className="mt-1 text-xs text-[#8992A0]">
                  Your preference is saved on this device.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <ThemeOption
                  label="Light mode"
                  description="A bright, clean workspace"
                  icon={<Sun size={19} />}
                  selected={theme === "light"}
                  disabled={!themeLoaded}
                  onClick={() => handleThemeChange("light")}
                />

                <ThemeOption
                  label="Dark mode"
                  description="A darker, comfortable workspace"
                  icon={<Moon size={19} />}
                  selected={theme === "dark"}
                  disabled={!themeLoaded}
                  onClick={() => handleThemeChange("dark")}
                />
              </div>
            </div>
          </section>

          {/* Account protection */}
          <section className="border-t border-[#EDF0F4] pt-9 dark:border-white/10">
            <div className="flex items-start gap-4 rounded-2xl border border-[#DCE9FF] bg-[#F4F8FF] p-5 dark:border-[#1265f4]/20 dark:bg-[#1265f4]/[0.06]">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#1265f4] dark:bg-[#1265f4]/15">
                <ShieldCheck size={20} />
              </div>

              <div>
                <h4 className="text-sm font-bold text-[#191c23] dark:text-white">
                  Account protection
                </h4>

                <p className="mt-1 text-xs leading-6 text-[#687181] dark:text-[#A4ADBB]">
                  Your account is protected by authenticated access.
                  Never share your password or verification codes.
                  If you suspect unauthorized access, update your
                  password and contact your system administrator.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
}

/* Password input */

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  visible: boolean;
  onChange: (value: string) => void;
  onToggle: () => void;
  disabled?: boolean;
  autoComplete: string;
}

function PasswordField({
  id,
  label,
  value,
  visible,
  onChange,
  onToggle,
  disabled,
  autoComplete,
}: PasswordFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-xs font-semibold text-[#555d6b] dark:text-[#C0C7D2]"
      >
        {label}
      </label>

      <div className="relative">
        <LockKeyhole
          size={16}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-[#929BA9]"
        />

        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          required
          autoComplete={autoComplete}
          className="w-full rounded-xl border border-[#E5E8EE] bg-white py-3.5 pl-11 pr-12 text-sm text-[#191c23] outline-none transition placeholder:text-[#A0A8B4] focus:border-[#1265f4] focus:ring-4 focus:ring-[#1265f4]/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-[#222630] dark:text-white dark:focus:border-[#1265f4]"
        />

        <button
          type="button"
          onClick={onToggle}
          disabled={disabled}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#929BA9] transition hover:bg-[#F0F2F5] hover:text-[#1265f4] dark:hover:bg-[#303540] disabled:opacity-50"
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </div>
  );
}

/* Theme option */

interface ThemeOptionProps {
  label: string;
  description: string;
  icon: React.ReactNode;
  selected: boolean;
  disabled?: boolean;
  onClick: () => void;
}

function ThemeOption({
  label,
  description,
  icon,
  selected,
  disabled,
  onClick,
}: ThemeOptionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={`flex items-center gap-3 rounded-xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
        selected
          ? "border-[#1265f4] bg-[#EEF4FF] ring-2 ring-[#1265f4]/10 dark:border-[#1265f4] dark:bg-[#1265f4]/10"
          : "border-[#E5E8EE] bg-white hover:border-[#B9CFFB] dark:border-white/10 dark:bg-[#222630] dark:hover:border-[#1265f4]/50"
      }`}
    >
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
          selected
            ? "bg-[#1265f4] text-white"
            : "bg-[#F0F2F5] text-[#687181] dark:bg-[#303540] dark:text-[#A4ADBB]"
        }`}
      >
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-[#191c23] dark:text-white">
          {label}
        </p>
        <p className="mt-1 text-[11px] text-[#8992A0]">
          {description}
        </p>
      </div>

      <div
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
          selected
            ? "border-[#1265f4] bg-[#1265f4] text-white"
            : "border-[#CBD1DA] dark:border-white/20"
        }`}
      >
        {selected && <Check size={12} />}
      </div>
    </button>
  );
}
