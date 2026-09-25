'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Bookmark, Bell, Plus, Trash2, TrendingUp, TrendingDown, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { WatchlistItem } from '@/lib/types';

const defaultWatchlist: WatchlistItem[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 224.50, change24h: 1.45, alertPriceUpper: 230.00, isAlertActive: true },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 128.80, change24h: 3.20, alertPriceUpper: 135.00, isAlertActive: true },
  { symbol: 'TSLA', name: 'Tesla Inc.', price: 252.10, change24h: -1.15, alertPriceLower: 240.00, isAlertActive: true },
  { symbol: 'BTCUSD', name: 'Bitcoin / USD', price: 64250.00, change24h: 2.10, alertPriceUpper: 65000.00, isAlertActive: true },
  { symbol: 'EURUSD', name: 'Euro / USD', price: 1.0862, change24h: -0.12, isAlertActive: false },
];

type WatchlistPanelProps = {
  onSelectSymbol?: (symbol: string) => void;
};

export function WatchlistPanel({ onSelectSymbol }: WatchlistPanelProps) {
  const [items, setItems] = React.useState<WatchlistItem[]>(defaultWatchlist);
  const [newSymbol, setNewSymbol] = React.useState('');
  const { toast } = useToast();

  const handleAddTicker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSymbol.trim()) return;

    const sym = newSymbol.toUpperCase();
    if (items.some(i => i.symbol === sym)) {
      toast({ title: "Ticker Exists", description: `${sym} is already in your watchlist.` });
      return;
    }

    const newItem: WatchlistItem = {
      symbol: sym,
      name: `${sym} Asset`,
      price: 150.00,
      change24h: +(Math.random() * 4 - 2).toFixed(2),
      isAlertActive: false,
    };

    setItems(prev => [newItem, ...prev]);
    setNewSymbol('');
    toast({ title: "Watchlist Updated", description: `Added ${sym} to active watchlist.` });
  };

  const handleRemove = (symbol: string) => {
    setItems(prev => prev.filter(i => i.symbol !== symbol));
  };

  const handleToggleAlert = (symbol: string) => {
    setItems(prev => prev.map(i => {
      if (i.symbol === symbol) {
        const nextState = !i.isAlertActive;
        toast({
          title: `Price Alert ${nextState ? 'Enabled' : 'Disabled'}`,
          description: `Alert notifications updated for ${symbol}.`,
        });
        return { ...i, isAlertActive: nextState };
      }
      return i;
    }));
  };

  return (
    <Card className="border-border/60 shadow-sm flex flex-col h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Bookmark className="h-4 w-4 text-accent" />
              Watchlist & Price Alerts
            </CardTitle>
            <CardDescription className="text-xs">Monitor key tickers and threshold triggers</CardDescription>
          </div>
          <Badge variant="secondary" className="font-mono text-xs">
            {items.length} Tracked
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 flex-grow">
        {/* Quick Add Ticker Input */}
        <form onSubmit={handleAddTicker} className="flex gap-2">
          <Input
            placeholder="Add ticker (e.g. MSFT, ETH)..."
            value={newSymbol}
            onChange={(e) => setNewSymbol(e.target.value)}
            className="h-8 text-xs font-mono"
          />
          <Button type="submit" size="sm" className="h-8 px-2.5">
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </form>

        {/* Ticker List */}
        <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
          {items.map((item) => (
            <div
              key={item.symbol}
              onClick={() => onSelectSymbol?.(item.symbol)}
              className="p-2.5 rounded-lg border bg-card hover:bg-muted/60 transition-colors flex items-center justify-between gap-3 text-xs cursor-pointer group"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 rounded-full text-muted-foreground hover:text-primary shrink-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleAlert(item.symbol);
                  }}
                  title="Toggle Price Alert"
                >
                  <Bell className={`h-3.5 w-3.5 ${item.isAlertActive ? 'text-accent fill-accent' : ''}`} />
                </Button>

                <div className="truncate">
                  <p className="font-bold font-mono text-foreground group-hover:text-primary transition-colors">{item.symbol}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{item.name}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right">
                  <p className="font-mono font-semibold">${item.price.toLocaleString()}</p>
                  <p className={`text-[10px] font-mono font-medium flex items-center justify-end ${item.change24h >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {item.change24h >= 0 ? <TrendingUp className="h-2.5 w-2.5 mr-0.5" /> : <TrendingDown className="h-2.5 w-2.5 mr-0.5" />}
                    {item.change24h >= 0 ? '+' : ''}{item.change24h}%
                  </p>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 text-muted-foreground hover:text-destructive shrink-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemove(item.symbol);
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
