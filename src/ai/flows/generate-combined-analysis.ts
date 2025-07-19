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
  prompt: `You are a sophisticated financial analyst AI. Your task is to provide a detailed market analysis for a specific symbol based on a set of recent news articles.

  **Market Symbol to Analyze:** {{{symbol}}}

  **Recent News Feed:**
  {{#each articles}}
  - **Title:** {{{title}}}
    **Summary:** {{{description}}}
  {{/each}}

  **Your Analysis Task:**
  1.  Carefully review all the provided news articles.
  2.  Assess the potential impact (positive, negative, or neutral) of each article on the specified market symbol ({{{symbol}}}).
  3.  Synthesize your findings into a single, coherent analysis.
  4.  Explain the reasoning behind your conclusions, referencing specific news items where relevant.
  5.  Provide a forward-looking perspective. What are the potential short-term and long-term implications for {{{symbol}}} based on this news?

  Your final output should be a professional-grade analysis, written in a clear and concise manner.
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
                    throw new Error('Failed to generate analysis after multiple attempts. The AI service may be temporarily unavailable.');
                }
                const delay = initialDelay * (2 ** (attempts - 1));
                console.warn(`Attempt ${attempts} failed for generateCombinedAnalysisFlow. Retrying in ${delay}ms...`, error);
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
        throw new Error('Failed to generate combined analysis after multiple retries.');
    }
);
