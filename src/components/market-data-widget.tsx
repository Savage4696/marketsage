'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Bitcoin,
  CandlestickChart,
  Landmark,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
} from 'lucide-react';
import { getMarketData } from '@/ai/flows/get-market-data';
import type { MarketDataItem } from '@/lib/types';
import { Skeleton } from './ui/skeleton';

const marketSymbols = ['NASDAQ', 'BTC/USD', 'EUR/USD', 'TSLA'];

const symbolIcons: Record<string, React.ReactNode> = {
  'NASDAQ': <CandlestickChart className="h-6 w-6 text-chart-1" />,
  'BTC/USD': <Bitcoin className="h-6 w-6 text-chart-2" />,
  'EUR/USD': <Landmark className="h-6 w-6 text-chart-3" />,
  'TSLA': <CandlestickChart className="h-6 w-6 text-chart-4" />,
};

export function MarketDataWidget() {
  const [marketData, setMarketData] = React.useState<MarketDataItem[] | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  const fetchMarketData = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await getMarketData({ symbols: marketSymbols });
      setMarketData(result.marketData);
    } catch (error) {
      console.error('Failed to fetch market data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchMarketData();
  }, [fetchMarketData]);

  const renderLoadingSkeleton = () => (
    <div className='space-y-2'>
      {marketSymbols.map(symbol => (
        <div key={symbol} className="flex items-center justify-between p-2">
            <div className="flex items-center gap-3">
              <Skeleton className="h-6 w-6 rounded-full" />
              <div className='space-y-1'>
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
            <Skeleton className="h-6 w-16 rounded-full" />
        </div>
      ))}
    </div>
  );

  return (
    <Card className="col-span-1 md:col-span-1 lg:col-span-1">
      <CardHeader className="flex flex-row items-start justify-between pb-2">
        <div>
          <CardTitle>Market Snapshot</CardTitle>
          <CardDescription>Live data from the markets, powered by AI.</CardDescription>
        </div>
        <Button variant="ghost" size="icon" onClick={fetchMarketData} disabled={isLoading}>
          <RefreshCw className={isLoading ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
          <span className="sr-only">Refresh</span>
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading && !marketData ? (
          renderLoadingSkeleton()
        ) : (
          <Table>
            <TableBody>
              {marketData?.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="p-2">
                    <div className="flex items-center gap-3">
                      {symbolIcons[item.name] || <CandlestickChart className="h-6 w-6" />}
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.value.toLocaleString(undefined, {
                            maximumFractionDigits: 2,
                            minimumFractionDigits: 2,
                          })}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right p-2">
                    <Badge
                      variant={item.change >= 0 ? 'default' : 'destructive'}
                    >
                      {item.change >= 0 ? (
                        <ArrowUpRight className="h-3 w-3 mr-1" />
                      ) : (
                        <ArrowDownRight className="h-3 w-3 mr-1" />
                      )}
                      {item.change.toFixed(2)}%
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
