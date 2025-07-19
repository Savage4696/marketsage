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
import { generateMarketInsights } from '@/ai/flows/generate-market-insights';
import { generateCombinedAnalysis } from '@/ai/flows/generate-combined-analysis';
import type { GenerateMarketInsightsOutput, NewsArticle } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";

export default function DashboardPage() {
  const [selectedMarkets, setSelectedMarkets] = React.useState<string[]>(['stocks']);
  const [insights, setInsights] = React.useState<GenerateMarketInsightsOutput | null>(null);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [chartSymbol, setChartSymbol] = React.useState('NASDAQ:AAPL');
  const [fetchedArticles, setFetchedArticles] = React.useState<NewsArticle[]>([]);
  const [isAnalyzing, setIsAnalyzing] = React.useState(false);
  const [combinedAnalysis, setCombinedAnalysis] = React.useState<string | null>(null);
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

  const handleGenerateCombinedAnalysis = React.useCallback(async () => {
    if (!chartSymbol) {
        toast({ variant: "destructive", title: "No Symbol", description: "No market symbol is selected in the chart." });
        return;
    }
    if (fetchedArticles.length === 0) {
        toast({ variant: "destructive", title: "No News", description: "There are no news articles in the feed to analyze." });
        return;
    }

    setIsAnalyzing(true);
    setCombinedAnalysis(null);
    try {
        const articlesForAnalysis = fetchedArticles.map(a => ({ title: a.title, description: a.description }));
        const result = await generateCombinedAnalysis({ symbol: chartSymbol, articles: articlesForAnalysis });
        setCombinedAnalysis(result.analysis);
    } catch (error) {
        console.error("Error generating combined analysis:", error);
        const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred during the combined analysis.";
        toast({
            variant: "destructive",
            title: "Analysis Failed",
            description: errorMessage,
        });
        setCombinedAnalysis(errorMessage);
    } finally {
        setIsAnalyzing(false);
    }
  }, [chartSymbol, fetchedArticles, toast]);

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar
          selectedMarkets={selectedMarkets}
          onSelectionChange={setSelectedMarkets}
          onGenerate={handleGenerateInsights}
          isGenerating={isGenerating}
        />
        <SidebarInset className="flex-1">
          <DashboardHeader />
          <main className="p-4 sm:p-6 lg:p-8 space-y-6">
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2 space-y-6">
                <MarketInsightsCard insights={insights?.marketInsights} isLoading={isGenerating} />
                <MarketSandboxChart
                  symbol={chartSymbol}
                  onSymbolChange={setChartSymbol}
                  onAnalyze={handleGenerateCombinedAnalysis}
                  isAnalyzing={isAnalyzing}
                  analysis={combinedAnalysis}
                  hasNews={fetchedArticles.length > 0}
                />
              </div>
              <div className="xl:col-span-1">
                <NewsFeedCard
                  selectedMarkets={selectedMarkets}
                  onArticlesFetched={setFetchedArticles}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <PortfolioCard />
              <MarketDataWidget />
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
