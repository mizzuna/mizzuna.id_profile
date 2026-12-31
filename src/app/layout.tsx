import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ToastProvider } from "@/components/providers/toast-provider";
import { FloatingThemeButton } from "@/components/ui/floating-theme-button";
import "./globals.css";

const sansFont = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
  preload: true,
  fallback: [
    "system-ui",
    "-apple-system",
    "BlinkMacSystemFont",
    "Segoe UI",
    "sans-serif",
  ],
});

export const metadata: Metadata = {
  title: {
    default: "mizzuna.id",
    template: "%s | mizzuna.id",
  },
  description: "Portal & Profil Resmi mizzuna.id",
  icons: {
    icon: "/images/logo-icon.png",
    shortcut: "/images/logo-icon.png",
    apple: "/images/logo-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0284c7",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`${sansFont.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans" suppressHydrationWarning>
        <script
          id="theme-init"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var c = localStorage.getItem('sonet-theme-color');
                  if (c) {
                    document.documentElement.style.setProperty('--primary', c, 'important');
                    document.documentElement.style.setProperty('--primary-foreground', '#ffffff', 'important');
                    document.documentElement.style.setProperty('--sidebar-primary', c, 'important');
                    document.documentElement.style.setProperty('--sidebar-primary-foreground', '#ffffff', 'important');
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <NextTopLoader
            color="var(--primary, #0284c7)"
            initialPosition={0.08}
            crawlSpeed={200}
            height={3}
            crawl={true}
            showSpinner={false}
            easing="ease"
            speed={200}
            shadow="0 0 10px var(--primary, #0284c7),0 0 5px var(--primary, #0284c7)"
            zIndex={99999}
            showAtBottom={false}
          />
          {children}
          <ToastProvider />
          <FloatingThemeButton />
        </ThemeProvider>
      </body>
    </html>
  );
}
