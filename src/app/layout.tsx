import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Website Accessibility Checker | Egmer Marketing",
  description: "Check your website for accessibility compliance issues that could lead to costly lawsuits. Get your accessibility score, grade, and lawsuit risk assessment instantly.",
  keywords: "website accessibility, ADA compliance, WCAG, accessibility checker, lawsuit prevention, web accessibility audit",
  authors: [{ name: "Egmer Marketing" }],
  creator: "Egmer Marketing",
  publisher: "Egmer Marketing",
  openGraph: {
    title: "Website Accessibility Checker | Egmer Marketing",
    description: "Check your website for accessibility compliance issues that could lead to costly lawsuits. Get your accessibility score and lawsuit risk assessment instantly.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Website Accessibility Checker | Egmer Marketing",
    description: "Check your website for accessibility compliance issues that could lead to costly lawsuits.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#2563eb" />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}