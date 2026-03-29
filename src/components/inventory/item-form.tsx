

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useRouter } from "next/navigation";
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn, formatStatus } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon, ChevronLeft, X } from "lucide-react";
import type { InventoryItem } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { fetchSubCategories, fetchTopTags } from "@/lib/data";
import { Combobox } from "@/components/ui/combobox";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { createInventoryItem, fetchCategories as fetchCategoriesApi, updateInventoryItem, uploadInventoryImage, type InventoryItemPayload } from "@/lib/api";

const formSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  description: z.string().optional(),
  quantity: z.coerce.number().int().positive({ message: "Quantity must be a positive number." }),
  price: z.coerce.number().positive({ message: "Price must be a positive number." }),
  category: z.string().min(1, { message: "Please select or create a category." }),
  subCategory: z.string().optional(),
  purchaseDate: z.date({ required_error: "Purchase date is required." }),
  expiryDate: z.date().optional(),
  warrantyExpiryDate: z.date().optional(),
  ownerInformation: z.string().min(2, { message: "Owner info must be at least 2 characters." }),
  isGift: z.boolean().default(false),
  status: z.enum(['IN_USE', 'DISCARDED', 'SOLD', 'DONATED', 'OUT_OF_ORDER']),
  tags: z.array(z.string()).default([]),
  imageFile: z.any().optional(),
  location: z.string().optional(),
});

interface ItemFormProps {
  initialData?: InventoryItem;
}

