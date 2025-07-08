'use client';

import * as React from 'react';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Loader2, Sparkles } from 'lucide-react';

const marketCategories = [
  { id: 'stocks', label: 'Stocks' },
  { id: 'crypto', label: 'Cryptocurrency' },
  { id: 'forex', label: 'Forex' },
  { id: 'commodities', label: 'Commodities' },
];

type AppSidebarProps = {
  selectedMarkets: string[];
  onSelectionChange: (markets: string[]) => void;
  onGenerate: () => void;
  isGenerating: boolean;
};

export default function AppSidebar({
  selectedMarkets,
  onSelectionChange,
  onGenerate,
  isGenerating,
}: AppSidebarProps) {
  const handleCheckboxChange = (marketId: string, checked: boolean) => {
    if (checked) {
      onSelectionChange([...selectedMarkets, marketId]);
    } else {
      onSelectionChange(selectedMarkets.filter((id) => id !== marketId));
    }
  };

  return (
    <Sidebar collapsible="icon" variant="sidebar">
      <SidebarHeader>
        <div className="flex items-center gap-2">
           <div className="bg-primary p-2 rounded-lg">
             <Sparkles className="h-6 w-6 text-primary-foreground" />
           </div>
          <h1 className="text-xl font-semibold text-foreground group-data-[collapsible=icon]:hidden">MarketSage</h1>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Markets</SidebarGroupLabel>
          <SidebarGroupContent>
            <div className="space-y-3">
              {marketCategories.map((market) => (
                <div key={market.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={market.id}
                    checked={selectedMarkets.includes(market.id)}
                    onCheckedChange={(checked) => handleCheckboxChange(market.id, !!checked)}
                  />
                  <Label htmlFor={market.id} className="font-normal text-sm">
                    {market.label}
                  </Label>
                </div>
              ))}
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <div className="p-4 group-data-[collapsible=icon]:p-2 mt-auto">
        <Button onClick={onGenerate} disabled={isGenerating} className="w-full">
          {isGenerating ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="mr-2 h-4 w-4" />
          )}
          <span className="group-data-[collapsible=icon]:hidden">Generate Insights</span>
        </Button>
      </div>
    </Sidebar>
  );
}
