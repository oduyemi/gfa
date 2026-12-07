"use clients";
import Link from "next/link";
import { ArrowUpRight, PenTool, TrendingUp, Layers3 } from "lucide-react";


const servicePaths = [
  {
    number: "01",
    title: "Digital Creation",
    description: "Design, build and bring ideas to life.",
    href: "#digital-creation",
    icon: PenTool,
    accent: "text-brand-electric",
    background: "bg-brand-electric/10",
  },
  {
    number: "02",
    title: "Digital Execution",
    description: "Put the right strategies into motion.",
    href: "#digital-execution",
    icon: TrendingUp,
    accent: "text-[#A77C0D] dark:text-brand-gold",
    background: "bg-brand-gold/15",
  },
  {
    number: "03",
    title: "Managed Virtual Assistance",
    description: "Get the support that keeps work moving.",
    href: "#virtual-assistance",
    icon: Layers3,
    accent: "text-[#8174C7] dark:text-[#B7ACFF]",
    background: "bg-[#E7E6F7]",
  },
];

export const ExploreServices = () => {
  return (
    <section
      id="service-lines"
      className="brand-container scroll-mt-28 pb-16 pt-9 sm:pb-20 lg:pb-24"
    >
      <div className="border-t border-border pt-9">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="brand-eyebrow">
              Explore our expertise
            </p>

            <h2 className="mt-2 font-brand-display text-2xl font-semibold tracking-[-0.055em] text-foreground sm:text-3xl">
              Three ways to move forward.
            </h2>
          </div>

          <p className="max-w-sm text-xs leading-6 text-muted-foreground sm:text-right sm:text-sm">
            Different needs. Different expertise. One capable partner.
          </p>
        </div>

        <div className="grid border-y border-border md:grid-cols-3 md:divide-x md:divide-border">
          {servicePaths.map((service) => {
            const Icon = service.icon;

            return (
              <Link
                key={service.number}
                href={service.href}
                className="group relative flex min-w-0 items-center gap-4 border-b border-border py-6 transition-colors last:border-b-0 hover:bg-surface-subtle/70 md:border-b-0 md:px-5 md:py-7 lg:px-7"
              >
                <span className="self-start pt-1 font-mono text-[11px] font-bold tracking-wider text-muted-foreground">
                  {service.number}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`grid size-8 shrink-0 place-items-center rounded-lg ${service.background}`}
                    >
                      <Icon
                        size={16}
                        className={service.accent}
                      />
                    </span>

                    <h3 className="font-heading text-sm font-bold text-foreground transition-colors group-hover:text-brand-electric sm:text-base">
                      {service.title}
                    </h3>
                  </div>

                  <p className="mt-2 pl-10 text-xs leading-5 text-muted-foreground">
                    {service.description}
                  </p>
                </div>

                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition-all duration-300 group-hover:border-brand-electric group-hover:bg-brand-electric group-hover:text-white">
                  <ArrowUpRight
                    size={15}
                    className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};
