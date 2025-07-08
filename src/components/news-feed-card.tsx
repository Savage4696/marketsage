'use client';

import * as React from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from "@/hooks/use-toast";
import { ArrowUpRight, Bookmark, Rss, Smile, Frown, Meh, Sparkles } from 'lucide-react';
import type { NewsArticle, AnalyzeNewsImpactOutput } from '@/lib/types';
import { cn } from '@/lib/utils';
import { getNewsFeed } from '@/ai/flows/get-news-feed';
import { analyzeNewsImpact } from '@/ai/flows/analyze-news-impact';

type NewsFeedCardProps = {
  selectedMarkets: string[];
};

const SentimentIcon = ({ sentiment }: { sentiment: 'positive' | 'negative' | 'neutral' | undefined }) => {
  if (sentiment === 'positive') return <Smile className="h-4 w-4 mr-2 text-green-500" />;
  if (sentiment === 'negative') return <Frown className="h-4 w-4 mr-2 text-red-500" />;
  if (sentiment === 'neutral') return <Meh className="h-4 w-4 mr-2 text-gray-500" />;
  return null;
}

export function NewsFeedCard({ selectedMarkets }: NewsFeedCardProps) {
  const [articles, setArticles] = React.useState<NewsArticle[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [saved, setSaved] = React.useState<number[]>([]);
  const [selectedArticle, setSelectedArticle] = React.useState<NewsArticle | null>(null);
  const [analysis, setAnalysis] = React.useState<AnalyzeNewsImpactOutput | null>(null);
  const [isAnalyzing, setIsAnalyzing] = React.useState(false);
  const { toast } = useToast();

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
            description: article.description || 'No description provided.',
            url: article.url,
          }));
          setArticles(formattedArticles);
        }
      } catch (error) {
        console.error('Failed to fetch news feed:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchNews();
  }, [selectedMarkets]);

  const handleArticleClick = async (article: NewsArticle) => {
    setSelectedArticle(article);
    setAnalysis(null);
    setIsAnalyzing(true);
    try {
      const result = await analyzeNewsImpact({
        title: article.title,
        content: article.description,
        marketCategories: selectedMarkets,
      });
      setAnalysis(result);
    } catch (error) {
      console.error('Failed to analyze news impact:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not get AI analysis for this article.',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleSave = (e: React.MouseEvent, id: number) => {
    e.stopPropagation(); // Prevent dialog from opening
    setSaved((prev) => (prev.includes(id) ? prev.filter((savedId) => savedId !== id) : [...prev, id]));
  };

  const renderLoadingSkeleton = () => (
    <div className="space-y-4">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-start gap-4 p-2">
          <Skeleton className="h-[100px] w-[100px] rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-3 w-1/3 mt-1" />
          </div>
          <Skeleton className="h-10 w-10 rounded-full" />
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
    <Dialog onOpenChange={(open) => !open && setSelectedArticle(null)}>
      <Card className="h-full flex flex-col">
        <CardHeader>
          <CardTitle>News Feed</CardTitle>
          <CardDescription>AI-curated news from top financial sources. Click an article for analysis.</CardDescription>
        </CardHeader>
        <CardContent className="flex-grow p-0">
          <ScrollArea className="h-[500px] px-6">
            {isLoading ? renderLoadingSkeleton() : articles.length > 0 ? (
              <div className="space-y-2">
                {articles.map((item) => (
                  <DialogTrigger asChild key={item.id}>
                    <div onClick={() => handleArticleClick(item)} className="flex items-start gap-4 cursor-pointer hover:bg-accent/50 p-2 rounded-lg transition-colors">
                      <Image src={item.imageUrl} alt={item.title} width={100} height={100} className="rounded-lg object-cover aspect-square" data-ai-hint={item.dataAiHint} />
                      <div className="flex-1">
                        <h3 className="font-semibold text-sm leading-snug">{item.title}</h3>
                        <p className="text-xs text-muted-foreground mt-1">{item.source} &middot; {item.time}</p>
                      </div>
                      <Button variant="ghost" size="icon" className="shrink-0" onClick={(e) => toggleSave(e, item.id)}>
                        <Bookmark className={cn('h-5 w-5 transition-colors', saved.includes(item.id) ? 'fill-accent text-accent' : 'text-muted-foreground')} />
                      </Button>
                    </div>
                  </DialogTrigger>
                ))}
              </div>
            ) : renderEmptyState()}
          </ScrollArea>
        </CardContent>
      </Card>
      
      <DialogContent className="sm:max-w-2xl">
        {selectedArticle && (
          <>
            <DialogHeader>
              <DialogTitle>{selectedArticle.title}</DialogTitle>
              <DialogDescription>{selectedArticle.source} &middot; {selectedArticle.time}</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto pr-4">
              <p className="text-sm text-foreground/80">{selectedArticle.description}</p>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <Sparkles className="h-5 w-5 text-accent" />
                    AI Impact Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isAnalyzing ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                          <Skeleton className="h-8 w-24 rounded-full" />
                      </div>
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-4/5" />
                    </div>
                  ) : analysis ? (
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold text-sm mb-2">Sentiment</h4>
                        <Badge variant="outline" className="text-base capitalize">
                           <SentimentIcon sentiment={analysis.sentiment} />
                           {analysis.sentiment}
                        </Badge>
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm mb-2">Analysis</h4>
                        <p className="text-sm text-muted-foreground">{analysis.impactAnalysis}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No analysis is available for this article.</p>
                  )}
                </CardContent>
              </Card>
            </div>
            <DialogFooter>
              <Button asChild variant="outline">
                <a href={selectedArticle.url} target="_blank" rel="noopener noreferrer">
                  Read Full Article
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
