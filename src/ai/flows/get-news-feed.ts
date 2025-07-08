'use server';
/**
 * @fileOverview A flow to fetch recent news articles relevant to market categories.
 *
 * - getNewsFeed - A function that fetches news articles using an AI model.
 * - GetNewsFeedInput - The input type for the getNewsFeed function.
 * - GetNewsFeedOutput - The return type for the getNewsFeed function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GetNewsFeedInputSchema = z.object({
  marketCategories: z
    .array(z.string())
    .describe('An array of market categories to find news for (e.g., crypto, forex, stocks).'),
});
export type GetNewsFeedInput = z.infer<typeof GetNewsFeedInputSchema>;

const NewsArticleSchema = z.object({
    title: z.string().describe('The headline of the news article.'),
    source: z.string().describe('The source of the news article (e.g., Reuters, Bloomberg).'),
    time: z.string().describe('A relative time string for when the article was published, like "2h ago" or "Recent".'),
    dataAiHint: z.string().describe('One or two keywords for a relevant image, e.g., "stock market" or "crypto currency".'),
});

const GetNewsFeedOutputSchema = z.object({
  articles: z.array(NewsArticleSchema).describe("An array of 5 news articles."),
});
export type GetNewsFeedOutput = z.infer<typeof GetNewsFeedOutputSchema>;


export async function getNewsFeed(input: GetNewsFeedInput): Promise<GetNewsFeedOutput> {
    return getNewsFeedFlow(input);
}

const prompt = ai.definePrompt({
    name: 'getNewsFeedPrompt',
    input: { schema: GetNewsFeedInputSchema },
    output: { schema: GetNewsFeedOutputSchema },
    prompt: `You are a financial news aggregator. Your task is to find 5 recent and impactful news articles that could affect market performance. The articles should be relevant to the following market categories:

{{#each marketCategories}}
- {{this}}
{{/each}}

The news can be political, economic, or technological. For each article, provide a catchy title, the original source (like 'Reuters' or 'Bloomberg'), a relative timestamp (e.g., '3h ago'), and a one or two-word hint for generating a relevant image.
`,
});

const getNewsFeedFlow = ai.defineFlow(
    {
        name: 'getNewsFeedFlow',
        inputSchema: GetNewsFeedInputSchema,
        outputSchema: GetNewsFeedOutputSchema,
    },
    async (input) => {
        const { output } = await prompt(input);
        return output!;
    }
);
