
'use client';

import React, { useEffect, useRef, memo } from 'react';
import { useTheme } from 'next-themes';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const TradingViewTAWidget = memo(function TradingViewTAWidget({ symbol }: { symbol: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();

  useEffect(() => {
    if (!containerRef.current) return;

    // Clear previous widget
    containerRef.current.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-technical-analysis.js';
    script.type = 'text/javascript';
    script.async = true;
    
    const config = {
      interval: "1D",
      width: "100%",
      isTransparent: true,
      height: "100%",
      symbol: symbol,
      showIntervalTabs: true,
      locale: "en",
      colorTheme: theme === 'dark' ? 'dark' : 'light',
    };

    script.innerHTML = JSON.stringify(config);
    containerRef.current.appendChild(script);

  }, [symbol, theme]);

  return <div ref={containerRef} className="h-full w-full" />;
});
TradingViewTAWidget.displayName = 'TradingViewTAWidget';

export function TechnicalAnalysisWidget({ symbol }: { symbol: string }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Technical Analysis</CardTitle>
        <CardDescription>Real-time technical ratings for {symbol}.</CardDescription>
      </CardHeader>
      <CardContent className="h-[calc(100%-8rem)] p-0">
        <TradingViewTAWidget symbol={symbol} />
      </CardContent>
    </Card>
  );
}
