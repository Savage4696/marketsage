'use server';

/**
 * @fileOverview A flow to analyze a news article and determine its potential market impact.
 *
 * - analyzeNewsImpact - Analyzes a news article for market impact.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { AnalyzeNewsImpactInput, AnalyzeNewsImpactOutput } from '@/lib/types';

const AnalyzeNewsImpactInputSchema = z.object({
  title: z.string().describe('The title of the news article.'),
  content: z.string().describe('The content or summary of the news article. This can be a snippet.'),
  marketCategories: z.array(z.string()).describe('The market categories to focus the analysis on (e.g., crypto, stocks).'),
});

const AnalyzeNewsImpactOutputSchema = z.object({
  impactAnalysis: z.string().describe('A concise analysis of how the news might impact the specified markets.'),
  sentiment: z.enum(['positive', 'negative', 'neutral']).describe('The overall market sentiment derived from the news (positive, negative, or neutral).'),
});

export async function analyzeNewsImpact(input: AnalyzeNewsImpactInput): Promise<AnalyzeNewsImpactOutput> {
  return analyzeNewsImpactFlow(input);
}

const analyzeNewsImpactPrompt = ai.definePrompt({
  name: 'analyzeNewsImpactPrompt',
  input: { schema: AnalyzeNewsImpactInputSchema },
  output: { schema: AnalyzeNewsImpactOutputSchema },
  prompt: `You are an expert financial analyst AI. Analyze the following news article and provide insights on its potential impact on the specified market categories.

  Market Categories to Analyze: {{#each marketCategories}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
  Article Title: {{{title}}}
  Article Content/Summary: {{{content}}}

  Based on this information, perform the following tasks:
  1. Determine the overall sentiment (positive, negative, or neutral) regarding its impact on the specified financial markets.
  2. Provide a concise but insightful analysis explaining why and how this news could affect the markets. Focus on the most likely outcomes.
  `,
});

const analyzeNewsImpactFlow = ai.defineFlow(
  {
    name: 'analyzeNewsImpactFlow',
    inputSchema: AnalyzeNewsImpactInputSchema,
    outputSchema: AnalyzeNewsImpactOutputSchema,
  },
  async (input) => {
    const { output } = await analyzeNewsImpactPrompt(input);
    return output!;
  }
);
