
import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/seo";

import { ContactHero } from "@/components/contact/Hero";
import { ContactForm } from "@/components/contact/Form";
import { ContactCTA } from "@/components/contact/CTA";
import { NewsletterCTA } from "@/components/shared/NewsletterCTA";
import { ContactDetails } from "@/components/contact/ContactDetails";
import { GeneralContactForm } from "@/components/contact/GeneralContact";

const pageTitle = "Contact Go Far Agency | Let's Talk About Your Project";

const pageDescription =
  "Get in touch with Go Far Agency about creative projects, digital marketing, web design, development, business support, or virtual assistance. Tell us what you need and let's find a way forward.";

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  keywords: [
    "contact Go Far Agency",
    "digital agency contact",
    "hire a digital agency",
    "web design enquiry",
    "digital marketing enquiry",
    "creative agency consultation",
    "virtual assistant services enquiry",
    "project consultation",
  ],
  alternates: {
    canonical: absoluteUrl("/contact"),
  },
  openGraph: {
    type: "website",
    title: pageTitle,
    description: pageDescription,
    url: absoluteUrl("/contact"),
    siteName: "Go Far Agency",
    images: [
      {
        url: absoluteUrl("/images/og-contact.jpg"),
        width: 1200,
        height: 630,
        alt: "Contact Go Far Agency",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: pageTitle,
    description: pageDescription,
    images: [absoluteUrl("/images/og-contact.jpg")],
  },
};

const contactPageSchema = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: "Contact Go Far Agency",
  description: pageDescription,
  url: absoluteUrl("/contact"),
  mainEntity: {
    "@type": "Organization",
    name: "Go Far Agency",
    url: absoluteUrl("/"),
  },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: absoluteUrl("/"),
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Contact",
      item: absoluteUrl("/contact"),
    },
  ],
};

export default function ContactPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(contactPageSchema).replace(/</g, "\\u003c"),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema).replace(/</g, "\\u003c"),
        }}
      />

      <main>
        <div className="mt-[-8%]">
          <ContactHero />
        </div>
        <ContactForm />
        <NewsletterCTA />
        <section
          aria-label="Contact information and general enquiries"
          className="relative overflow-hidden py-16 sm:py-20 lg:py-24"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-40 top-1/4 size-96 rounded-full bg-brand-electric/[0.04] blur-[110px]"
          />

          <div className="brand-container relative">
            <div className="mb-10 flex flex-col justify-between gap-5 lg:mb-12 lg:flex-row lg:items-end">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-electric">
                  Let's make contact
                </span>

                <h2 className="mt-3 max-w-2xl font-brand-display text-3xl font-semibold leading-tight tracking-[-0.045em] text-foreground sm:text-4xl">
                  The next step starts with a{" "}
                  <span className="text-brand-electric">conversation.</span>
                </h2>
              </div>

              <p className="max-w-sm text-sm leading-7 text-muted-foreground">
                Reach us directly or tell us what you're looking for. We'll
                help you find the right way forward.
              </p>
            </div>

            <div className="grid items-start gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-8">
              <ContactDetails
                email="hq.gfagency@gmail.com"
                phone="+44XXXXXXXXXX"
              />

              <GeneralContactForm />
            </div>
          </div>
        </section>

        <ContactCTA />
      </main>
    </>
  );
}
