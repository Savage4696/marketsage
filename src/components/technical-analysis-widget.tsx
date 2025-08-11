
'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

// Memoized TradingView widget to prevent re-renders and script duplication
const TradingViewTAWidget = React.memo(function TradingViewTAWidget({ symbol }: { symbol: string }) {
  const container = React.useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const scriptId = `tradingview-ta-widget-script-${symbol}`; // Unique ID per symbol

  React.useEffect(() => {
    if (!container.current) return;
    
    // Clear previous widget to prevent duplicates
    container.current.innerHTML = "";
    
    const existingScript = document.getElementById(scriptId);
    if (existingScript) {
      existingScript.remove();
    }

    const script = document.createElement("script");
    script.id = scriptId;
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-technical-analysis.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      "interval": "1D",
      "width": "100%",
      "isTransparent": true,
      "height": "100%",
      "symbol": symbol,
      "showIntervalTabs": true,
      "locale": "en",
      "colorTheme": theme === 'dark' ? 'dark' : 'light',
    });

    container.current.appendChild(script);

    return () => {
      // Cleanup script on component unmount
      const scriptElement = document.getElementById(scriptId);
      if (scriptElement) {
        scriptElement.remove();
      }
    };

  }, [theme, symbol, scriptId]); // Rerun when theme or symbol changes

  return (
    <div className="tradingview-widget-container h-full w-full">
      <div ref={container} className="tradingview-widget-container__widget h-full w-full"></div>
      <div className="tradingview-widget-copyright text-xs text-center p-1">
        <a href={`https://www.tradingview.com/symbols/${symbol}/technicals/`} rel="noopener nofollow" target="_blank" className="text-muted-foreground hover:text-primary">
          <span>Technical analysis for {symbol} by TradingView</span>
        </a>
      </div>
    </div>
  );
});
TradingViewTAWidget.displayName = 'TradingViewTAWidget';


export function TechnicalAnalysisWidget({ symbol }: { symbol: string }) {
    const { theme } = useTheme();
    return (
        <Card>
            <CardHeader>
                <CardTitle>Technical Analysis</CardTitle>
                <CardDescription>Real-time technical analysis for {symbol}.</CardDescription>
            </CardHeader>
            <CardContent className="h-[400px] p-0">
                <div key={`${theme}-${symbol}`} className="h-full w-full">
                    <TradingViewTAWidget symbol={symbol} />
                </div>
            </CardContent>
        </Card>
    );
}

