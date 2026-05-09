import type { Metadata, Viewport } from "next";
import "./globals.css";
import Providers from "./providers";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#00A36C",
};

export const metadata: Metadata = {
  title: "Sổ Nợ Căn Tin",
  description: "Quản lý công nợ căn tin quân đội",
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Sổ Nợ Căn Tin",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>
        <Providers>
          <div className="min-h-screen bg-[var(--color-ai-neutral)] font-sans text-[var(--color-ai-primary)]">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-[var(--color-ai-surface)] border-b border-[var(--color-ai-secondary)]/20">
              <div className="max-w-5xl mx-auto px-4 lg:px-8 py-3 flex items-center justify-between">
                <h1 className="text-xl font-medium tracking-tight">Sổ Nợ Căn Tin</h1>
              </div>
            </header>

            {/* Main Content */}
            <main className="max-w-5xl mx-auto px-4 lg:px-8 py-6 pb-24">
              {children}
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
