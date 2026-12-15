"use client";
import { CheckCircle2, Clock3, Mail, Users } from "lucide-react";


type CardContactProps = {
  total: number;
  pending: number;
  treated: number;
  clients: number;
  nonClients: number;
  loading?: boolean;
};

const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-GB").format(value);

function StatItem({
  label,
  value,
  icon: Icon,
  description,
  tone,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  description: string;
  tone: "blue" | "amber" | "green";
}) {
  const tones = {
    blue: {
      icon: "bg-brand-electric/10 text-brand-electric",
      value: "text-foreground",
    },
    amber: {
      icon: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
      value: "text-foreground",
    },
    green: {
      icon: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      value: "text-foreground",
    },
  };

  return (
    <div className="group flex min-w-0 items-start gap-3 rounded-2xl border border-border/70 bg-background/70 p-4 transition-colors duration-300 hover:border-brand-electric/30">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tones[tone].icon}`}
      >
        <Icon size={19} strokeWidth={1.8} />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground">
          {label}
        </p>

        <p className={`mt-1 text-2xl font-bold tracking-tight ${tones[tone].value}`}>
          {formatNumber(value)}
        </p>

        <p className="mt-1 text-[11px] text-muted-foreground">
          {description}
        </p>
      </div>
    </div>
  );
}

export default function CardContact({
  total,
  pending,
  treated,
  clients,
  nonClients,
  loading = false,
}: CardContactProps) {
  const safeTotal = Math.max(0, total);
  const safeClients = Math.max(0, clients);
  const safeNonClients = Math.max(0, nonClients);

  const clientPercentage =
    safeClients + safeNonClients > 0
      ? (safeClients / (safeClients + safeNonClients)) * 100
      : 0;

  const nonClientPercentage = 100 - clientPercentage;

  return (
    <section className="relative overflow-hidden rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
      {/* Subtle background accent */}
      <div className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-brand-electric/[0.06] blur-3xl" />

      <div className="relative">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-electric/10 text-brand-electric">
                <Mail size={16} />
              </span>

              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Contact overview
              </span>
            </div>

            <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              General enquiries
            </h2>

            <p className="mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
              An overview of enquiries received through your general contact
              channel.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5">
            <span className="h-2 w-2 rounded-full bg-brand-electric" />
            <span className="text-xs font-medium text-muted-foreground">
              All enquiries
            </span>
          </div>
        </div>

        {/* Total */}
        <div className="mt-6 rounded-2xl bg-foreground p-5 text-background sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-background/65">
                Total enquiries
              </p>

              <p className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
                {loading ? "—" : formatNumber(safeTotal)}
              </p>

              <p className="mt-2 text-xs text-background/60">
                All general contact submissions
              </p>
            </div>

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-electric text-white shadow-lg shadow-brand-electric/20">
              <Mail size={22} />
            </div>
          </div>
        </div>

        {/* Status statistics */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <StatItem
            label="Pending"
            value={pending}
            icon={Clock3}
            description="Awaiting attention"
            tone="amber"
          />

          <StatItem
            label="Treated"
            value={treated}
            icon={CheckCircle2}
            description="Successfully handled"
            tone="green"
          />
        </div>

        {/* Client breakdown */}
        <div className="mt-5 rounded-2xl border border-border/70 bg-background/70 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Contact composition
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Enquiries from existing and prospective clients
              </p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-electric/10 text-brand-electric">
              <Users size={17} />
            </div>
          </div>

          {/* Distribution bar */}
          <div className="mt-5">
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface-subtle">
              {safeClients + safeNonClients > 0 && (
                <>
                  <div
                    className="h-full rounded-l-full bg-brand-electric transition-all duration-500"
                    style={{ width: `${clientPercentage}%` }}
                  />

                  <div
                    className="h-full bg-brand-gold transition-all duration-500"
                    style={{ width: `${nonClientPercentage}%` }}
                  />
                </>
              )}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-brand-electric" />
                <span className="text-xs font-medium text-muted-foreground">
                  Existing clients
                </span>
              </div>

              <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">
                {loading ? "—" : formatNumber(safeClients)}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {loading ? "Loading..." : `${clientPercentage.toFixed(1)}% of contacts`}
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-brand-gold" />
                <span className="text-xs font-medium text-muted-foreground">
                  New prospects
                </span>
              </div>

              <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">
                {loading ? "—" : formatNumber(safeNonClients)}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {loading ? "Loading..." : `${nonClientPercentage.toFixed(1)}% of contacts`}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
