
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


function DashboardView({ selectedMarkets }: { selectedMarkets: string[] }) {
  const [chartSymbol, setChartSymbol] = React.useState('NASDAQ:AAPL');
  const [fetchedArticles, setFetchedArticles] = React.useState<NewsArticle[]>([]);
  
  const handleArticlesFetched = React.useCallback((articles: NewsArticle[]) => {
    setFetchedArticles(articles);
  }, []);

  return (
    <>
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
          <MarketSandboxChart
            symbol={chartSymbol}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <PortfolioCard />
        <MarketDataWidget />
      </div>
    </>
  );
}


export default function DashboardPage() {
  const [activeView, setActiveView] = React.useState('dashboard');
  const [selectedMarkets, setSelectedMarkets] = React.useState<string[]>(['stocks']);
  
  const renderContent = () => {
    switch(activeView) {
      case 'dashboard':
        return <DashboardView selectedMarkets={selectedMarkets} />;
      case 'heatmap':
        return <StockHeatmap />;
      case 'calendar':
        return <EconomicCalendar />;
      case 'stories':
        return <TopStoriesPage />;
      case 'elearning':
        return <ElearningPage />;
      default:
        return <DashboardView selectedMarkets={selectedMarkets} />;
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
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
