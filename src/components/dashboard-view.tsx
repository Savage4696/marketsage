
'use client';

import * as React from 'react';

import { motion } from 'framer-motion';
import { MarketInsightsCard } from '@/components/market-insights-card';
import { NewsFeedCard } from '@/components/news-feed-card';
import { PortfolioCard } from '@/components/portfolio-card';
import { MarketDataWidget } from '@/components/market-data-widget';
import { MarketSandboxChart } from '@/components/market-sandbox-chart';
import { OrderBookWidget } from '@/components/orderbook-widget';
import { WatchlistPanel } from '@/components/watchlist-panel';
import type { NewsArticle } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { WelcomeMessage } from '@/components/welcome-message';

const containerVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export function DashboardView({ selectedMarkets, scriptsLoaded }: { selectedMarkets: string[], scriptsLoaded: boolean }) {
  const [chartSymbol, setChartSymbol] = React.useState('NASDAQ:AAPL');
  const [fetchedArticles, setFetchedArticles] = React.useState<NewsArticle[]>([]);
  
  const handleArticlesFetched = React.useCallback((articles: NewsArticle[]) => {
    setFetchedArticles(articles);
  }, []);

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <motion.div variants={itemVariants}>
        <WelcomeMessage />
      </motion.div>
      
      {/* Top Insights & News Feed Row */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
      </motion.div>

      {/* Primary Charting Terminal */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-5 gap-6 mt-6">
        <div className="lg:col-span-5 space-y-6">
          {scriptsLoaded ? (
            <MarketSandboxChart />
          ) : (
            <Skeleton className="h-[700px] w-full" />
          )}
        </div>
      </motion.div>

      {/* Level 2 Order Book & Watchlist Multi-Asset Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <div className="lg:col-span-1">
          <OrderBookWidget symbol={chartSymbol} />
        </div>
        <div className="lg:col-span-2">
          <WatchlistPanel onSelectSymbol={(sym) => setChartSymbol(sym)} />
        </div>
      </motion.div>

      {/* Portfolio Card & Live Overview Widgets */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <PortfolioCard />
        {scriptsLoaded ? (
          <MarketDataWidget />
        ) : (
          <Skeleton className="h-[650px] w-full" />
        )}
      </motion.div>
    </motion.div>
  );
}

