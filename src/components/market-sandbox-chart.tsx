'use client';

import React, { useEffect, useRef, memo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

// The core TradingView widget logic, memoized for performance
const TradingViewWidget = memo(function TradingViewWidget() {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!container.current) {
      return;
    }

    // Ensure the container is empty before appending the script to prevent duplicates
    container.current.innerHTML = "";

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
      "watchlist": [
        "BINANCE:BTCUSDT",
        "BITSTAMP:BTCUSD",
        "BINANCE:DOGEUSDT",
        "BINANCE:ETHUSD",
        "BINANCE:XRPUSDT",
        "BINANCE:BONKUSDT",
        "CMCMARKETS:EURUSD",
        "FX:GBPUSD",
        "FX:USDJPY",
        "OANDA:GBPJPY",
        "OANDA:AUDUSD",
        "NASDAQ:TSLA",
        "NASDAQ:NVDA",
        "NASDAQ:AAPL",
        "NASDAQ:AMZN",
        "NASDAQ:AMD",
        "NASDAQ:META",
        "NASDAQ:COIN",
        "OANDA:XAUUSD",
        "NSE:NIFTY",
        "NSE:BANKNIFTY"
      ],
      "withdateranges": false,
      "compareSymbols": [],
      "studies": [
        "STD;24h%Volume",
        "STD;TEMA"
      ],
      "autosize": true
    });

    container.current.appendChild(script);

  }, []); // Empty dependency array ensures this runs only once on mount

  return (
    <div className="tradingview-widget-container h-full w-full">
      <div ref={container} className="tradingview-widget-container__widget h-full w-full"></div>
      <div className="tradingview-widget-copyright text-xs p-1 text-center">
        <a href="https://www.tradingview.com/" rel="noopener nofollow" target="_blank" className="text-muted-foreground hover:text-primary">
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
