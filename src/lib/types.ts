
export type NewsArticle = {
  id: number;
  title: string;
  source: string;
  time: string;
  description: string;
  url: string;
  dataAiHint?: string;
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
export type InsightDetail = {
  category: string;
  thesis: string;
  drivers: string;
  catalysts: string;
  contrarianView: string;
};

export type GenerateMarketInsightsInput = {
  marketCategories: string[];
};
export type GenerateMarketInsightsOutput = {
  insights: InsightDetail[];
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
  confidence: number;
  riskLevel: 'low' | 'moderate' | 'high';
  trend: 'uptrend' | 'downtrend' | 'sideways' | 'consolidation' | 'volatile';
};

// Types for generate-combined-analysis.ts
export type GenerateCombinedAnalysisInput = {
    symbol: string;
    articles: {
        title: string;
        description: string;
    }[];
};
export type GenerateCombinedAnalysisOutput = {
    analysis: string;
};

// Types for generate-trade-recommendation.ts
export type GenerateTradeRecommendationInput = {
  symbol: string;
  riskPercent: number;
  timeframe: string;
};
export type TradeRecommendation = {
  signal: 'BUY' | 'SELL' | 'HOLD' | 'ERROR';
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  confidence: number;
  rationale: string;
};

// Types for analyze-chart-image.ts
export type AnalyzeChartImageInput = {
  imageDataUri: string;
  prompt?: string;
};
export type AnalyzeChartImageOutput = {
  analysis: string;
};

// Types for coinmarketcap-service.ts
export type CryptoListing = {
  name: string;
  symbol: string;
  price: number;
  percent_change_24h: number;
};
