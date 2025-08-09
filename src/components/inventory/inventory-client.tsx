"use client";

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuCheckboxItem } from '@/components/ui/dropdown-menu';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { List, Grid, PlusCircle, ListFilter, FileDown } from 'lucide-react';
import type { InventoryItem } from '@/lib/types';
import { ItemCard } from './item-card';
import { ItemTable } from './item-table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface InventoryClientProps {
  initialItems: InventoryItem[];
}

const uniqueCategories = (items: InventoryItem[]) => [...new Set(items.map(item => item.category))];
const uniqueStatuses = (items: InventoryItem[]) => [...new Set(items.map(item => item.status))];


export function InventoryClient({ initialItems }: InventoryClientProps) {
  const [items, setItems] = useState<InventoryItem[]>(initialItems);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilters, setStatusFilters] = useState<Set<string>>(new Set());
  const [categoryFilters, setCategoryFilters] = useState<Set<string>>(new Set());

  const categories = useMemo(() => uniqueCategories(initialItems), [initialItems]);
  const statuses = useMemo(() => uniqueStatuses(initialItems), [initialItems]);

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const searchMatch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      const statusMatch = statusFilters.size === 0 || statusFilters.has(item.status);
      const categoryMatch = categoryFilters.size === 0 || categoryFilters.has(item.category);
      
      return searchMatch && statusMatch && categoryMatch;
    });
  }, [items, searchTerm, statusFilters, categoryFilters]);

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
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h1 className="text-2xl font-bold tracking-tight">Your Inventory ({filteredItems.length})</h1>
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
           <div className="flex items-center gap-2">
            <Input 
              placeholder="Search by name, description, or tag..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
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
            <Tabs value={view} onValueChange={(v) => setView(v as 'grid' | 'list')} className="ml-auto">
              <TabsList>
                <TabsTrigger value="grid"><Grid className="h-4 w-4" /></TabsTrigger>
                <TabsTrigger value="list"><List className="h-4 w-4" /></TabsTrigger>
              </TabsList>
            </Tabs>
           </div>
        </CardHeader>
        <CardContent>
          {view === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredItems.map(item => <ItemCard key={item.id} item={item} />)}
            </div>
          ) : (
            <ItemTable items={filteredItems} />
          )}

          {filteredItems.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <h3 className="text-lg font-semibold">No items found</h3>
              <p className="text-sm mt-1">Try adjusting your search or filters.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
