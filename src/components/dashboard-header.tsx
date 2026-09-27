
'use client';

import * as React from 'react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Bell, Search, User, LifeBuoy, LogOut, Settings as SettingsIcon, Sun, Moon, TrendingUp, TrendingDown, Sparkles, Zap, Terminal } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { SettingsDialog } from '@/components/settings-dialog';
import { useTheme } from 'next-themes';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

import { getLiveTickerItems, type TickerItem } from '@/services/market-data-service';

const initialTickerItems: TickerItem[] = [
  { symbol: 'S&P 500', price: '$5,634.20', change: '+0.85%', isUp: true },
  { symbol: 'AAPL', price: '$341.07', change: '+1.53%', isUp: true },
  { symbol: 'NVDA', price: '$128.80', change: '+2.41%', isUp: true },
  { symbol: 'BTC/USD', price: '$64,250', change: '+1.82%', isUp: true },
  { symbol: 'ETH/USD', price: '$2,685', change: '+2.15%', isUp: true },
  { symbol: 'EUR/USD', price: '1.1391', change: '+0.15%', isUp: true },
];

type DashboardHeaderProps = {
  onOpenCommandPalette?: () => void;
  onOpenPricing?: () => void;
};

export function DashboardHeader({ onOpenCommandPalette, onOpenPricing }: DashboardHeaderProps) {
  const [mounted, setMounted] = React.useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);
  const [settingsTab, setSettingsTab] = React.useState('profile');
  const [tickerItems, setTickerItems] = React.useState<TickerItem[]>(initialTickerItems);
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    let isMounted = true;

    async function loadLiveTickers() {
      try {
        const items = await getLiveTickerItems();
        if (isMounted && items && items.length > 0) {
          setTickerItems(items);
        }
      } catch (err) {
        console.warn('Ticker refresh error:', err);
      }
    }

    loadLiveTickers();
    const interval = setInterval(loadLiveTickers, 10000); // 10s live updates

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);
  
  const openSettings = (tab: string) => {
    setSettingsTab(tab);
    setIsSettingsOpen(true);
  };


  const handleNotificationClick = () => {
    toast({
      title: "Market Alert",
      description: "S&P 500 reached a new intraday high. 3 news alerts match your watchlists.",
    });
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex flex-col border-b bg-background/85 backdrop-blur-md transition-colors">
        {/* Top Header Bar */}
        <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
          <SidebarTrigger className="md:hidden" />

          <div 
            onClick={onOpenCommandPalette}
            className="relative flex-1 max-w-md cursor-pointer group"
          >
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
            <div className="w-full rounded-xl bg-muted/40 hover:bg-muted/70 pl-9 pr-12 py-2 text-sm text-muted-foreground transition-all border border-transparent hover:border-primary/30 flex items-center justify-between select-none">
              <span>Search symbols, commands (RISK, AAPL, NEWS)...</span>
              <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded border bg-background px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                ⌘K
              </kbd>
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3 ml-auto">
            {/* Quick Upgrade Button */}
            {onOpenPricing && (
              <Button
                variant="outline"
                size="sm"
                onClick={onOpenPricing}
                className="hidden sm:flex items-center gap-1.5 border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 rounded-full font-semibold text-xs"
              >
                <Zap className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                <span>Enterprise SaaS</span>
              </Button>
            )}

            {/* Quick Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full hover:bg-muted text-foreground transition-transform hover:scale-105"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              title="Toggle theme"
            >
              {mounted ? (
                theme === 'dark' ? (
                  <Sun className="h-5 w-5 text-amber-400" />
                ) : (
                  <Moon className="h-5 w-5 text-slate-700" />
                )
              ) : (
                <div className="h-5 w-5" />
              )}
              <span className="sr-only">Toggle Theme</span>
            </Button>

            {/* Notification Bell */}
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full relative hover:bg-muted transition-transform hover:scale-105"
              onClick={handleNotificationClick}
            >
              <Bell className="h-5 w-5" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-accent animate-pulse" />
              <span className="sr-only">Toggle notifications</span>
            </Button>

            {/* User Profile Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full border border-primary/20 hover:border-primary/50 transition-all p-0.5">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-gradient-to-tr from-primary to-accent text-primary-foreground font-semibold text-xs">
                      MS
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl p-2">
                <DropdownMenuLabel className="font-semibold text-xs text-muted-foreground uppercase tracking-wider px-2 py-1 flex items-center justify-between">
                  <span>Trader Account</span>
                  <Badge variant="outline" className="text-[9px] uppercase font-mono border-amber-500 text-amber-500">PRO</Badge>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onOpenCommandPalette} className="rounded-lg cursor-pointer">
                  <Terminal className="mr-2 h-4 w-4 text-primary" />
                  <span>Bloomberg Cmd (⌘K)</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onOpenPricing} className="rounded-lg cursor-pointer text-amber-500 font-medium">
                  <Zap className="mr-2 h-4 w-4 fill-amber-500" />
                  <span>Subscription Plans</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => openSettings('profile')} className="rounded-lg cursor-pointer">
                  <User className="mr-2 h-4 w-4 text-primary" />
                  <span>Profile & Preferences</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openSettings('appearance')} className="rounded-lg cursor-pointer">
                  <SettingsIcon className="mr-2 h-4 w-4 text-primary" />
                  <span>App Settings</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openSettings('appearance')} className="rounded-lg cursor-pointer">
                  <Sparkles className="mr-2 h-4 w-4 text-accent" />
                  <span>AI Config</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => toast({ title: "Logged Out", description: "You have been logged out of MarketSage demo session." })}
                  className="rounded-lg cursor-pointer text-destructive focus:text-destructive"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Live Ticker Strip */}
        <div className="flex items-center gap-6 px-4 sm:px-6 py-1.5 bg-muted/30 border-t text-xs overflow-x-auto no-scrollbar whitespace-nowrap">
          <div className="flex items-center gap-1.5 font-semibold text-muted-foreground uppercase tracking-wider shrink-0 text-[10px]">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping inline-block" />
            Live Market Ticker:
          </div>
          <div className="flex items-center gap-5">
            {tickerItems.map((item) => (
              <div key={item.symbol} className="flex items-center gap-1.5 font-mono">
                <span className="font-semibold text-foreground">{item.symbol}</span>
                <span className="text-muted-foreground">{item.price}</span>
                <span className={`flex items-center text-[11px] font-semibold ${item.isUp ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {item.isUp ? <TrendingUp className="h-3 w-3 mr-0.5 inline" /> : <TrendingDown className="h-3 w-3 mr-0.5 inline" />}
                  {item.change}
                </span>
              </div>
            ))}
          </div>
        </div>
      </header>
      
      <SettingsDialog 
        open={isSettingsOpen} 
        onOpenChange={setIsSettingsOpen}
        defaultTab={settingsTab}
      />
    </>
  );
}
