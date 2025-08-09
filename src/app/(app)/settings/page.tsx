import Link from "next/link"
import { CircleUser, Bell, KeyRound, Shield, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import type { Metadata } from 'next';
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

export const metadata: Metadata = {
  title: "Settings - Personal Inventory Keeper",
};

export default function SettingsPage() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6">
      <div className="grid gap-2">
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Manage your account settings and preferences.</p>
      </div>

      <div className="grid md:grid-cols-[180px_1fr] lg:grid-cols-[250px_1fr] gap-10">
        <nav className="grid gap-4 text-sm text-muted-foreground">
          <Link href="#personal-info" className="font-semibold text-primary">
            Personal Information
          </Link>
          <Link href="#notifications">Notifications</Link>
          <Link href="#security">Security</Link>
          <Link href="#privacy">Privacy</Link>
          <Link href="#danger-zone">Danger Zone</Link>
        </nav>

        <div className="grid gap-8">

          <Card id="personal-info">
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Update your personal details here.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              <div className="flex items-center gap-4">
                <CircleUser className="h-16 w-16 text-muted-foreground" />
                <div className="grid gap-1">
                  <p className="font-semibold">John Doe</p>
                  <p className="text-sm text-muted-foreground">johndoe@example.com</p>
                </div>
              </div>
               <Separator />
               <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="firstName">First Name</Label>
                        <Input id="firstName" defaultValue="John" />
                    </div>
                     <div>
                        <Label htmlFor="lastName">Last Name</Label>
                        <Input id="lastName" defaultValue="Doe" />
                    </div>
               </div>
                <div>
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" defaultValue="johndoe@example.com" />
                </div>
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
              <Button>Save</Button>
            </CardFooter>
          </Card>
          
          <Card id="notifications">
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>Manage how you receive notifications.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              <div className="flex items-center justify-between space-x-4 rounded-md border p-4">
                <div className="flex items-start gap-4">
                  <Bell className="mt-1 h-5 w-5" />
                  <div className="space-y-1">
                    <p className="font-medium">Email Notifications</p>
                    <p className="text-sm text-muted-foreground">
                      Receive emails about upcoming expiries, warranty endings, and other important updates.
                    </p>
                  </div>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between space-x-4 rounded-md border p-4">
                 <div className="flex items-start gap-4">
                  <Bell className="mt-1 h-5 w-5" />
                  <div className="space-y-1">
                    <p className="font-medium">Push Notifications</p>
                    <p className="text-sm text-muted-foreground">
                      Get push notifications on your devices for real-time alerts.
                    </p>
                  </div>
                </div>
                <Switch />
              </div>
            </CardContent>
             <CardFooter className="border-t px-6 py-4">
              <Button>Save Preferences</Button>
            </CardFooter>
          </Card>

          <Card id="security">
            <CardHeader>
              <CardTitle>Security</CardTitle>
              <CardDescription>Manage your account security settings.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Password</p>
                  <p className="text-sm text-muted-foreground">Last changed on May 15, 2024</p>
                </div>
                <Button variant="outline">Change Password</Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                 <div>
                  <p className="font-medium">Two-Factor Authentication</p>
                  <p className="text-sm text-muted-foreground">Enhance your account security.</p>
                </div>
                <Button variant="outline">Enable 2FA</Button>
              </div>
            </CardContent>
          </Card>

          <Card id="privacy">
            <CardHeader>
              <CardTitle>Privacy</CardTitle>
              <CardDescription>Manage your privacy settings.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="flex items-start gap-4">
                  <Switch id="profile-public" />
                  <div className="grid gap-1.5 leading-none">
                    <Label htmlFor="profile-public">Public Profile</Label>
                    <p className="text-sm text-muted-foreground">
                      Allow other users to see your public inventory items (if any are marked public).
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <Switch id="data-sharing" />
                   <div className="grid gap-1.5 leading-none">
                     <Label htmlFor="data-sharing">Data Sharing</Label>
                    <p className="text-sm text-muted-foreground">
                      Allow us to use your anonymized data to improve our services.
                    </p>
                  </div>
                </div>
            </CardContent>
             <CardFooter className="border-t px-6 py-4">
              <Button>Save</Button>
            </CardFooter>
          </Card>

          <Card id="danger-zone" className="border-destructive">
            <CardHeader>
              <CardTitle className="text-destructive">Danger Zone</CardTitle>
              <CardDescription>
                These actions are permanent and cannot be undone.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="font-medium">Delete Your Account</p>
                <p className="text-sm text-muted-foreground">
                  Permanently delete your account and all of your data.
                </p>
              </div>
              <Button variant="destructive">Delete Account</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
