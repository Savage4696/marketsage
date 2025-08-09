
'use client';

import * as React from 'react';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import AppSidebar from '@/components/app-sidebar';
import { DashboardHeader } from '@/components/dashboard-header';
import { MarketInsightsCard } from '@/components/market-insights-card';
import { MarketSandboxChart } from '@/components/market-sandbox-chart';
import { NewsFeedCard } from '@/components/news-feed-card';
import { PortfolioCard } from '@/components/portfolio-card';
import { MarketDataWidget } from '@/components/market-data-widget';
import { StockHeatmap } from '@/components/stock-heatmap';
import { TechnicalAnalysisWidget } from '@/components/technical-analysis-widget';
import { analyzeChartImage } from '@/ai/flows/analyze-chart-image';
import type { AnalyzeChartImageOutput, NewsArticle } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";

function DashboardView() {
  const [selectedMarkets, setSelectedMarkets] = React.useState<string[]>(['stocks']);
  const [insights, setInsights] = React.useState<AnalyzeChartImageOutput | null>(null);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [chartSymbol, setChartSymbol] = React.useState('NASDAQ:AAPL');
  const [fetchedArticles, setFetchedArticles] = React.useState<NewsArticle[]>([]);
  const { toast } = useToast();

  const handleChartImageAnalysis = async (imageDataUri: string, prompt?: string) => {
    setIsGenerating(true);
    setInsights(null);
    try {
      const result = await analyzeChartImage({ imageDataUri, prompt });
      setInsights({ analysis: result.analysis });
    } catch (error) {
      console.error("Error analyzing chart image:", error);
      toast({
        variant: "destructive",
        title: "Error Analyzing Image",
        description: error instanceof Error ? error.message : "An unexpected error occurred. Please try again later.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleArticlesFetched = React.useCallback((articles: NewsArticle[]) => {
    setFetchedArticles(articles);
  }, []);

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <MarketInsightsCard
            insights={insights?.analysis}
            isLoading={isGenerating}
            onGenerateInsights={() => { /* Placeholder for future central button */ }}
            selectedMarkets={selectedMarkets}
            onAnalyzeChart={handleChartImageAnalysis}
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
        <div className="lg:col-span-3 space-y-6">
          <MarketSandboxChart
            symbol={chartSymbol}
            onSymbolChange={setChartSymbol}
          />
        </div>
        <div className="lg:col-span-2 space-y-6">
          <TechnicalAnalysisWidget symbol={chartSymbol}/>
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
            {activeView === 'dashboard' && <DashboardView />}
            {activeView === 'heatmap' && <StockHeatmap />}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
