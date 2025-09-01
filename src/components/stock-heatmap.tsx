
'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

const TradingViewHeatmapWidget = React.memo(function TradingViewHeatmapWidget() {
  const container = React.useRef<HTMLDivElement>(null);
  const { theme } = useTheme();

  React.useEffect(() => {
    if (!container.current || typeof (window as any).TradingView === 'undefined') return;
    
    const widgetConfig = {
        "dataSource": "SPX500",
        "blockSize": "market_cap_basic",
        "blockColor": "change",
        "grouping": "sector",
        "locale": "en",
        "symbolUrl": "",
        "colorTheme": theme === 'dark' ? 'dark' : 'light',
        "exchanges": [],
        "hasTopBar": false,
        "isDataSetEnabled": false,
        "isZoomEnabled": true,
        "hasSymbolTooltip": true,
        "isMonoSize": false,
        "width": "100%",
        "height": "100%"
    };
    
    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-stock-heatmap.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify(widgetConfig);

    container.current.innerHTML = "";
    container.current.appendChild(script);

  }, [theme]);

  return (
    <div className="tradingview-widget-container h-full w-full">
      <div ref={container} className="tradingview-widget-container__widget h-full w-full"></div>
      <div className="tradingview-widget-copyright text-xs text-center p-1">
        <a href="https://www.tradingview.com/" rel="noopener nofollow" target="_blank" className="text-muted-foreground hover:text-primary">
          <span>Stock heatmap by TradingView</span>
        </a>
      </div>
    </div>
  );
});
TradingViewHeatmapWidget.displayName = 'TradingViewHeatmapWidget';

export function StockHeatmap({ scriptsLoaded }: { scriptsLoaded: boolean }) {
  return (
    <Card className="w-full h-[calc(100vh-10rem)]">
      <CardHeader>
        <CardTitle>Stock Market Heatmap</CardTitle>
        <CardDescription>Visualize the performance of the S&P 500, grouped by sector.</CardDescription>
      </CardHeader>
      <CardContent className="h-full p-0">
        {scriptsLoaded ? (
          <TradingViewHeatmapWidget />
        ) : (
          <Skeleton className="h-full w-full" />
        )}
      </CardContent>
    </Card>
  );
}
