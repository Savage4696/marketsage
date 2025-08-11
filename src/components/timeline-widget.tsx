
'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';

const TradingViewTimelineWidget = React.memo(function TradingViewTimelineWidget() {
  const container = React.useRef<HTMLDivElement>(null);
  const { theme } = useTheme();

  React.useEffect(() => {
    if (!container.current) return;

    // Clear previous widget to prevent duplicates
    container.current.innerHTML = "";

    const scriptId = `tradingview-timeline-script-${Date.now()}`;
    if (document.getElementById(scriptId)) return;

    const script = document.createElement("script");
    script.id = scriptId;
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-timeline.js";
    script.type = "text/javascript";
    script.async = true;

    const widgetConfig = {
      "displayMode": "regular",
      "feedMode": "all_symbols",
      "colorTheme": theme === 'dark' ? 'dark' : 'light',
      "isTransparent": false,
      "locale": "en",
      "width": "100%",
      "height": "100%"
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
        <a href="https://www.tradingview.com/news-flow/?priority=top_stories" rel="noopener nofollow" target="_blank" className="text-muted-foreground hover:text-primary">
          <span>Top stories by TradingView</span>
        </a>
      </div>
    </div>
  );
});

TradingViewTimelineWidget.displayName = 'TradingViewTimelineWidget';

export function TimelineWidget() {
  // The timeline widget works best with a defined height container.
  // We give it a substantial height to fill the space next to the news feed.
  return (
    <div className="h-[600px] w-full">
        <TradingViewTimelineWidget />
    </div>
  );
}
