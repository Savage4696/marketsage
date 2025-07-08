'use client';

import * as React from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Bookmark } from 'lucide-react';
import type { NewsArticle } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useToast } from "@/hooks/use-toast";

const newsItems: NewsArticle[] = [
  { id: 1, title: 'Global Stocks Rally on Positive Inflation Data', source: 'Reuters', time: '2h ago', imageUrl: 'https://placehold.co/600x400', dataAiHint: 'stock market' },
  { id: 2, title: 'Bitcoin Surges Past $70,000, Experts Weigh In', source: 'CoinDesk', time: '5h ago', imageUrl: 'https://placehold.co/600x400', dataAiHint: 'crypto currency' },
  { id: 3, title: 'Federal Reserve Signals Potential Rate Cuts Later This Year', source: 'Bloomberg', time: '8h ago', imageUrl: 'https://placehold.co/600x400', dataAiHint: 'finance building' },
  { id: 4, title: 'Forex Market Volatility Increases Amid Geopolitical Tensions', source: 'Forex.com', time: '1d ago', imageUrl: 'https://placehold.co/600x400', dataAiHint: 'currency exchange' },
  { id: 5, title: 'Oil Prices Climb as Supply Concerns Mount', source: 'Wall Street Journal', time: '1d ago', imageUrl: 'https://placehold.co/600x400', dataAiHint: 'oil rig' },
];

export function NewsFeedCard() {
  const [saved, setSaved] = React.useState<number[]>([]);
  const { toast } = useToast();

  const toggleSave = (id: number) => {
    const isSaved = saved.includes(id);
    if (isSaved) {
      setSaved(saved.filter((savedId) => savedId !== id));
      toast({ title: "Article unsaved!" });
    } else {
      setSaved([...saved, id]);
      toast({ title: "Article saved for later!" });
    }
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>News Feed</CardTitle>
        <CardDescription>Curated news from top financial sources.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow p-0">
        <ScrollArea className="h-[500px] px-6">
          <div className="space-y-6">
            {newsItems.map((item) => (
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
                      'h-5 w-5',
                      saved.includes(item.id) ? 'fill-accent text-accent' : 'text-muted-foreground'
                    )}
                  />
                </Button>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
