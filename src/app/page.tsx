
'use client';

import * as React from 'react';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import AppSidebar from '@/components/app-sidebar';
import { DashboardHeader } from '@/components/dashboard-header';
import { MarketInsightsCard } from '@/components/market-insights-card';
import { NewsFeedCard } from '@/components/news-feed-card';
import { PortfolioCard } from '@/components/portfolio-card';
import { MarketDataWidget } from '@/components/market-data-widget';
import { StockHeatmap } from '@/components/stock-heatmap';
import { MarketSandboxChart } from '@/components/market-sandbox-chart';
import { EconomicCalendar } from '@/components/economic-calendar';
import type { NewsArticle } from '@/lib/types';
import { TopStoriesPage } from '@/components/top-stories-page';
import { ElearningPage } from '@/components/e-learning-page';
import { ScreenerPage } from '@/components/screener-page';
import { Skeleton } from '@/components/ui/skeleton';
import { WelcomeMessage } from '@/components/welcome-message';
import { SupportAgent } from '@/components/support-agent-dialog';

function DashboardView({ selectedMarkets, scriptsLoaded }: { selectedMarkets: string[], scriptsLoaded: boolean }) {
  const [chartSymbol, setChartSymbol] = React.useState('NASDAQ:AAPL');
  const [fetchedArticles, setFetchedArticles] = React.useState<NewsArticle[]>([]);
  
  const handleArticlesFetched = React.useCallback((articles: NewsArticle[]) => {
    setFetchedArticles(articles);
  }, []);

  return (
    <>
      <WelcomeMessage />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <MarketInsightsCard
            selectedMarkets={selectedMarkets}
          />
        </div>
        <div className="lg:col-span-1 space-y-6">
           <NewsFeedCard
            selectedMarkets={selectedMarkets}
            onArticlesFetched={handleArticlesFetched}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mt-6">
        <div className="lg:col-span-5 space-y-6">
          {scriptsLoaded ? (
            <MarketSandboxChart />
          ) : (
            <Skeleton className="h-[700px] w-full" />
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <PortfolioCard />
        {scriptsLoaded ? (
          <MarketDataWidget />
        ) : (
          <Skeleton className="h-[650px] w-full" />
        )}
      </div>
    </>
  );
}


export default function DashboardPage() {
  const [activeView, setActiveView] = React.useState('dashboard');
  const [selectedMarkets, setSelectedMarkets] = React.useState<string[]>(['stocks']);
  const [scriptsLoaded, setScriptsLoaded] = React.useState(false);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const SCRIPT_ID = 'tradingview-widget-script';
      const existingScript = document.getElementById(SCRIPT_ID);
      
      if (!existingScript) {
        const script = document.createElement('script');
        script.id = SCRIPT_ID;
        script.src = 'https://s3.tradingview.com/tv.js';
        script.async = true;
        script.onload = () => {
            setScriptsLoaded(true);
        };
        script.onerror = () => {
            console.error('Failed to load TradingView script.');
        };
        document.head.appendChild(script);
      } else {
        // If script tag exists, check if TradingView object is available
        const checkTV = setInterval(() => {
            if ((window as any).TradingView) {
                setScriptsLoaded(true);
                clearInterval(checkTV);
            }
        }, 100);
      }
    }
  }, []);
  
  const renderContent = () => {
    switch(activeView) {
      case 'dashboard':
        return <DashboardView selectedMarkets={selectedMarkets} scriptsLoaded={scriptsLoaded} />;
      case 'heatmap':
        return <StockHeatmap scriptsLoaded={scriptsLoaded} />;
      case 'calendar':
        return <EconomicCalendar scriptsLoaded={scriptsLoaded} />;
      case 'stories':
        return <TopStoriesPage scriptsLoaded={scriptsLoaded} />;
      case 'elearning':
        return <ElearningPage />;
      case 'screener':
        return <ScreenerPage />;
      default:
        return <DashboardView selectedMarkets={selectedMarkets} scriptsLoaded={scriptsLoaded} />;
    }
  }
  
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar 
          activeView={activeView}
          onViewChange={setActiveView}
          selectedMarkets={selectedMarkets}
          onSelectionChange={setSelectedMarkets}
        />
        <SidebarInset className="flex-1">
          <DashboardHeader />
          <main className="p-4 sm:p-6 lg:p-8 space-y-6">
            {renderContent()}
          </main>
          <SupportAgent />
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
