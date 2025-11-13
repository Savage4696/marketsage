
'use client';

import * as React from 'react';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { LayoutDashboard, Flame, Sparkles, Settings, CalendarDays, Newspaper, BookOpen, Telescope } from 'lucide-react';

const marketCategories = [
  { id: 'stocks', label: 'Stocks' },
  { id: 'crypto', label: 'Cryptocurrency' },
  { id: 'forex', label: 'Forex' },
  { id: 'commodities', label: 'Commodities' },
];

type AppSidebarProps = {
  activeView: string;
  onViewChange: (view: string) => void;
  selectedMarkets?: string[];
  onSelectionChange?: (markets: string[]) => void;
};

export default function AppSidebar({
  activeView,
  onViewChange,
  selectedMarkets,
  onSelectionChange,
}: AppSidebarProps) {
  
  const handleCheckboxChange = (marketId: string, checked: boolean) => {
    if (onSelectionChange && selectedMarkets) {
      if (checked) {
        onSelectionChange([...selectedMarkets, marketId]);
      } else {
        onSelectionChange(selectedMarkets.filter((id) => id !== marketId));
      }
    }
  };

  const isDashboardRelatedView = ['dashboard', 'heatmap', 'calendar', 'stories'].includes(activeView);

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
        <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton onClick={() => onViewChange('dashboard')} isActive={activeView === 'dashboard'} tooltip="Dashboard">
                    <LayoutDashboard />
                    <span>Dashboard</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <SidebarMenuButton onClick={() => onViewChange('heatmap')} isActive={activeView === 'heatmap'} tooltip="Stock Heatmap">
                    <Flame />
                    <span>Heatmap</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
                <SidebarMenuButton onClick={() => onViewChange('calendar')} isActive={activeView === 'calendar'} tooltip="Economic Calendar">
                    <CalendarDays />
                    <span>Calendar</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <SidebarMenuButton onClick={() => onViewChange('stories')} isActive={activeView === 'stories'} tooltip="Top Stories">
                    <Newspaper />
                    <span>Top Stories</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => onViewChange('screener')} isActive={activeView === 'screener'} tooltip="Activity Screener">
                <Telescope />
                <span>Screener</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
                <SidebarMenuButton onClick={() => onViewChange('elearning')} isActive={activeView === 'elearning'} tooltip="E-Learning Hub">
                    <BookOpen />
                    <span>E-Learning</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarGroupLabel>Markets</SidebarGroupLabel>
          <SidebarGroupContent>
            {isDashboardRelatedView ? (
              activeView === 'dashboard' ? (
                <div className="space-y-3">
                  {marketCategories.map((market) => (
                    <div key={market.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={market.id}
                        checked={selectedMarkets?.includes(market.id)}
                        onCheckedChange={(checked) => handleCheckboxChange(market.id, !!checked)}
                        disabled={!onSelectionChange}
                      />
                      <Label htmlFor={market.id} className="font-normal text-sm">
                        {market.label}
                      </Label>
                    </div>
                  ))}
                </div>
              ) : (
                  <div className="text-xs text-muted-foreground px-2 text-center group-data-[collapsible=icon]:hidden">
                      Market selection only applies to the Dashboard view.
                  </div>
              )
            ) : (
                <div className="text-xs text-muted-foreground px-2 text-center group-data-[collapsible=icon]:hidden">
                    No market filters for this view.
                </div>
            )}
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <div className="p-4 group-data-[collapsible=icon]:p-2 mt-auto">
          <SidebarMenu>
               <SidebarMenuItem>
                <SidebarMenuButton onClick={() => onViewChange('settings')} isActive={activeView === 'settings'} tooltip="Settings">
                    <Settings />
                    <span>Settings</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
    </Sidebar>
  );
}
