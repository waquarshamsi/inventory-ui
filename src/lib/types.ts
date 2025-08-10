import type { LucideIcon } from 'lucide-react';

export type ItemStatus = 'In Use' | 'Discarded' | 'Sold' | 'Donated' | 'Out of Order';

export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  quantity: number;
  price: number;
  category: string;
  subCategory?: string;
  purchaseDate: string; // Using string to be serializable
  expiryDate?: string; // Using string to be serializable
  warrantyExpiryDate?: string; // Using string to be serializable
  ownerInformation: string;
  isGift: boolean;
  status: ItemStatus;
  tags: string[];
  imageUrl: string;
  location?: string;
  sharedWith?: string[]; // New: list of emails item is shared with
}

export interface SharedInventoryItem extends InventoryItem {
    sharedBy: string; // Email of the user who shared the item
}


export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  label?: string;
}
