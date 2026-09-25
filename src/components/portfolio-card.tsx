'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
import { Wallet, TrendingUp, Plus, ShieldCheck, PieChart, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';

type Position = {
  symbol: string;
  name: string;
  shares: number;
  value: number;
  changePct: number;
  allocationPct: number;
  type: 'Stock' | 'Crypto' | 'Forex';
};

const initialPositions: Position[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', shares: 140, value: 31430, changePct: 1.45, allocationPct: 35, type: 'Stock' },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', shares: 120, value: 26800, changePct: 3.20, allocationPct: 30, type: 'Stock' },
  { symbol: 'BTC', name: 'Bitcoin', shares: 0.35, value: 22487, changePct: 2.10, allocationPct: 25, type: 'Crypto' },
  { symbol: 'ETH', name: 'Ethereum', shares: 2.6, value: 8970, changePct: -0.65, allocationPct: 10, type: 'Crypto' },
];

export function PortfolioCard() {
  const [positions, setPositions] = React.useState<Position[]>(initialPositions);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [newSymbol, setNewSymbol] = React.useState('');
  const [newAmount, setNewAmount] = React.useState('');
  const [isConnected, setIsConnected] = React.useState(true);
  const { toast } = useToast();

  const totalValue = positions.reduce((sum, item) => sum + item.value, 0);
  const total24hGain = positions.reduce((sum, item) => sum + (item.value * (item.changePct / 100)), 0);
  const total24hPct = (total24hGain / (totalValue - total24hGain)) * 100;

  const handleAddPosition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSymbol || !newAmount) return;
    
    const val = parseFloat(newAmount) || 1000;
    const symbolClean = newSymbol.toUpperCase();
    const newPos: Position = {
      symbol: symbolClean,
      name: `${symbolClean} Position`,
      shares: Math.round(val / 150),
      value: val,
      changePct: +(Math.random() * 4 - 1.5).toFixed(2),
      allocationPct: 10,
      type: symbolClean.includes('BTC') || symbolClean.includes('ETH') ? 'Crypto' : 'Stock',
    };

    setPositions(prev => [newPos, ...prev]);
    setNewSymbol('');
    setNewAmount('');
    setIsDialogOpen(false);

    toast({
      title: "Position Added",
      description: `Successfully added ${symbolClean} to your portfolio snapshot.`,
    });
  };

  return (
    <Card className="flex flex-col border-border/60 shadow-sm hover:shadow-md transition-all">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Wallet className="h-5 w-5 text-primary" />
              Live Portfolio Tracker
            </CardTitle>
            <CardDescription>Real-time valuation and asset distribution</CardDescription>
          </div>
          <Badge variant="outline" className="gap-1 text-emerald-500 border-emerald-500/30 bg-emerald-500/10 font-mono">
            <ShieldCheck className="h-3.5 w-3.5" />
            {isConnected ? 'Connected' : 'Demo Mode'}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-grow space-y-4">
        {/* Total Portfolio Value Banner */}
        <div className="p-4 rounded-xl bg-gradient-to-r from-primary/10 via-accent/10 to-primary/5 border border-primary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Portfolio Value</p>
            <h2 className="text-2xl font-bold font-mono tracking-tight text-foreground">
              ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
          </div>
          <div className="flex items-center gap-2 sm:text-right">
            <Badge className="bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500/25 border-0 font-mono text-sm px-2.5 py-1">
              <TrendingUp className="h-4 w-4 mr-1 inline" />
              +${total24hGain.toLocaleString('en-US', { maximumFractionDigits: 0 })} ({total24hPct.toFixed(2)}%)
            </Badge>
          </div>
        </div>

        {/* Position Breakdown Table */}
        <div className="space-y-2.5">
          <div className="flex justify-between items-center text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1">
            <span>Asset</span>
            <span>Allocation & Value</span>
          </div>          <div className="space-y-2">

            <AnimatePresence initial={false}>
              {positions.map((pos) => (
                <motion.div
                  key={pos.symbol}
                  layout
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  whileHover={{ scale: 1.01, x: 2 }}
                  transition={{ duration: 0.2 }}
                  className="p-2.5 rounded-lg border bg-card hover:bg-muted/40 transition-colors flex items-center justify-between gap-3 shadow-2xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0">
                      {pos.symbol.slice(0, 3)}
                    </div>
                    <div className="truncate">
                      <p className="font-semibold text-sm leading-tight truncate">{pos.symbol}</p>
                      <p className="text-xs text-muted-foreground truncate">{pos.name}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-mono font-semibold text-sm">${pos.value.toLocaleString()}</p>
                    <p className={`text-xs font-mono font-medium ${pos.changePct >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {pos.changePct >= 0 ? '+' : ''}{pos.changePct}%
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

      </CardContent>

      <CardFooter className="pt-2 border-t flex gap-2">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full" variant="default">
              <Plus className="h-4 w-4 mr-2" />
              Add / Sync Position
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5 text-primary" />
                Add Asset to Portfolio
              </DialogTitle>
              <DialogDescription>
                Simulate portfolio allocations or connect brokerage API keys for real-time tracking.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleAddPosition} className="space-y-4 py-2">
              <div className="space-y-2">
                <Label htmlFor="asset-symbol">Asset Ticker Symbol</Label>
                <Input
                  id="asset-symbol"
                  placeholder="e.g. MSFT, ETH, SPY"
                  value={newSymbol}
                  onChange={(e) => setNewSymbol(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="asset-amount">Estimated Holding Value ($)</Label>
                <Input
                  id="asset-amount"
                  type="number"
                  placeholder="e.g. 5000"
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                  required
                />
              </div>

              <DialogFooter className="pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Save Position
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </CardFooter>
    </Card>
  );
}
