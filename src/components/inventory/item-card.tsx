import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import type { InventoryItem } from '@/lib/types';
import { MoreHorizontal, Eye, Pencil, Trash2 } from 'lucide-react';

interface ItemCardProps {
  item: InventoryItem;
}

export function ItemCard({ item }: ItemCardProps) {
  const getStatusVariant = (status: InventoryItem['status']) => {
    switch (status) {
      case 'In Use':
        return 'default';
      case 'Sold':
      case 'Donated':
        return 'secondary';
      case 'Discarded':
      case 'Out of Order':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  return (
    <Card className="flex flex-col overflow-hidden transition-shadow hover:shadow-md">
      <CardHeader className="relative p-0">
        <Link href={`/inventory/${item.id}`}>
          <Image 
            src={item.imageUrl} 
            alt={item.name}
            width={400} 
            height={300} 
            className="w-full h-48 object-cover"
            data-ai-hint={`${item.category.toLowerCase()} ${item.name.split(' ')[0].toLowerCase()}`}
          />
        </Link>
        <div className="absolute top-2 right-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" className="h-8 w-8 bg-background/70 hover:bg-background">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild><Link href={`/inventory/${item.id}`} className="flex items-center gap-2 cursor-pointer"><Eye size={14}/> View</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link href={`/inventory/${item.id}/edit`} className="flex items-center gap-2 cursor-pointer"><Pencil size={14}/> Edit</Link></DropdownMenuItem>
                <DropdownMenuItem className="flex items-center gap-2 text-destructive focus:text-destructive cursor-pointer"><Trash2 size={14}/> Delete</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <Badge variant={getStatusVariant(item.status)} className="mb-2">{item.status}</Badge>
        <CardTitle className="text-lg font-semibold leading-tight hover:text-primary transition-colors">
          <Link href={`/inventory/${item.id}`}>{item.name}</Link>
        </CardTitle>
        <CardDescription className="text-sm mt-1">{item.category}</CardDescription>
      </CardContent>
      <CardFooter className="p-4 pt-0 text-xs text-muted-foreground flex justify-between">
        <span>Qty: {item.quantity}</span>
        <span>₹{item.price.toFixed(2)}</span>
      </CardFooter>
    </Card>
  );
}
