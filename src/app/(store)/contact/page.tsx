"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { submitContactEnquiry } from "@/services/contact.service";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await submitContactEnquiry({ name, email, subject, message });
      if (!res.success) {
        setError(res.error ?? "Failed to send message.");
      } else {
        setSubmitted(true);
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-10 sm:px-6 sm:py-14 lg:px-10 lg:py-16">
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-forest">
          Customer Care & Enquiries
        </span>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-charcoal sm:text-4xl font-heading">
          Get in touch
        </h1>
        <p className="mt-2 text-sm text-charcoal/70">
          Ask about a product, an order or a wholesale partnership.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Contact Form */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-black/10 bg-white p-6 sm:p-8 shadow-xs">
            {submitted ? (
              <div role="status" className="py-12 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-forest mb-3" />
                <h3 className="text-xl font-bold text-charcoal font-heading">
                  Message Delivered
                </h3>
                <p className="mt-1 text-sm text-charcoal/65">
                  Thank you for reaching out. Our care team will reply within 24
                  business hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div role="alert" className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="care-name" className="text-xs font-semibold uppercase text-charcoal/70">
                      Your Name
                    </label>
                    <Input
                      required
                      id="care-name" autoComplete="name" value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Amaka Adeleke"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="care-email" className="text-xs font-semibold uppercase text-charcoal/70">
                      Email Address
                    </label>
                    <Input
                      required
                      type="email"
                      id="care-email" autoComplete="email" value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="care-subject" className="text-xs font-semibold uppercase text-charcoal/70">
                    Subject
                  </label>
                  <Input
                    required
                    id="care-subject" value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="How can we help?"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="care-message" className="text-xs font-semibold uppercase text-charcoal/70">
                    Message
                  </label>
                  <textarea
                    required
                    rows={5}
                    id="care-message" value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us how we can help..."
                    className="flex w-full rounded-lg border border-black/15 bg-white p-3.5 text-sm text-charcoal placeholder:text-charcoal/45 focus:outline-none focus:ring-2 focus:ring-forest"
                  />
                </div>

                <Button type="submit" size="lg" className="gap-2" disabled={isSubmitting}>
                  <Send className="h-4 w-4" />
                  {isSubmitting ? "Sending..." : "Send Message"}
                </Button>
              </form>
            )}
          </div>
        </div>

        {/* Contact Information Cards */}
        <div className="kem-care lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-black/8 bg-sage/40 p-6 space-y-4">
            <h3 className="text-lg font-bold text-deep-green font-heading">
              Talk to our team
            </h3>
            <p className="text-xs text-charcoal/70 leading-relaxed">
              We respond promptly to all product, order, and wholesale
              partnership enquiries.
            </p>

            <div className="space-y-3 pt-2 text-sm text-charcoal/80">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-forest shrink-0" />
                <a
                  href="mailto:kemcareproduct@gmail.com"
                  className="transition-colors hover:text-forest"
                >
                  kemcareproduct@gmail.com
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-forest shrink-0" />
                <a
                  href="tel:07061111071"
                  className="transition-colors hover:text-forest"
                >
                  07061111071
                </a>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-forest shrink-0" />
                <span>Lagos, Nigeria</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-black/8 bg-white p-6 space-y-2">
            <h4 className="text-sm font-semibold text-charcoal font-heading">
              Customer Support Hours
            </h4>
            <p className="text-xs text-charcoal/65">
              Monday to Friday: 9:00 AM – 5:00 PM WAT
            </p>
            <p className="text-xs text-charcoal/65">
              Saturday: 10:00 AM – 2:00 PM WAT
            </p>
          </div>
          <Link href="/faq" className="kem-inline">Browse frequently asked questions →</Link>
        </div>
      </div>
    </div>
  );
}
