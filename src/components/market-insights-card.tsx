'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Sparkles, Compass } from 'lucide-react';

type MarketInsightsCardProps = {
  insights: string | null | undefined;
  isLoading: boolean;
};

export function MarketInsightsCard({ insights, isLoading }: MarketInsightsCardProps) {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-accent" />
          AI Market Insights
        </CardTitle>
        <CardDescription>Predictive trends and analysis for your selected markets.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        ) : insights ? (
          <div className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap font-sans">
            {insights}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg">
            <Compass className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">Ready for Insights?</p>
            <p className="text-muted-foreground">Select markets and click "Generate Insights" in the sidebar.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
