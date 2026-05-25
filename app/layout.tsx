import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "TeamPulse — Team Availability Tracker",
    template: "%s | TeamPulse",
  },
  description:
    "Real-time team availability tracking for modern distributed teams.",
  keywords: ["team", "availability", "tracker", "remote work", "status"],
  authors: [{ name: "TeamPulse" }],
  openGraph: {
    type: "website",
    title: "TeamPulse",
    description: "Real-time team availability tracker",
    siteName: "TeamPulse",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=DM+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange={false}
        >
          {children}
          <Toaster
            position="bottom-right"
            expand={false}
            richColors
            closeButton
            toastOptions={{
              duration: 3500,
              classNames: {
                toast:
                  "font-sans text-sm backdrop-blur-sm !bg-white dark:!bg-surface-900 !border-surface-200 dark:!border-surface-700",
                title: "!text-surface-900 dark:!text-surface-100",
                description: "!text-surface-500 dark:!text-surface-400",
              },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
