'use client';

import * as React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Wallet } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function PortfolioCard() {
  return (
    <Dialog>
      <Card className="col-span-1 md:col-span-1 lg:col-span-1 flex flex-col">
        <CardHeader>
          <CardTitle>Portfolio Connection</CardTitle>
          <CardDescription>
            View your assets and get personalized insights.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-grow flex flex-col items-center text-center justify-center">
          <Wallet className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-sm text-muted-foreground">
            Connect your existing portfolio to track your performance and receive
            AI-driven advice.
          </p>
        </CardContent>
        <CardFooter>
          <DialogTrigger asChild>
            <Button className="w-full">Connect Portfolio</Button>
          </DialogTrigger>
        </CardFooter>
      </Card>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Connect Your Portfolio</DialogTitle>
          <DialogDescription>
            Enter your brokerage account details to securely link your portfolio. This is a demo and will not actually connect.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="api-key" className="text-right">
              API Key
            </Label>
            <Input id="api-key" placeholder="******************" className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="api-secret" className="text-right">
              API Secret
            </Label>
            <Input id="api-secret" placeholder="******************" className="col-span-3" type="password" />
          </div>
        </div>
        <DialogFooter>
          <Button type="submit">Connect Securely</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
