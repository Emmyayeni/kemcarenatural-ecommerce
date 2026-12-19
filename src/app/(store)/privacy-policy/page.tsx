export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-10 lg:py-16">
      <div className="space-y-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-forest">
          Customer Privacy
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-charcoal sm:text-4xl font-heading">
          Privacy Policy
        </h1>
        <p className="text-xs text-muted-grey">
          Last updated: November 2026 • Compliant with NDPR guidelines.
        </p>
      </div>

      <div className="mt-10 space-y-8 text-xs sm:text-sm text-charcoal/80 leading-relaxed rounded-2xl border border-light-border bg-white p-6 sm:p-10 shadow-2xs">
        <section className="space-y-3">
          <h2 className="text-base font-bold text-charcoal font-heading">
            1. Our Commitment to Your Privacy
          </h2>
          <p>
            Kemcare Natural (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;)
            respects the privacy of our visitors and registered customers. We only
            collect personal data necessary to facilitate purchases, fulfill
            deliveries, and deliver customer support.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-charcoal font-heading">
            2. Information We Collect
          </h2>
          <p>
            When placing an order or registering, we collect:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Your contact details: Name, email address, and phone number.</li>
            <li>Delivery address: Street address, city, state, and landmarks.</li>
            <li>Purchase history: Products purchased, amounts paid, and delivery status.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-charcoal font-heading">
            3. Payment Data Security
          </h2>
          <p>
            All financial transactions are processed securely through licensed
            payment gateways (Paystack and OPay). We do not capture, record, or
            store your complete credit card numbers, CVVs, or bank PINs on our
            servers.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-charcoal font-heading">
            4. Communications & Marketing
          </h2>
          <p>
            We strictly separate transactional communications (order confirmation,
            courier tracking) from marketing newsletters. You will only receive
            wellness essays if you explicitly opt in, and you may unsubscribe at
            any time with a single click.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-charcoal font-heading">
            5. Contact Information
          </h2>
          <p>
            For privacy inquiries or account data removal requests, contact our
            Data Protection Officer at: <strong>privacy@kemcarenatural.com</strong>.
          </p>
        </section>
      </div>
    </div>
  );
}
