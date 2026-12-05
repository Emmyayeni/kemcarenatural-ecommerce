import { requireAuth } from "@/lib/permissions";
import { getCustomerAddresses } from "@/services/address.service";
import { AddressManager } from "@/components/account/AddressManager";

export const instant = false;

export default async function CustomerAddressesPage() {
  const user = await requireAuth("/profile/addresses");
  const addresses = await getCustomerAddresses();

  return (
    <AddressManager
      initialAddresses={addresses}
      defaultName={user.name}
    />
  );
}
