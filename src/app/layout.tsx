import type { Metadata } from "next";
import { Geist } from "next/font/google";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { AppShell } from "@/core/AppShell";
import { Providers } from "@/core/Providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: { default: "Vision Robustness Lab", template: "%s | Vision Robustness Lab" },
  description: "Мониторинг событий и устойчивость сжатых моделей к визуальным искажениям",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // Атрибут темы ставит скрипт до гидратации, поэтому он отличается от серверного HTML.
    <html lang="ru" className={geistSans.variable} suppressHydrationWarning>
      <body>
        <InitColorSchemeScript attribute="data-color-scheme" defaultMode="system" />
        <AppRouterCacheProvider options={{ enableCssLayer: true }}>
          <Providers>
            <AppShell>{children}</AppShell>
          </Providers>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
