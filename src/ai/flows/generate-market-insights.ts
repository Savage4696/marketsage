'use server';

/**
 * @fileOverview Generates market insights based on user-selected market categories.
 *
 * - generateMarketInsights - A function that generates market insights.
 * - GenerateMarketInsightsInput - The input type for the generateMarketInsights function.
 * - GenerateMarketInsightsOutput - The return type for the generateMarketInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateMarketInsightsInputSchema = z.object({
  marketCategories: z
    .array(z.string())
    .describe('An array of market categories selected by the user (e.g., crypto, forex, stocks).'),
});
export type GenerateMarketInsightsInput = z.infer<typeof GenerateMarketInsightsInputSchema>;

const GenerateMarketInsightsOutputSchema = z.object({
  marketInsights: z.string().describe('Predictive market trends and analysis for the selected categories.'),
});
export type GenerateMarketInsightsOutput = z.infer<typeof GenerateMarketInsightsOutputSchema>;

export async function generateMarketInsights(input: GenerateMarketInsightsInput): Promise<GenerateMarketInsightsOutput> {
  return generateMarketInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateMarketInsightsPrompt',
  input: {schema: GenerateMarketInsightsInputSchema},
  output: {schema: GenerateMarketInsightsOutputSchema},
  prompt: `You are an AI assistant that provides predictive market trends and analysis.

  Analyze the following market categories and provide insightful and actionable predictions:

  {% each marketCategories as category %}
  - {{category}}
  {% endeach %}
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
