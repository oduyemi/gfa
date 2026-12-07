
"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Quote,
  Sparkles,
  Star,
} from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Keyboard } from "swiper/modules";
import type { Swiper as SwiperInstance } from "swiper";

import "swiper/css";

import type { Testimonial } from "@/data/testimonials";

type TestimonialsProps = {
  testimonials?: Testimonial[];
};

export const Testimonials = ({
  testimonials = [],
}: TestimonialsProps) => {
  const reduceMotion = useReducedMotion();
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  if (!testimonials.length) return null;

  const currentTestimonial = testimonials[activeIndex];

  const handleSlideChange = (instance: SwiperInstance) => {
    setActiveIndex(instance.realIndex);
  };

  const getInitials = (name: string) =>
    name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return (
    <section
      id="testimonials"
      className="relative overflow-hidden py-20 sm:py-24 lg:py-28"
    >
      {/* Ambient background details */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-48 top-32 h-[28rem] w-[28rem] rounded-full bg-brand-electric/[0.06] blur-[110px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-10 h-[25rem] w-[25rem] rounded-full bg-brand-gold/[0.07] blur-[100px]"
      />

      <div className="brand-container relative">
        {/* Heading */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65 }}
          className="mb-12 grid gap-8 lg:mb-16 lg:grid-cols-[1fr_0.55fr] lg:items-end"
        >
          <div>
            <div className="mb-6 flex items-center gap-3">
              <span className="flex h-8 w-8 rotate-[-8deg] items-center justify-center rounded-lg bg-brand-gold text-[#090A0C]">
                <Sparkles size={15} />
              </span>

              <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-brand-electric">
                The good word
              </span>

              <span className="h-px w-10 bg-border" />
              <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Client stories
              </span>
            </div>

            <h2 className="max-w-3xl font-brand-display text-[2.65rem] font-semibold leading-[1.02] tracking-[-0.055em] text-foreground sm:text-5xl lg:text-[4.4rem]">
              We could tell you.
              <span className="relative mt-1 block w-fit text-brand-electric">
                They say it better.
                <svg
                  aria-hidden="true"
                  viewBox="0 0 360 15"
                  fill="none"
                  className="absolute -bottom-3 left-0 w-[85%] text-brand-gold"
                >
                  <path
                    d="M3 10C82 2 230 -1 356 7"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h2>
          </div>

          <div className="flex flex-col justify-between gap-6 lg:pb-2">
            <p className="max-w-md text-sm leading-7 text-muted-foreground sm:text-base">
              Different businesses. Different challenges. One thing in common:
              good people making meaningful progress together.
            </p>

            <div className="flex items-center gap-4">
              <div className="flex -space-x-2">
                {testimonials.slice(0, 4).map((item) => (
                  <span
                    key={item.id ?? item.name}
                    className="flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-background bg-brand-electric text-[10px] font-bold text-white"
                  >
                    {getInitials(item.name)}
                  </span>
                ))}
              </div>

              <span className="text-xs font-medium text-muted-foreground">
                Real experiences. Real partnerships.
              </span>
            </div>
          </div>
        </motion.div>

        {/* Carousel */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.7, delay: 0.1 }}
        >
          {/* Blue outer frame */}
          <div className="relative rounded-[2rem] bg-brand-electric p-2 shadow-[0_25px_80px_rgba(18,101,244,0.16)] sm:p-3">
            {/* Decorative corner detail */}
            <div
              aria-hidden="true"
              className="absolute -right-2 -top-3 z-10 flex h-[4.5rem] w-[4.5rem] rotate-12 items-center justify-center rounded-2xl border-[5px] border-background bg-brand-gold text-[#090A0C] shadow-lg sm:-right-4 sm:-top-5 sm:h-20 sm:w-20"
            >
              <div className="text-center">
                <Star className="mx-auto mb-0.5 h-4 w-4 fill-current" />
                <span className="block text-[8px] font-black uppercase tracking-wider">
                  Good
                </span>
                <span className="block text-[8px] font-black uppercase tracking-wider">
                  Words
                </span>
              </div>
            </div>

            <Swiper
              modules={[A11y, Keyboard]}
              onSwiper={setSwiper}
              onSlideChange={handleSlideChange}
              slidesPerView={1}
              spaceBetween={20}
              speed={reduceMotion ? 0 : 650}
              loop={testimonials.length > 1}
              keyboard={{ enabled: true }}
              grabCursor
              observer
              observeParents
              a11y={{
                prevSlideMessage: "Previous testimonial",
                nextSlideMessage: "Next testimonial",
              }}
              className="testimonial-swiper !overflow-hidden !rounded-[1.5rem]"
            >

              {testimonials.map((testimonial, index) => (
                <SwiperSlide key={testimonial.id ?? testimonial.name}> 
                  <article className="grid h-[620px] overflow-hidden rounded-[1.5rem] bg-[#F8F7F2] dark:bg-[#111318] sm:h-[560px] lg:h-[480px] lg:grid-cols-[1fr_0.34fr]">
                    {/* Main quote */}
                    <div className="relative flex min-h-0 min-w-0 flex-col justify-between overflow-hidden p-6 sm:p-9 lg:p-11">
                      <Quote
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-4 top-8 h-36 w-36 rotate-180 text-brand-electric/[0.055] sm:h-48 sm:w-48"
                        strokeWidth={1.2}
                      />

                      <div className="relative flex min-h-0 flex-1 flex-col">
                        <div className="mb-5 flex shrink-0 flex-wrap items-center justify-between gap-3 sm:mb-7">
                          <span className="inline-flex items-center gap-2 rounded-full border border-brand-electric/20 bg-brand-electric/[0.07] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-brand-electric">
                            <span className="h-1.5 w-1.5 rounded-full bg-brand-electric" />
                            {testimonial.service}
                          </span>

                          <span className="font-brand-display text-[10px] font-semibold tracking-[0.12em] text-muted-foreground">
                            NOTE NO. {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>

                        <div className="relative min-h-0 flex-1 overflow-y-auto pr-2 [scrollbar-color:rgba(18,101,244,0.35)_transparent] [scrollbar-width:thin]">
                          <span
                            aria-hidden="true"
                            className="mb-2 block font-serif text-5xl leading-[0.65] text-brand-gold sm:text-6xl"
                          >
                            “
                          </span>

                          <blockquote className="max-w-3xl pb-3 font-brand-display text-[1.05rem] font-medium leading-[1.55] tracking-[-0.02em] text-[#17191E] dark:text-[#F7F6F2] sm:text-lg sm:leading-[1.6] lg:text-[1.35rem] lg:leading-[1.55]">
                            {testimonial.quote}
                          </blockquote>
                        </div>
                      </div>

                      {/* Quote footer */}
                      <div className="relative mt-4 flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#090A0C]/10 pt-4 dark:border-white/10 sm:mt-5 sm:pt-5">
                        <div className="flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-brand-electric" />
                          <span className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#777982] dark:text-white/45 sm:text-[9px]">
                            A client note worth sharing
                          </span>
                        </div>

                        <span className="font-brand-display text-xs font-semibold text-[#777982] dark:text-white/45">
                          {String(index + 1).padStart(2, "0")}
                          <span className="mx-1.5 text-brand-gold">/</span>
                          {String(testimonials.length).padStart(2, "0")}
                        </span>
                      </div>
                    </div>

                    {/* Client identity panel */}
                    <div className="relative flex min-h-0 flex-col justify-between overflow-hidden bg-[#090A0C] p-6 text-white sm:p-8 lg:p-9">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-16 top-10 h-56 w-56 rounded-full border border-white/[0.09]"
                      />

                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-5 top-20 h-36 w-36 rounded-full border border-brand-electric/40"
                      />

                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-brand-electric/20 blur-[75px]"
                      />

                      <div className="relative flex items-center justify-between">
                        <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-white/45">
                          The voice behind it
                        </span>

                        <ArrowUpRight className="h-5 w-5 text-brand-gold" />
                      </div>

                      <div className="relative py-5 lg:py-3">
                        <div className="relative mb-6 flex h-24 w-24 items-center justify-center rounded-[1.7rem] border border-white/15 bg-white/[0.045] sm:h-28 sm:w-28">
                          <span className="font-brand-display text-4xl font-semibold tracking-[-0.07em] text-white">
                            {getInitials(testimonial.name)}
                          </span>

                          <span className="absolute -right-3 -top-3 flex h-9 w-9 rotate-12 items-center justify-center rounded-xl bg-brand-gold text-[#090A0C] shadow-lg">
                            <Star className="h-4 w-4 fill-current" />
                          </span>
                        </div>

                        <h3 className="font-brand-display text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl">
                          {testimonial.name}
                        </h3>

                        <p className="mt-2 text-xs leading-6 text-white/55">
                          {testimonial.role}
                          {testimonial.role && testimonial.organisation ? " · " : ""}
                          {testimonial.organisation}
                        </p>
                      </div>

                      <div className="relative flex items-center justify-between border-t border-white/15 pt-5">
                        <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/40">
                          Go Far Agency
                        </span>

                        <div className="flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-brand-gold" />
                          <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
                          <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
                        </div>
                      </div>
                    </div>
                  </article>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>

          {/* Navigation and pagination */}
          <div className="mt-7 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex items-baseline gap-1.5">
                <span className="font-brand-display text-2xl font-semibold tabular-nums text-foreground">
                  {String(activeIndex + 1).padStart(2, "0")}
                </span>
                <span className="text-xs font-medium text-muted-foreground">
                  / {String(testimonials.length).padStart(2, "0")}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {testimonials.map((testimonial, index) => (
                  <button
                    key={testimonial.id ?? testimonial.name}
                    type="button"
                    onClick={() => swiper?.slideToLoop(index)}
                    aria-label={`Go to testimonial ${index + 1}`}
                    aria-current={activeIndex === index ? "true" : undefined}
                    className="group flex h-8 items-center"
                  >
                    <span
                      className={`block h-[4px] rounded-full transition-all duration-500 ${
                        activeIndex === index
                          ? "w-10 bg-brand-electric"
                          : "w-4 bg-border group-hover:bg-brand-electric/50"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => swiper?.slidePrev()}
                disabled={!swiper}
                aria-label="Previous testimonial"
                className="group flex h-12 w-12 items-center justify-center rounded-full border border-border bg-card text-foreground transition-all duration-300 hover:border-brand-electric hover:bg-brand-electric hover:text-white disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
              </button>

              <button
                type="button"
                onClick={() => swiper?.slideNext()}
                disabled={!swiper}
                aria-label="Next testimonial"
                className="group flex h-12 w-12 items-center justify-center rounded-full bg-brand-electric text-white shadow-lg shadow-brand-electric/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-electric-700 disabled:opacity-40"
              >
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Closing strip */}
        <div className="mt-14 flex flex-col gap-5 border-t border-border pt-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <p className="text-sm leading-6 text-muted-foreground">
              Your project could be our next success story.
            </p>
          </div>

          <a
            href="/contact"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-electric transition-all duration-300 hover:gap-3"
          >
            Let's make it happen
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
};
