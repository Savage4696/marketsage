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
Conduct an in-depth, rigorous market research analysis based on REAL-TIME LIVE WEB INTELLIGENCE.

GROUND TRUTH LIVE DATA:
---
${webContext}
---

Your response must be organized into:
1. Executive Thesis & Immediate Market Reaction (What is happening right now)
2. Key Catalysts & Cross-Asset Impacts (Equities, Forex, Yields, Crypto)
3. Contrarian Risks & Invalidation Triggers (What could go wrong)
4. Actionable Trade Setup / Tactical Allocation (Exact bias: Bullish/Bearish/Neutral with rationale)

CRITICAL FORMATTING INSTRUCTIONS:
- Do NOT use asterisks (*) anywhere. Do not use bold **stars** or italic *stars*.
- Do NOT use markdown hashtags (###). Use clean, plain text section titles.
- For list items, use clean bullet points (•) without asterisks.
- Cite sources cleanly using [Citation N] notation where relevant. Always be quantitative, objective, and institutional-grade.`;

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
        analysis: cleanResearchText(qwenText),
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
          analysis: cleanResearchText(geminiText),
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
        analysis: cleanResearchText(geminiText),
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
          analysis: cleanResearchText(qwenText),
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

/**
 * Removes distracting asterisks, hashes, and noisy markdown artifacts
 * to deliver clean, crisp institutional-grade financial intelligence.
 */
export function cleanResearchText(raw: string): string {
  if (!raw) return '';
  let text = raw;
  // Convert list item markers (* or -) to clean bullet symbol •
  text = text.replace(/^[ \t]*[\*\-]\s+/gm, '• ');
  // Remove bold/italic stars: ***text*** -> text, **text** -> text, *text* -> text
  text = text.replace(/\*\*\*([^*\n]+)\*\*\*/g, '$1');
  text = text.replace(/\*\*([^*\n]+)\*\*/g, '$1');
  text = text.replace(/\*([^*\n]+)\*/g, '$1');
  // Strip any remaining orphan asterisks
  text = text.replace(/\*/g, '');
  // Strip markdown hashtags from section headers (e.g. ### Header -> Header)
  text = text.replace(/^#{1,6}\s+/gm, '');
  // Clean backticks
  text = text.replace(/`{1,3}/g, '');
  // Clean redundant blank lines
  text = text.replace(/\n{3,}/g, '\n\n');
  return text.trim();
}
