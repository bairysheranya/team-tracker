"use client";

import { cn } from "@/lib/utils";

interface AvailabilityToggleProps {
  isAvailable: boolean;
  disabled?: boolean;
  onChange: () => void;
  "aria-label"?: string;
}

export default function AvailabilityToggle({
  isAvailable,
  disabled = false,
  onChange,
  "aria-label": ariaLabel,
}: AvailabilityToggleProps) {
  return (
    <button
      role="switch"
      aria-checked={isAvailable}
      aria-label={ariaLabel ?? "Toggle availability"}
      disabled={disabled}
      onClick={onChange}
      className={cn(
        "toggle-track",
        isAvailable ? "bg-available" : "bg-surface-300 dark:bg-surface-600",
        disabled && "opacity-40 cursor-not-allowed pointer-events-none"
      )}
    >
      <span className="sr-only">{isAvailable ? "Available" : "Busy"}</span>
      <span
        className={cn(
          "toggle-thumb",
          isAvailable ? "translate-x-5" : "translate-x-0"
        )}
      />
    </button>
  );
}
