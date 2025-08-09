import { InventoryClient } from "@/components/inventory/inventory-client";
import { mockInventory } from "@/lib/data";
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Inventory - Personal Inventory Keeper',
};

// This is a server component that fetches data
async function getInventory() {
  // In a real app, you would fetch this from a database
  return mockInventory;
}

export default async function InventoryPage() {
  const items = await getInventory();

  return <InventoryClient initialItems={items} />;
}
