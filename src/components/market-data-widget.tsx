'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Bitcoin,
  CandlestickChart,
  Landmark,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';

type MarketItem = {
  id: string;
  icon: React.ReactNode;
  name: string;
  value: number;
  change: number;
};

const initialMarketData: MarketItem[] = [
  {
    id: 'nasdaq',
    icon: <CandlestickChart className="h-6 w-6 text-chart-1" />,
    name: 'NASDAQ',
    value: 17857.02,
    change: 0.59,
  },
  {
    id: 'btc',
    icon: <Bitcoin className="h-6 w-6 text-chart-2" />,
    name: 'BTC/USD',
    value: 67120.5,
    change: -2.31,
  },
  {
    id: 'eur',
    icon: <Landmark className="h-6 w-6 text-chart-3" />,
    name: 'EUR/USD',
    value: 1.0712,
    change: 0.02,
  },
  {
    id: 'tsla',
    icon: <CandlestickChart className="h-6 w-6 text-chart-4" />,
    name: 'TSLA',
    value: 184.88,
    change: 1.05,
  },
];

export function MarketDataWidget() {
  const [marketData, setMarketData] = React.useState<MarketItem[]>(initialMarketData);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setMarketData((prevData) =>
        prevData.map((item) => {
          const randomFactor = (Math.random() - 0.48) * 0.25; // Small random change factor
          const newValue = item.value * (1 + randomFactor / 100);
          const newChange = item.change + randomFactor;

          return {
            ...item,
            value: newValue,
            change: newChange,
          };
        })
      );
    }, 3000); // Update every 3 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <Card className="col-span-1 md:col-span-1 lg:col-span-1">
      <CardHeader>
        <CardTitle>Market Snapshot</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableBody>
            {marketData.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    {item.icon}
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
                <TableCell className="text-right">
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
      </CardContent>
    </Card>
  );
}
