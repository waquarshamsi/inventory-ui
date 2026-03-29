import { InventoryClient } from "@/components/inventory/inventory-client";
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Inventory - Personal Inventory Keeper',
};

export default function InventoryPage() {
  return <InventoryClient />;
}
