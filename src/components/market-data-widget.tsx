'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

// Memoized TradingView widget to prevent re-renders and script duplication
const TradingViewMarketOverviewWidget = React.memo(function TradingViewMarketOverviewWidget() {
  const container = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    // Ensure the script is not appended multiple times by clearing the container first
    if (!container.current) {
      return;
    }
    container.current.innerHTML = "";

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-market-overview.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      "colorTheme": "light",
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
            { "s": "BMFBOVESPA:ISP1!", "d": "S&P 500" },
            { "s": "BMFBOVESPA:EUR1!", "d": "Euro" },
            { "s": "CMCMARKETS:GOLD", "d": "Gold" },
            { "s": "PYTH:WTI3!", "d": "WTI Crude Oil" },
            { "s": "BMFBOVESPA:CCM1!", "d": "Corn" }
          ],
          "originalTitle": "Futures"
        },
        {
          "title": "Bonds",
          "symbols": [
            { "s": "EUREX:FGBL1!", "d": "Euro Bund" },
            { "s": "EUREX:FBTP1!", "d": "Euro BTP" },
            { "s": "EUREX:FGBM1!", "d": "Euro BOBL" }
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

  }, []); // Empty dependency array ensures this runs only once on mount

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
