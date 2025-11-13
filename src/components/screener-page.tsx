
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowUp, ArrowDown } from 'lucide-react';
import { screenerData, type Investor, type Holding } from './screener-data';
import { cn } from '@/lib/utils';

const HoldingRow = ({ holding }: { holding: Holding }) => (
  <TableRow>
    <TableCell>
      <div className="font-medium">{holding.symbol}</div>
      <div className="text-xs text-muted-foreground">{holding.name}</div>
    </TableCell>
    <TableCell className="text-right font-mono">{holding.weight.toFixed(2)}%</TableCell>
    <TableCell className={cn("text-right font-mono flex justify-end items-center gap-1", holding.change >= 0 ? 'text-green-500' : 'text-red-500')}>
      {holding.change >= 0 ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
      {Math.abs(holding.change).toFixed(2)}%
    </TableCell>
  </TableRow>
);

const InvestorCard = ({ investor }: { investor: Investor }) => (
  <Card>
    <CardHeader className="flex flex-row items-start gap-4 space-y-0">
      <Avatar className="h-12 w-12 border">
        <AvatarImage src={investor.avatarUrl} alt={investor.name} />
        <AvatarFallback>{investor.name.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <CardTitle>{investor.name}</CardTitle>
        <CardDescription>{investor.type}</CardDescription>
      </div>
    </CardHeader>
    <CardContent>
      <p className="text-sm text-muted-foreground mb-4">{investor.description}</p>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Top Holding</TableHead>
            <TableHead className="text-right">Weight</TableHead>
            <TableHead className="text-right">Change</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {investor.topHoldings.map((holding) => (
            <HoldingRow key={holding.symbol} holding={holding} />
          ))}
        </TableBody>
      </Table>
    </CardContent>
  </Card>
);

export function ScreenerPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Activity Screener</h1>
        <p className="text-muted-foreground mt-1">
          Discover the latest portfolio moves from top investors and institutions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {screenerData.map((investor) => (
          <InvestorCard key={investor.id} investor={investor} />
        ))}
      </div>
    </div>
  );
}