export function ItemForm({ initialData }: ItemFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const isEditing = !!initialData;
  const { token } = useAuth();
  
  const [categories, setCategories] = useState<{ value: string; label: string }[]>([]);
  const [subCategories, setSubCategories] = useState<{ value: string; label: string }[]>([]);
  const [topTags, setTopTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [tagSuggestionsOpen, setTagSuggestionsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);


  useEffect(() => {
    async function loadData() {
        if (token) {
          try {
            const fetchedCategories = await fetchCategoriesApi(token);
            setCategories(fetchedCategories.map(c => ({ value: c, label: c })));
          } catch (error) {
            console.error("Failed to load categories", error);
          }
        }
        const fetchedTopTags = await fetchTopTags();
        setTopTags(fetchedTopTags);
    }
    void loadData();
  }, [token]);


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        name: initialData?.name || "",
        description: initialData?.description || "",
        quantity: initialData?.quantity ?? 1,
        price: Number(initialData?.price ?? 0),
        category: initialData?.category ?? "",
        subCategory: initialData?.subCategory ?? "",
        purchaseDate: initialData?.purchaseDate ? new Date(initialData.purchaseDate) : new Date(),
        expiryDate: initialData?.expiryDate ? new Date(initialData.expiryDate) : undefined,
        warrantyExpiryDate: initialData?.warrantyExpiryDate ? new Date(initialData.warrantyExpiryDate) : undefined,
        ownerInformation: initialData?.ownerInformation ?? "",
        isGift: initialData?.isGift ?? false,
        status: initialData?.status ?? 'IN_USE',
        tags: initialData?.tags ?? [],
        location: initialData?.location ?? "",
        imageFile: undefined,
    },
  });

  const selectedCategory = form.watch('category');

  useEffect(() => {
    async function loadSubCategories(category: string) {
        if (category) {
            const fetchedSubCategories = await fetchSubCategories(category);
            const options = fetchedSubCategories.map(sc => ({ value: sc, label: sc }));
            setSubCategories(options);

            const currentSubCategory = form.getValues('subCategory');
            const hasCurrentOption = options.some(option => option.value === currentSubCategory);
            if (currentSubCategory && !hasCurrentOption) {
                form.setValue('subCategory', '');
            }
        } else {
            setSubCategories([]);
            if (form.getValues('subCategory')) {
                form.setValue('subCategory', '');
            }
        }
    }
    void loadSubCategories(selectedCategory);
  }, [selectedCategory, form]);

  const currentTags = form.watch('tags');

  const addTag = (tag: string) => {
    const newTag = tag.trim().toLowerCase();
    if (newTag && !currentTags.includes(newTag)) {
        form.setValue('tags', [...currentTags, newTag]);
    }
  };

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
        e.preventDefault();
        addTag(tagInput);
        setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    form.setValue('tags', currentTags.filter(tag => tag !== tagToRemove));
  };


  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!token) {
      toast({
        variant: "destructive",
        title: "Authentication required",
        description: "Please sign in again to save your changes.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = buildPayload(values);
      const saved = isEditing && initialData
        ? await updateInventoryItem(token, initialData.id, payload)
        : await createInventoryItem(token, payload);

      const fileList = values.imageFile as FileList | undefined;
      if (fileList && fileList.length > 0) {
        await uploadInventoryImage(token, saved.id, fileList[0]);
      }

      toast({
        title: isEditing ? "Item Updated" : "Item Added",
        description: `${values.name} has been successfully ${isEditing ? "updated" : "added"}.`,
      });
      router.push(`/inventory/${saved.id}`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Something went wrong. Please try again.";
      toast({
        variant: "destructive",
        title: "Unable to save item",
        description: message,
      });
    } finally {
      setIsSubmitting(false);
    }
  }
  
  const availableTags = topTags.filter(tag => !currentTags.includes(tag) && tag.toLowerCase().includes(tagInput.toLowerCase()));

  return (
    <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="flex items-center gap-4">
                <Link href="/inventory">
                    <Button type="button" variant="outline" size="icon" className="h-7 w-7">
                        <ChevronLeft className="h-4 w-4" />
                        <span className="sr-only">Back</span>
                    </Button>
                </Link>
                <h1 className="flex-1 shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight sm:grow-0">
                    {isEditing ? `Edit: ${initialData?.name ?? ""}` : "Add New Item"}
                </h1>
                <div className="hidden items-center gap-2 md:ml-auto md:flex">
                    <Button type="button" variant="outline" onClick={() => router.back()} disabled={isSubmitting}>Cancel</Button>
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? "Saving..." : isEditing ? "Save Changes" : "Add Item"}
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-[1fr_250px] lg:grid-cols-3 lg:gap-8">
                <div className="grid auto-rows-max items-start gap-4 lg:col-span-2 lg:gap-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Core Details</CardTitle>
                            <CardDescription>Provide the main details about your item.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-6">
                            <FormField control={form.control} name="name" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Name</FormLabel>
                                    <FormControl><Input placeholder="e.g. MacBook Pro 16&quot;" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="description" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Description</FormLabel>
                                    <FormControl><Textarea placeholder="Describe your item..." {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Financial & Purchase Information</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-6 md:grid-cols-2">
                             <FormField control={form.control} name="price" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Price</FormLabel>
                                    <FormControl><Input type="number" step="0.01" placeholder="99.99" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                             <FormField control={form.control} name="quantity" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Quantity</FormLabel>
                                    <FormControl><Input type="number" placeholder="1" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="purchaseDate" render={({ field }) => (
                                <FormItem className="flex flex-col">
                                    <FormLabel>Purchase Date</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <FormControl>
                                                <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                                    {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                </Button>
                                            </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                </FormItem>
                            )} />
                             <FormField control={form.control} name="warrantyExpiryDate" render={({ field }) => (
                                <FormItem className="flex flex-col">
                                    <FormLabel>Warranty Expiry</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <FormControl>
                                                <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                                    {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                </Button>
                                            </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Images</CardTitle>
                            <CardDescription>Upload an image of the item.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-6 md:grid-cols-2">
                            <FormField control={form.control} name="imageFile" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Item Image</FormLabel>
                                    <FormControl>
                                      <Input type="file" accept="image/*" onChange={(e) => field.onChange(e.target.files)} disabled={isSubmitting} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="expiryDate" render={({ field }) => (
                                <FormItem className="flex flex-col">
                                    <FormLabel>Expiry Date</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <FormControl>
                                                <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                                    {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                </Button>
                                            </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        </CardContent>
                    </Card>
                </div>
                <div className="grid auto-rows-max items-start gap-4 lg:gap-8">
                     <Card>
                        <CardHeader>
                            <CardTitle>Organization</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-6">
                           <FormField control={form.control} name="category" render={({ field }) => (
                                <FormItem className="flex flex-col">
                                    <FormLabel>Category</FormLabel>
                                    <Combobox
                                        options={categories}
                                        value={field.value}
                                        onChange={(value) => {
                                            const normalized = normalizeLabel(value) ?? "";
                                            field.onChange(normalized);
                                            // Add new category to the list if it doesn't exist
                                            if (normalized && !categories.some(c => c.value === normalized)) {
                                                setCategories(prev => [...prev, { value: normalized, label: normalized }]);
                                            }
                                        }}
                                        placeholder="Select or create a category..."
                                        createLabel="Create new category"
                                    />
                                    <FormMessage />
                                </FormItem>
                            )} />
                            {selectedCategory && (
                                <FormField control={form.control} name="subCategory" render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>Sub-Category</FormLabel>
                                        <Combobox
                                            options={subCategories}
                                            value={field.value}
                                            onChange={(value) => {
                                                const normalized = normalizeLabel(value) ?? "";
                                                field.onChange(normalized);
                                                if (normalized && !subCategories.some(sc => sc.value === normalized)) {
                                                    setSubCategories(prev => [...prev, { value: normalized, label: normalized }]);
                                                }
                                            }}
                                            placeholder="Select or create a sub-category..."
                                            createLabel="Create new sub-category"
                                        />
                                        <FormMessage />
                                    </FormItem>
                                )} />
                            )}
                            <FormField control={form.control} name="status" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Status</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select status">
                                                {field.value ? formatStatus(field.value) : "Select status"}
                                            </SelectValue>
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="IN_USE">In Use</SelectItem>
                                            <SelectItem value="SOLD">Sold</SelectItem>
                                            <SelectItem value="DONATED">Donated</SelectItem>
                                            <SelectItem value="DISCARDED">Discarded</SelectItem>
                                            <SelectItem value="OUT_OF_ORDER">Out of Order</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )} />
                           <FormField
                                control={form.control}
                                name="tags"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Tags</FormLabel>
                                        <div className="flex flex-wrap gap-2 mb-2">
                                            {field.value.map(tag => (
                                                <Badge key={tag} variant="secondary">
                                                    {tag}
                                                    <button type="button" onClick={() => handleRemoveTag(tag)} className="ml-2 rounded-full hover:bg-muted-foreground/20 p-0.5">
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                </Badge>
                                            ))}
                                        </div>
                                        <Popover open={tagSuggestionsOpen && tagInput.length > 0} onOpenChange={setTagSuggestionsOpen}>
                                            <PopoverTrigger asChild>
                                                <div className="relative">
                                                    <FormControl>
                                                        <Input 
                                                            placeholder="Add tags..." 
                                                            value={tagInput}
                                                            onChange={(e) => {
                                                                setTagInput(e.target.value);
                                                                if (!tagSuggestionsOpen) {
                                                                    setTagSuggestionsOpen(true);
                                                                }
                                                            }}
                                                            onKeyDown={handleAddTag}
                                                            onFocus={() => setTagSuggestionsOpen(true)}
                                                            onBlur={() => setTagSuggestionsOpen(false)}
                                                        />
                                                    </FormControl>
                                                </div>
                                            </PopoverTrigger>
                                            {availableTags.length > 0 && (
                                                <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                                <div className="p-2 text-sm text-muted-foreground">Top Tags</div>
                                                <div className="flex flex-wrap gap-1 p-2 pt-0">
                                                {availableTags.map(tag => (
                                                    <Button
                                                        key={tag}
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onMouseDown={(e) => e.preventDefault()}
                                                        onClick={() => {
                                                            addTag(tag);
                                                            setTagInput('');
                                                            setTagSuggestionsOpen(false);
                                                        }}
                                                    >
                                                        {tag}
                                                    </Button>
                                                ))}
                                                </div>
                                                </PopoverContent>
                                            )}
                                        </Popover>
                                        <FormDescription>Press Enter or comma to add a tag.</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField control={form.control} name="location" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Location</FormLabel>
                                    <FormControl><Input placeholder="e.g. Home Office" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>Additional Info</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-6">
                            <FormField control={form.control} name="ownerInformation" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Owner</FormLabel>
                                    <FormControl><Input placeholder="e.g. John Doe" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                             <FormField control={form.control} name="isGift" render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                    <div className="space-y-0.5">
                                        <FormLabel>Is this a gift?</FormLabel>
                                        <FormDescription>Check if you received this item as a gift.</FormDescription>
                                    </div>
                                    <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} disabled={isSubmitting} /></FormControl>
                                </FormItem>
                            )} />
                        </CardContent>
                    </Card>
                </div>
            </div>

            <div className="flex items-center justify-center gap-2 md:hidden">
              <Button type="button" variant="outline" onClick={() => router.back()} disabled={isSubmitting}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : isEditing ? "Save Changes" : "Add Item"}
              </Button>
            </div>
        </form>
    </Form>
  )
}

function buildPayload(values: z.infer<typeof formSchema>): InventoryItemPayload {
  return {
    name: values.name.trim(),
    description: normalizeOptional(values.description),
    quantity: values.quantity,
    price: values.price,
    category: normalizeLabel(values.category) ?? "",
    subCategory: normalizeLabel(values.subCategory),
    purchaseDate: formatDate(values.purchaseDate),
    expiryDate: formatDate(values.expiryDate),
    warrantyExpiryDate: formatDate(values.warrantyExpiryDate),
    ownerInformation: normalizeOptional(values.ownerInformation),
    isGift: values.isGift,
    status: values.status,
    tags: values.tags.map((tag) => tag.trim()).filter(Boolean),
    imageUrl: undefined,
    location: normalizeOptional(values.location),
    sharedWith: undefined,
  };
}

function normalizeLabel(value?: string): string | undefined {
  if (!value) {
    return undefined;
  }
  return value
    .trim()
    .split(/\s+/)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1).toLowerCase())
    .join(" ");
}

function normalizeOptional(value?: string): string | undefined {
  if (!value) {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function formatDate(value?: Date): string | undefined {
  if (!value) {
    return undefined;
  }
  return value.toISOString().split("T")[0];
}
