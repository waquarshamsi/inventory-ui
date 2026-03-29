import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import type { InventoryItem } from '@/lib/types';
import { formatStatus } from '@/lib/utils';
import { MoreHorizontal, Eye, Pencil, Trash2, Calendar, Clock } from 'lucide-react';

interface ItemCardProps {
  item: InventoryItem;
  onDelete?: (id: string) => void;
}

export function ItemCard({ item, onDelete }: ItemCardProps) {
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

  const imageSrc =
    item.imageUrl ||
    `https://placehold.co/400x300?text=${encodeURIComponent(item.name ?? "Item")}`;

  return (
    <Card className="flex flex-col overflow-hidden transition-shadow hover:shadow-md">
      <CardHeader className="relative p-0">
        <Link href={`/inventory/${item.id}`}>
          <Image 
            src={imageSrc} 
            alt={item.name}
            width={400} 
            height={300} 
            className="w-full h-48 object-cover"
            data-ai-hint={`${item.category?.toLowerCase() ?? "item"} ${(item.name ?? "").split(' ')[0].toLowerCase()}`}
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
                <DropdownMenuItem
                  className="flex items-center gap-2 text-destructive focus:text-destructive cursor-pointer"
                  onClick={() => onDelete?.(item.id)}
                >
                  <Trash2 size={14}/> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
        </div>
         <Badge variant={getStatusVariant(item.status)} className="absolute top-2 left-2">
          {formatStatus(item.status)}
         </Badge>
      </CardHeader>
      <CardContent className="p-4 flex-grow space-y-3">
        <div>
            <CardDescription className="text-sm">
              {item.category}
              {item.subCategory && ` > ${item.subCategory}`}
            </CardDescription>
            <CardTitle className="text-lg font-semibold leading-tight hover:text-primary transition-colors">
            <Link href={`/inventory/${item.id}`}>{item.name}</Link>
            </CardTitle>
        </div>
        
        {item.tags && item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
                {item.tags.slice(0, 3).map(tag => (
                    <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                ))}
                {item.tags.length > 3 && <Badge variant="outline">+{item.tags.length - 3}</Badge>}
            </div>
        )}

        <div className="text-xs text-muted-foreground space-y-1">
            <div className="flex items-center gap-1.5">
                <Calendar size={12} />
                <span>
                  Purchased:{" "}
                  {item.purchaseDate
                    ? new Date(item.purchaseDate).toLocaleDateString()
                    : "N/A"}
                </span>
            </div>
            {item.expiryDate && (
                 <div className="flex items-center gap-1.5">
                    <Clock size={12} />
                    <span>Expires: {new Date(item.expiryDate).toLocaleDateString()}</span>
                </div>
            )}
        </div>

      </CardContent>
      <CardFooter className="p-4 pt-0 text-sm font-medium flex justify-between items-center">
        <span>Qty: {item.quantity}</span>
        <span className="text-lg font-bold text-foreground">₹{Number(item.price).toFixed(2)}</span>
      </CardFooter>
    </Card>
  );
}
