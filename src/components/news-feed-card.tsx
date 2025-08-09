
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from "@/hooks/use-toast";
import { ArrowUpRight, Bookmark, Rss, Smile, Frown, Meh, Sparkles, TrendingUp, TrendingDown, Minus, AreaChart, Loader2 } from 'lucide-react';
import type { NewsArticle, AnalyzeNewsImpactOutput } from '@/lib/types';
import { cn } from '@/lib/utils';
import { analyzeNewsImpact } from '@/ai/flows/analyze-news-impact';
import { fetchNewsFromAPI } from '@/services/news-service';
import { formatDistanceToNow } from 'date-fns';

type NewsFeedCardProps = {
  selectedMarkets: string[];
  onArticlesFetched: (articles: NewsArticle[]) => void;
};

const SentimentIcon = ({ sentiment }: { sentiment: 'positive' | 'negative' | 'neutral' | undefined }) => {
  if (sentiment === 'positive') return <Smile className="h-5 w-5 text-green-500" />;
  if (sentiment === 'negative') return <Frown className="h-5 w-5 text-red-500" />;
  if (sentiment === 'neutral') return <Meh className="h-5 w-5 text-gray-500" />;
  return null;
}

const TrendIcon = ({ trend }: { trend: 'uptrend' | 'downtrend' | 'sideways' | 'consolidation' | 'volatile' | undefined }) => {
  switch (trend) {
    case 'uptrend': return <TrendingUp className="h-5 w-5 text-green-500" />;
    case 'downtrend': return <TrendingDown className="h-5 w-5 text-red-500" />;
    case 'sideways': return <Minus className="h-5 w-5 text-gray-500" />;
    case 'consolidation': return <AreaChart className="h-5 w-5 text-blue-500" />;
    case 'volatile': return <TrendingUp className="h-5 w-5 text-orange-500" />; // Or a different icon
    default: return null;
  }
};


