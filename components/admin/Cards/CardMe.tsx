"use client";
import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  UserRound,
  Mail,
  Phone,
  ShieldCheck,
  CalendarDays,
  Clock3,
  Camera,
  Upload,
  Trash2,
  Save,
  Loader2,
  Pencil,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ImagePlus,
  X,
} from "lucide-react";

interface AdminProfile {
  _id: string;
  fname: string;
  lname: string;
  email: string;
  phone: string;
  role: "admin" | "user";
  image: string | null;
  imagePublicId: string | null;
  firstLogin?: boolean;
  lastLogin?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface ProfileForm {
  fname: string;
  lname: string;
  phone: string;
}

type Notice = {
  type: "success" | "error";
  message: string;
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const formatDate = (value?: string | null) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
};

const formatDateTime = (value?: string | null) => {
  if (!value) return "No login recorded";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const getInitials = (fname?: string, lname?: string) => {
  return `${fname?.charAt(0) ?? ""}${lname?.charAt(0) ?? ""}`
    .toUpperCase() || "AD";
};

const getErrorMessage = async (
  response: Response,
  fallback: string
) => {
  try {
    const data = await response.json();
    return data?.error || fallback;
  } catch {
    return fallback;
  }
};

export function CardMe() {
  const shouldReduceMotion = useReducedMotion();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<AdminProfile | null>(null);

  const [form, setForm] = useState<ProfileForm>({
    fname: "",
    lname: "",
    phone: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [removingPhoto, setRemovingPhoto] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setNotice(null);

    try {
      const response = await fetch("/api/admin/profile", {
        method: "GET",
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(
            response,
            "Unable to load your profile."
          )
        );
      }

      const data: AdminProfile = await response.json();

      setProfile(data);
      setForm({
        fname: data.fname ?? "",
        lname: data.lname ?? "",
        phone: data.phone ?? "",
      });
    } catch (error) {
      setNotice({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to load your profile.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleFormChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCancelEdit = () => {
    if (!profile) return;

    setForm({
      fname: profile.fname,
      lname: profile.lname,
      phone: profile.phone ?? "",
    });

    setIsEditing(false);
    setNotice(null);
  };

  const handleSaveProfile = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!profile) return;

    const updates: Partial<ProfileForm> = {};

    if (form.fname.trim() !== profile.fname) {
      updates.fname = form.fname.trim();
    }

    if (form.lname.trim() !== profile.lname) {
      updates.lname = form.lname.trim();
    }

    if (form.phone.trim() !== (profile.phone ?? "")) {
      updates.phone = form.phone.trim();
    }

    if (Object.keys(updates).length === 0) {
      setIsEditing(false);
      setNotice({
        type: "success",
        message: "Your profile is already up to date.",
      });
      return;
    }

    setSaving(true);
    setNotice(null);

    try {
      const response = await fetch("/api/admin/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(
            response,
            "Unable to update your profile."
          )
        );
      }

      const data = await response.json();
      const updatedProfile: AdminProfile = data.user;

      setProfile(updatedProfile);

      setForm({
        fname: updatedProfile.fname,
        lname: updatedProfile.lname,
        phone: updatedProfile.phone ?? "",
      });

      setIsEditing(false);

      setNotice({
        type: "success",
        message: data.message || "Profile updated successfully.",
      });
    } catch (error) {
      setNotice({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Something went wrong while updating your profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setNotice(null);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setNotice({
        type: "error",
        message: "Only JPG, PNG and WebP images are supported.",
      });

      event.target.value = "";
      return;
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      setNotice({
        type: "error",
        message: "Your image must be between 1 byte and 5 MB.",
      });

      event.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);

    try {
      const response = await fetch("/api/admin/profile/avatar", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(
            response,
            "Unable to upload your profile photo."
          )
        );
      }

      const data = await response.json();

      setProfile((previous) =>
        previous
          ? {
              ...previous,
              image: data.image,
              imagePublicId: data.imagePublicId,
            }
          : previous
      );

      setNotice({
        type: "success",
        message:
          data.message || "Profile photo updated successfully.",
      });
    } catch (error) {
      setNotice({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to upload your profile photo.",
      });
    } finally {
      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemoveAvatar = async () => {
    if (!profile?.image) return;

    const confirmed = window.confirm(
      "Are you sure you want to remove your profile photo?"
    );

    if (!confirmed) return;

    setRemovingPhoto(true);
    setNotice(null);

    try {
      const response = await fetch("/api/admin/profile/avatar", {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(
            response,
            "Unable to remove your profile photo."
          )
        );
      }

      const data = await response.json();

      setProfile((previous) =>
        previous
          ? {
              ...previous,
              image: null,
              imagePublicId: null,
            }
          : previous
      );

      setNotice({
        type: "success",
        message:
          data.message || "Profile photo removed successfully.",
      });
    } catch (error) {
      setNotice({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to remove your profile photo.",
      });
    } finally {
      setRemovingPhoto(false);
    }
  };

  const animationProps = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.4 },
      };

  if (loading) {
    return (
      <div className="w-full px-4">
        <div className="flex min-h-[420px] items-center justify-center rounded-3xl border border-[#E8EBF0] bg-white shadow-sm dark:border-white/10 dark:bg-[#15171D]">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#1265f4]" />
            <p className="text-sm font-medium text-[#555d6b] dark:text-[#A4ADBB]">
              Loading your profile...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="w-full px-4">
        <div className="rounded-3xl border border-[#E8EBF0] bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-[#15171D]">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500 dark:bg-red-500/10">
            <AlertCircle size={25} />
          </div>

          <h3 className="text-lg font-bold text-[#191c23] dark:text-white">
            Profile unavailable
          </h3>

          <p className="mt-2 text-sm text-[#687181] dark:text-[#A4ADBB]">
            We couldn't retrieve your account information.
          </p>

          <button
            type="button"
            onClick={loadProfile}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1265f4] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0954d8]"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>

        {notice && (
          <p className="mt-4 text-center text-sm text-red-500">
            {notice.message}
          </p>
        )}
      </div>
    );
  }

  return (
    <motion.div
      {...animationProps}
      className="w-full px-4 pb-8"
    >
      <div className="overflow-hidden rounded-3xl border border-[#E8EBF0] bg-white shadow-[0_12px_45px_rgba(15,23,42,0.045)] dark:border-white/10 dark:bg-[#15171D]">
        {/* Card heading */}
        <div className="flex flex-col gap-4 border-b border-[#EDF0F4] px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8 dark:border-white/10">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#1265f4]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1265f4]">
                Account settings
              </span>
            </div>

            <h2 className="text-xl font-bold tracking-tight text-[#191c23] dark:text-white sm:text-2xl">
              My profile
            </h2>

            <p className="mt-1 text-sm text-[#687181] dark:text-[#A4ADBB]">
              Manage your personal information and account details.
            </p>
          </div>

          <div className="flex w-fit items-center gap-2 rounded-full border border-[#DCE9FF] bg-[#F0F6FF] px-3.5 py-2 dark:border-[#1265f4]/20 dark:bg-[#1265f4]/10">
            <ShieldCheck size={15} className="text-[#1265f4]" />
            <span className="text-xs font-semibold text-[#1265f4]">
              Administrator account
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          {/* Feedback */}
          {notice && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              role="status"
              aria-live="polite"
              className={`mb-7 flex items-start gap-3 rounded-2xl border px-4 py-3.5 ${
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

              <p className="flex-1 text-sm font-medium">
                {notice.message}
              </p>

              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Dismiss notification"
                className="rounded-md p-0.5 opacity-70 transition hover:opacity-100"
              >
                <X size={16} />
              </button>
            </motion.div>
          )}

          {/* Profile photo */}
          <section className="mb-9">
            <div className="mb-5">
              <h3 className="font-bold text-[#191c23] dark:text-white">
                Profile photo
              </h3>
              <p className="mt-1 text-sm text-[#687181] dark:text-[#A4ADBB]">
                This photo represents you across your admin workspace.
              </p>
            </div>

            <div className="flex flex-col gap-5 rounded-2xl border border-[#E8EBF0] bg-[#FAFBFD] p-5 sm:flex-row sm:items-center dark:border-white/10 dark:bg-[#1B1E26]">
              <div className="relative h-24 w-24 shrink-0">
                {profile.image ? (
                  <img
                    src={profile.image}
                    alt={`${profile.fname} ${profile.lname}`}
                    className="h-24 w-24 rounded-2xl border border-[#E8EBF0] object-cover dark:border-white/10"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-[#1265f4] text-2xl font-bold text-white shadow-lg shadow-blue-500/15">
                    {getInitials(profile.fname, profile.lname)}
                  </div>
                )}

                <span className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-xl border-2 border-white bg-[#f4be28] text-[#090a0c] dark:border-[#1B1E26]">
                  <Camera size={15} />
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-semibold text-[#191c23] dark:text-white">
                  {profile.fname} {profile.lname}
                </p>

                <p className="mt-1 text-sm text-[#687181] dark:text-[#A4ADBB]">
                  JPG, PNG or WebP. Maximum file size: 5 MB.
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleAvatarUpload}
                    className="hidden"
                    aria-label="Choose profile photo"
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading || removingPhoto}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1265f4] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0954d8] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {uploading ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Upload size={15} />
                    )}
                    {uploading ? "Uploading..." : "Upload photo"}
                  </button>

                  {profile.image && (
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      disabled={uploading || removingPhoto}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#E5E8EE] bg-white px-4 py-2.5 text-xs font-semibold text-[#687181] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-[#242832] dark:text-[#C0C7D2] dark:hover:border-red-500/30 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                    >
                      {removingPhoto ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <Trash2 size={15} />
                      )}
                      {removingPhoto ? "Removing..." : "Remove photo"}
                    </button>
                  )}
                </div>
              </div>

              <div className="hidden h-16 w-px bg-[#E5E8EE] sm:block dark:bg-white/10" />

              <div className="hidden shrink-0 text-center sm:block">
                <div className="mx-auto mb-1 flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF1FF] text-[#1265f4] dark:bg-[#1265f4]/15">
                  <ImagePlus size={18} />
                </div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8992A0]">
                  Your image
                </p>
              </div>
            </div>
          </section>

          {/* Personal information */}
          <section>
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-bold text-[#191c23] dark:text-white">
                  Personal information
                </h3>
                <p className="mt-1 text-sm text-[#687181] dark:text-[#A4ADBB]">
                  Update the personal details associated with your account.
                </p>
              </div>

              {!isEditing && (
                <button
                  type="button"
                  onClick={() => {
                    setNotice(null);
                    setIsEditing(true);
                  }}
                  className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#DCE6F8] bg-[#F4F7FD] px-4 py-2.5 text-xs font-semibold text-[#1265f4] transition hover:bg-[#EAF1FF] dark:border-[#1265f4]/20 dark:bg-[#1265f4]/10 dark:hover:bg-[#1265f4]/20"
                >
                  <Pencil size={14} />
                  Edit profile
                </button>
              )}
            </div>

            <form onSubmit={handleSaveProfile}>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {/* First name */}
                <div>
                  <label
                    htmlFor="profile-fname"
                    className="mb-2 block text-xs font-semibold text-[#555d6b] dark:text-[#C0C7D2]"
                  >
                    First name
                  </label>

                  <div className="relative">
                    <UserRound
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#929BA9]"
                    />
                    <input
                      id="profile-fname"
                      name="fname"
                      type="text"
                      value={form.fname}
                      onChange={handleFormChange}
                      disabled={!isEditing || saving}
                      required
                      minLength={2}
                      maxLength={50}
                      autoComplete="given-name"
                      placeholder="First name"
                      className="w-full rounded-xl border border-[#E5E8EE] bg-[#FAFBFD] py-3.5 pl-11 pr-4 text-sm font-medium text-[#191c23] outline-none transition placeholder:font-normal placeholder:text-[#A0A8B4] focus:border-[#1265f4] focus:ring-4 focus:ring-[#1265f4]/10 disabled:cursor-not-allowed disabled:opacity-80 dark:border-white/10 dark:bg-[#1B1E26] dark:text-white dark:focus:border-[#1265f4]"
                    />
                  </div>
                </div>

                {/* Last name */}
                <div>
                  <label
                    htmlFor="profile-lname"
                    className="mb-2 block text-xs font-semibold text-[#555d6b] dark:text-[#C0C7D2]"
                  >
                    Last name
                  </label>

                  <div className="relative">
                    <UserRound
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#929BA9]"
                    />
                    <input
                      id="profile-lname"
                      name="lname"
                      type="text"
                      value={form.lname}
                      onChange={handleFormChange}
                      disabled={!isEditing || saving}
                      required
                      minLength={2}
                      maxLength={50}
                      autoComplete="family-name"
                      placeholder="Last name"
                      className="w-full rounded-xl border border-[#E5E8EE] bg-[#FAFBFD] py-3.5 pl-11 pr-4 text-sm font-medium text-[#191c23] outline-none transition placeholder:font-normal placeholder:text-[#A0A8B4] focus:border-[#1265f4] focus:ring-4 focus:ring-[#1265f4]/10 disabled:cursor-not-allowed disabled:opacity-80 dark:border-white/10 dark:bg-[#1B1E26] dark:text-white dark:focus:border-[#1265f4]"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="profile-email"
                    className="mb-2 block text-xs font-semibold text-[#555d6b] dark:text-[#C0C7D2]"
                  >
                    Email address
                  </label>

                  <div className="relative">
                    <Mail
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#929BA9]"
                    />
                    <input
                      id="profile-email"
                      type="email"
                      value={profile.email}
                      disabled
                      className="w-full cursor-not-allowed rounded-xl border border-[#E5E8EE] bg-[#F1F3F6] py-3.5 pl-11 pr-4 text-sm font-medium text-[#8992A0] outline-none dark:border-white/10 dark:bg-[#222630] dark:text-[#929BA9]"
                    />
                  </div>

                  <p className="mt-2 text-[11px] text-[#929BA9]">
                    Email address cannot be changed here.
                  </p>
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="profile-phone"
                    className="mb-2 block text-xs font-semibold text-[#555d6b] dark:text-[#C0C7D2]"
                  >
                    Phone number
                  </label>

                  <div className="relative">
                    <Phone
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#929BA9]"
                    />
                    <input
                      id="profile-phone"
                      name="phone"
                      type="tel"
                      value={form.phone}
                      onChange={handleFormChange}
                      disabled={!isEditing || saving}
                      required
                      autoComplete="tel"
                      placeholder="+234 800 000 0000"
                      className="w-full rounded-xl border border-[#E5E8EE] bg-[#FAFBFD] py-3.5 pl-11 pr-4 text-sm font-medium text-[#191c23] outline-none transition placeholder:font-normal placeholder:text-[#A0A8B4] focus:border-[#1265f4] focus:ring-4 focus:ring-[#1265f4]/10 disabled:cursor-not-allowed disabled:opacity-80 dark:border-white/10 dark:bg-[#1B1E26] dark:text-white dark:focus:border-[#1265f4]"
                    />
                  </div>
                </div>
              </div>

              {isEditing && (
                <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[#EDF0F4] pt-6 dark:border-white/10">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#E5E8EE] bg-white px-5 py-3 text-sm font-semibold text-[#687181] transition hover:bg-[#F5F6F8] disabled:opacity-50 dark:border-white/10 dark:bg-[#242832] dark:text-[#C0C7D2] dark:hover:bg-[#2C303A]"
                  >
                    <X size={16} />
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1265f4] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/15 transition hover:bg-[#0954d8] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Save size={16} />
                    )}
                    {saving ? "Saving changes..." : "Save changes"}
                  </button>
                </div>
              )}
            </form>
          </section>

          {/* Account information */}
          <section className="mt-10 border-t border-[#EDF0F4] pt-8 dark:border-white/10">
            <div className="mb-5">
              <h3 className="font-bold text-[#191c23] dark:text-white">
                Account information
              </h3>
              <p className="mt-1 text-sm text-[#687181] dark:text-[#A4ADBB]">
                An overview of your account and administrator access.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <AccountInfo
                icon={<ShieldCheck size={18} />}
                label="Account role"
                value={profile.role === "admin" ? "Administrator" : "User"}
                accent
              />

              <AccountInfo
                icon={<CalendarDays size={18} />}
                label="Account created"
                value={formatDate(profile.createdAt)}
              />

              <AccountInfo
                icon={<Clock3 size={18} />}
                label="Last login"
                value={formatDateTime(profile.lastLogin)}
              />

              <AccountInfo
                icon={<RefreshCw size={18} />}
                label="Last profile update"
                value={formatDate(profile.updatedAt)}
              />
            </div>
          </section>

          {/* Security note */}
          <div className="mt-8 flex items-start gap-3 rounded-2xl border border-[#F0E3B9] bg-[#FFFBEB] p-4 dark:border-[#f4be28]/20 dark:bg-[#f4be28]/[0.06]">
            <ShieldCheck
              size={19}
              className="mt-0.5 shrink-0 text-[#B88913]"
            />

            <div>
              <p className="text-sm font-semibold text-[#75560B] dark:text-[#F4BE28]">
                Your account is protected
              </p>
              <p className="mt-1 text-xs leading-5 text-[#8B6B1C] dark:text-[#D5B65F]">
                Your administrator role and email address are managed
                separately. Contact your system administrator if either
                needs to be changed.
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

interface AccountInfoProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent?: boolean;
}

function AccountInfo({
  icon,
  label,
  value,
  accent = false,
}: AccountInfoProps) {
  return (
    <div className="flex min-w-0 items-center gap-4 rounded-2xl border border-[#E8EBF0] bg-[#FAFBFD] p-4 dark:border-white/10 dark:bg-[#1B1E26]">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
          accent
            ? "bg-[#EAF1FF] text-[#1265f4] dark:bg-[#1265f4]/15"
            : "bg-white text-[#687181] dark:bg-[#252934] dark:text-[#A4ADBB]"
        }`}
      >
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8992A0]">
          {label}
        </p>
        <p
          className={`mt-1 truncate text-sm font-semibold ${
            accent
              ? "text-[#1265f4]"
              : "text-[#191c23] dark:text-white"
          }`}
          title={value}
        >
          {value}
        </p>
      </div>
    </div>
  );
}
