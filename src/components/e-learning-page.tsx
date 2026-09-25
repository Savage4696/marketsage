'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { getLearningVideos } from '@/ai/flows/get-learning-videos';
import type { LearningVideo } from '@/lib/types';
import { GraduationCap, PlayCircle, Lightbulb, Search, X } from 'lucide-react';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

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

const VideoCard = ({
  video,
  onPlay,
}: {
  video: VideoWithReasoning;
  onPlay: (v: VideoWithReasoning) => void;
}) => (
  <Card
    onClick={() => onPlay(video)}
    className="flex flex-col border-border/60 shadow-sm hover:shadow-md transition-all overflow-hidden cursor-pointer group hover:border-primary/50"
  >
    <CardContent className="p-0">
      <div className="block relative aspect-video group">
        <Image
          src={video.thumbnailUrl}
          alt={video.title}
          fill
          unoptimized
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover rounded-t-lg transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-90 group-hover:opacity-100 transition-opacity">
          <div className="p-3 bg-primary/90 text-primary-foreground rounded-full shadow-lg group-hover:scale-110 transition-transform">
            <PlayCircle className="h-10 w-10 text-white drop-shadow-md" />
          </div>
        </div>
      </div>
    </CardContent>
    <CardHeader className="p-4 pb-2">
      <CardTitle className="text-base leading-snug line-clamp-2 group-hover:text-primary transition-colors">
        {video.title}
      </CardTitle>
      <CardDescription className="text-xs line-clamp-3 mt-1 leading-normal">
        {video.description}
      </CardDescription>
    </CardHeader>
    <CardFooter className="mt-auto p-4 pt-2 border-t bg-muted/20">
      <div className="text-xs text-muted-foreground flex items-start gap-2">
        <Lightbulb className="h-4 w-4 shrink-0 text-accent mt-0.5" />
        <p className="italic leading-normal">
          {video.reasoning || 'Curated by MarketSage AI for strategic trading context.'}
        </p>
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
  const [activeSearch, setActiveSearch] = React.useState('Trading Psychology');
  const [videos, setVideos] = React.useState<VideoWithReasoning[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [activeVideo, setActiveVideo] = React.useState<VideoWithReasoning | null>(null);
  const { toast } = useToast();

  const handleFetchVideos = React.useCallback(
    async (query: string) => {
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
    },
    [toast]
  );

  React.useEffect(() => {
    // Initial fetch on mount
    handleFetchVideos('Trading Psychology');
  }, [handleFetchVideos]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleFetchVideos(searchQuery);
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">Trader's E-Learning Hub</h1>
        <p className="text-muted-foreground mt-2">Your AI-powered video search engine for trading skills.</p>
      </div>

      <Card className="border-border/60 shadow-sm">
        <CardHeader>
          <CardTitle>Search for a Trading Topic</CardTitle>
          <CardDescription>
            Enter any topic below (e.g., "candlestick patterns" or "options trading for beginners") to get AI-curated videos.
          </CardDescription>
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
            <Button type="submit" disabled={isLoading} className="w-full sm:w-auto font-semibold">
              <Search className="mr-2 h-4 w-4" />
              Search Videos
            </Button>
          </form>

          <div className="flex flex-wrap gap-2 mt-4 items-center">
            <span className="text-xs font-semibold text-muted-foreground uppercase">Popular Regimes:</span>
            {learningTopics.map((topic) => (
              <Button
                key={topic.title}
                size="sm"
                variant={activeSearch === topic.query ? 'default' : 'outline'}
                onClick={() => {
                  setSearchQuery(topic.query);
                  handleFetchVideos(topic.query);
                }}
                disabled={isLoading}
                className="text-xs"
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
              videos.map((video) => (
                <VideoCard key={video.id} video={video} onPlay={(v) => setActiveVideo(v)} />
              ))
            ) : (
              <div className="col-span-3 text-center py-16 border rounded-xl bg-card">
                <GraduationCap className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="font-semibold text-foreground">No Videos Found</p>
                <p className="text-muted-foreground text-xs mt-1">
                  The AI couldn't find suitable videos for this topic. Please try another search term.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Embedded Video Player Modal */}
      <Dialog open={!!activeVideo} onOpenChange={(open) => !open && setActiveVideo(null)}>
        <DialogContent className="sm:max-w-4xl p-0 overflow-hidden bg-card border-border/80 shadow-2xl">
          {activeVideo && (
            <div>
              <DialogHeader className="p-4 bg-muted/40 border-b flex flex-row items-center justify-between">
                <div>
                  <DialogTitle className="text-base font-bold truncate pr-4">{activeVideo.title}</DialogTitle>
                  <DialogDescription className="text-xs text-muted-foreground truncate">
                    MarketSage E-Learning Player
                  </DialogDescription>
                </div>
              </DialogHeader>

              <div className="relative aspect-video w-full bg-black">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${activeVideo.id}?autoplay=1&rel=0`}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              </div>

              <div className="p-4 space-y-2 bg-card border-t">
                <p className="text-xs text-muted-foreground leading-relaxed">{activeVideo.description}</p>
                {activeVideo.reasoning && (
                  <div className="p-2.5 rounded bg-primary/10 border border-primary/20 text-xs text-primary font-medium flex items-center gap-2">
                    <Lightbulb className="h-4 w-4 shrink-0" />
                    <span>{activeVideo.reasoning}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
