"use client";

import { signUp } from "@/services/auth";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2, Zap, CheckCircle2 } from "lucide-react";

export default function SignupForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
  }>({});

  const validate = () => {
    const newErrors: typeof errors = {};
    if (!fullName.trim()) newErrors.fullName = "Full name is required";
    else if (fullName.trim().length < 2) newErrors.fullName = "Name too short";
    if (!email) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = "Invalid email";
    if (!password) newErrors.password = "Password is required";
    else if (password.length < 6) newErrors.password = "Minimum 6 characters";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    const { error } = await signUp(email, password, fullName.trim());
    setLoading(false);

    if (error) {
      toast.error(error);
    } else {
      setSuccess(true);
    }
  };

  if (success) {
    return (
      <div className="animate-slide-up text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-available/10 mb-6">
          <CheckCircle2 className="w-8 h-8 text-available" />
        </div>
        <h2 className="text-xl font-bold text-surface-900 dark:text-surface-100 mb-2">
          Check your email
        </h2>
        <p className="text-sm text-surface-500 dark:text-surface-400 mb-6">
          We sent a confirmation link to{" "}
          <span className="font-medium text-surface-700 dark:text-surface-300">
            {email}
          </span>
          . Click it to activate your account.
        </p>
        <Link href="/auth/login" className="btn-primary inline-flex">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-slide-up">
      {/* Logo */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-brand-600 shadow-glow mb-4">
          <Zap className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-surface-100 tracking-tight">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-surface-500 dark:text-surface-400">
          Start tracking your team&apos;s availability
        </p>
      </div>

      {/* Card */}
      <div className="glass-card p-8">
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Full Name */}
          <div>
            <label
              htmlFor="fullName"
              className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5"
            >
              Full name
            </label>
            <input
              id="fullName"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
              }}
              placeholder="Alex Johnson"
              className={cn(
                "input-field",
                errors.fullName && "border-red-400 focus:ring-red-400/30 focus:border-red-400"
              )}
            />
            {errors.fullName && (
              <p className="mt-1.5 text-xs text-red-500">{errors.fullName}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5"
            >
              Work email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
              }}
              placeholder="you@company.com"
              className={cn(
                "input-field",
                errors.email && "border-red-400 focus:ring-red-400/30 focus:border-red-400"
              )}
            />
            {errors.email && (
              <p className="mt-1.5 text-xs text-red-500">{errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
                }}
                placeholder="Min. 6 characters"
                className={cn(
                  "input-field pr-10",
                  errors.password && "border-red-400 focus:ring-red-400/30 focus:border-red-400"
                )}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-600 dark:hover:text-surface-300 transition-colors"
                aria-label={showPassword ? "Hide" : "Show"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1.5 text-xs text-red-500">{errors.password}</p>
            )}
            {/* Strength hint */}
            {password && (
              <div className="mt-2 flex gap-1">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={cn(
                      "h-1 flex-1 rounded-full transition-colors duration-300",
                      password.length >= i * 4
                        ? i === 1
                          ? "bg-red-400"
                          : i === 2
                          ? "bg-yellow-400"
                          : "bg-available"
                        : "bg-surface-200 dark:bg-surface-700"
                    )}
                  />
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating account…
              </>
            ) : (
              "Create account"
            )}
          </button>

          <p className="text-center text-xs text-surface-400 dark:text-surface-500">
            By creating an account you agree to our{" "}
            <span className="text-brand-600 dark:text-brand-400 cursor-pointer hover:underline">
              Terms of Service
            </span>
          </p>
        </form>
      </div>

      <p className="text-center mt-6 text-sm text-surface-500 dark:text-surface-400">
        Already have an account?{" "}
        <Link
          href="/auth/login"
          className="font-medium text-brand-600 dark:text-brand-400 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
