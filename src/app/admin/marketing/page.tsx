import { requireAdmin } from "@/lib/permissions";
import { getAllCouponsAdmin } from "@/services/promotion.service";
import { getNewsletterSubscribersAdmin } from "@/services/marketing.service";
import { MarketingManager } from "@/components/admin/MarketingManager";

export const instant = false;

export default async function AdminMarketingPage() {
  await requireAdmin();

  let coupons: Awaited<ReturnType<typeof getAllCouponsAdmin>> = [];
  let subscribers: Awaited<
    ReturnType<typeof getNewsletterSubscribersAdmin>
  > = [];

  try {
    [coupons, subscribers] = await Promise.all([
      getAllCouponsAdmin(),
      getNewsletterSubscribersAdmin(),
    ]);
  } catch (err) {
    console.error("Failed to load marketing data:", err);
  }

  return (
    <MarketingManager
      initialCoupons={coupons}
      initialSubscribers={subscribers}
    />
  );
}
