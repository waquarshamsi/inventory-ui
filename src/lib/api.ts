const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8082/api/v1";

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

async function request<T>(
  path: string,
  method: HttpMethod,
  token: string,
  body?: BodyInit | null,
  headers: Record<string, string> = {},
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...headers,
    },
    body,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export interface InventoryItemPayload {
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
  status: string;
  tags?: string[];
  imageUrl?: string;
  location?: string;
  sharedWith?: string[];
}

export interface InventoryItemResponse extends InventoryItemPayload {
  id: string;
  userId: string;
  createdAt?: string;
  updatedAt?: string;
}

export async function fetchInventoryItems(
  token: string,
): Promise<InventoryItemResponse[]> {
  return request<InventoryItemResponse[]>("/inventory", "GET", token);
}

export async function fetchSharedInventoryItems(
  token: string,
): Promise<InventoryItemResponse[]> {
  return request<InventoryItemResponse[]>("/inventory/shared", "GET", token);
}

export async function fetchInventoryItem(
  token: string,
  id: string,
): Promise<InventoryItemResponse> {
  return request<InventoryItemResponse>(`/inventory/${id}`, "GET", token);
}

export async function createInventoryItem(
  token: string,
  payload: InventoryItemPayload,
): Promise<InventoryItemResponse> {
  return request<InventoryItemResponse>(
    "/inventory",
    "POST",
    token,
    JSON.stringify(payload),
    { "Content-Type": "application/json" },
  );
}

export async function updateInventoryItem(
  token: string,
  id: string,
  payload: Partial<InventoryItemPayload>,
): Promise<InventoryItemResponse> {
  return request<InventoryItemResponse>(
    `/inventory/${id}`,
    "PUT",
    token,
    JSON.stringify(payload),
    { "Content-Type": "application/json" },
  );
}

export async function deleteInventoryItem(
  token: string,
  id: string,
): Promise<void> {
  await request<void>(`/inventory/${id}`, "DELETE", token);
}

export async function uploadInventoryImage(
  token: string,
  id: string,
  file: File,
): Promise<InventoryItemResponse> {
  const formData = new FormData();
  formData.append("file", file);
  return request<InventoryItemResponse>(
    `/inventory/${id}/image`,
    "POST",
    token,
    formData,
  );
}

export async function fetchCategories(
  token: string,
): Promise<string[]> {
  return request<string[]>("/categories", "GET", token);
}
