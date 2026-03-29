import Link from 'next/link';
import Image from 'next/image';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import type { InventoryItem } from '@/lib/types';
import { formatStatus } from '@/lib/utils';
import { MoreHorizontal, Eye, Pencil, Trash2 } from 'lucide-react';

interface ItemTableProps {
  items: InventoryItem[];
  onDelete?: (id: string) => void;
}

export function ItemTable({ items, onDelete }: ItemTableProps) {
  const getStatusVariant = (status: InventoryItem['status']) => {
    switch (status) {
      case 'IN_USE':
        return 'default';
      case 'SOLD':
      case 'DONATED':
        return 'secondary';
      case 'DISCARDED':
      case 'OUT_OF_ORDER':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="hidden w-[100px] sm:table-cell">
            <span className="sr-only">Image</span>
          </TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="hidden md:table-cell">Price</TableHead>
          <TableHead className="hidden md:table-cell">Quantity</TableHead>
          <TableHead className="hidden md:table-cell">Purchase Date</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map(item => (
          <TableRow key={item.id}>
            <TableCell className="hidden sm:table-cell">
              <Image
                alt={item.name}
                className="aspect-square rounded-md object-cover"
                height="64"
                src={item.imageUrl || `https://placehold.co/96x96?text=${encodeURIComponent(item.name ?? "Item")}`}
                width="64"
                data-ai-hint={`${item.category?.toLowerCase() ?? "item"} ${(item.name ?? "").split(' ')[0].toLowerCase()}`}
              />
            </TableCell>
            <TableCell className="font-medium">
              <Link href={`/inventory/${item.id}`} className="hover:underline">{item.name}</Link>
              <div className="text-sm text-muted-foreground md:hidden">₹{Number(item.price).toFixed(2)}</div>
            </TableCell>
            <TableCell>
              <Badge variant={getStatusVariant(item.status)}>{formatStatus(item.status)}</Badge>
            </TableCell>
            <TableCell className="hidden md:table-cell">₹{Number(item.price).toFixed(2)}</TableCell>
            <TableCell className="hidden md:table-cell">{item.quantity}</TableCell>
            <TableCell className="hidden md:table-cell">
              {item.purchaseDate ? new Date(item.purchaseDate).toLocaleDateString() : 'N/A'}
            </TableCell>
            <TableCell>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button aria-haspopup="true" size="icon" variant="ghost">
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">Toggle menu</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild><Link href={`/inventory/${item.id}`} className="flex items-center gap-2 cursor-pointer"><Eye size={14}/> View Details</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link href={`/inventory/${item.id}/edit`} className="flex items-center gap-2 cursor-pointer"><Pencil size={14}/> Edit</Link></DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive flex items-center gap-2 cursor-pointer"
                    onClick={() => onDelete?.(item.id)}
                  >
                    <Trash2 size={14}/> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
