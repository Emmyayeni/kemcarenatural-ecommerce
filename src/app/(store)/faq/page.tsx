import { Leaf, HelpCircle, ShieldCheck, Truck, RefreshCw } from "lucide-react";

export default function FAQPage() {
  const faqs = [
    {
      q: "Where are Kemcare Natural ingredients sourced?",
      a: "All of our raw botanical powders, teas, and unrefined oils are sourced directly from sustainable, certified organic grower communities across Nigeria—including Northern moringa orchards and Southern wild shea and neem groves.",
    },
    {
      q: "How long does shipping take within Nigeria?",
      a: "Orders placed before 1:00 PM are packaged the same day. Delivery takes 1–2 business days within Lagos, and 3–5 business days nationwide across all 36 States.",
    },
    {
      q: "Do you add preservatives, artificial colours, or fillers?",
      a: "Never. We hold an uncompromising purity promise: 100% single-origin botanical powders, pure cold-pressed seed oils, and raw butters with zero dilution.",
    },
    {
      q: "Which payment options are accepted?",
      a: "We accept secure online debit card payments, bank transfers, and USSD via Paystack, as well as instant OPay wallet and transfer checkouts.",
    },
    {
      q: "How should I store my botanical powders and teas?",
      a: "Store all dry botanical preparations in a cool, dark cupboard away from direct sunlight, humidity, and heat. Reseal packaging securely after every use to preserve volatile aromatic compounds.",
    },
    {
      q: "What is your returns and refund policy?",
      a: "If your parcel arrives damaged or incorrect, contact our customer care team within 48 hours of delivery. We will issue an immediate replacement or full refund after review.",
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center space-y-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-forest">
          Help & Guidance
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-charcoal sm:text-4xl font-heading">
          Frequently Asked Questions
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-charcoal/70 max-w-lg mx-auto">
          Everything you need to know about our Nigerian botanicals, order
          fulfillment, and storage practices.
        </p>
      </div>

      <div className="mt-12 space-y-4">
        {faqs.map((faq, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-light-border bg-white p-6 shadow-2xs space-y-2"
          >
            <h3 className="text-base font-bold text-charcoal font-heading flex items-start gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage text-forest text-xs font-bold">
                Q
              </span>
              <span>{faq.q}</span>
            </h3>
            <p className="pl-8 text-xs sm:text-sm text-charcoal/75 leading-relaxed">
              {faq.a}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
