
"use client";

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuCheckboxItem, DropdownMenuRadioGroup, DropdownMenuRadioItem } from '@/components/ui/dropdown-menu';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { List, Grid, PlusCircle, ListFilter, FileDown, ArrowDown, ArrowUp } from 'lucide-react';
import type { InventoryItem } from '@/lib/types';
import { ItemCard } from './item-card';
import { ItemTable } from './item-table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationLink, PaginationEllipsis, PaginationNext } from '@/components/ui/pagination';
import { fetchCategories } from '@/lib/data';


interface InventoryClientProps {
  initialItems: InventoryItem[];
}

const uniqueStatuses = (items: InventoryItem[]) => [...new Set(items.map(item => item.status))];

const ITEMS_PER_PAGE_GRID = 8;
const ITEMS_PER_PAGE_LIST = 10;

type SortKey = 'name' | 'purchaseDate' | 'expiryDate' | 'price';
type SortOrder = 'asc' | 'desc';

export function InventoryClient({ initialItems }: InventoryClientProps) {
  const [items, setItems] = useState<InventoryItem[]>(initialItems);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilters, setStatusFilters] = useState<Set<string>>(new Set());
  const [categoryFilters, setCategoryFilters] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [sortKey, setSortKey] = useState<SortKey>('purchaseDate');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    async function loadCategories() {
        const fetchedCategories = await fetchCategories();
        setCategories(fetchedCategories);
    }
    loadCategories();
  }, []);
  
  const statuses = useMemo(() => uniqueStatuses(initialItems), [initialItems]);

  const sortedAndFilteredItems = useMemo(() => {
    let filtered = items.filter(item => {
      const searchMatch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      const statusMatch = statusFilters.size === 0 || statusFilters.has(item.status);
      const categoryMatch = categoryFilters.size === 0 || categoryFilters.has(item.category);
      
      return searchMatch && statusMatch && categoryMatch;
    });

    const sorted = [...filtered].sort((a, b) => {
        const aVal = a[sortKey];
        const bVal = b[sortKey];

        // Handle date strings
        if (sortKey === 'purchaseDate' || sortKey === 'expiryDate') {
            const dateA = aVal ? new Date(aVal as string).getTime() : 0;
            const dateB = bVal ? new Date(bVal as string).getTime() : 0;
            if (sortOrder === 'asc') return dateA - dateB;
            return dateB - dateA;
        }

        // Handle strings
        if (typeof aVal === 'string' && typeof bVal === 'string') {
            if (sortOrder === 'asc') return aVal.localeCompare(bVal);
            return bVal.localeCompare(aVal);
        }

        // Handle numbers
        if (typeof aVal === 'number' && typeof bVal === 'number') {
            if (sortOrder === 'asc') return aVal - bVal;
            return bVal - aVal;
        }

        return 0;
    });

    return sorted;
  }, [items, searchTerm, statusFilters, categoryFilters, sortKey, sortOrder]);


  const itemsPerPage = view === 'grid' ? ITEMS_PER_PAGE_GRID : ITEMS_PER_PAGE_LIST;
  const totalPages = Math.ceil(sortedAndFilteredItems.length / itemsPerPage);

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

  const toggleFilter = (type: 'status' | 'category', value: string) => {
    const updater = type === 'status' ? setStatusFilters : setCategoryFilters;
    updater(prev => {
      const newSet = new Set(prev);
      if (newSet.has(value)) {
        newSet.delete(value);
      } else {
        newSet.add(value);
      }
      return newSet;
    });
    setCurrentPage(1); // Reset to first page on filter change
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h1 className="text-2xl font-bold tracking-tight">Your Inventory ({sortedAndFilteredItems.length})</h1>
        <div className="flex items-center gap-2">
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
      
      <Card>
        <CardHeader>
           <div className="flex items-center gap-2 flex-wrap">
            <Input 
              placeholder="Search by name, description, or tag..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1); // Reset to first page on search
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
                    {statuses.map(status => (
                    <DropdownMenuCheckboxItem key={status} checked={statusFilters.has(status)} onCheckedChange={() => toggleFilter('status', status)}>
                        {status}
                    </DropdownMenuCheckboxItem>
                    ))}
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel>Filter by Category</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {categories.map(category => (
                    <DropdownMenuCheckboxItem key={category} checked={categoryFilters.has(category)} onCheckedChange={() => toggleFilter('category', category)}>
                        {category}
                    </DropdownMenuCheckboxItem>
                    ))}
                </DropdownMenuContent>
                </DropdownMenu>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                     <Button variant="outline" size="sm" className="h-9 gap-1 text-sm">
                        {sortOrder === 'asc' ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />}
                        <span className="sr-only sm:not-sr-only">Sort</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuRadioGroup value={sortKey} onValueChange={(val) => setSortKey(val as SortKey)}>
                        <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="purchaseDate">Purchase Date</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="expiryDate">Expiry Date</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="price">Price</DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                    <DropdownMenuSeparator />
                     <DropdownMenuLabel>Order</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuRadioGroup value={sortOrder} onValueChange={(val) => setSortOrder(val as SortOrder)}>
                        <DropdownMenuRadioItem value="asc">Ascending</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="desc">Descending</DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
            </div>
            <Tabs value={view} onValueChange={(v) => {
              setView(v as 'grid' | 'list');
              setCurrentPage(1); // Reset to first page on view change
            }} className="ml-auto">
              <TabsList>
                <TabsTrigger value="grid"><Grid className="h-4 w-4" /></TabsTrigger>
                <TabsTrigger value="list"><List className="h-4 w-4" /></TabsTrigger>
              </TabsList>
            </Tabs>
           </div>
        </CardHeader>
        <CardContent>
          {paginatedItems.length > 0 ? (
            view === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {paginatedItems.map(item => <ItemCard key={item.id} item={item} />)}
              </div>
            ) : (
              <ItemTable items={paginatedItems} />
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
                            <PaginationPrevious href="#" onClick={(e) => { e.preventDefault(); handlePageChange(currentPage - 1); }} aria-disabled={currentPage === 1} />
                        </PaginationItem>
                        
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                             <PaginationItem key={page}>
                                <PaginationLink href="#" onClick={(e) => { e.preventDefault(); handlePageChange(page); }} isActive={currentPage === page}>
                                    {page}
                                </PaginationLink>
                            </PaginationItem>
                        ))}

                        <PaginationItem>
                            <PaginationNext href="#" onClick={(e) => { e.preventDefault(); handlePageChange(currentPage + 1); }} aria-disabled={currentPage === totalPages} />
                        </PaginationItem>
                    </PaginationContent>
                </Pagination>
            </CardFooter>
        )}
      </Card>
    </div>
  );
}
