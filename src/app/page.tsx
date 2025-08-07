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
import { generateMarketInsights } from '@/ai/flows/generate-market-insights';
import { analyzeChartImage } from '@/ai/flows/analyze-chart-image';
import { generateCombinedAnalysis } from '@/ai/flows/generate-combined-analysis';
import type { GenerateMarketInsightsOutput, NewsArticle } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";

function DashboardView() {
  const [selectedMarkets, setSelectedMarkets] = React.useState<string[]>(['stocks']);
  const [insights, setInsights] = React.useState<GenerateMarketInsightsOutput | null>(null);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [chartSymbol, setChartSymbol] = React.useState('NASDAQ:AAPL');
  const [fetchedArticles, setFetchedArticles] = React.useState<NewsArticle[]>([]);
  const { toast } = useToast();

  const handleGenerateInsights = React.useCallback(async () => {
    if (selectedMarkets.length === 0) {
      toast({
        variant: "destructive",
        title: "No Markets Selected",
        description: "Please select at least one market to generate insights.",
      });
      return;
    }
    setIsGenerating(true);
    setInsights(null);
    try {
      const result = await generateMarketInsights({ marketCategories: selectedMarkets });
      setInsights(result);
    } catch (error) {
      console.error("Error generating market insights:", error);
      toast({
        variant: "destructive",
        title: "Error Generating Insights",
        description: error instanceof Error ? error.message : "An unexpected error occurred. Please try again later.",
      });
    } finally {
      setIsGenerating(false);
    }
  }, [selectedMarkets, toast]);

  const handleChartImageAnalysis = async (imageDataUri: string, prompt?: string) => {
    setIsGenerating(true);
    setInsights(null);
    try {
      const result = await analyzeChartImage({ imageDataUri, prompt });
      setInsights({ marketInsights: result.analysis });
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

  const handleArticlesFetched = React.useCallback(async (articles: NewsArticle[]) => {
    setFetchedArticles(articles);
    if (articles.length > 0) {
      setIsGenerating(true);
      setInsights(null);
      try {
        const articlePayload = articles.map(a => ({ title: a.title, description: a.description }));
        const result = await generateCombinedAnalysis({ symbol: chartSymbol, articles: articlePayload });
        setInsights({ marketInsights: result.analysis });
      } catch (error) {
        console.error("Error generating combined analysis:", error);
        toast({
          variant: "destructive",
          title: "Error Generating Combined Analysis",
          description: error instanceof Error ? error.message : "An unexpected error occurred.",
        });
      } finally {
        setIsGenerating(false);
      }
    }
  }, [chartSymbol, toast]);

  return (
    <>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <MarketInsightsCard
            insights={insights?.marketInsights}
            isLoading={isGenerating}
            onAnalyzeChart={handleChartImageAnalysis}
          />
          <MarketSandboxChart
            symbol={chartSymbol}
            onSymbolChange={setChartSymbol}
          />
        </div>
        <div className="xl:col-span-1">
          <NewsFeedCard
            selectedMarkets={selectedMarkets}
            onArticlesFetched={handleArticlesFetched}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <PortfolioCard />
        <MarketDataWidget />
      </div>
    </>
  );
}


export default function DashboardPage() {
  const [activeView, setActiveView] = React.useState('dashboard');
  
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar 
          activeView={activeView}
          onViewChange={setActiveView}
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
