'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Monitor, Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';

type SettingsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultTab?: string;
}

export function SettingsDialog({ open, onOpenChange, defaultTab = 'profile' }: SettingsDialogProps) {
  const { setTheme, theme } = useTheme();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[650px]">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>
            Manage your account settings and application preferences.
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue={defaultTab} className="w-full py-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="appearance">Appearance</TabsTrigger>
          </TabsList>
          <TabsContent value="profile">
            <div className="space-y-4 py-4">
                <p className="text-sm text-muted-foreground">This is a placeholder for your profile information.</p>
                <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" defaultValue="John Doe" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" defaultValue="john.doe@example.com" />
                </div>
            </div>
            <DialogFooter>
                <Button variant="outline">Cancel</Button>
                <Button>Save Changes</Button>
            </DialogFooter>
          </TabsContent>
          <TabsContent value="appearance">
            <div className="space-y-4 py-4">
                <div className="space-y-2">
                    <Label>Theme</Label>
                    <p className="text-sm text-muted-foreground">
                        Select the theme for the application.
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" className={cn("w-full", theme === 'light' && 'border-primary')} onClick={() => setTheme('light')}>
                        <Sun className="mr-2 h-4 w-4" /> Light
                    </Button>
                    <Button variant="outline" className={cn("w-full", theme === 'dark' && 'border-primary')} onClick={() => setTheme('dark')}>
                        <Moon className="mr-2 h-4 w-4" /> Dark
                    </Button>
                    <Button variant="outline" className={cn("w-full", theme === 'system' && 'border-primary')} onClick={() => setTheme('system')}>
                        <Monitor className="mr-2 h-4 w-4" /> System
                    </Button>
                </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
