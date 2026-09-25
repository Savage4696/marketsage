
'use server';
/**
 * @fileOverview A flow to search YouTube and curate learning videos for traders.
 *
 * - getLearningVideos - Fetches and curates trading-related videos.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { searchYouTubeVideos } from '@/services/youtube-service';
import type { GetLearningVideosInput, GetLearningVideosOutput, LearningVideo } from '@/lib/types';

// Define the schema for a single video from the YouTube service
const YouTubeVideoSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  thumbnailUrl: z.string().url(),
});

// Define the output schema for the main flow, now including the reasoning
const GetLearningVideosOutputSchema = z.object({
  videos: z.array(
    YouTubeVideoSchema.extend({
      reasoning: z.string().describe('A brief explanation of why this video was chosen.'),
    })
  ).describe('A curated list of the top 3 videos for the given topic.'),
});

// Tool to get videos from YouTube
const getYouTubeVideosTool = ai.defineTool(
  {
    name: 'getYouTubeVideosTool',
    description: 'Searches YouTube for videos based on a query.',
    inputSchema: z.object({
      query: z.string().describe('The search query for YouTube.'),
    }),
    outputSchema: z.array(YouTubeVideoSchema),
  },
  async ({ query }) => {
    // The searchYouTubeVideos service now returns the correct format
    return searchYouTubeVideos(query);
  }
);

// Define the input schema for the main flow
const GetLearningVideosInputSchema = z.object({
  topic: z.string().describe('The educational topic for traders (e.g., "Trading Psychology", "Technical Analysis").'),
});

// The prompt to instruct the AI on how to curate the videos
const videoCurationPrompt = ai.definePrompt({
  name: 'videoCurationPrompt',
  tools: [getYouTubeVideosTool],
  input: { schema: GetLearningVideosInputSchema },
  output: { schema: GetLearningVideosOutputSchema },
  prompt: `
    You are an expert trading coach. Your task is to find and recommend the best educational YouTube videos for a trader on a specific topic.

    **Topic:** {{{topic}}}

    **Execution Plan:**
    1.  Call the \`getYouTubeVideosTool\` with a search query that combines the topic with terms like "for traders," "guide," "strategies," or "masterclass" to get high-quality results.
    2.  From the list of videos returned, carefully analyze their titles and descriptions.
    3.  Select the **top 3 videos** that seem most insightful, well-structured, and suitable for a serious trader. Avoid videos that seem like "get rich quick" schemes or are overly promotional. Prioritize content from reputable sources.
    4.  For each of the 3 videos you select, provide a brief 'reasoning' explaining why it's a good choice.
    5.  Return the final list of 3 videos in the required JSON format.
  `,
});

// The main flow function
const getLearningVideosFlow = ai.defineFlow(
  {
    name: 'getLearningVideosFlow',
    inputSchema: GetLearningVideosInputSchema,
    outputSchema: GetLearningVideosOutputSchema,
  },
  async (input) => {
    const { output } = await videoCurationPrompt(input);
    if (!output) {
      throw new Error('The AI failed to curate learning videos.');
    }
    return output;
  }
);

export async function getLearningVideos(input: GetLearningVideosInput): Promise<GetLearningVideosOutput> {
  try {
    return await getLearningVideosFlow(input);
  } catch (error) {
    console.warn('Genkit learning videos flow failed, fetching directly from YouTube service:', error);
    const videos = await searchYouTubeVideos(input.topic);
    return {
      videos: videos.map((v) => ({
        ...v,
        reasoning: v.reasoning || `Curated for trading strategies matching "${input.topic}".`,
      })),
    };
  }
}
