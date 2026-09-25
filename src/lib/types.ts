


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

// Types for alphavantage-service.ts
export type CompanyOverview = {
    Symbol: string;
    AssetType: string;
    Name: string;
    Description: string;
    CIK: string;
    Exchange: string;
    Currency: string;
    Country: string;
    Sector: string;
    Industry: string;
    Address: string;
    FiscalYearEnd: string;
    LatestQuarter: string;
    MarketCapitalization: string;
    EBITDA: string;
    PERatio: string;
    PEGRatio: string;
    BookValue: string;
    DividendPerShare: string;
    DividendYield: string;
    EPS: string;
    RevenuePerShareTTM: string;
    ProfitMargin: string;
    OperatingMarginTTM: string;
    ReturnOnAssetsTTM: string;
    ReturnOnEquityTTM: string;
    RevenueTTM: string;
    GrossProfitTTM: string;
    DilutedEPSTTM: string;
    QuarterlyEarningsGrowthYOY: string;
    QuarterlyRevenueGrowthYOY: string;
    AnalystTargetPrice: string;
    TrailingPE: string;
    ForwardPE: string;
    PriceToSalesRatioTTM: string;
    PriceToBookRatio: string;
    EVToRevenue: string;
    EVToEBITDA: string;
    Beta: string;
    '52WeekHigh': string;
    '52WeekLow': string;
    '50DayMovingAverage': string;
    '200DayMovingAverage': string;
    SharesOutstanding: string;
    DividendDate: string;
    ExDividendDate: string;
};

export type Earnings = {
    symbol: string;
    annualEarnings: { fiscalDateEnding: string; reportedEPS: string; }[];
    quarterlyEarnings: {
        fiscalDateEnding: string;
        reportedDate: string;
        reportedEPS: string;
        estimatedEPS: string;
        surprise: string;
        surprisePercentage: string;
    }[];
};

export type IncomeStatement = {
    symbol: string;
    annualReports: any[];
    quarterlyReports: any[];
};

export type EconomicData = {
    name: string;
    interval: string;
    unit: string;
    data: { date: string; value: string; }[];
};


// Types for generate-financial-report.ts
export type GenerateFinancialReportInput = {
  symbol: string;
};
export type GenerateFinancialReportOutput = {
  report: string;
};

// Types for get-learning-videos.ts
export type LearningVideo = {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  reasoning?: string; // Optional reasoning from the AI
};

export type GetLearningVideosInput = {
  topic: string;
};

export type GetLearningVideosOutput = {
  videos: LearningVideo[];
};

// Types for support-agent-flow.ts
export type SupportAgentInput = {
    query: string;
    history: { role: 'user' | 'model'; content: string }[];
};
export type SupportAgentOutput = {
    response: string;
};

// SaaS & Bloomberg Terminal SaaS Extensions
export type SaaSPlanTier = 'starter' | 'pro_trader' | 'terminal_enterprise';

export type BacktestInput = {
  portfolioValue: number;
  allocations: { symbol: string; weightPct: number }[];
  stressScenario: '2008_CRASH' | 'FED_RATE_HIKE' | 'TECH_CORRECTION' | 'STAGFLATION';
};

export type BacktestOutput = {
  simulatedPortfolioValue: number;
  valueAtRisk95: number;
  sharpeRatio: number;
  maxDrawdownPct: number;
  aiHedgingStrategy: string;
};

export type WatchlistItem = {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  alertPriceUpper?: number;
  alertPriceLower?: number;
  isAlertActive?: boolean;
};

export type OrderBookLevel = {
  price: number;
  size: number;
  total: number;
};

export type Level2DepthData = {
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
  spread: number;
  bidAskRatio: number;
};

// Genkit Macro AI Copilot Types
export type MacroScenarioInput = {
  scenarioName: string;
  portfolioTickers: string[];
};

export type MacroImpactDetail = {
  ticker: string;
  projectedReturnPct: number;
  riskFactor: string;
  sensitivityTier: 'HIGH' | 'MEDIUM' | 'LOW';
  hedgingAction: string;
};

export type MacroScenarioOutput = {
  scenarioTitle: string;
  macroSummary: string;
  projectedPortfolioImpactPct: number;
  assetImpacts: MacroImpactDetail[];
  institutionalRecommendation: string;
};
