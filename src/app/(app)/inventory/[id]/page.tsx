import Image from 'next/image'
import Link from 'next/link'
import {
  ChevronLeft,
  Calendar,
  Tag,
  DollarSign,
  Hash,
  ShieldCheck,
  User,
  Gift,
  MapPin,
  Clock,
  Trash2,
  Share2,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { mockInventory, mockSharedInventory } from '@/lib/data'
import type { InventoryItem } from '@/lib/types'
import { ShareDialog } from '@/components/inventory/share-dialog'

export async function generateStaticParams() {
  const allItems = [...mockInventory, ...mockSharedInventory];
  return allItems.map((item) => ({
    id: item.id.toString(),
  }));
}

async function getItem(id: string): Promise<InventoryItem | undefined> {
  const allItems = [...mockInventory, ...mockSharedInventory];
  // In a real app, you would fetch this from your API/database
  // TODO: Backend should ensure that amounts are converted using forex rates based on the requested currency.
  return allItems.find(item => item.id === id)
}

export default async function ItemDetailPage({ params }: { params: { id: string } }) {
  const item = await getItem(params.id)

  if (!item) {
    return (
      <div className="flex flex-col items-center justify-center text-center gap-4 p-4">
        <h1 className="text-2xl font-bold">Item Not Found</h1>
        <p>The item you are looking for does not exist.</p>
        <Link href="/inventory">
          <Button>Back to Inventory</Button>
        </Link>
      </div>
    )
  }

  const isSharedItem = 'sharedBy' in item;

  return (
    <div className="mx-auto grid max-w-6xl flex-1 auto-rows-max gap-4">
      <div className="flex items-center gap-4">
        <Link href="/inventory">
          <Button variant="outline" size="icon" className="h-7 w-7">
            <ChevronLeft className="h-4 w-4" />
            <span className="sr-only">Back</span>
          </Button>
        </Link>
        <h1 className="flex-1 shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight sm:grow-0">
          {item.name}
        </h1>
        <Badge variant="outline" className="ml-auto sm:ml-0">
          {item.status}
        </Badge>
        <div className="hidden items-center gap-2 md:ml-auto md:flex">
          {!isSharedItem && (
            <>
              <ShareDialog item={item}>
                <Button variant="outline">
                  <Share2 className="mr-2 h-4 w-4" />
                  Share
                </Button>
              </ShareDialog>
              <Link href={`/inventory/${item.id}/edit`}>
                <Button>Edit</Button>
              </Link>
            </>
          )}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-[1fr_250px] lg:grid-cols-3 lg:gap-8">
        <div className="grid auto-rows-max items-start gap-4 lg:col-span-2 lg:gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Item Details</CardTitle>
              <CardDescription>
                {item.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableHead className="w-1/3">Category</TableHead>
                    <TableCell>{item.category}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableHead>Purchase Date</TableHead>
                    <TableCell>{new Date(item.purchaseDate).toLocaleDateString()}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableHead>Price</TableHead>
                    <TableCell>₹{item.price.toFixed(2)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableHead>Quantity</TableHead>
                    <TableCell>{item.quantity}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Additional Information</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
                {item.warrantyExpiryDate && (
                    <div className="flex items-start gap-3">
                        <ShieldCheck className="h-5 w-5 text-muted-foreground mt-1" />
                        <div>
                            <p className="font-medium">Warranty Ends</p>
                            <p className="text-muted-foreground text-sm">{new Date(item.warrantyExpiryDate).toLocaleDateString()}</p>
                        </div>
                    </div>
                )}
                 <div className="flex items-start gap-3">
                    <User className="h-5 w-5 text-muted-foreground mt-1" />
                    <div>
                        <p className="font-medium">Owner</p>
                        <p className="text-muted-foreground text-sm">{item.ownerInformation}</p>
                    </div>
                </div>
                 <div className="flex items-start gap-3">
                    <Gift className="h-5 w-5 text-muted-foreground mt-1" />
                    <div>
                        <p className="font-medium">Gift Status</p>
                        <p className="text-muted-foreground text-sm">{item.isGift ? 'This was a gift' : 'Self-purchased'}</p>
                    </div>
                </div>
                {item.expiryDate && (
                    <div className="flex items-start gap-3">
                        <Clock className="h-5 w-5 text-muted-foreground mt-1" />
                        <div>
                            <p className="font-medium">Expiry Date</p>
                            <p className="text-muted-foreground text-sm">{new Date(item.expiryDate).toLocaleDateString()}</p>
                        </div>
                    </div>
                )}
                 {item.location && (
                    <div className="flex items-start gap-3">
                        <MapPin className="h-5 w-5 text-muted-foreground mt-1" />
                        <div>
                            <p className="font-medium">Location</p>
                            <p className="text-muted-foreground text-sm">{item.location}</p>
                        </div>
                    </div>
                )}
            </CardContent>
          </Card>
           <Card>
            <CardHeader>
                <CardTitle>Tags</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex flex-wrap gap-2">
                    {item.tags.map(tag => (
                        <Badge key={tag} variant="secondary">{tag}</Badge>
                    ))}
                </div>
            </CardContent>
          </Card>
            {item.sharedWith && item.sharedWith.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Shared With</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                            {item.sharedWith.map(email => (
                                <Badge key={email} variant="outline">{email}</Badge>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
        <div className="grid auto-rows-max items-start gap-4 lg:gap-8">
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Item Image</CardTitle>
            </CardHeader>
            <CardContent>
              <Image
                alt={item.name}
                className="aspect-square w-full rounded-md object-cover"
                height="300"
                src={item.imageUrl}
                width="300"
                data-ai-hint={`${item.category.toLowerCase()} ${item.name.split(' ')[0].toLowerCase()}`}
              />
            </CardContent>
          </Card>
          {!isSharedItem && (
            <Card>
                <CardHeader>
                <CardTitle>Danger Zone</CardTitle>
                <CardDescription>
                    Permanently delete this item and all associated data.
                </CardDescription>
                </CardHeader>
                <CardContent>
                <Button size="sm" variant="destructive" className="w-full">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Item
                </Button>
                </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
