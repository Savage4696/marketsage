'use client';

import React, { useEffect, useRef, memo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

// The core TradingView widget logic, memoized for performance
const TradingViewWidget = memo(function TradingViewWidget() {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Exit if the container ref isn't set or if the script is already there.
    // This prevents duplicate scripts from being added on re-renders.
    if (!container.current || container.current.querySelector('script')) {
      return;
    }

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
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
      "symbol": "NASDAQ:AAPL",
      "theme": "dark",
      "timezone": "Etc/UTC",
      "backgroundColor": "#0F0F0F",
      "gridColor": "rgba(242, 242, 242, 0.06)",
      "watchlist": [],
      "withdateranges": false,
      "compareSymbols": [],
      "studies": [],
      "autosize": true
    });
    
    // Append the script to the container, which mimics the static HTML structure.
    container.current.appendChild(script);

  }, []);
  
  // This structure precisely matches what the TradingView script expects.
  return (
    <div className="tradingview-widget-container h-full w-full" ref={container}>
      <div className="tradingview-widget-container__widget h-full w-full"></div>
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
export function MarketSandboxChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Market Sandbox</CardTitle>
        <CardDescription>Live market chart from TradingView.</CardDescription>
      </CardHeader>
      <CardContent className="h-[400px] p-0">
        <TradingViewWidget />
      </CardContent>
    </Card>
  );
}
