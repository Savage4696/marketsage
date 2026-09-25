'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Layers, ArrowUp, ArrowDown } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

type OrderBookRow = {
  price: number;
  size: number;
  total: number;
};

export function OrderBookWidget({ symbol = 'AAPL' }: { symbol?: string }) {
  const [bids, setBids] = React.useState<OrderBookRow[]>([]);
  const [asks, setAsks] = React.useState<OrderBookRow[]>([]);
  const [lastPrice, setLastPrice] = React.useState<number>(224.50);

  React.useEffect(() => {
    // Generate realistic Level 2 orderbook depth
    const base = symbol.includes('BTC') ? 64200 : 224.50;
    const step = base * 0.0008;

    let bAcc = 0;
    const mockBids: OrderBookRow[] = Array.from({ length: 5 }).map((_, i) => {
      const price = base - (i + 1) * step;
      const size = Math.floor(150 + Math.random() * 400);
      bAcc += size;
      return { price: Number(price.toFixed(2)), size, total: bAcc };
    });

    let aAcc = 0;
    const mockAsks: OrderBookRow[] = Array.from({ length: 5 }).map((_, i) => {
      const price = base + (i + 1) * step;
      const size = Math.floor(120 + Math.random() * 380);
      aAcc += size;
      return { price: Number(price.toFixed(2)), size, total: aAcc };
    });

    setBids(mockBids);
    setAsks(mockAsks);
    setLastPrice(base);
  }, [symbol]);

  const totalBidVol = bids.reduce((acc, item) => acc + item.size, 0);
  const totalAskVol = asks.reduce((acc, item) => acc + item.size, 0);
  const buyRatio = totalBidVol + totalAskVol > 0 ? Math.round((totalBidVol / (totalBidVol + totalAskVol)) * 100) : 50;

  return (
    <Card className="border-border/60 shadow-sm flex flex-col h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" />
              Level 2 Order Book & Depth
            </CardTitle>
            <CardDescription className="text-xs">Live bid/ask liquidity spread for {symbol}</CardDescription>
          </div>
          <Badge variant="outline" className="font-mono text-xs text-primary border-primary/30">
            Spread 0.02
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 flex-grow text-xs font-mono">
        {/* Buy/Sell Pressure Ratio Bar */}
        <div className="space-y-1">
          <div className="flex justify-between font-sans text-xs">
            <span className="text-emerald-500 font-semibold flex items-center gap-1">
              <ArrowUp className="h-3 w-3" /> Buy Pressure {buyRatio}%
            </span>
            <span className="text-rose-500 font-semibold flex items-center gap-1">
              Sell Pressure {100 - buyRatio}% <ArrowDown className="h-3 w-3" />
            </span>
          </div>
          <Progress value={buyRatio} className="h-2 bg-rose-500/20" />
        </div>

        {/* Asks (Sells) Table */}
        <div className="space-y-1">
          <div className="flex justify-between text-muted-foreground uppercase text-[10px] tracking-wider border-b pb-1 font-sans">
            <span>Price ($)</span>
            <span>Size</span>
            <span>Total Vol</span>
          </div>

          <div className="space-y-1">
            {asks.slice().reverse().map((row) => (
              <div key={row.price} className="flex justify-between items-center text-rose-500 hover:bg-rose-500/10 px-1 py-0.5 rounded transition-colors">
                <span className="font-semibold">${row.price.toFixed(2)}</span>
                <span>{row.size}</span>
                <span className="text-muted-foreground">{row.total}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Mid-market price indicator */}
        <div className="py-1.5 px-3 rounded-lg bg-muted/40 border text-center font-bold text-sm text-foreground flex justify-between items-center">
          <span className="text-xs font-normal text-muted-foreground font-sans">Last Traded</span>
          <span>${lastPrice.toFixed(2)}</span>
        </div>

        {/* Bids (Buys) Table */}
        <div className="space-y-1">
          {bids.map((row) => (
            <div key={row.price} className="flex justify-between items-center text-emerald-500 hover:bg-emerald-500/10 px-1 py-0.5 rounded transition-colors">
              <span className="font-semibold">${row.price.toFixed(2)}</span>
              <span>{row.size}</span>
              <span className="text-muted-foreground">{row.total}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
