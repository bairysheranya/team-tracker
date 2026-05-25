"use client";

import { updateProfile } from "@/services/profiles";
import { getAvatarUrl } from "@/lib/utils";
import type { Profile } from "@/types";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Camera, Loader2, Save, User } from "lucide-react";

interface SettingsClientProps {
  profile: Profile | null;
}

export default function SettingsClient({ profile }: SettingsClientProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: profile?.full_name ?? "",
    status_message: profile?.status_message ?? "",
    department: profile?.department ?? "",
    timezone: profile?.timezone ?? "UTC",
  });

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    const { error } = await updateProfile(profile.id, form);
    setSaving(false);
    if (error) {
      toast.error("Failed to save settings");
    } else {
      toast.success("Profile updated!");
      router.refresh();
    }
  };

  const timezones = [
    "UTC", "America/New_York", "America/Chicago", "America/Denver",
    "America/Los_Angeles", "Europe/London", "Europe/Paris", "Europe/Berlin",
    "Asia/Kolkata", "Asia/Tokyo", "Asia/Singapore", "Australia/Sydney",
  ];

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-surface-100">Settings</h1>
        <p className="mt-1 text-sm text-surface-500">Manage your profile and preferences</p>
      </div>

      {/* Avatar section */}
      <div className="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-800 p-6">
        <h3 className="text-sm font-semibold text-surface-900 dark:text-surface-100 mb-4 flex items-center gap-2">
          <User className="w-4 h-4" /> Profile Picture
        </h3>
        <div className="flex items-center gap-4">
          <div className="relative">
            <img
              src={getAvatarUrl(profile?.full_name ?? "User", profile?.avatar_url)}
              alt="Avatar"
              className="w-16 h-16 rounded-full object-cover ring-2 ring-surface-200 dark:ring-surface-700"
            />
            <button className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-brand-600 text-white shadow-sm hover:bg-brand-700 transition-colors">
              <Camera className="w-3 h-3" />
            </button>
          </div>
          <div>
            <p className="text-sm font-medium text-surface-700 dark:text-surface-300">{profile?.full_name}</p>
            <p className="text-xs text-surface-400">{profile?.email}</p>
            <p className="text-xs text-surface-400 mt-1 capitalize">Role: {profile?.role}</p>
          </div>
        </div>
      </div>

      {/* Profile info */}
      <div className="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-800 p-6 space-y-4">
        <h3 className="text-sm font-semibold text-surface-900 dark:text-surface-100">Profile Information</h3>

        <div>
          <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Full Name</label>
          <input
            type="text"
            value={form.full_name}
            onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
            className="input-field"
            placeholder="Your full name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Status Message</label>
          <input
            type="text"
            value={form.status_message}
            onChange={(e) => setForm((p) => ({ ...p, status_message: e.target.value }))}
            className="input-field"
            placeholder="In a meeting, Working from home…"
            maxLength={100}
          />
          <p className="mt-1 text-xs text-surface-400">{form.status_message.length}/100</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Department</label>
          <input
            type="text"
            value={form.department}
            onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
            className="input-field"
            placeholder="Engineering, Design, Marketing…"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Timezone</label>
          <select
            value={form.timezone}
            onChange={(e) => setForm((p) => ({ ...p, timezone: e.target.value }))}
            className="input-field"
          >
            {timezones.map((tz) => (
              <option key={tz} value={tz}>{tz}</option>
            ))}
          </select>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary flex items-center gap-2"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? "Saving…" : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
