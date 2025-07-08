'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Wallet } from 'lucide-react';

export function PortfolioCard() {
  return (
    <Card className="col-span-1 md:col-span-1 lg:col-span-1">
      <CardHeader>
        <CardTitle>Portfolio Connection</CardTitle>
        <CardDescription>View your assets and get personalized insights.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center text-center">
        <Wallet className="h-12 w-12 text-muted-foreground mb-4" />
        <p className="text-sm text-muted-foreground">Connect your existing portfolio to track your performance and receive AI-driven advice.</p>
      </CardContent>
      <CardFooter>
        <Button className="w-full">Connect Portfolio</Button>
      </CardFooter>
    </Card>
  );
}
