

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
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon, ChevronLeft, X } from "lucide-react";
import type { InventoryItem } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { fetchCategories, fetchSubCategories, fetchTopTags } from "@/lib/data";
import { Combobox } from "@/components/ui/combobox";
import { Badge } from "@/components/ui/badge";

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
  status: z.enum(['In Use', 'Discarded', 'Sold', 'Donated', 'Out of Order']),
  tags: z.array(z.string()).default([]),
  imageUrl: z.any().optional(),
  location: z.string().optional(),
});

interface ItemFormProps {
  initialData?: InventoryItem;
}

export function ItemForm({ initialData }: ItemFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const isEditing = !!initialData;
  
  const [categories, setCategories] = useState<{ value: string; label: string }[]>([]);
  const [subCategories, setSubCategories] = useState<{ value: string; label: string }[]>([]);
  const [topTags, setTopTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [tagSuggestionsOpen, setTagSuggestionsOpen] = useState(false);


  useEffect(() => {
    async function loadData() {
        const fetchedCategories = await fetchCategories();
        setCategories(fetchedCategories.map(c => ({ value: c.toLowerCase(), label: c })));
        const fetchedTopTags = await fetchTopTags();
        setTopTags(fetchedTopTags);
    }
    loadData();
  }, []);


  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        name: initialData?.name || "",
        description: initialData?.description || "",
        quantity: initialData?.quantity || 1,
        price: initialData?.price || 0,
        category: initialData?.category.toLowerCase() || "",
        subCategory: initialData?.subCategory?.toLowerCase() || "",
        purchaseDate: initialData?.purchaseDate ? new Date(initialData.purchaseDate) : new Date(),
        expiryDate: initialData?.expiryDate ? new Date(initialData.expiryDate) : undefined,
        warrantyExpiryDate: initialData?.warrantyExpiryDate ? new Date(initialData.warrantyExpiryDate) : undefined,
        ownerInformation: initialData?.ownerInformation || "",
        isGift: initialData?.isGift || false,
        status: initialData?.status || 'In Use',
        tags: initialData?.tags || [],
        location: initialData?.location || "",
    },
  });

  const selectedCategory = form.watch('category');

  useEffect(() => {
    async function loadSubCategories(category: string) {
        if (category) {
            const fetchedSubCategories = await fetchSubCategories(category);
            setSubCategories(fetchedSubCategories.map(sc => ({ value: sc.toLowerCase(), label: sc })));
            // Clear sub-category if category changes and current sub-category is not in the new list
            form.setValue('subCategory', '');
        } else {
            setSubCategories([]);
            form.setValue('subCategory', '');
        }
    }
    if (selectedCategory) {
      loadSubCategories(selectedCategory);
    }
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


  function onSubmit(values: z.infer<typeof formSchema>) {
    toast({
      title: isEditing ? "Item Updated" : "Item Added",
      description: `${values.name} has been successfully ${isEditing ? 'updated' : 'added'}.`,
    });
    // In a real app, you would post this data to your API
    console.log(values);
    router.push(`/inventory`);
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
                    {isEditing ? `Edit: ${initialData.name}` : "Add New Item"}
                </h1>
                <div className="hidden items-center gap-2 md:ml-auto md:flex">
                    <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                    <Button type="submit">{isEditing ? "Save Changes" : "Add Item"}</Button>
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
                            <CardDescription>Upload an image of the item and its bill.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-6 md:grid-cols-2">
                            <FormField control={form.control} name="imageUrl" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Item Image</FormLabel>
                                    <FormControl><Input type="file" onChange={(e) => field.onChange(e.target.files)} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="imageUrl" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Bill Image</FormLabel>
                                    <FormControl><Input type="file" onChange={(e) => field.onChange(e.target.files)} /></FormControl>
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
                                            field.onChange(value);
                                            // Add new category to the list if it doesn't exist
                                            if (value && !categories.some(c => c.value === value)) {
                                                setCategories(prev => [...prev, { value: value, label: value.charAt(0).toUpperCase() + value.slice(1) }]);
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
                                                field.onChange(value);
                                                if (value && !subCategories.some(sc => sc.value === value)) {
                                                    setSubCategories(prev => [...prev, { value: value, label: value.charAt(0).toUpperCase() + value.slice(1) }]);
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
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl><SelectTrigger><SelectValue placeholder="Select a status" /></SelectTrigger></FormControl>
                                        <SelectContent>
                                            <SelectItem value="In Use">In Use</SelectItem>
                                            <SelectItem value="Sold">Sold</SelectItem>
                                            <SelectItem value="Donated">Donated</SelectItem>
                                            <SelectItem value="Discarded">Discarded</SelectItem>
                                            <SelectItem value="Out of Order">Out of Order</SelectItem>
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
                                    <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                </FormItem>
                            )} />
                        </CardContent>
                    </Card>
                </div>
            </div>

            <div className="flex items-center justify-center gap-2 md:hidden">
              <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
              <Button type="submit">{isEditing ? "Save Changes" : "Add Item"}</Button>
            </div>
        </form>
    </Form>
  )
}
