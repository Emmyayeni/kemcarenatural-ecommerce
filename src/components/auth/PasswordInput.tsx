"use client";

import { useState } from "react";
import { Eye, EyeOff, Check, X } from "lucide-react";
import { Input } from "@/components/ui/input";

interface PasswordInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  showStrength?: boolean;
}

export function evaluatePasswordStrength(value: string) {
  const checks = {
    length: value.length >= 8,
    uppercase: /[A-Z]/.test(value),
    number: /[0-9]/.test(value),
    special: /[^A-Za-z0-9]/.test(value),
  };

  const score = Object.values(checks).filter(Boolean).length;
  const label =
    score <= 1 ? "Weak" : score === 2 ? "Fair" : score === 3 ? "Good" : "Strong";
  const barColor =
    score <= 1
      ? "bg-red-500"
      : score === 2
      ? "bg-amber-500"
      : score === 3
      ? "bg-emerald-500"
      : "bg-forest";

  return { checks, score, label, barColor };
}

export function PasswordInput({
  showStrength = false,
  className = "",
  value,
  onChange,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const [internalValue, setInternalValue] = useState("");
  const currentValue = typeof value === "string" ? value : internalValue;
  const strength = evaluatePasswordStrength(currentValue);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (value === undefined) {
      setInternalValue(e.target.value);
    }
    onChange?.(e);
  };

  return (
    <div className="space-y-2">
      <div className="relative">
        <Input
          {...props}
          type={visible ? "text" : "password"}
          value={value}
          onChange={handleChange}
          className={`pr-10 ${className}`}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-charcoal/55 hover:text-charcoal focus:outline-none focus:ring-2 focus:ring-forest/40"
        >
          {visible ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </button>
      </div>

      {showStrength && currentValue.length > 0 && (
        <div className="space-y-1.5 rounded-xl border border-light-border bg-cream/60 p-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-charcoal/70">
              Password strength
            </span>
            <span className="font-semibold text-charcoal">{strength.label}</span>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={`h-1.5 rounded-full transition-colors ${
                  strength.score >= step ? strength.barColor : "bg-black/10"
                }`}
              />
            ))}
          </div>
          <ul className="grid grid-cols-1 gap-1 pt-1 text-[11px] text-charcoal/75 sm:grid-cols-3">
            <li className="flex items-center gap-1">
              {strength.checks.length ? (
                <Check className="h-3 w-3 text-forest" />
              ) : (
                <X className="h-3 w-3 text-charcoal/40" />
              )}
              <span>8+ characters</span>
            </li>
            <li className="flex items-center gap-1">
              {strength.checks.uppercase ? (
                <Check className="h-3 w-3 text-forest" />
              ) : (
                <X className="h-3 w-3 text-charcoal/40" />
              )}
              <span>1 uppercase</span>
            </li>
            <li className="flex items-center gap-1">
              {strength.checks.number ? (
                <Check className="h-3 w-3 text-forest" />
              ) : (
                <X className="h-3 w-3 text-charcoal/40" />
              )}
              <span>1 number</span>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
