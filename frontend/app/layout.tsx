import type { Metadata, Viewport } from "next";

// Self-hosted: no request to a font server, and builds work offline.
import "@fontsource-variable/anek-latin/standard.css";
import "@fontsource-variable/anek-devanagari/wght.css";
import "@fontsource-variable/anek-bangla/wght.css";
import "@fontsource-variable/anek-tamil/wght.css";
import "@fontsource-variable/anek-telugu/wght.css";
import "@fontsource-variable/anek-gujarati/wght.css";
import "@fontsource-variable/anek-kannada/wght.css";
import "@fontsource-variable/anek-malayalam/wght.css";
import "@fontsource-variable/anek-gurmukhi/wght.css";
import "@fontsource-variable/anek-odia/wght.css";

import "./globals.css";

import { SiteFooter } from "@/components/site/footer";
import { SiteNav } from "@/components/site/nav";
import { ToastProvider } from "@/components/ui/toast";
import { LanguageProvider } from "@/lib/i18n";
import { SkipLink } from "@/components/site/skip-link";
import { SCHEME_COUNT } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    default: "Adhikaar — know what you're owed",
    template: "%s · Adhikaar",
  },
  description: `Answer a few plain-language questions and Adhikaar checks ${SCHEME_COUNT} Indian central and Uttar Pradesh welfare schemes — instantly, on your own device, with the official wording beside every answer.`,
  applicationName: "Adhikaar",
  appleWebApp: {
    capable: true,
    title: "Adhikaar",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffd12e",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="flex min-h-full flex-col">
        <LanguageProvider>
          <SkipLink />
          <ToastProvider>
            <SiteNav />
            <main id="main" className="flex-1">
              {children}
            </main>
            <SiteFooter />
          </ToastProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
