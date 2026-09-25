'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Sparkles, Shield, Zap, Terminal } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type PricingModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function PricingModal({ open, onOpenChange }: PricingModalProps) {
  const { toast } = useToast();

  const handleSelectTier = (tierName: string) => {
    toast({
      title: `${tierName} Plan Selected`,
      description: `Welcome to MarketSage ${tierName}. Your subscription features are now active!`,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl p-6 sm:p-8">
        <DialogHeader className="text-center pb-4">
          <Badge className="w-fit mx-auto mb-2 bg-primary/10 text-primary border-primary/20">
            MarketSage SaaS Plans
          </Badge>
          <DialogTitle className="text-2xl sm:text-3xl font-bold">
            Upgrade Your Financial Intelligence Terminal
          </DialogTitle>
          <DialogDescription className="text-sm max-w-lg mx-auto mt-1">
            Choose the tier tailored for your trading operations. Upgrade or modify anytime.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          {/* Starter Plan */}
          <div className="p-6 rounded-2xl border bg-card flex flex-col justify-between space-y-6 hover:border-primary/40 transition-all">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-base">Retail Starter</span>
                <Badge variant="outline" className="text-[10px]">Free</Badge>
              </div>
              <div>
                <span className="text-3xl font-extrabold font-mono">$0</span>
                <span className="text-xs text-muted-foreground"> / month</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Essential tools for individual retail traders exploring markets.
              </p>
              <div className="space-y-2 pt-2 text-xs">
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>5 AI Trade Recommendations/day</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>Interactive TradingView Charts</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>Basic News & Heatmap</span>
                </div>
              </div>
            </div>
            <Button variant="outline" onClick={() => handleSelectTier('Starter Free')} className="w-full">
              Current Plan
            </Button>
          </div>

          {/* Pro Trader Plan - Highlighted */}
          <div className="p-6 rounded-2xl border-2 border-primary bg-gradient-to-b from-primary/10 via-card to-card flex flex-col justify-between space-y-6 relative shadow-lg">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-accent" /> Most Popular
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-base">Pro Trader</span>
                <Badge className="bg-accent text-accent-foreground text-[10px]">Active Alpha</Badge>
              </div>
              <div>
                <span className="text-3xl font-extrabold font-mono">$49</span>
                <span className="text-xs text-muted-foreground"> / month</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Advanced AI analysis and real-time news impact engine.
              </p>
              <div className="space-y-2 pt-2 text-xs">
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span><strong>Unlimited</strong> AI Recommendations</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>Computer Vision Chart Analysis</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>AI News Sentiment & Impact Engine</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>Live Portfolio Risk Tracker</span>
                </div>
              </div>
            </div>
            <Button onClick={() => handleSelectTier('Pro Trader')} className="w-full font-semibold shadow-sm">
              Upgrade to Pro
            </Button>
          </div>

          {/* Bloomberg Terminal Enterprise */}
          <div className="p-6 rounded-2xl border bg-card flex flex-col justify-between space-y-6 hover:border-primary/40 transition-all">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-base">Terminal SaaS</span>
                <Badge variant="outline" className="text-[10px] font-mono">Enterprise</Badge>
              </div>
              <div>
                <span className="text-3xl font-extrabold font-mono">$299</span>
                <span className="text-xs text-muted-foreground"> / month</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Full institutional suite, risk backtest engine, & Bloomberg commands.
              </p>
              <div className="space-y-2 pt-2 text-xs">
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span><strong>Everything in Pro</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>Institutional Risk Backtest Engine</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>Bloomberg Command Prompt Access</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>API Webhooks & Export Data</span>
                </div>
              </div>
            </div>
            <Button variant="outline" onClick={() => handleSelectTier('Terminal Enterprise')} className="w-full">
              Get Enterprise Terminal
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
