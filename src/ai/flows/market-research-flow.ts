'use server';

import { searchLiveMarketWeb, SearchResult } from '@/services/web-search-service';
import { chatWithOpenRouter } from '@/services/openrouter-service';
import { ai } from '@/ai/genkit';

export interface MarketResearchInput {
  query: string;
  preferredModel?: 'qwen' | 'gemini';
  maxSources?: number;
}

export interface MarketResearchOutput {
  query: string;
  analysis: string;
  sources: SearchResult[];
  modelUsed: string;
  provider: string;
  fallbackTriggered: boolean;
  searchEngine: string;
  timestamp: string;
}

/**
 * Executes Search-Augmented Generation (RAG) market research.
 * Grounded with real-time web search (Exa / DuckDuckGo / Finnhub)
 * Bi-directional fallback: Qwen 3.8 <-> Gemini 2.5 Flash.
 */
export async function executeMarketResearch(
  input: MarketResearchInput
): Promise<MarketResearchOutput> {
  const query = input.query?.trim() || 'Global Financial Market Outlook';
  const preferredModel = input.preferredModel || 'qwen';
  const maxSources = input.maxSources || 5;

  // 1. Fetch live real-time web intelligence
  const sources = await searchLiveMarketWeb(query, maxSources);
  const searchEngineUsed = sources[0]?.source || 'Live Financial Web';

  const webContext = sources
    .map(
      (s, idx) =>
        `[Citation ${idx + 1}] (${s.source} - ${s.url})\nHeadline/Context: ${s.title}\nKey Excerpt: ${s.snippet}`
    )
    .join('\n\n');

  const systemInstructions = `You are MarketSage Chief Macro Strategist & Quantitative Research Lead.
Conduct an in-depth, institutional-grade market research analysis based on REAL-TIME LIVE WEB INTELLIGENCE.

GROUND TRUTH LIVE DATA:
---
${webContext}
---

FORMATTING RULES:
- Do NOT use decorative markdown asterisks (*, **, ***) in headings or body text. Keep text clean and crisp.
- You MUST present all quantitative numbers, asset metrics, and price changes in structured markdown tables.
- You MUST present actionable trade suggestions (with Entry Prices, Stop Losses, Targets, and Risk/Reward) in a structured markdown table.
- Use clean bullet points (•) for lists.
- Cite sources using [Citation N] notation where relevant.

ORGANIZE YOUR REPORT INTO THE FOLLOWING 4 STRUCTURED SECTIONS:

1. EXECUTIVE SUMMARY & WHAT CHANGED
Provide a clear, objective overview of current market drivers, price action, and news developments. Explain what changed and why it matters.

2. QUANTITATIVE METRICS & KEY CHANGES
Present a markdown table summarizing key numbers and expected changes:
| Metric / Asset | Current Price / Level | Key Change / Delta | Trend Bias | Market Implication |
Include relevant assets (e.g. Stock price, 10Y Yield, Forward P/E, Crypto, Oil, VIX) with exact numbers and percentage changes. Set Trend Bias to Bullish, Bearish, or Neutral.

3. ACTIONABLE TRADE SUGGESTIONS & TACTICAL SETUPS
Present a markdown table with actionable trading suggestions:
| Asset / Ticker | Strategy | Suggested Entry Price | Stop Loss Level | Target Exit (TP) | Risk/Reward | Time Horizon |
Provide realistic price levels, risk percentages, and targets based on technical support/resistance and catalysts.

4. CATALYSTS & CONTRARIAN RISKS
Detail key upcoming catalysts (dates, events, earnings) and invalidation triggers that would break the thesis.`;

  // Qwen Caller (OpenRouter)
  const callQwen = async (): Promise<string> => {
    return await chatWithOpenRouter([
      { role: 'system', content: systemInstructions },
      { role: 'user', content: `Perform market research for: "${query}"` },
    ]);
  };

  // Gemini Caller (Google AI via Genkit)
  const callGemini = async (): Promise<string> => {
    const response = await ai.generate({
      prompt: `${systemInstructions}\n\nUSER RESEARCH QUERY: "${query}"`,
    });
    if (!response.text) {
      throw new Error('Gemini returned empty completion');
    }
    return response.text;
  };

  const timestamp = new Date().toISOString();

  // Bi-directional Failover Execution
  if (preferredModel === 'qwen') {
    try {
      const qwenText = await callQwen();
      return {
        query,
        analysis: qwenText,
        sources,
        modelUsed: 'qwen/qwen3.8-flash',
        provider: 'OpenRouter (Alibaba Qwen 3.8)',
        fallbackTriggered: false,
        searchEngine: searchEngineUsed,
        timestamp,
      };
    } catch (qwenError) {
      console.warn('Primary model (Qwen 3.8) failed, initiating failover to Gemini 2.5 Flash:', qwenError);
      try {
        const geminiText = await callGemini();
        return {
          query,
          analysis: geminiText,
          sources,
          modelUsed: 'googleai/gemini-2.5-flash',
          provider: 'Google GenAI (Gemini 2.5 Flash - Failover Active)',
          fallbackTriggered: true,
          searchEngine: searchEngineUsed,
          timestamp,
        };
      } catch (geminiError) {
        console.error('Both Qwen and Gemini failed during market research:', geminiError);
        throw new Error('Multi-model market research failed across all providers.');
      }
    }
  } else {
    // Preferred: Gemini
    try {
      const geminiText = await callGemini();
      return {
        query,
        analysis: geminiText,
        sources,
        modelUsed: 'googleai/gemini-2.5-flash',
        provider: 'Google GenAI (Gemini 2.5 Flash)',
        fallbackTriggered: false,
        searchEngine: searchEngineUsed,
        timestamp,
      };
    } catch (geminiError) {
      console.warn('Primary model (Gemini 2.5) failed, initiating failover to Qwen 3.8:', geminiError);
      try {
        const qwenText = await callQwen();
        return {
          query,
          analysis: qwenText,
          sources,
          modelUsed: 'qwen/qwen3.8-flash',
          provider: 'OpenRouter (Alibaba Qwen 3.8 - Failover Active)',
          fallbackTriggered: true,
          searchEngine: searchEngineUsed,
          timestamp,
        };
      } catch (qwenError) {
        console.error('Both Gemini and Qwen failed during market research:', qwenError);
        throw new Error('Multi-model market research failed across all providers.');
      }
    }
  }
}
