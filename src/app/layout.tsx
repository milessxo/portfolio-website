import type { Metadata } from "next";
import localFont from "next/font/local";
import { JsonLd } from "@/components/JsonLd";
import { ThemeProvider } from "@/components/ThemeProvider";
import { absoluteUrl, siteUrl } from "@/lib/site";
import { profile } from "@/content/profile";
import "./globals.css";

const poppins = localFont({
  src: [
    {
      path: "../../public/fonts/Poppins-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/Poppins-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../public/fonts/Poppins-SemiBold.ttf",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-poppins",
  display: "swap",
});

const cooperBlack = localFont({
  src: [
    {
      path: "../../public/fonts/CooperBlack.ttf",
      weight: "400",
      style: "normal",
    },
  ],
  variable: "--font-cooper-black",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Aw Sheng You - Digital Designer & Developer",
    template: "%s | Aw Sheng You",
  },
  description:
    "Portfolio of Aw Sheng You, a Singapore-based digital designer and developer building thoughtful websites, apps, and interactive experiences.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Aw Sheng You - Digital Designer & Developer",
    description: "Designing and developing thoughtful digital experiences.",
    type: "website",
    locale: "en_SG",
    images: [
      {
        url: absoluteUrl("/opengraph-image"),
        width: 1200,
        height: 630,
        alt: "Aw Sheng You - Digital Designer and Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Aw Sheng You - Digital Designer & Developer",
    description: "Designing and developing thoughtful digital experiences.",
    images: [absoluteUrl("/opengraph-image")],
  },
};

const personStructuredData = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${siteUrl}/#person`,
  name: profile.name,
  url: siteUrl,
  image: absoluteUrl("/opengraph-image"),
  jobTitle: profile.title,
  description: profile.tagline,
  email: `mailto:${profile.email}`,
  sameAs: [profile.linkedin],
  address: {
    "@type": "PostalAddress",
    addressCountry: "SG",
  },
};

const themeScript = `(function(){try{var s=localStorage.getItem('asy-theme');var t=s==='light'||s==='dark'?s:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}})()`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${cooperBlack.variable}`}
      data-theme="light"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={poppins.className}>
        <JsonLd data={personStructuredData} />
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
