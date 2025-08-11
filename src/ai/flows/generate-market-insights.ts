
'use server';

/**
 * @fileOverview Generates market insights based on user-selected market categories.
 *
 * - generateMarketInsights - A function that generates market insights.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { GenerateMarketInsightsInput, GenerateMarketInsightsOutput } from '@/lib/types';
import { getLatestCryptoListings } from '@/services/coinmarketcap-service';
import type { CryptoListing } from '@/services/coinmarketcap-service';

const CryptoListingSchema = z.object({
  name: z.string(),
  symbol: z.string(),
  price: z.number(),
  percent_change_24h: z.number(),
});

const getCryptoDataTool = ai.defineTool(
    {
        name: 'getCryptoData',
        description: 'Get the latest market data for top cryptocurrencies, including price and 24-hour change.',
        inputSchema: z.object({
          limit: z.number().default(10).describe('The number of cryptocurrencies to fetch.')
        }),
        outputSchema: z.array(CryptoListingSchema),
    },
    async ({ limit }) => {
        return await getLatestCryptoListings(limit);
    }
);


const GenerateMarketInsightsInputSchema = z.object({
  marketCategories: z
    .array(z.string())
    .describe('An array of market categories selected by the user (e.g., crypto, forex, stocks).'),
});

const InsightDetailSchema = z.object({
    category: z.string().describe("The market category this insight pertains to (e.g., 'Stocks', 'Cryptocurrency')."),
    thesis: z.string().describe('A clear, concise investment thesis. What is the most likely direction and why?'),
    drivers: z.string().describe('Identify the top 2-3 macroeconomic or sector-specific factors driving the thesis.'),
    catalysts: z.string().describe('Specific upcoming events (e.g., economic data releases, policy changes) that could validate or invalidate the thesis.'),
    contrarianView: z.string().describe('The primary risk or the most likely scenario where the analysis would be wrong.'),
});

const GenerateMarketInsightsOutputSchema = z.object({
  insights: z.array(InsightDetailSchema).describe('An array of detailed insight objects, one for each requested market category.'),
});

export async function generateMarketInsights(input: GenerateMarketInsightsInput): Promise<GenerateMarketInsightsOutput> {
  return generateMarketInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateMarketInsightsPrompt',
  tools: [getCryptoDataTool],
  input: {schema: GenerateMarketInsightsInputSchema},
  output: {schema: GenerateMarketInsightsOutputSchema},
  prompt: `You are a world-class financial analyst AI, similar to one used by top-tier hedge funds. Your audience consists of experienced traders who require sophisticated, data-driven, and actionable insights.

  For each of the following market categories, provide a detailed and predictive analysis. Your response must be in the form of a JSON object containing an array of insights.

  **CRITICAL:** If one of the categories is 'crypto', you MUST call the \`getCryptoDataTool\` to get the latest cryptocurrency data to inform your analysis. Use this live data to make your insights timely and relevant.

  Market Categories:
  {{#each marketCategories}}
  - {{this}}
  {{/each}}

  For each category, construct a JSON object with the following fields:
  1.  **category**: The name of the market category you are analyzing.
  2.  **thesis**: A clear, concise investment thesis. What is the most likely direction and why?
  3.  **drivers**: Identify the top 2-3 macroeconomic or sector-specific factors driving your thesis.
  4.  **catalysts**: What specific upcoming events (e.g., economic data releases, policy changes, earnings reports) could validate or invalidate your thesis?
  5.  **contrarianView**: Briefly state the primary risk or the most likely scenario where your analysis would be wrong.

  Your analysis must be sharp, professional, and directly useful for making informed trading decisions. Return the full array of insight objects in the 'insights' field.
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
    if (!output) {
        throw new Error('The AI failed to generate market insights.');
    }
    return output;
  }
);