export function NewsFeedCard({ selectedMarkets, onArticlesFetched }: NewsFeedCardProps) {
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
        onArticlesFetched([]);
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      try {
        const rawArticles = await fetchNewsFromAPI({ categories: selectedMarkets });

        if (rawArticles && rawArticles.length > 0) {
            const formattedArticles: NewsArticle[] = rawArticles.map((article, index) => ({
              id: index,
              title: article.title,
              source: article.source.name || 'Unknown Source',
              time: formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true }),
              description: article.description || 'No description available.',
              url: article.url,
              dataAiHint: selectedMarkets[0] || 'business',
            }));
            setArticles(formattedArticles);
            onArticlesFetched(formattedArticles);
        } else {
            setArticles([]);
            onArticlesFetched([]);
        }
      } catch (error) {
        console.error('Failed to fetch news feed:', error);
        toast({
          variant: 'destructive',
          title: 'Failed to Fetch News',
          description: 'Could not retrieve news articles. Please check your connection or API key.',
        });
        setArticles([]);
        onArticlesFetched([]);
      } finally {
        setIsLoading(false);
      }
    };

    const timer = setTimeout(fetchNews, 500);
    return () => clearTimeout(timer);
  }, [selectedMarkets, onArticlesFetched, toast]);

  const handleArticleClick = (article: NewsArticle) => {
    setSelectedArticle(article);
    setAnalysis(null); // Reset previous analysis
  };

  const handleAnalyzeClick = async () => {
    if (!selectedArticle) return;
    setIsAnalyzing(true);
    setAnalysis(null);
    try {
      const result = await analyzeNewsImpact({
        title: selectedArticle.title,
        content: selectedArticle.description,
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
  }

  const toggleSave = (e: React.MouseEvent, id: number) => {
    e.stopPropagation(); // Prevent dialog from opening
    setSaved((prev) => (prev.includes(id) ? prev.filter((savedId) => savedId !== id) : [...prev, id]));
  };

  return (
    <Dialog onOpenChange={(open) => !open && setSelectedArticle(null)}>
      <Card className="h-full flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Rss className="h-5 w-5" />
            News Feed
          </CardTitle>
          <CardDescription>AI-curated news from top financial sources.</CardDescription>
        </CardHeader>
        <CardContent className="flex-grow p-0">
          <ScrollArea className="h-[calc(100vh-18rem)] px-6">
            {isLoading ? (
               <div className="space-y-4 pt-2">
                {[...Array(7)].map((_, i) => (
                  <div key={i} className="flex items-start gap-4 p-2">
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-4/5" />
                      <Skeleton className="h-3 w-1/3 mt-1" />
                    </div>
                    <Skeleton className="h-10 w-10 rounded-lg" />
                  </div>
                ))}
              </div>
            ) : articles.length > 0 ? (
                <div className="space-y-2">
                {articles.map((item) => (
                  <DialogTrigger asChild key={item.id}>
                    <div
                      onClick={() => handleArticleClick(item)}
                      className="flex items-start gap-4 cursor-pointer hover:bg-muted p-2 rounded-lg transition-colors"
                    >
                      <img
                        src={`https://placehold.co/100x100.png`}
                        data-ai-hint={item.dataAiHint}
                        alt={item.title}
                        className="h-16 w-16 rounded-md object-cover"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-sm leading-snug">{item.title}</h3>
                        <p className="text-xs text-muted-foreground mt-1">{item.source} &middot; {item.time}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="shrink-0 self-start"
                        onClick={(e) => toggleSave(e, item.id)}
                      >
                        <Bookmark className={cn('h-5 w-5 transition-colors', saved.includes(item.id) ? 'fill-accent text-accent' : 'text-muted-foreground')} />
                      </Button>
                    </div>
                  </DialogTrigger>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center h-[500px]">
                  <Rss className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-lg font-medium">Live News Feed</p>
                  <p className="text-muted-foreground">Select markets in the sidebar to see the latest news.</p>
              </div>
            )}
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
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Sparkles className="h-5 w-5 text-accent" />
                    AI Impact Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {!analysis && !isAnalyzing && (
                    <Button onClick={handleAnalyzeClick} className="w-full">
                       <WandSparkles className="mr-2 h-4 w-4"/>
                       Analyze News Impact
                    </Button>
                  )}
                  {isAnalyzing && (
                    <div className="space-y-4">
                      <Skeleton className="h-6 w-1/4 rounded-md" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-4/5" />
                      <div className="grid grid-cols-2 gap-4 pt-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                      </div>
                    </div>
                  )}
                  {analysis && (
                    <div className="space-y-4">
                        <div>
                            <h4 className="font-semibold text-sm mb-2">Confidence Rate</h4>
                            <div className="flex items-center gap-2">
                                <Progress value={analysis.confidence} className="w-full" />
                                <span className="font-bold text-sm text-muted-foreground">{analysis.confidence}%</span>
                            </div>
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <h4 className="font-semibold text-sm mb-2">Sentiment</h4>
                                <Badge variant="outline" className="text-base capitalize flex items-center gap-2">
                                <SentimentIcon sentiment={analysis.sentiment} />
                                {analysis.sentiment}
                                </Badge>
                            </div>
                            <div>
                                <h4 className="font-semibold text-sm mb-2">Risk Level</h4>
                                <Badge variant="outline" className={cn("text-base capitalize", 
                                    analysis.riskLevel === 'low' && 'border-green-500 text-green-500',
                                    analysis.riskLevel === 'moderate' && 'border-orange-500 text-orange-500',
                                    analysis.riskLevel === 'high' && 'border-red-500 text-red-500'
                                )}>
                                {analysis.riskLevel}
                                </Badge>
                            </div>
                            <div>
                                <h4 className="font-semibold text-sm mb-2">Trend</h4>
                                <Badge variant="outline" className="text-base capitalize flex items-center gap-2">
                                    <TrendIcon trend={analysis.trend} />
                                    {analysis.trend}
                                </Badge>
                            </div>
                        </div>
                      <div>
                        <h4 className="font-semibold text-sm mb-2 mt-2">Analysis Statement</h4>
                        <p className="text-sm text-muted-foreground">{analysis.impactAnalysis}</p>
                      </div>
                    </div>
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
