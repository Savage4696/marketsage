
'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

const TradingViewEconomicCalendarWidget = React.memo(function TradingViewEconomicCalendarWidget() {
  const container = React.useRef<HTMLDivElement>(null);
  const { theme } = useTheme();

  React.useEffect(() => {
    if (!container.current) return;
    
    container.current.innerHTML = "";

    const scriptId = `tradingview-economic-calendar-script-${Date.now()}`;
    if (document.getElementById(scriptId)) return;

    const script = document.createElement("script");
    script.id = scriptId;
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-events.js";
    script.type = "text/javascript";
    script.async = true;

    const widgetConfig = {
        "colorTheme": theme === 'dark' ? 'dark' : 'light',
        "isTransparent": false,
        "width": "100%",
        "height": "100%",
        "locale": "en",
        "importanceFilter": "-1,0,1",
        "currencyFilter": "USD,EUR,JPY,GBP,CHF,AUD,CAD,NZD,CNY"
    };

    script.innerHTML = JSON.stringify(widgetConfig);
    container.current.appendChild(script);

    return () => {
      const scriptElement = document.getElementById(scriptId);
      if (scriptElement) {
        scriptElement.remove();
      }
    };
  }, [theme]);

  return (
    <div className="tradingview-widget-container h-full w-full">
      <div ref={container} className="tradingview-widget-container__widget h-full w-full"></div>
      <div className="tradingview-widget-copyright text-xs text-center p-1">
        <a href="https://www.tradingview.com/economic-calendar/" rel="noopener nofollow" target="_blank" className="text-muted-foreground hover:text-primary">
          <span>Economic Calendar by TradingView</span>
        </a>
      </div>
    </div>
  );
});
TradingViewEconomicCalendarWidget.displayName = 'TradingViewEconomicCalendarWidget';

export function EconomicCalendar() {
  return (
    <Card className="w-full h-[calc(100vh-10rem)]">
      <CardHeader>
        <CardTitle>Economic Calendar</CardTitle>
        <CardDescription>Key financial events and indicators from around the world that may impact markets.</CardDescription>
      </CardHeader>
      <CardContent className="h-full p-0">
        <TradingViewEconomicCalendarWidget />
      </CardContent>
    </Card>
  );
}
