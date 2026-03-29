import type { LucideIcon } from 'lucide-react';

export type ItemStatus =
  | 'IN_USE'
  | 'DISCARDED'
  | 'SOLD'
  | 'DONATED'
  | 'OUT_OF_ORDER';

export interface InventoryItem {
  id: string;
  name: string;
  description?: string;
  quantity: number;
  price: number;
  category: string;
  subCategory?: string;
  purchaseDate?: string;
  expiryDate?: string;
  warrantyExpiryDate?: string;
  ownerInformation?: string;
  isGift: boolean;
  status: ItemStatus;
  tags: string[];
  imageUrl?: string;
  location?: string;
  sharedWith?: string[];
  userId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SharedInventoryItem extends InventoryItem {
  sharedBy: string;
}

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  label?: string;
}
