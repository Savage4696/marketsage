
'use client';

import * as React from 'react';
import { MarketInsightsCard } from '@/components/market-insights-card';
import { NewsFeedCard } from '@/components/news-feed-card';
import { PortfolioCard } from '@/components/portfolio-card';
import { MarketDataWidget } from '@/components/market-data-widget';
import { MarketSandboxChart } from '@/components/market-sandbox-chart';
import type { NewsArticle } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { WelcomeMessage } from '@/components/welcome-message';


export function DashboardView({ selectedMarkets, scriptsLoaded }: { selectedMarkets: string[], scriptsLoaded: boolean }) {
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
