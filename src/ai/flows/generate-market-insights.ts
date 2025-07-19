'use server';

/**
 * @fileOverview Generates market insights based on user-selected market categories.
 *
 * - generateMarketInsights - A function that generates market insights.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { GenerateMarketInsightsInput, GenerateMarketInsightsOutput } from '@/lib/types';

const GenerateMarketInsightsInputSchema = z.object({
  marketCategories: z
    .array(z.string())
    .describe('An array of market categories selected by the user (e.g., crypto, forex, stocks).'),
});

const GenerateMarketInsightsOutputSchema = z.object({
  marketInsights: z.string().describe('Predictive market trends and analysis for the selected categories.'),
});

export async function generateMarketInsights(input: GenerateMarketInsightsInput): Promise<GenerateMarketInsightsOutput> {
  return generateMarketInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateMarketInsightsPrompt',
  input: {schema: GenerateMarketInsightsInputSchema},
  output: {schema: GenerateMarketInsightsOutputSchema},
  prompt: `You are a world-class financial analyst AI, similar to one used by top-tier hedge funds. Your audience consists of experienced traders who require sophisticated, data-driven, and actionable insights.

  For the following market categories, provide a detailed and predictive analysis. Your response should be structured, concise, and avoid generic statements.

  Market Categories:
  {{#each marketCategories}}
  - {{this}}
  {{/each}}

  For each category, provide:
  1.  **Primary Thesis:** A clear, concise investment thesis. What is the most likely direction and why?
  2.  **Key Drivers:** Identify the top 2-3 macroeconomic or sector-specific factors driving your thesis.
  3.  **Potential Catalysts:** What specific upcoming events (e.g., economic data releases, policy changes, earnings reports) could validate or invalidate your thesis?
  4.  **Contrarian View:** Briefly state the primary risk or the most likely scenario where your analysis would be wrong.

  Your analysis must be sharp, professional, and directly useful for making informed trading decisions.
  `,
});

const generateMarketInsightsFlow = ai.defineFlow(
  {
    name: 'generateMarketInsightsFlow',
    inputSchema: GenerateMarketInsightsInputSchema,
    outputSchema: GenerateMarketInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
