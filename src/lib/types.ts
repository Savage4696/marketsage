export type NewsArticle = {
  id: number;
  title: string;
  source: string;
  time: string;
  imageUrl: string;
  dataAiHint?: string;
  description: string;
  url: string;
};

// Types for get-market-data.ts
export type MarketDataItem = {
  id: string;
  name: string;
  value: number;
  change: number;
};
export type GetMarketDataInput = {
  symbols: string[];
};
export type GetMarketDataOutput = {
  marketData: MarketDataItem[];
};

// Types for get-news-feed.ts
export type GenkitNewsArticle = {
  title: string;
  source: string;
  time: string;
  dataAiHint: string;
  description: string;
  url: string;
};
export type GetNewsFeedInput = {
  marketCategories: string[];
};
export type GetNewsFeedOutput = {
  articles: GenkitNewsArticle[];
};

// Types for generate-market-insights.ts
export type GenerateMarketInsightsInput = {
  marketCategories: string[];
};
export type GenerateMarketInsightsOutput = {
  marketInsights: string;
};

// Types for realtime-market-analysis.ts
export type TrendPrediction = 'uptrend' | 'downtrend' | 'sideways';
export type RealtimeMarketAnalysisInput = {
  newsSummary: string;
  marketCategories: string;
};
export type RealtimeMarketAnalysisOutput = {
  trendPrediction: TrendPrediction;
  analysisSummary: string;
  riskAssessment: string;
};

// Types for analyze-news-impact.ts
export type AnalyzeNewsImpactInput = {
  title: string;
  content: string;
  marketCategories: string[];
};
export type AnalyzeNewsImpactOutput = {
  impactAnalysis: string;
  sentiment: 'positive' | 'negative' | 'neutral';
};
