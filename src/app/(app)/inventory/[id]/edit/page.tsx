import { ItemForm } from "@/components/inventory/item-form";
import { mockInventory, mockSharedInventory } from "@/lib/data";
import type { InventoryItem } from "@/lib/types";
import type { Metadata } from 'next';

export async function generateStaticParams() {
  const allItems = [...mockInventory, ...mockSharedInventory];
  return allItems.map((item) => ({
    id: item.id.toString(),
  }));
}

async function getItem(id: string): Promise<InventoryItem | undefined> {
  const allItems = [...mockInventory, ...mockSharedInventory];
  // In a real app, you would fetch this from your API/database
  return allItems.find(item => item.id === id);
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const item = await getItem(params.id);
  return {
    title: `Edit: ${item?.name || 'Item'} - Personal Inventory Keeper`,
  };
}

export default async function EditItemPage({ params }: { params: { id: string } }) {
  const item = await getItem(params.id);

  if (!item) {
    return <div>Item not found</div>;
  }

  return <ItemForm initialData={item} />;
}
