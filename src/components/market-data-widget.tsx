'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Bitcoin, CandlestickChart, Landmark, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const marketData = [
  { icon: <CandlestickChart className="h-6 w-6 text-blue-500" />, name: 'NASDAQ', value: '17,857.02', change: '+0.59%', status: 'up' },
  { icon: <Bitcoin className="h-6 w-6 text-orange-500" />, name: 'BTC/USD', value: '67,120.50', change: '-2.31%', status: 'down' },
  { icon: <Landmark className="h-6 w-6 text-green-500" />, name: 'EUR/USD', value: '1.0712', change: '+0.02%', status: 'up' },
  { icon: <CandlestickChart className="h-6 w-6 text-indigo-500" />, name: 'TSLA', value: '184.88', change: '+1.05%', status: 'up' },
];

export function MarketDataWidget() {
  return (
    <Card className="col-span-1 md:col-span-1 lg:col-span-1">
      <CardHeader>
        <CardTitle>Market Snapshot</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableBody>
            {marketData.map((item, index) => (
              <TableRow key={index}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    {item.icon}
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-muted-foreground">{item.value}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <Badge variant={item.status === 'up' ? 'default' : 'destructive'} className={item.status === 'up' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                    {item.status === 'up' ? <ArrowUpRight className="h-3 w-3 mr-1" /> : <ArrowDownRight className="h-3 w-3 mr-1" />}
                    {item.change}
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
