import Link from "next/link";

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
    <div className="kem-faq">
      <div>
        <span className="kem-eyebrow">Customer care</span>
        <h1>Frequently asked <em>questions</em></h1>
        <Link className="kem-inline" href="/contact">Contact our team →</Link>
      </div>
      <div>
        {faqs.map(({ q, a }) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        <Link className="kem-inline" href="/shipping-policy">View delivery information →</Link>
      </div>
    </div>
  );
}
