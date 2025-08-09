import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { mockSharedInventory } from '@/lib/data';
import { SharedInventoryItem } from '@/lib/types';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Shared With Me - Personal Inventory Keeper',
};

async function getSharedItems(): Promise<SharedInventoryItem[]> {
  // In a real app, you would fetch this from your API/database
  return mockSharedInventory;
}

export default async function SharedPage() {
  const sharedItems = await getSharedItems();

  return (
    <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold tracking-tight">Shared With Me</h1>
        {sharedItems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {sharedItems.map(item => (
                    <Card key={item.id} className="flex flex-col overflow-hidden transition-shadow hover:shadow-md">
                        <CardHeader className="relative p-0">
                            <Image
                                src={item.imageUrl}
                                alt={item.name}
                                width={400}
                                height={300}
                                className="w-full h-48 object-cover"
                                data-ai-hint={`${item.category.toLowerCase()} ${item.name.split(' ')[0].toLowerCase()}`}
                            />
                        </CardHeader>
                        <CardContent className="p-4 flex-grow">
                            <Badge variant="secondary" className="mb-2">{item.category}</Badge>
                            <CardTitle className="text-lg font-semibold leading-tight">
                                {item.name}
                            </CardTitle>
                             <CardDescription className="text-sm mt-2">
                                Shared by: <span className="font-medium">{item.sharedBy}</span>
                            </CardDescription>
                        </CardContent>
                        <CardFooter className="p-4 pt-0">
                            <Link href={`/inventory/${item.id}`} className="w-full">
                                <Button className="w-full">View Details</Button>
                            </Link>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        ) : (
            <Card>
                <CardContent className="text-center py-16 text-muted-foreground">
                    <h3 className="text-lg font-semibold">No items shared with you</h3>
                    <p className="text-sm mt-1">When someone shares an item with you, it will appear here.</p>
                </CardContent>
            </Card>
        )}
    </div>
  );
}
