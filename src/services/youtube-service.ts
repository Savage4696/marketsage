
'use server';

import { google } from 'googleapis';
import type { LearningVideo } from '@/lib/types';

const youtube = google.youtube('v3');

export async function searchYouTubeVideos(query: string, maxResults: number = 10): Promise<LearningVideo[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    console.warn('YouTube API key is not configured. Please add YOUTUBE_API_KEY to your .env file. Returning mock data.');
    return getMockYouTubeData(query);
  }

  try {
    const response = await youtube.search.list({
      key: apiKey,
      part: ['snippet'],
      q: query,
      type: ['video'],
      maxResults: maxResults,
      videoEmbeddable: 'true',
    });

    if (!response.data.items) {
      return [];
    }

    return response.data.items.map(item => ({
      id: item.id?.videoId || '',
      title: item.snippet?.title || 'No Title',
      description: item.snippet?.description || 'No Description',
      thumbnailUrl: item.snippet?.thumbnails?.high?.url || 'https://placehold.co/480x360',
    }));
  } catch (error) {
    console.error('Error fetching from YouTube API:', error);
    // For now, we'll return mock data on error to prevent crashes during development
    // In production, you might want to throw an error or return an empty array.
    console.warn('Returning mock YouTube data due to API error.');
    return getMockYouTubeData(query);
  }
}

// Mock data for development when API key is not available or an error occurs.
function getMockYouTubeData(query: string): LearningVideo[] {
    console.log(`Returning mock YouTube data for query: "${query}"`);
    return [
        {
            id: 'e63O3i_gC-M',
            title: 'Mock Video 1: Mastering Trading Psychology',
            description: 'This is a mock description for a video about trading psychology. Learn to control your emotions.',
            thumbnailUrl: 'https://i.ytimg.com/vi/e63O3i_gC-M/hqdefault.jpg'
        },
        {
            id: 'L7G09qK_9vM',
            title: 'Mock Video 2: Top 5 Technical Analysis Patterns',
            description: 'A mock overview of the most powerful technical analysis patterns for traders.',
            thumbnailUrl: 'https://i.ytimg.com/vi/L7G09qK_9vM/hqdefault.jpg'
        },
        {
            id: 's4p4i_0G-s8',
            title: 'Mock Video 3: Risk Management Strategies',
            description: 'Learn how to manage risk effectively in your trades with these mock strategies.',
            thumbnailUrl: 'https://i.ytimg.com/vi/s4p4i_0G-s8/hqdefault.jpg'
        },
    ];
}
