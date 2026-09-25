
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
import { LayoutDashboard, Flame, Sparkles, Settings, CalendarDays, Newspaper, BookOpen, Telescope, ShieldAlert, Terminal, Zap } from 'lucide-react';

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
  onOpenCommandPalette?: () => void;
  onOpenPricing?: () => void;
};

export default function AppSidebar({
  activeView,
  onViewChange,
  selectedMarkets,
  onSelectionChange,
  onOpenCommandPalette,
  onOpenPricing,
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

  const isDashboardRelatedView = ['dashboard'].includes(activeView);

  return (
    <Sidebar collapsible="icon" variant="sidebar">
      <SidebarHeader>
        <div className="flex items-center gap-2">
           <div className="bg-primary p-2 rounded-lg">
             <Sparkles className="h-6 w-6 text-primary-foreground" />
           </div>
          <div className="group-data-[collapsible=icon]:hidden">
            <h1 className="text-xl font-semibold text-foreground">MarketSage</h1>
          </div>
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
                <SidebarMenuButton onClick={() => onViewChange('risk')} isActive={activeView === 'risk'} tooltip="Risk Engine">
                    <ShieldAlert className="text-amber-500" />
                    <span>Risk & Backtest</span>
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
                    Market selection applies to Dashboard.
                </div>
            )}
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      
      <div className="p-3 group-data-[collapsible=icon]:p-1 mt-auto space-y-2">
        {onOpenCommandPalette && (
          <button
            onClick={onOpenCommandPalette}
            className="w-full flex items-center justify-between px-3 py-2 text-xs font-mono rounded-lg bg-muted/60 hover:bg-primary/10 hover:text-primary transition-all border group-data-[collapsible=icon]:justify-center"
            title="Bloomberg Command Palette (⌘K)"
          >
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-primary shrink-0" />
              <span className="font-semibold group-data-[collapsible=icon]:hidden">Terminal Cmd</span>
            </div>
            <kbd className="text-[10px] bg-background border px-1.5 py-0.5 rounded text-muted-foreground font-semibold group-data-[collapsible=icon]:hidden">
              ⌘K
            </kbd>
          </button>
        )}

        {onOpenPricing && (
          <button
            onClick={onOpenPricing}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-500 dark:text-amber-300 hover:from-amber-500/30 hover:to-orange-500/30 transition-all border border-amber-500/30 group-data-[collapsible=icon]:justify-center"
            title="Upgrade SaaS Pro Tier"
          >
            <Zap className="h-4 w-4 text-amber-500 fill-amber-500 shrink-0" />
            <span className="font-semibold group-data-[collapsible=icon]:hidden">Upgrade Pro</span>
          </button>
        )}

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
