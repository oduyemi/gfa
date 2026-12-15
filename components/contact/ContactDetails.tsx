
import {
    ArrowUpRight,
    Clock3,
    Mail,
    MapPin,
    Phone,
    Sparkles,
  } from "lucide-react";
  import Link from "next/link";
  
  interface ContactDetailsProps {
    email: string;
    phone: string;
    location?: string;
  }
  
  export function ContactDetails({
    email,
    phone,
    location = "United Kingdom",
  }: ContactDetailsProps) {
    const cleanPhone = phone.replace(/[^\d+]/g, "");
  
    return (
      <section
        aria-labelledby="contact-details-heading"
        className="relative isolate overflow-hidden rounded-[2rem] bg-[#090A0C] p-7 text-white shadow-[0_25px_70px_-35px_rgba(9,10,12,0.4)] sm:p-9 lg:p-10"
      >
        {/* Ambient brand details */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -top-28 -z-10 size-80 rounded-full bg-brand-electric/20 blur-[90px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-36 -left-28 -z-10 size-80 rounded-full bg-brand-gold/[0.09] blur-[90px]"
        />
  
        <div className="relative">
          {/* Intro */}
          <div className="mb-9">
            <div className="mb-6 flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-brand-gold text-[#090A0C]">
                <Sparkles size={18} />
              </span>
  
              <span className="text-[10px] font-bold uppercase tracking-[0.23em] text-brand-gold">
                Let's connect
              </span>
            </div>
  
            <h2
              id="contact-details-heading"
              className="max-w-sm font-brand-display text-3xl font-semibold leading-[1.08] tracking-[-0.045em] text-white sm:text-4xl"
            >
              A good conversation can take you{" "}
              <span className="text-brand-gold">further.</span>
            </h2>
  
            <p className="mt-5 max-w-sm text-sm leading-7 text-white/55">
              Have a question, need more information or looking for ongoing
              support? Reach out and let's explore what we can make possible.
            </p>
          </div>
  
          {/* Contact methods */}
          <div className="space-y-3">
            <a
              href={`mailto:${email}`}
              className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.045] p-4 transition duration-300 hover:-translate-y-0.5 hover:border-brand-electric/50 hover:bg-brand-electric/[0.09] sm:p-5"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-electric/15 text-brand-electric transition group-hover:bg-brand-electric group-hover:text-white">
                <Mail size={20} />
              </span>
  
              <span className="min-w-0 flex-1">
                <span className="block text-[9px] font-bold uppercase tracking-[0.18em] text-white/40">
                  Email us
                </span>
                <span className="mt-1.5 block break-all text-sm font-semibold text-white">
                  {email}
                </span>
              </span>
  
              <ArrowUpRight
                size={18}
                className="shrink-0 text-white/35 transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-brand-gold"
              />
            </a>
  
            <a
              href={`tel:${cleanPhone}`}
              className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.045] p-4 transition duration-300 hover:-translate-y-0.5 hover:border-brand-gold/40 hover:bg-brand-gold/[0.06] sm:p-5"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-gold/15 text-brand-gold transition group-hover:bg-brand-gold group-hover:text-[#090A0C]">
                <Phone size={20} />
              </span>
  
              <span className="min-w-0 flex-1">
                <span className="block text-[9px] font-bold uppercase tracking-[0.18em] text-white/40">
                  Call us
                </span>
                <span className="mt-1.5 block text-sm font-semibold text-white">
                  {phone}
                </span>
              </span>
  
              <ArrowUpRight
                size={18}
                className="shrink-0 text-white/35 transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-brand-gold"
              />
            </a>
          </div>
  
          {/* Location */}
          <div className="mt-7 flex items-start gap-4 border-t border-white/10 pt-7">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] text-white/70">
              <MapPin size={19} />
            </span>
  
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/40">
                Our location
              </p>
              <p className="mt-1.5 text-sm font-semibold text-white">
                {location}
              </p>
            </div>
          </div>
  
          {/* Working hours */}
          <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.045] p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-brand-gold/15 text-brand-gold">
                <Clock3 size={19} />
              </span>
  
              <div>
                <p className="text-sm font-bold text-white">
                  Working hours
                </p>
                <p className="mt-0.5 text-[10px] text-white/40">
                  Standard office hours
                </p>
              </div>
            </div>
  
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
              <span className="text-xs text-white/55">
                Monday – Friday
              </span>
              <span className="text-sm font-semibold text-brand-gold">
                9:00 am – 5:00 pm
              </span>
            </div>
  
            <p className="mt-3 text-[10px] leading-5 text-white/40">
              Our standard working hours follow UK local time. Out-of-hours
              support may be available for urgent enquiries.
            </p>
          </div>
  
          {/* Bottom link */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-white/45">
              Not sure where to start?
            </p>
  
            <Link
              href="#general-contact-form"
              className="group inline-flex items-center gap-2 text-xs font-bold text-brand-gold transition hover:gap-3"
            >
              Send us an enquiry
              <ArrowUpRight
                size={15}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>
        </div>
      </section>
    );
  }
  