"use client";
import { FormEvent, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  MessageCircle,
  ShieldCheck,
  UserRound,
  AlertCircle,
} from "lucide-react";

type FormStatus = "idle" | "loading" | "success" | "error";

interface FormValues {
  fullname: string;
  email: string;
  phone: string;
  isClient: boolean;
  message: string;
}

const initialValues: FormValues = {
  fullname: "",
  email: "",
  phone: "",
  isClient: false,
  message: "",
};

const inputClassName =
  "h-12 w-full rounded-xl border border-[#E5E4DE] bg-[#F8F7F2] px-4 text-sm text-[#191C23] outline-none transition duration-200 placeholder:text-[#A5A8AE] hover:border-brand-electric/40 focus:border-brand-electric focus:bg-white focus:ring-4 focus:ring-brand-electric/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.035] dark:text-white dark:placeholder:text-gray-500 dark:focus:bg-[#111317]";

const labelClassName =
  "mb-2.5 block text-xs font-semibold text-[#30343B] dark:text-gray-200";

// Keep this pattern consistent with the server-side validator.
const PHONE_REGEX = /^\+?\d{1,3}[- ]?\d{3}[- ]?\d{3}[- ]?\d{4}$/;

export function GeneralContactForm() {
  const shouldReduceMotion = useReducedMotion();

  const [values, setValues] = useState<FormValues>(initialValues);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const updateField = <K extends keyof FormValues>(
    field: K,
    value: FormValues[K]
  ) => {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));

    if (status === "error") {
      setStatus("idle");
      setErrorMessage("");
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (status === "loading") return;

    const fullname = values.fullname.trim();
    const email = values.email.trim();
    const phone = values.phone.trim();
    const message = values.message.trim();

    // Client-side validation
    if (!fullname || !email || !phone || !message) {
      setStatus("error");
      setErrorMessage("Please complete all required fields.");
      return;
    }

    if (!PHONE_REGEX.test(phone)) {
      setStatus("error");
      setErrorMessage(
        "Please enter a valid phone number, including your country code."
      );
      return;
    }

    if (fullname.length > 120 || message.length > 10_000) {
      setStatus("error");
      setErrorMessage("One or more fields exceed the allowed length.");
      return;
    }

    setStatus("loading");
    setErrorMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullname,
          email,
          phone,
          isClient: values.isClient,
          message,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "We couldn't submit your enquiry. Please try again."
        );
      }

      setValues(initialValues);
      setStatus("success");
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    }
  };

  if (status === "success") {
    return (
      <motion.section
        initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.35 }}
        aria-live="polite"
        className="relative isolate overflow-hidden rounded-[2rem] border border-emerald-500/20 bg-white p-7 shadow-[0_24px_70px_-45px_rgba(9,10,12,0.2)] dark:bg-[#111317] sm:p-10 lg:p-12"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 -z-10 size-64 rounded-full bg-emerald-500/[0.08] blur-[70px]"
        />

        <div className="relative mx-auto max-w-lg py-8 text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 size={32} />
          </div>

          <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-600 dark:text-emerald-400">
            Enquiry received
          </p>

          <h2 className="mt-3 font-brand-display text-3xl font-semibold tracking-[-0.045em] text-[#090A0C] dark:text-white sm:text-4xl">
            Thank you for getting in touch.
          </h2>

          <p className="mt-5 text-sm leading-7 text-[#707681] dark:text-gray-400">
            Your enquiry has been successfully submitted. A member of the
            Go Far Agency team will be in touch within 48 hours.
          </p>

          <div className="mt-8 rounded-2xl border border-[#E9EAE5] bg-[#F8F7F2] p-5 text-left dark:border-white/10 dark:bg-white/[0.025]">
            <div className="flex items-start gap-3">
              <MessageCircle className="mt-0.5 size-5 shrink-0 text-brand-electric" />

              <div>
                <p className="text-sm font-bold text-[#191C23] dark:text-gray-100">
                  Is your enquiry urgent?
                </p>

                <p className="mt-1 text-xs leading-6 text-[#707681] dark:text-gray-400">
                  Urgent enquiries are likely to receive an earlier response
                  through the GFA out-of-hours WhatsApp support team.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setStatus("idle");
              setErrorMessage("");
            }}
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-brand-electric px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-electric/20 transition hover:-translate-y-0.5 hover:bg-electric-700"
          >
            Send another enquiry
            <ArrowRight size={16} />
          </button>
        </div>
      </motion.section>
    );
  }

  return (
    <section
      id="general-contact-form"
      aria-labelledby="general-contact-heading"
      className="relative overflow-hidden rounded-[2rem] border border-[#E8E7E1] bg-white shadow-[0_24px_70px_-45px_rgba(9,10,12,0.2)] dark:border-white/10 dark:bg-[#111317]"
    >
      {/* Top brand accent */}
      <div className="h-1 w-full bg-gradient-to-r from-brand-electric via-brand-electric/60 to-brand-gold" />

      <div className="p-6 sm:p-9 lg:p-10">
        {/* Form intro */}
        <div className="mb-9">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-brand-electric/10 text-brand-electric">
              <MessageCircle size={21} />
            </span>

            <div>
              <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-brand-electric">
                General enquiries
              </span>
              <span className="mt-0.5 block text-[10px] text-[#92959D] dark:text-gray-500">
                We'd love to hear from you
              </span>
            </div>
          </div>

          <h2
            id="general-contact-heading"
            className="font-brand-display text-3xl font-semibold tracking-[-0.045em] text-[#090A0C] dark:text-white sm:text-4xl"
          >
            What's on your mind?
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-7 text-[#707681] dark:text-gray-400">
            Tell us a little about what you need. Whether you're exploring
            our services, looking for management support or simply have a
            question, we'll take it from there.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal details */}
          <div>
            <div className="mb-4 flex items-center gap-2">
              <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#A0A3AA] dark:text-gray-500">
                01
              </span>
              <span className="h-px flex-1 bg-[#ECEBE6] dark:bg-white/10" />
              <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#A0A3AA] dark:text-gray-500">
                Your details
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-fullname" className={labelClassName}>
                  Full name <span className="text-red-500">*</span>
                </label>

                <input
                  id="contact-fullname"
                  name="fullname"
                  type="text"
                  autoComplete="name"
                  value={values.fullname}
                  onChange={(event) =>
                    updateField("fullname", event.target.value)
                  }
                  placeholder="Your full name"
                  maxLength={120}
                  required
                  disabled={status === "loading"}
                  className={inputClassName}
                />
              </div>

              <div>
                <label htmlFor="contact-email" className={labelClassName}>
                  Email address <span className="text-red-500">*</span>
                </label>

                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={values.email}
                  onChange={(event) =>
                    updateField("email", event.target.value)
                  }
                  placeholder="you@example.com"
                  maxLength={254}
                  required
                  disabled={status === "loading"}
                  className={inputClassName}
                />
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="contact-phone" className={labelClassName}>
                Phone number <span className="text-red-500">*</span>
              </label>

              <input
                id="contact-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={values.phone}
                onChange={(event) =>
                  updateField("phone", event.target.value)
                }
                placeholder="+44 7700 900123"
                maxLength={25}
                required
                disabled={status === "loading"}
                aria-describedby="contact-phone-hint"
                className={inputClassName}
              />

              <p
                id="contact-phone-hint"
                className="mt-2 text-[10px] leading-5 text-[#999DA5] dark:text-gray-500"
              >
                Include your UK country code (+44).
              </p>
            </div>
          </div>

          {/* Client status */}
          <label className="group flex cursor-pointer items-start gap-3.5 rounded-2xl border border-[#EAE9E3] bg-[#F8F7F2] p-4 transition hover:border-brand-electric/30 dark:border-white/10 dark:bg-white/[0.025]">
            <input
              type="checkbox"
              name="isClient"
              checked={values.isClient}
              onChange={(event) =>
                updateField("isClient", event.target.checked)
              }
              disabled={status === "loading"}
              className="mt-0.5 size-4 shrink-0 accent-brand-electric"
            />

            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-[#30343B] dark:text-gray-200">
                Are you currently a GFA client?
              </span>
              <span className="mt-1 block text-xs leading-5 text-[#858994] dark:text-gray-500">
                This helps us direct your enquiry to the right team.
              </span>
            </span>

            <UserRound className="mt-0.5 size-5 shrink-0 text-brand-electric/60 transition group-hover:text-brand-electric" />
          </label>

          {/* Message */}
          <div>
            <div className="mb-4 flex items-center gap-2">
              <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#A0A3AA] dark:text-gray-500">
                02
              </span>
              <span className="h-px flex-1 bg-[#ECEBE6] dark:bg-white/10" />
              <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#A0A3AA] dark:text-gray-500">
                Your enquiry
              </span>
            </div>

            <label htmlFor="contact-message" className={labelClassName}>
              How can we help? <span className="text-red-500">*</span>
            </label>

            <textarea
              id="contact-message"
              name="message"
              value={values.message}
              onChange={(event) =>
                updateField("message", event.target.value)
              }
              placeholder="Tell us about your enquiry, the support you need or what you'd like to discuss..."
              rows={6}
              maxLength={10_000}
              required
              disabled={status === "loading"}
              className="w-full resize-y rounded-xl border border-[#E5E4DE] bg-[#F8F7F2] px-4 py-3.5 text-sm leading-6 text-[#191C23] outline-none transition placeholder:text-[#A5A8AE] hover:border-brand-electric/40 focus:border-brand-electric focus:bg-white focus:ring-4 focus:ring-brand-electric/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.035] dark:text-white dark:placeholder:text-gray-500 dark:focus:bg-[#111317]"
            />

            <p className="mt-2 text-right text-[10px] tabular-nums text-[#999DA5]">
              {values.message.length}/10,000 characters
            </p>
          </div>

          {/* Urgent enquiry notice */}
          <div className="rounded-2xl border border-brand-gold/35 bg-[#FFF9E9] p-4 dark:border-brand-gold/20 dark:bg-brand-gold/[0.06] sm:p-5">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-gold/20 text-[#8B6810] dark:text-brand-gold">
                <Clock3 size={19} />
              </span>

              <div>
                <p className="text-sm font-bold text-[#302713] dark:text-brand-gold">
                  Need urgent support?
                </p>

                <p className="mt-1 text-xs leading-6 text-[#766747] dark:text-gray-300">
                  For urgent enquiries, the GFA out-of-hours team may be in
                  touch earlier than expected through the GFA WhatsApp.
                  Please keep an eye on your WhatsApp for any follow-up.
                </p>
              </div>
            </div>
          </div>

          {/* Error feedback */}
          <AnimatePresence mode="wait">
            {status === "error" && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-4 text-sm text-red-600 dark:text-red-400"
              >
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <span>{errorMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit area */}
          <div className="flex flex-col gap-5 border-t border-[#ECEBE6] pt-6 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <ShieldCheck
                size={17}
                className="mt-0.5 shrink-0 text-brand-electric"
              />

              <p className="max-w-xs text-[11px] leading-5 text-[#858994] dark:text-gray-500">
                Your information will only be used to respond to your enquiry
                and provide relevant support.
              </p>
            </div>

            <button
              type="submit"
              disabled={
                status === "loading" ||
                !values.fullname.trim() ||
                !values.email.trim() ||
                !values.phone.trim() ||
                !values.message.trim()
              }
              className="group inline-flex h-[54px] w-full shrink-0 items-center justify-center gap-3 rounded-xl bg-brand-electric px-7 text-sm font-bold text-white shadow-lg shadow-brand-electric/20 transition duration-300 hover:-translate-y-0.5 hover:bg-electric-700 hover:shadow-brand-electric/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-electric focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:w-auto"
            >
              {status === "loading" ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Sending enquiry...
                </>
              ) : (
                <>
                  Send enquiry
                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
