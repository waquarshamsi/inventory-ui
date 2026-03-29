"use client";

import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import {
  deleteInventoryItem,
  fetchCategories as fetchCategoriesApi,
  fetchInventoryItems,
} from "@/lib/api";
import type { InventoryItem, ItemStatus } from "@/lib/types";
import { mapApiItem } from "@/lib/inventory";
import { formatStatus } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ItemCard } from "./item-card";
import { ItemTable } from "./item-table";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  FileDown,
  Grid,
  List,
  ListFilter,
  Loader2,
  PlusCircle,
  RefreshCw,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

const ITEMS_PER_PAGE_GRID = 8;
const ITEMS_PER_PAGE_LIST = 10;

type SortKey = "name" | "purchaseDate" | "expiryDate" | "price";
type SortOrder = "asc" | "desc";

const uniqueStatuses = (items: InventoryItem[]) =>
  [...new Set(items.map((item) => item.status))] as ItemStatus[];

export function InventoryClient() {
  const { token, isAuthenticated, isLoading: authLoading, refreshToken, login } = useAuth();
  const { toast } = useToast();

  const [items, setItems] = useState<InventoryItem[]>([]);
  const [isFetching, setIsFetching] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilters, setStatusFilters] = useState<Set<string>>(new Set());
  const [categoryFilters, setCategoryFilters] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [sortKey, setSortKey] = useState<SortKey>("purchaseDate");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [categories, setCategories] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadInventory = useCallback(async () => {
    if (!token) {
      return;
    }
    setIsFetching(true);
    setError(null);
    try {
      const data = await fetchInventoryItems(token);
      setItems(data.map(mapApiItem));
    } catch (err) {
      console.error(err);
      const message = err instanceof Error ? err.message : "Failed to load inventory.";
      setError(message);
      toast({
        variant: "destructive",
        title: "Unable to load inventory",
        description: message,
      });
    } finally {
      setIsFetching(false);
    }
  }, [token, toast]);

  const loadCategories = useCallback(async () => {
    if (!token) {
      return;
    }
    try {
      const data = await fetchCategoriesApi(token);
      setCategories(data);
    } catch (err) {
      console.error("Failed to load categories", err);
    }
  }, [token]);

  useEffect(() => {
    if (token && isAuthenticated) {
      void loadInventory();
      void loadCategories();
    }
  }, [token, isAuthenticated, loadInventory, loadCategories]);

  const handleRefresh = async () => {
    if (!isAuthenticated) {
      await login();
      return;
    }
    if (!token) {
      return;
    }
    await refreshToken();
    await loadInventory();
  };

  const handleDelete = async (id: string) => {
    if (!token) {
      return;
    }
    try {
      await deleteInventoryItem(token, id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      toast({
        title: "Item deleted",
        description: "The inventory item has been removed.",
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete item.";
      toast({
        variant: "destructive",
        title: "Delete failed",
        description: message,
      });
    }
  };

  const filteredStatuses = useMemo(() => uniqueStatuses(items), [items]);

  const sortedAndFilteredItems = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    let filtered = items.filter((item) => {
      const searchMatch =
        normalizedSearch.length === 0 ||
        item.name?.toLowerCase().includes(normalizedSearch) ||
        item.description?.toLowerCase().includes(normalizedSearch) ||
        item.tags?.some((tag) => tag.toLowerCase().includes(normalizedSearch));

      const statusMatch = statusFilters.size === 0 || statusFilters.has(item.status);
      const categoryMatch =
        categoryFilters.size === 0 || categoryFilters.has(item.category?.toLowerCase());

      return searchMatch && statusMatch && categoryMatch;
    });

    const sorted = [...filtered].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];

      if (sortKey === "purchaseDate" || sortKey === "expiryDate") {
        const dateA = aVal ? new Date(aVal as string).getTime() : 0;
        const dateB = bVal ? new Date(bVal as string).getTime() : 0;
        return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
      }

      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortOrder === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }

      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
      }

      return 0;
    });

    return sorted;
  }, [items, searchTerm, statusFilters, categoryFilters, sortKey, sortOrder]);

  const itemsPerPage = view === "grid" ? ITEMS_PER_PAGE_GRID : ITEMS_PER_PAGE_LIST;
  const totalPages = Math.ceil(sortedAndFilteredItems.length / itemsPerPage) || 1;

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return sortedAndFilteredItems.slice(startIndex, endIndex);
  }, [sortedAndFilteredItems, currentPage, itemsPerPage]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const toggleFilter = (type: "status" | "category", value: string) => {
    const updater = type === "status" ? setStatusFilters : setCategoryFilters;
    updater((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(value)) {
        newSet.delete(value);
      } else {
        newSet.add(value);
      }
      return newSet;
    });
    setCurrentPage(1);
  };

  if (authLoading || (isFetching && items.length === 0)) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading your inventory...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !token) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-center">
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold">Sign in required</h2>
          <p className="text-muted-foreground">
            Your session has expired. Please sign in again to continue.
          </p>
          <Button onClick={handleRefresh}>Go to login</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h1 className="text-2xl font-bold tracking-tight">
          Your Inventory ({sortedAndFilteredItems.length})
        </h1>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1"
            onClick={handleRefresh}
            disabled={isFetching}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
              Refresh
            </span>
          </Button>
          <Button variant="outline" size="sm" className="h-8 gap-1">
            <FileDown className="h-3.5 w-3.5" />
            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
              Export
            </span>
          </Button>
          <Link href="/inventory/new">
            <Button size="sm" className="h-8 gap-1" variant="default">
              <PlusCircle className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                Add Item
              </span>
            </Button>
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 flex-wrap">
            <Input
              placeholder="Search by name, description, or tag..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="max-w-sm"
            />
            <div className="flex gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9 gap-1 text-sm">
                    <ListFilter className="h-3.5 w-3.5" />
                    <span className="sr-only sm:not-sr-only">Filter</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {filteredStatuses.map((status) => (
                    <DropdownMenuCheckboxItem
                      key={status}
                      checked={statusFilters.has(status)}
                      onCheckedChange={() => toggleFilter("status", status)}
                    >
                      {formatStatus(status)}
                    </DropdownMenuCheckboxItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>Filter by Category</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {categories.map((category) => (
                    <DropdownMenuCheckboxItem
                      key={category}
                      checked={categoryFilters.has(category.toLowerCase())}
                      onCheckedChange={() => toggleFilter("category", category.toLowerCase())}
                    >
                      {category}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9 gap-1 text-sm">
                    {sortOrder === "asc" ? (
                      <ArrowUp className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowDown className="h-3.5 w-3.5" />
                    )}
                    <span className="sr-only sm:not-sr-only">Sort</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuRadioGroup
                    value={sortKey}
                    onValueChange={(val) => setSortKey(val as SortKey)}
                  >
                    <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="purchaseDate">
                      Purchase Date
                    </DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="expiryDate">
                      Expiry Date
                    </DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="price">Price</DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>Order</DropdownMenuLabel>
                  <DropdownMenuRadioGroup
                    value={sortOrder}
                    onValueChange={(val) => setSortOrder(val as SortOrder)}
                  >
                    <DropdownMenuRadioItem value="asc">Ascending</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="desc">Descending</DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <Tabs
              value={view}
              onValueChange={(v) => {
                setView(v as "grid" | "list");
                setCurrentPage(1);
              }}
              className="ml-auto"
            >
              <TabsList>
                <TabsTrigger value="grid">
                  <Grid className="h-4 w-4" />
                </TabsTrigger>
                <TabsTrigger value="list">
                  <List className="h-4 w-4" />
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent>
          {paginatedItems.length > 0 ? (
            view === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {paginatedItems.map((item) => (
                  <ItemCard key={item.id} item={item} onDelete={handleDelete} />
                ))}
              </div>
            ) : (
              <ItemTable items={paginatedItems} onDelete={handleDelete} />
            )
          ) : (
            <div className="text-center py-16 text-muted-foreground">
              <h3 className="text-lg font-semibold">No items found</h3>
              <p className="text-sm mt-1">Try adjusting your search or filters.</p>
            </div>
          )}
        </CardContent>
        {totalPages > 1 && (
          <CardFooter>
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageChange(currentPage - 1);
                    }}
                    aria-disabled={currentPage === 1}
                  />
                </PaginationItem>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <PaginationItem key={page}>
                    <PaginationLink
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        handlePageChange(page);
                      }}
                      isActive={currentPage === page}
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                {totalPages > 7 && <PaginationEllipsis />}
                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      handlePageChange(currentPage + 1);
                    }}
                    aria-disabled={currentPage === totalPages}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}
