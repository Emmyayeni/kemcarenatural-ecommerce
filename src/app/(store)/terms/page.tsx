export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-10 lg:py-16">
      <div className="space-y-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-forest">
          Legal Agreement
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-charcoal sm:text-4xl font-heading">
          Terms of Service
        </h1>
        <p className="text-xs text-muted-grey">
          Last updated: November 2026.
        </p>
      </div>

      <div className="mt-10 space-y-8 text-xs sm:text-sm text-charcoal/80 leading-relaxed rounded-2xl border border-light-border bg-white p-6 sm:p-10 shadow-2xs">
        <section className="space-y-3">
          <h2 className="text-base font-bold text-charcoal font-heading">
            1. Acceptance of Terms
          </h2>
          <p>
            By accessing the Kemcare Natural platform or placing an order, you
            agree to be bound by these Terms of Service. If you disagree with any
            part, please refrain from using the platform.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-charcoal font-heading">
            2. Wellness & Botanical Disclaimer
          </h2>
          <p>
            The products and educational articles provided on this platform are
            intended to support general wellness, dietary rituals, and natural
            skincare. They are not intended to diagnose, treat, cure, or prevent
            any medical disease. Always consult a qualified medical professional
            if you are pregnant, nursing, or taking prescription medication.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-charcoal font-heading">
            3. Pricing & Orders
          </h2>
          <p>
            All prices are stated in Nigerian Naira (₦) inclusive of applicable
            handling. While we make every effort to display accurate stock and
            pricing, we reserve the right to correct errors and decline orders in
            the rare event of system mispricing or inventory exhaustion.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-charcoal font-heading">
            4. Governing Law
          </h2>
          <p>
            These terms are governed in accordance with the laws of the Federal
            Republic of Nigeria. Any disputes arising hereunder shall be resolved
            in competent courts situated in Lagos State.
          </p>
        </section>
      </div>
    </div>
  );
}
