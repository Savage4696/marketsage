
import { config } from 'dotenv';
config();

import '@/ai/flows/generate-market-insights.ts';
import '@/ai/flows/get-market-data.ts';
import '@/ai/flows/get-news-feed.ts';
import '@/ai/flows/analyze-news-impact.ts';
import '@/ai/flows/generate-combined-analysis.ts';
import '@/ai/flows/generate-trade-recommendation.ts';
import '@/ai/flows/analyze-chart-image.ts';
import '@/ai/flows/generate-financial-report.ts';
import '@/ai/flows/get-learning-videos.ts';
import '@/ai/flows/support-agent-flow.ts';
import '@/services/coinmarketcap-service.ts';
import '@/services/alphavantage-service.ts';
import '@/services/fxapi-service.ts';
import '@/services/youtube-service.ts';
import '@/services/market-data-service.ts';
import '@/services/finnhub-service.ts';
import '@/services/polygon-service.ts';
