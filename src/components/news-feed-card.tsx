'use client';

import * as React from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Bookmark, Rss } from 'lucide-react';
import type { NewsArticle } from '@/lib/types';
import { cn } from '@/lib/utils';
import { getNewsFeed } from '@/ai/flows/get-news-feed';

type NewsFeedCardProps = {
  selectedMarkets: string[];
};

export function NewsFeedCard({ selectedMarkets }: NewsFeedCardProps) {
  const [articles, setArticles] = React.useState<NewsArticle[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [saved, setSaved] = React.useState<number[]>([]);

  React.useEffect(() => {
    const fetchNews = async () => {
      if (selectedMarkets.length === 0) {
        setArticles([]);
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      try {
        const result = await getNewsFeed({ marketCategories: selectedMarkets });
        if (result && result.articles) {
          const formattedArticles: NewsArticle[] = result.articles.map((article, index) => ({
            id: index,
            title: article.title,
            source: article.source,
            time: article.time,
            imageUrl: 'https://placehold.co/600x400',
            dataAiHint: article.dataAiHint,
          }));
          setArticles(formattedArticles);
        }
      } catch (error) {
        console.error('Failed to fetch news feed:', error);
        // Optionally, set an error state to show in the UI
      } finally {
        setIsLoading(false);
      }
    };

    fetchNews();
  }, [selectedMarkets]);

  const toggleSave = (id: number) => {
    setSaved((prev) => {
      if (prev.includes(id)) {
        return prev.filter((savedId) => savedId !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const renderLoadingSkeleton = () => (
    <div className="space-y-6">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-start gap-4">
          <Skeleton className="h-[100px] w-[100px] rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-3 w-1/3 mt-1" />
          </div>
          <Skeleton className="h-10 w-10" />
        </div>
      ))}
    </div>
  );
  
  const renderEmptyState = () => (
    <div className="flex flex-col items-center justify-center text-center h-[500px]">
        <Rss className="h-12 w-12 text-muted-foreground mb-4" />
        <p className="text-lg font-medium">Live News Feed</p>
        <p className="text-muted-foreground">Select markets in the sidebar to see the latest news.</p>
    </div>
  );

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>News Feed</CardTitle>
        <CardDescription>AI-curated news from top financial sources.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow p-0">
        <ScrollArea className="h-[500px] px-6">
          {isLoading ? (
            renderLoadingSkeleton()
          ) : articles.length > 0 ? (
            <div className="space-y-6">
              {articles.map((item) => (
                <div key={item.id} className="flex items-start gap-4">
                  <Image
                    src={item.imageUrl}
                    alt={item.title}
                    width={100}
                    height={100}
                    className="rounded-lg object-cover aspect-square"
                    data-ai-hint={item.dataAiHint}
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold text-sm leading-snug">{item.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {item.source} &middot; {item.time}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0"
                    onClick={() => toggleSave(item.id)}
                  >
                    <Bookmark
                      className={cn(
                        'h-5 w-5 transition-colors',
                        saved.includes(item.id) ? 'fill-accent text-accent' : 'text-muted-foreground'
                      )}
                    />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            renderEmptyState()
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
