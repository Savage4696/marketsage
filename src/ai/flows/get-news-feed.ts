'use server';
/**
 * @fileOverview A flow to fetch recent news articles relevant to market categories using NewsAPI.
 *
 * - getNewsFeed - A function that fetches news articles.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { formatDistanceToNow } from 'date-fns';
import { fetchNewsFromAPI } from '@/services/news-service';
import type { GetNewsFeedInput, GetNewsFeedOutput, GenkitNewsArticle } from '@/lib/types';


// Zod schemas for validation, consistent with lib/types.
const GetNewsFeedInputSchema = z.object({
  marketCategories: z
    .array(z.string())
    .describe('An array of market categories to find news for (e.g., crypto, forex, stocks).'),
});

const NewsArticleSchema = z.object({
    title: z.string().describe('The headline of the news article.'),
    source: z.string().describe('The source of the news article (e.g., Reuters, Bloomberg).'),
    time: z.string().describe('A relative time string for when the article was published, like "2h ago" or "Recent".'),
    dataAiHint: z.string().describe('One or two keywords for a relevant image, e.g., "stock market" or "crypto currency".'),
    description: z.string().describe('A snippet or description of the article.'),
    url: z.string().url().describe('The URL to the full news article.'),
});

const GetNewsFeedOutputSchema = z.object({
  articles: z.array(NewsArticleSchema).describe("An array of up to 5 news articles."),
});


export async function getNewsFeed(input: GetNewsFeedInput): Promise<GetNewsFeedOutput> {
    return getNewsFeedFlow(input);
}

// Define a prompt to get image hints for a batch of article titles.
const ArticleImageHintSchema = z.object({
    title: z.string(),
    dataAiHint: z.string().describe('One or two keywords for a relevant image for the article title.'),
});

const generateImageHintsPrompt = ai.definePrompt({
    name: 'generateImageHintsPrompt',
    input: { schema: z.object({ titles: z.array(z.string()) }) },
    output: { schema: z.object({ articles: z.array(ArticleImageHintSchema) }) },
    prompt: `For each of the following article titles, provide a one or two-word hint that can be used to search for a relevant image on a stock photo website.

    TITLES:
    {{#each titles}}
    - {{{this}}}
    {{/each}}
    `,
});

const getNewsFeedFlow = ai.defineFlow(
    {
        name: 'getNewsFeedFlow',
        inputSchema: GetNewsFeedInputSchema,
        outputSchema: GetNewsFeedOutputSchema,
    },
    async ({ marketCategories }) => {
        // 1. Fetch news from NewsAPI service
        const rawArticles = await fetchNewsFromAPI({ categories: marketCategories });

        if (!rawArticles || rawArticles.length === 0) {
            return { articles: [] };
        }

        // 2. Use Gemini to generate image hints for all articles in a single call.
        const titles = rawArticles.map(a => a.title);
        const { output } = await generateImageHintsPrompt({ titles });
        const hintsMap = new Map(output?.articles.map(a => [a.title, a.dataAiHint]));
        
        // 3. Format the articles and combine with hints
        const articles: GenkitNewsArticle[] = rawArticles.map(article => ({
            title: article.title,
            source: article.source.name || 'Unknown Source',
            time: formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true }),
            dataAiHint: hintsMap.get(article.title) || marketCategories[0] || 'business', // fallback hint
            description: article.description || 'No description available.',
            url: article.url,
        }));
        
        return { articles };
    }
);
