
'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { TimelineWidget } from '@/components/timeline-widget';

export function TopStoriesPage() {
  return (
    <Card className="w-full h-[calc(100vh-10rem)]">
      <CardHeader>
        <CardTitle>Top Stories</CardTitle>
        <CardDescription>A real-time feed of the most impactful news stories across all markets, provided by TradingView.</CardDescription>
      </CardHeader>
      <CardContent className="h-full p-0">
        <TimelineWidget />
      </CardContent>
    </Card>
  );
}
