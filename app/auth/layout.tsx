import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-surface-950 relative overflow-hidden">
      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-30 dark:opacity-20"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, #6366f130 1px, transparent 0)`,
          backgroundSize: "32px 32px",
        }}
      />
      {/* Gradient blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-400/20 rounded-full blur-3xl -translate-y-1/2" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-400/20 rounded-full blur-3xl translate-y-1/2" />

      <div className="relative z-10 w-full max-w-md px-4">{children}</div>
    </div>
  );
}
