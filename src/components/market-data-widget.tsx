'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

// Memoized TradingView widget to prevent re-renders and script duplication
const TradingViewMarketOverviewWidget = React.memo(function TradingViewMarketOverviewWidget() {
  const container = React.useRef<HTMLDivElement>(null);
  const { theme } = useTheme();

  React.useEffect(() => {
    // Ensure the script is not appended multiple times by clearing the container first
    if (!container.current) return;
    
    // Clear previous widget
    container.current.innerHTML = "";

    const scriptId = `tradingview-market-overview-script-${Date.now()}`;
    if(document.getElementById(scriptId)) return;

    const script = document.createElement("script");
    script.id = scriptId;
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-market-overview.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      "colorTheme": theme === 'dark' ? 'dark' : 'light',
      "dateRange": "12M",
      "locale": "en",
      "largeChartUrl": "",
      "isTransparent": true,
      "showFloatingTooltip": false,
      "plotLineColorGrowing": "hsl(var(--primary))",
      "plotLineColorFalling": "hsl(var(--primary))",
      "gridLineColor": "rgba(240, 243, 250, 0)",
      "scaleFontColor": "hsl(var(--muted-foreground))",
      "belowLineFillColorGrowing": "hsla(var(--primary), 0.12)",
      "belowLineFillColorFalling": "hsla(var(--primary), 0.12)",
      "belowLineFillColorGrowingBottom": "hsla(var(--primary), 0)",
      "belowLineFillColorFallingBottom": "hsla(var(--primary), 0)",
      "symbolActiveColor": "hsla(var(--primary), 0.12)",
      "tabs": [
        {
          "title": "Indices",
          "symbols": [
            { "s": "FOREXCOM:SPXUSD", "d": "S&P 500 Index" },
            { "s": "FOREXCOM:NSXUSD", "d": "US 100 Cash CFD" },
            { "s": "FOREXCOM:DJI", "d": "Dow Jones Industrial Average Index" },
            { "s": "INDEX:NKY", "d": "Japan 225" },
            { "s": "INDEX:DEU40", "d": "DAX Index" },
            { "s": "FOREXCOM:UKXGBP", "d": "FTSE 100 Index" }
          ],
          "originalTitle": "Indices"
        },
        {
          "title": "Futures",
          "symbols": [
            { "s": "CME_MINI:ES1!", "d": "S&P 500" },
            { "s": "CME:E61!", "d": "Euro" },
            { "s": "COMEX:GC1!", "d": "Gold" },
            { "s": "NYMEX:CL1!", "d": "Crude Oil" },
            { "s": "CBOT:ZC1!", "d": "Corn" }
          ],
          "originalTitle": "Futures"
        },
        {
          "title": "Bonds",
          "symbols": [
            { "s": "CBOT:ZB1!", "d": "T-Bond" },
            { "s": "CBOT:ZF1!", "d": "T-Note 5Y" },
            { "s": "CBOT:ZN1!", "d": "T-Note 10Y" },
            { "s": "CBOT:ZT1!", "d": "T-Note 2Y" }
          ],
          "originalTitle": "Bonds"
        },
        {
          "title": "Forex",
          "symbols": [
            { "s": "FX:EURUSD", "d": "EUR to USD" },
            { "s": "FX:GBPUSD", "d": "GBP to USD" },
            { "s": "FX:USDJPY", "d": "USD to JPY" },
            { "s": "FX:USDCHF", "d": "USD to CHF" },
            { "s": "FX:AUDUSD", "d": "AUD to USD" },
            { "s": "FX:USDCAD", "d": "USD to CAD" }
          ],
          "originalTitle": "Forex"
        },
        {
          "title": "Crypto",
          "symbols": [
            { "s": "BINANCE:BTCUSDT" },
            { "s": "BITSTAMP:BTCUSD" },
            { "s": "BINANCE:ETHUSDT" },
            { "s": "BINANCE:SOLUSDT" },
            { "s": "BINANCE:XRPUSDT" },
            { "s": "BINANCE:DOGEUSDT" }
          ]
        }
      ],
      "width": "100%",
      "height": "100%",
      "showSymbolLogo": true,
      "showChart": true
    });

    container.current.appendChild(script);

    return () => {
      const scriptElement = document.getElementById(scriptId);
      if (scriptElement) {
        scriptElement.remove();
      }
    }

  }, [theme]); // Rerun when theme changes

  return (
    <div className="tradingview-widget-container h-full w-full">
      <div ref={container} className="tradingview-widget-container__widget h-full w-full"></div>
      <div className="tradingview-widget-copyright text-xs text-center p-1">
        <a href="https://www.tradingview.com/" rel="noopener nofollow" target="_blank" className="text-muted-foreground hover:text-primary">
          <span>Track all markets on TradingView</span>
        </a>
      </div>
    </div>
  );
});
TradingViewMarketOverviewWidget.displayName = 'TradingViewMarketOverviewWidget';

export function MarketDataWidget() {
  return (
    <Card className="col-span-1 md:col-span-1 lg:col-span-1">
      <CardHeader>
        <CardTitle>Market Overview</CardTitle>
        <CardDescription>A broad look at the latest market activity.</CardDescription>
      </CardHeader>
      <CardContent className="h-[550px] p-0">
        <TradingViewMarketOverviewWidget />
      </CardContent>
    </Card>
  );
}
