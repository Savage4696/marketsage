
'use server';
/**
 * @fileOverview A flow to generate a combined market analysis based on a stock symbol and recent news.
 *
 * - generateCombinedAnalysis - Generates a detailed analysis.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { GenerateCombinedAnalysisInput, GenerateCombinedAnalysisOutput } from '@/lib/types';

const NewsArticleInputSchema = z.object({
  title: z.string().describe('The headline of the news article.'),
  description: z.string().describe('A snippet or description of the article.'),
});

const GenerateCombinedAnalysisInputSchema = z.object({
  symbol: z.string().describe('The stock or asset symbol to analyze (e.g., "NASDAQ:AAPL").'),
  articles: z.array(NewsArticleInputSchema).describe('A list of recent news articles to consider.'),
});

const GenerateCombinedAnalysisOutputSchema = z.object({
  analysis: z.string().describe('A detailed analysis combining the market symbol data and news articles, providing insights and potential impact.'),
});

export async function generateCombinedAnalysis(input: GenerateCombinedAnalysisInput): Promise<GenerateCombinedAnalysisOutput> {
  return generateCombinedAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCombinedAnalysisPrompt',
  input: { schema: GenerateCombinedAnalysisInputSchema },
  output: { schema: GenerateCombinedAnalysisOutputSchema },
  prompt: `You are a sophisticated financial analyst AI, acting as a direct assistant to an experienced trader. Your task is to provide a detailed, synthesized market analysis for a specific symbol by integrating a feed of recent news.

  **Market Symbol to Analyze:** {{{symbol}}}

  **Recent News Feed:**
  {{#each articles}}
  - **Title:** {{{title}}}
    **Summary:** {{{description}}}
  {{/each}}

  **Your Analysis Task:**
  1.  **Synthesize, Don't Summarize:** Review all news articles and identify the dominant narrative or competing narratives. Do not just list what each article says.
  2.  **Assess Net Impact:** Evaluate the net impact (bullish, bearish, or neutral) of the combined news flow on the specified market symbol ({{{symbol}}}).
  3.  **Connect to Market Mechanics:** Explain the reasoning behind your conclusions, referencing specific news items and connecting them to market fundamentals, technical levels, or investor sentiment.
  4.  **Provide a Forward-Looking Outlook:** Based on this synthesis, what are the most probable short-term (1-5 days) and medium-term (1-4 weeks) implications for {{{symbol}}}? Identify key price levels or events to watch.
  5.  **Identify Key Risks:** What is the primary risk to your synthesized view?

  Your final output must be a professional-grade analysis that is immediately useful for tactical trading decisions.
  `,
});

const generateCombinedAnalysisFlow = ai.defineFlow(
    {
        name: 'generateCombinedAnalysisFlow',
        inputSchema: GenerateCombinedAnalysisInputSchema,
        outputSchema: GenerateCombinedAnalysisOutputSchema,
    },
    async (input) => {
        let attempts = 0;
        const maxAttempts = 3;
        const initialDelay = 1000;

        while (attempts < maxAttempts) {
            try {
                const { output } = await prompt(input);
                if (!output) {
                    throw new Error('AI failed to return an analysis.');
                }
                return output;
            } catch (error) {
                attempts++;
                if (attempts >= maxAttempts) {
                    console.error(`Final attempt failed for generateCombinedAnalysisFlow. Error:`, error);
                    return { analysis: "The AI analysis service is currently unavailable after multiple attempts. Please try again later." };
                }
                const delay = initialDelay * (2 ** (attempts - 1));
                console.warn(`Attempt ${attempts} failed for generateCombinedAnalysisFlow. Retrying in ${delay}ms...`, error);
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
        // This should not be reachable due to the return in the catch block, but is here for type safety.
        return { analysis: "Failed to generate a combined analysis due to an unexpected error." };
    }
);
