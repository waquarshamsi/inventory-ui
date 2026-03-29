import type { InventoryItemResponse } from "@/lib/api";
import type { InventoryItem, ItemStatus } from "@/lib/types";

export function mapApiItem(item: InventoryItemResponse): InventoryItem {
  return {
    id: item.id,
    name: item.name,
    description: item.description,
    quantity: item.quantity,
    price: Number(item.price),
    category: item.category,
    subCategory: item.subCategory,
    purchaseDate: item.purchaseDate,
    expiryDate: item.expiryDate,
    warrantyExpiryDate: item.warrantyExpiryDate,
    ownerInformation: item.ownerInformation,
    isGift: item.isGift,
    status: item.status as ItemStatus,
    tags: item.tags ?? [],
    imageUrl: item.imageUrl,
    location: item.location,
    sharedWith: item.sharedWith ?? [],
    userId: item.userId,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}
