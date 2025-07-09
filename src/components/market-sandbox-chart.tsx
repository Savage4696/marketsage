'use client';

import React, { useEffect, useRef, memo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2, WandSparkles } from 'lucide-react';

// The core TradingView widget logic, memoized for performance
const TradingViewWidget = memo(function TradingViewWidget({ symbol, onSymbolChange }: { symbol: string; onSymbolChange: (symbol: string) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<any>(null);
  const isScriptAppended = useRef(false);
  
  useEffect(() => {
    const initializeWidget = () => {
      if (!containerRef.current || typeof (window as any).TradingView === 'undefined' || widgetRef.current) {
        return;
      }
      
      const widget = new (window as any).TradingView.widget({
        "allow_symbol_change": true,
        "calendar": false,
        "details": false,
        "hide_side_toolbar": true,
        "hide_top_toolbar": false,
        "hide_legend": false,
        "hide_volume": false,
        "hotlist": false,
        "interval": "D",
        "locale": "en",
        "save_image": true,
        "style": "1",
        "symbol": symbol,
        "theme": "dark",
        "timezone": "Etc/UTC",
        "backgroundColor": "#0F0F0F",
        "gridColor": "rgba(242, 242, 242, 0.06)",
        "watchlist": [],
        "withdateranges": false,
        "compareSymbols": [],
        "studies": [],
        "autosize": true,
        "container_id": containerRef.current.id,
      });

      widgetRef.current = widget;
      
      widget.onChartReady(() => {
        widget.subscribe('symbol_change', (newSymbol: { ticker: string }) => {
            if (newSymbol && newSymbol.ticker && newSymbol.ticker !== symbol) {
                onSymbolChange(newSymbol.ticker);
            }
        });
      });
    };
    
    if (!isScriptAppended.current) {
      const script = document.createElement('script');
      script.id = 'tradingview-widget-script';
      script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
      script.async = true;
      script.onload = initializeWidget;
      document.head.appendChild(script);
      isScriptAppended.current = true;
    } else {
      initializeWidget();
    }

    return () => {
      if (widgetRef.current) {
        try {
          widgetRef.current.remove();
          widgetRef.current = null;
        } catch (error) {
          console.error("Error removing TradingView widget:", error);
        }
      }
    };
  }, []); // Intentionally empty to run only once for script injection

  useEffect(() => {
    if (widgetRef.current && widgetRef.current.chart && typeof widgetRef.current.chart === 'function') {
      const currentSymbol = widgetRef.current.symbol();
      if (currentSymbol !== symbol) {
         widgetRef.current.setSymbol(symbol, 'D', () => {});
      }
    }
  }, [symbol]);

  return (
    <div className="tradingview-widget-container h-full w-full">
      <div id={`tradingview-widget-${React.useId()}`} ref={containerRef} className="tradingview-widget-container__widget h-full w-full"></div>
      <div className="tradingview-widget-copyright text-xs text-muted-foreground text-center p-1">
        <a href="https://www.tradingview.com/" rel="noopener nofollow" target="_blank" className="hover:text-primary">
          <span>Track all markets on TradingView</span>
        </a>
      </div>
    </div>
  );
});
TradingViewWidget.displayName = 'TradingViewWidget';


// The exported component that wraps the widget in a Card for consistent UI
type MarketSandboxChartProps = {
    symbol: string;
    onSymbolChange: (symbol: string) => void;
    onAnalyze: () => void;
    isAnalyzing: boolean;
    analysis: string | null;
};

export function MarketSandboxChart({ symbol, onSymbolChange, onAnalyze, isAnalyzing, analysis }: MarketSandboxChartProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const handleAnalyzeClick = () => {
    onAnalyze();
    setIsDialogOpen(true);
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
            <div>
              <CardTitle>Market Sandbox</CardTitle>
              <CardDescription>Live market chart. Change symbol by typing in the top left.</CardDescription>
            </div>
            <Button onClick={handleAnalyzeClick} disabled={isAnalyzing}>
                {isAnalyzing ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <WandSparkles className="mr-2 h-4 w-4" />
                )}
                Analyze with News
            </Button>
        </CardHeader>
        <CardContent className="h-[400px] p-0">
          <TradingViewWidget symbol={symbol} onSymbolChange={onSymbolChange} />
        </CardContent>
      </Card>

      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>AI-Powered Analysis for {symbol}</DialogTitle>
          <DialogDescription>
            Combining live market context with the latest news feed for a comprehensive insight.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 max-h-[70vh] overflow-y-auto pr-4">
            {isAnalyzing ? (
                <div className="space-y-4">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-4/5" />
                    <Skeleton className="h-4 w-full mt-4" />
                    <Skeleton className="h-4 w-3/5" />
                </div>
            ) : analysis ? (
                <div className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap font-sans">
                    {analysis}
                </div>
            ) : (
                 <p className="text-sm text-muted-foreground">No analysis available. Click the analyze button to generate insights.</p>
            )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
