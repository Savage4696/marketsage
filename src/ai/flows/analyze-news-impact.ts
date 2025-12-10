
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
  confidence: z.number().min(0).max(100).describe('A confidence score (0-100) in the analysis provided.'),
  riskLevel: z.enum(['low', 'moderate', 'high']).describe('The estimated risk level associated with the news volatility.'),
  trend: z.enum(['uptrend', 'downtrend', 'sideways', 'consolidation', 'volatile']).describe('The predicted market trend based on the news.'),
});

export async function analyzeNewsImpact(input: AnalyzeNewsImpactInput): Promise<AnalyzeNewsImpactOutput> {
  return analyzeNewsImpactFlow(input);
}

const analyzeNewsImpactPrompt = ai.definePrompt({
  name: 'analyzeNewsImpactPrompt',
  input: { schema: AnalyzeNewsImpactInputSchema },
  output: { schema: AnalyzeNewsImpactOutputSchema },
  prompt: `You are an expert financial analyst AI specializing in real-time news impact assessment for professional traders. Analyze the following news article for its immediate and near-term impact on the specified market categories.

  **Market Categories to Analyze:** {{#each marketCategories}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
  **Article Title:** {{{title}}}
  **Article Content/Summary:** {{{content}}}

  Based on this information, perform the following tasks and provide your response in the required JSON format. Your analysis must be precise and explain the "why."

  1.  **Impact Analysis:** Provide a sharp, insightful analysis explaining the mechanism by which this news could affect the markets. Go beyond the obvious. What are the first and second-order effects?
  2.  **Sentiment:** Quantify the market sentiment. Is it bullish (positive), bearish (negative), or neutral?
  3.  **Confidence Score:** Provide a confidence score (0-100) representing your certainty in the analysis, based on the clarity and impact of the news.
  4.  **Risk Level:** Classify the market volatility risk introduced by this news as 'low', 'moderate', or 'high'. Explain your reasoning (e.g., "High risk due to unexpected policy change from a central bank").
  5.  **Predicted Trend:** Based on the news, predict the most likely market trend. Choose from 'uptrend', 'downtrend', 'sideways', 'consolidation', or 'volatile'.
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
