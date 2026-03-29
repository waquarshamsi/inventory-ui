"use client";

import React from 'react';
import {
  Bell,
  Box,
  Home,
  LineChart,
  Moon,
  PanelLeft,
  Search,
  Sun,
  Laptop,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import Image from "next/image";
import { useTheme } from "next-themes";

const mockNotifications = [
    { id: 1, title: 'Upcoming Expiry', description: "Your 'Milk' is expiring in 3 days.", time: '5m ago' },
    { id: 2, title: 'Warranty Ending', description: 'Warranty for MacBook Pro ends next month.', time: '1h ago' },
    { id: 3, title: 'New Item Added', description: 'You added "Leather Wallet" to your inventory.', time: 'yesterday' },
    { id: 4, title: 'Item Sold', description: 'You marked "Vintage Camera" as sold.', time: '2 days ago' },
    { id: 5, title: 'Low Stock', description: 'You are running low on "Coffee Beans".', time: '1w ago' },
]

export function Header() {
  const pathname = usePathname();
  const { logout, user } = useAuth();
  const { setTheme } = useTheme()


  const handleLogout = () => {
    void logout();
  };

  // Create a user-friendly breadcrumb path
  const breadcrumbPath = pathname.split('/').filter(p => p);

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
      <Sheet>
        <SheetTrigger asChild>
          <Button size="icon" variant="outline" className="sm:hidden">
            <PanelLeft className="h-5 w-5" />
            <span className="sr-only">Toggle Menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="sm:max-w-xs">
          <nav className="grid gap-6 text-lg font-medium">
            <Link
              href="/inventory"
              className="group flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:text-base"
            >
              <Box className="h-5 w-5 transition-all group-hover:scale-110" />
              <span className="sr-only">Personal Inventory</span>
            </Link>
            <Link
              href="/inventory"
              className={`flex items-center gap-4 px-2.5 ${pathname.startsWith('/inventory') ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <Home className="h-5 w-5" />
              Inventory
            </Link>
            <Link
              href="/dashboard"
              className={`flex items-center gap-4 px-2.5 ${pathname === '/dashboard' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <LineChart className="h-5 w-5" />
              Dashboard
            </Link>
             <Link
              href="/shared"
              className={`flex items-center gap-4 px-2.5 ${pathname === '/shared' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <Users className="h-5 w-5" />
              Shared With Me
            </Link>
             <Link
              href="/settings"
              className={`flex items-center gap-4 px-2.5 ${pathname === '/settings' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <LineChart className="h-5 w-5" />
              Settings
            </Link>
          </nav>
        </SheetContent>
      </Sheet>
      <Breadcrumb className="hidden md:flex">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/inventory">Home</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          {breadcrumbPath.map((item, index) => (
             <React.Fragment key={item}>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                {index === breadcrumbPath.length - 1 ? (
                   <BreadcrumbPage className="capitalize">{item.split('-').join(' ')}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link href={`/${breadcrumbPath.slice(0, index + 1).join('/')}`} className="capitalize">{item.split('-').join(' ')}</Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </React.Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>
      <div className="relative ml-auto flex-1 md:grow-0">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search items..."
          className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[320px]"
        />
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
            <Button
                variant="ghost"
                size="icon"
                className="rounded-full"
            >
                <Bell className="h-5 w-5" />
                <span className="sr-only">Toggle notifications</span>
            </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-[350px]">
            <DropdownMenuLabel>Recent Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {mockNotifications.map(notification => (
                <DropdownMenuItem key={notification.id} className="flex-col items-start gap-1">
                    <div className="w-full flex justify-between items-center">
                        <p className="font-semibold">{notification.title}</p>
                        <p className="text-xs text-muted-foreground">{notification.time}</p>
                    </div>
                    <p className="text-sm text-muted-foreground">{notification.description}</p>
                </DropdownMenuItem>
            ))}
             <DropdownMenuSeparator />
             <DropdownMenuItem className="justify-center text-sm text-muted-foreground cursor-pointer">
                View all notifications
             </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="overflow-hidden rounded-full"
          >
            <Image
              src={`https://avatars.dicebear.com/api/initials/${encodeURIComponent(user?.username ?? "User")}.svg`}
              width={36}
              height={36}
              alt="Avatar"
              className="object-cover"
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/settings">Settings</Link>
          </DropdownMenuItem>
          <DropdownMenuItem>Support</DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="ml-2">Toggle Theme</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuPortal>
              <DropdownMenuSubContent>
                <DropdownMenuItem onClick={() => setTheme("light")}>
                  <Sun className="mr-2 h-4 w-4" />
                  <span>Light</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("dark")}>
                  <Moon className="mr-2 h-4 w-4" />
                  <span>Dark</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                  <Laptop className="mr-2 h-4 w-4" />
                  <span>System</span>
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuPortal>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleLogout}>Logout</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
