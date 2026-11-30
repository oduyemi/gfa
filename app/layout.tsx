import { ThemeProvider } from "@/components/providers/ThemeProvider";
import type { Metadata } from "next";
import { Lato, Poppins } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";


const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-lato",
  display: "swap",
});


const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});


const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://gfa-murex.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  applicationName: "Go Far Agency",

  title: {
    default: "Go Far Agency | UK Digital Marketing & Creative Agency",
    template: "%s | Go Far Agency",
  },

  description:
    "Go Far Agency is a UK digital agency helping businesses grow through creative design, web development, digital marketing, SEO and reliable virtual assistant support.",

  alternates: {
    canonical: "/",
  },

  openGraph: {
    type: "website",
    locale: "en_GB",
    url: "/",
    siteName: "Go Far Agency",
    title: "Go Far Agency | UK Digital Marketing & Creative Agency",
    description:
      "Creative services, digital marketing and managed virtual assistance to help businesses move forward. Discover how Go Far Agency can support your next step.",
  },

  twitter: {
    card: "summary",
    title: "Go Far Agency | UK Digital Marketing & Creative Agency",
    description:
      "Creative services, digital marketing and managed virtual assistance for businesses ready to go further.",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  icons: {
    icon: [
      {
        url: "/favicon-16x16.png",
        sizes: "16x16",
        type: "image/png",
      },
      {
        url: "/favicon-32x32.png",
        sizes: "32x32",
        type: "image/png",
      },
      {
        url: "/favicon.ico",
      },
    ],
    apple: "/apple-touch-icon.png",
  },

  manifest: "/site.webmanifest",

  category: "business",

  creator: "Go Far Agency",
  publisher: "Go Far Agency",

  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en-GB"
      suppressHydrationWarning
      className={`${lato.variable} ${poppins.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-[#FAFAF9] font-sans text-[#090A0C] transition-colors duration-300 dark:bg-[#090A0C] dark:text-white">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}