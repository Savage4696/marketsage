
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { getLearningVideos } from '@/ai/flows/get-learning-videos';
import type { LearningVideo } from '@/lib/types';
import { GraduationCap, PlayCircle, Lightbulb, Search } from 'lucide-react';
import Image from 'next/image';
import { Input } from '@/components/ui/input';

const learningTopics = [
  {
    title: 'Trading Psychology',
    description: 'Master the mental game of trading. Control fear, greed, and other emotions that impact your decisions.',
    query: 'Trading Psychology for beginners',
  },
  {
    title: 'Technical Analysis',
    description: 'Learn to read charts, identify patterns, and use indicators to predict market movements.',
    query: 'Technical Analysis masterclass',
  },
  {
    title: 'Risk Management',
    description: 'Protect your capital with proven strategies for position sizing, stop-losses, and portfolio diversification.',
    query: 'Risk Management in trading',
  },
  {
    title: 'Fundamental Analysis',
    description: 'Understand how to evaluate assets based on their intrinsic value, economic data, and industry trends.',
    query: 'Fundamental Analysis for stock trading',
  },
];

type VideoWithReasoning = LearningVideo & { reasoning?: string };

const VideoCard = ({ video }: { video: VideoWithReasoning }) => (
  <Card className="flex flex-col">
    <CardContent className="p-0">
      <a href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noopener noreferrer" className="block relative aspect-video">
        <Image src={video.thumbnailUrl} alt={video.title} layout="fill" objectFit="cover" className="rounded-t-lg" />
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
            <PlayCircle className="h-16 w-16 text-white" />
        </div>
      </a>
    </CardContent>
    <CardHeader>
      <CardTitle className="text-base line-clamp-2">{video.title}</CardTitle>
      <CardDescription className="text-xs line-clamp-3 h-[45px]">{video.description}</CardDescription>
    </CardHeader>
    <CardFooter className="mt-auto">
        <div className="text-xs text-muted-foreground flex items-start gap-2">
            <Lightbulb className="h-4 w-4 shrink-0 text-accent" />
            <p className="italic">{video.reasoning}</p>
        </div>
    </CardFooter>
  </Card>
);

const VideoSkeleton = () => (
    <Card>
        <CardContent className="p-0">
            <Skeleton className="w-full aspect-video rounded-t-lg" />
        </CardContent>
        <CardHeader>
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-1/2" />
        </CardHeader>
        <CardFooter>
            <Skeleton className="h-8 w-full" />
        </CardFooter>
    </Card>
);

export function ElearningPage() {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [activeSearch, setActiveSearch] = React.useState('');
  const [videos, setVideos] = React.useState<VideoWithReasoning[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();

  const handleFetchVideos = async (query: string) => {
    if (!query) {
        toast({
            variant: 'destructive',
            title: 'Search query cannot be empty.',
        });
        return;
    }
    setActiveSearch(query);
    setIsLoading(true);
    setVideos([]);
    try {
      const result = await getLearningVideos({ topic: query });
      setVideos(result.videos);
    } catch (error) {
      console.error('Failed to fetch learning videos:', error);
      toast({
        variant: 'destructive',
        title: 'Failed to Fetch Videos',
        description: 'Could not retrieve educational content at this time.',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleFetchVideos(searchQuery);
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">Trader's E-Learning Hub</h1>
        <p className="text-muted-foreground mt-2">Your AI-powered video search engine for trading skills.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search for a Trading Topic</CardTitle>
          <CardDescription>Enter any topic below (e.g., "candlestick patterns" or "options trading for beginners") to get AI-curated videos.</CardDescription>
        </CardHeader>
        <CardContent>
            <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-center gap-2">
                <Input 
                    type="search"
                    placeholder="Search for topics like 'day trading strategies'..."
                    className="flex-grow"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
                    <Search className="mr-2 h-4 w-4" />
                    Search Videos
                </Button>
            </form>
            <div className="flex flex-wrap gap-2 mt-4">
                <span className="text-sm text-muted-foreground mt-1">Suggestions:</span>
                {learningTopics.map(topic => (
                    <Button 
                        key={topic.title} 
                        size="sm" 
                        variant="outline" 
                        onClick={() => {
                            setSearchQuery(topic.query);
                            handleFetchVideos(topic.query);
                        }}
                        disabled={isLoading}
                    >
                        {topic.title}
                    </Button>
                ))}
            </div>
        </CardContent>
      </Card>

      {activeSearch && (
        <div>
          <h2 className="text-2xl font-semibold mb-4">Top Recommendations for "{activeSearch}"</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              <>
                <VideoSkeleton />
                <VideoSkeleton />
                <VideoSkeleton />
              </>
            ) : videos.length > 0 ? (
              videos.map((video) => <VideoCard key={video.id} video={video} />)
            ) : (
              <div className="col-span-3 text-center py-16">
                 <GraduationCap className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                 <p className="font-semibold">No Videos Found</p>
                 <p className="text-muted-foreground">The AI couldn't find suitable videos for this topic. Please try another search term.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
