import { ItemForm } from "@/components/inventory/item-form";
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Add New Item - Personal Inventory Keeper',
};

export default function NewItemPage() {
  return <ItemForm />;
}
