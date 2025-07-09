'use client';

import React, { useEffect, useRef, useState, memo } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter as DialogFooterContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2, WandSparkles } from 'lucide-react';

// Memoized TradingView widget to prevent unnecessary re-renders
const TradingViewWidget = memo(function TradingViewWidget({ symbol, onSymbolChange }: { symbol: string; onSymbolChange: (symbol: string) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<any>(null);
  // Using a ref to track script loading status to avoid multiple script injections
  const isScriptAppended = useRef(false);

  useEffect(() => {
    // This function initializes the widget. It's called after the script is loaded.
    const initializeWidget = () => {
      // Ensure the container is mounted and the TradingView library is available
      if (!containerRef.current || typeof (window as any).TradingView === 'undefined') {
        return;
      }

      // If a widget already exists, remove it before creating a new one. This handles hot-reloads.
      if (widgetRef.current) {
        widgetRef.current.remove();
        widgetRef.current = null;
      }

      const widget = new (window as any).TradingView.widget({
        autosize: true,
        symbol: symbol,
        interval: "D",
        timezone: "Etc/UTC",
        theme: "dark",
        style: "1",
        locale: "en",
        enable_publishing: false,
        allow_symbol_change: true, // This is key for the analysis feature
        container_id: containerRef.current.id,
        hide_side_toolbar: true,
        details: false,
        hotlist: false,
        calendar: false,
      });

      widgetRef.current = widget;

      // The onChartReady callback ensures we don't try to interact with the widget before it's fully loaded.
      widget.onChartReady(() => {
        widget.subscribe('symbol_change', (newSymbol: { ticker: string }) => {
          if (newSymbol && newSymbol.ticker && newSymbol.ticker !== symbol) {
            onSymbolChange(newSymbol.ticker);
          }
        });
      });
    };

    // Load the TradingView charting library script only once.
    if (!isScriptAppended.current) {
      const script = document.createElement('script');
      script.id = 'tradingview-charting-library-script';
      // IMPORTANT: Using tv.js, the correct library for programmatic control.
      script.src = 'https://s3.tradingview.com/tv.js';
      script.async = true;
      script.onload = initializeWidget;
      document.head.appendChild(script);
      isScriptAppended.current = true;
    } else {
      // If script is already loaded, just initialize the widget
      initializeWidget();
    }

    // Cleanup: remove the widget when the component unmounts.
    return () => {
      if (widgetRef.current) {
        try {
          widgetRef.current.remove();
          widgetRef.current = null;
        } catch (error) {
          // It's possible the widget is already gone in some hot-reload scenarios.
        }
      }
    };
    // The empty dependency array ensures this effect runs only once when the component mounts.
  }, []);

  // This separate effect handles symbol changes coming from the parent component.
  useEffect(() => {
    if (widgetRef.current && typeof widgetRef.current.setSymbol === 'function') {
      widgetRef.current.setSymbol(symbol, 'D', () => {});
    }
  }, [symbol]);

  // Give the container a unique ID for the widget to attach to.
  return (
      <div id={`tradingview_widget_${React.useId()}`} ref={containerRef} className="h-full w-full" />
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
        <CardHeader>
            <CardTitle>Market Sandbox</CardTitle>
            <CardDescription>Live market chart. Change symbol by typing in the top left.</CardDescription>
        </CardHeader>
        <CardContent className="h-[400px] p-0">
          <TradingViewWidget symbol={symbol} onSymbolChange={onSymbolChange} />
        </CardContent>
        <CardFooter className="pt-6">
            <Button onClick={handleAnalyzeClick} disabled={isAnalyzing} className="w-full">
                {isAnalyzing ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <WandSparkles className="mr-2 h-4 w-4" />
                )}
                Analyze with News
            </Button>
        </CardFooter>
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
        <DialogFooterContent>
          <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Close</Button>
        </DialogFooterContent>
      </DialogContent>
    </Dialog>
  );
}
