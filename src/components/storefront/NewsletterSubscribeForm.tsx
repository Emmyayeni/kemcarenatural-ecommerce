"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, Mail } from "lucide-react";
import { subscribeNewsletter } from "@/services/marketing.service";

export function NewsletterSubscribeForm({
  source = "FOOTER_FORM",
  variant = "pill",
}: {
  source?: string;
  variant?: "footer" | "editorial" | "pill";
}) {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const res = await subscribeNewsletter(email, source);
      setFeedback(res);
      if (res.success) {
        setEmail("");
      }
    } catch {
      setFeedback({
        success: false,
        message: "Failed to subscribe. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (variant === "pill") {
    return (
      <form onSubmit={handleSubmit} className="w-full space-y-2">
        <div className="flex w-full items-center rounded-full bg-white p-1.5 shadow-sm">
          <input
            type="email"
            required
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1 bg-transparent px-4 py-2 text-xs sm:text-sm text-charcoal placeholder:text-muted-grey focus:outline-none min-w-0"
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-forest px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-deep-forest disabled:opacity-60"
          >
            <span>{isSubmitting ? "Joining..." : "Subscribe"}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        {feedback && (
          <p
            className={`px-3 text-xs font-medium ${
              feedback.success ? "text-emerald-200" : "text-red-200"
            }`}
          >
            {feedback.message}
          </p>
        )}
      </form>
    );
  }

  if (variant === "editorial") {
    return (
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="email"
            required
            placeholder="Enter your email address..."
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1 rounded-full border border-light-border bg-white px-4 py-2.5 text-xs text-charcoal placeholder:text-muted-grey focus:outline-none focus:ring-2 focus:ring-forest"
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-full bg-forest px-6 py-2.5 text-xs font-semibold text-white hover:bg-deep-forest transition-colors flex items-center justify-center gap-1.5 shrink-0"
          >
            <span>{isSubmitting ? "Subscribing..." : "Subscribe"}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        {feedback && (
          <p
            className={`text-[11px] font-medium ${
              feedback.success ? "text-forest" : "text-red-600"
            }`}
          >
            {feedback.message}
          </p>
        )}
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="flex gap-2">
        <input
          type="email"
          required
          placeholder="Enter your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs text-white placeholder:text-white/50 focus:outline-none focus:ring-1 focus:ring-sage"
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-full bg-sage px-4 py-2 text-xs font-bold text-deep-forest hover:bg-white transition-colors shrink-0 disabled:opacity-50"
        >
          {isSubmitting ? "..." : "Join"}
        </button>
      </div>
      {feedback && (
        <p
          className={`text-[11px] ${
            feedback.success ? "text-emerald-300" : "text-red-300"
          }`}
        >
          {feedback.message}
        </p>
      )}
    </form>
  );
}
