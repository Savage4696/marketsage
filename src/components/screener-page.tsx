
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ArrowUp, ArrowDown, Search, Telescope, Filter, Sparkles } from 'lucide-react';
import { screenerData, type Investor, type Holding } from './screener-data';
import { cn } from '@/lib/utils';

const HoldingRow = ({ holding }: { holding: Holding }) => (
  <TableRow className="hover:bg-muted/30 transition-colors">
    <TableCell>
      <div className="font-semibold text-sm">{holding.symbol}</div>
      <div className="text-xs text-muted-foreground">{holding.name}</div>
    </TableCell>
    <TableCell className="text-right font-mono text-sm">{holding.weight.toFixed(2)}%</TableCell>
    <TableCell className={cn("text-right font-mono font-medium text-sm flex justify-end items-center gap-1", holding.change >= 0 ? 'text-emerald-500' : 'text-rose-500')}>
      {holding.change >= 0 ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />}
      {Math.abs(holding.change).toFixed(2)}%
    </TableCell>
  </TableRow>
);

const InvestorCard = ({ investor }: { investor: Investor }) => (
  <Card className="border-border/60 shadow-sm hover:shadow-md transition-all">
    <CardHeader className="flex flex-row items-start gap-4 space-y-0 pb-3">
      <Avatar className="h-12 w-12 border border-primary/20 shadow-sm">
        <AvatarImage src={investor.avatarUrl} alt={investor.name} />
        <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-primary-foreground font-bold">
          {investor.name.charAt(0)}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-lg truncate">{investor.name}</CardTitle>
          <Badge variant="secondary" className="text-xs shrink-0 font-medium">
            {investor.type}
          </Badge>
        </div>
        <CardDescription className="line-clamp-2 mt-1 text-xs">{investor.description}</CardDescription>
      </div>
    </CardHeader>
    <CardContent className="pt-2">
      <div className="rounded-xl border bg-card overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow>
              <TableHead className="text-xs font-semibold uppercase tracking-wider">Top Holding</TableHead>
              <TableHead className="text-right text-xs font-semibold uppercase tracking-wider">Weight</TableHead>
              <TableHead className="text-right text-xs font-semibold uppercase tracking-wider">Quarterly Change</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {investor.topHoldings.map((holding) => (
              <HoldingRow key={holding.symbol} holding={holding} />
            ))}
          </TableBody>
        </Table>
      </div>
    </CardContent>
  </Card>
);

export function ScreenerPage() {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedType, setSelectedType] = React.useState<string>('All');

  const types = ['All', 'Super Investor', 'Hedge Fund', 'Tech Titan'];

  const filteredInvestors = screenerData.filter((investor) => {
    const matchesSearch = 
      investor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      investor.topHoldings.some(h => h.symbol.toLowerCase().includes(searchTerm.toLowerCase()) || h.name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesType = selectedType === 'All' || investor.type.toLowerCase().includes(selectedType.toLowerCase());
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Telescope className="h-7 w-7 text-primary" />
            Institutional Activity Screener
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Track 13F filings, portfolio rebalancing, and conviction moves from legendary investors.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge className="bg-emerald-500/15 text-emerald-500 border-0 px-3 py-1 font-mono text-xs">
            <Sparkles className="h-3.5 w-3.5 mr-1" />
            13F filings updated Q3 2026
          </Badge>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Filter investors or holdings (e.g. Warren Buffett, AAPL, NVDA)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 w-full text-sm"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto py-1">
          <Filter className="h-4 w-4 text-muted-foreground mr-1 shrink-0" />
          {types.map((type) => (
            <Button
              key={type}
              variant={selectedType === type ? 'default' : 'outline'}
              size="sm"
              className="text-xs h-8 px-3 rounded-lg"
              onClick={() => setSelectedType(type)}
            >
              {type}
            </Button>
          ))}
        </div>
      </div>

      {/* Grid of Investor Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredInvestors.length > 0 ? (
          filteredInvestors.map((investor) => (
            <InvestorCard key={investor.id} investor={investor} />
          ))
        ) : (
          <div className="col-span-2 text-center py-16 border-2 border-dashed rounded-xl">
            <Telescope className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <h3 className="font-semibold text-lg">No matching investors or holdings found</h3>
            <p className="text-sm text-muted-foreground mt-1">Try adjusting your search query or filter selection.</p>
          </div>
        )}
      </div>
    </div>
  );
}
