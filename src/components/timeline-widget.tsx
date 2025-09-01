
'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';

const TradingViewTimelineWidget = React.memo(function TradingViewTimelineWidget() {
  const container = React.useRef<HTMLDivElement>(null);
  const { theme } = useTheme();

  React.useEffect(() => {
    if (!container.current || typeof (window as any).TradingView === 'undefined') return;

    const widgetConfig = {
      "displayMode": "regular",
      "feedMode": "all_symbols",
      "colorTheme": theme === 'dark' ? 'dark' : 'light',
      "isTransparent": false,
      "locale": "en",
      "width": "100%",
      "height": "100%"
    };
    
    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-timeline.js";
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
        <a href="https://www.tradingview.com/news-flow/?priority=top_stories" rel="noopener nofollow" target="_blank" className="text-muted-foreground hover:text-primary">
          <span>Top stories by TradingView</span>
        </a>
      </div>
    </div>
  );
});

TradingViewTimelineWidget.displayName = 'TradingViewTimelineWidget';

export function TimelineWidget() {
  return (
    <div className="h-full w-full">
        <TradingViewTimelineWidget />
    </div>
  );
}
