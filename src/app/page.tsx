'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import AppSidebar from '@/components/app-sidebar';
import { DashboardHeader } from '@/components/dashboard-header';
import { Skeleton } from '@/components/ui/skeleton';
import { SupportAgent } from '@/components/support-agent-dialog';
import { WelcomeMessage } from '@/components/welcome-message';

// Dynamic imports for each view
const DynamicDashboardView = dynamic(() => import('@/components/dashboard-view').then(mod => mod.DashboardView), {
  loading: () => <DashboardViewSkeleton />,
});
const DynamicHeatmap = dynamic(() => import('@/components/stock-heatmap').then(mod => mod.StockHeatmap), {
  loading: () => <Skeleton className="w-full h-[calc(100vh-10rem)]" />,
});
const DynamicCalendar = dynamic(() => import('@/components/economic-calendar').then(mod => mod.EconomicCalendar), {
  loading: () => <Skeleton className="w-full h-[calc(100vh-10rem)]" />,
});
const DynamicStories = dynamic(() => import('@/components/top-stories-page').then(mod => mod.TopStoriesPage), {
  loading: () => <Skeleton className="w-full h-[calc(100vh-10rem)]" />,
});
const DynamicElearning = dynamic(() => import('@/components/e-learning-page').then(mod => mod.ElearningPage), {
  loading: () => <div className="space-y-4"><Skeleton className="h-24 w-full" /><Skeleton className="h-64 w-full" /></div>,
});
const DynamicScreener = dynamic(() => import('@/components/screener-page').then(mod => mod.ScreenerPage), {
  loading: () => <div className="space-y-4"><Skeleton className="h-16 w-full" /><Skeleton className="h-64 w-full" /></div>,
});
const DynamicRiskEngine = dynamic(() => import('@/components/risk-engine-view').then(mod => mod.RiskEngineView), {
  loading: () => <div className="space-y-4"><Skeleton className="h-32 w-full" /><Skeleton className="h-96 w-full" /></div>,
});
const DynamicTerminalDialog = dynamic(() => import('@/components/terminal-command-dialog').then(mod => mod.TerminalCommandDialog), {
  ssr: false,
});
const DynamicPricingModal = dynamic(() => import('@/components/pricing-modal').then(mod => mod.PricingModal), {
  ssr: false,
});


function DashboardViewSkeleton() {
  return (
    <div className="space-y-6">
       <div className="mb-6">
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="h-4 w-1/2 mt-2" />
       </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Skeleton className="h-[400px] w-full" />
        </div>
        <div className="lg:col-span-1">
          <Skeleton className="h-[400px] w-full" />
        </div>
      </div>
       <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mt-6">
        <div className="lg:col-span-5 space-y-6">
          <Skeleton className="h-[700px] w-full" />
        </div>
      </div>
    </div>
  );
}


export default function DashboardPage() {
  const [activeView, setActiveView] = React.useState('dashboard');
  const [selectedMarkets, setSelectedMarkets] = React.useState<string[]>(['stocks']);
  const [scriptsLoaded, setScriptsLoaded] = React.useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = React.useState(false);
  const [isPricingOpen, setIsPricingOpen] = React.useState(false);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const SCRIPT_ID = 'tradingview-widget-script';
      const existingScript = document.getElementById(SCRIPT_ID);
      
      if (!existingScript) {
        const script = document.createElement('script');
        script.id = SCRIPT_ID;
        script.src = 'https://s3.tradingview.com/tv.js';
        script.async = true;
        script.onload = () => {
            setScriptsLoaded(true);
        };
        script.onerror = () => {
            console.error('Failed to load TradingView script.');
        };
        document.head.appendChild(script);
      } else {
        const checkTV = setInterval(() => {
            if ((window as any).TradingView) {
                setScriptsLoaded(true);
                clearInterval(checkTV);
            }
        }, 100);
      }
    }
  }, []);

  // Global Bloomberg Command Palette shortcut (Cmd+K / Ctrl+K)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
  
  const renderContent = () => {
    switch(activeView) {
      case 'dashboard':
        return <DynamicDashboardView selectedMarkets={selectedMarkets} scriptsLoaded={scriptsLoaded} />;
      case 'risk':
        return <DynamicRiskEngine />;
      case 'heatmap':
        return <DynamicHeatmap scriptsLoaded={scriptsLoaded} />;
      case 'calendar':
        return <DynamicCalendar scriptsLoaded={scriptsLoaded} />;
      case 'stories':
        return <DynamicStories scriptsLoaded={scriptsLoaded} />;
      case 'elearning':
        return <DynamicElearning />;
      case 'screener':
        return <DynamicScreener />;
      default:
        return <DynamicDashboardView selectedMarkets={selectedMarkets} scriptsLoaded={scriptsLoaded} />;
    }
  }
  
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar 
          activeView={activeView}
          onViewChange={setActiveView}
          selectedMarkets={selectedMarkets}
          onSelectionChange={setSelectedMarkets}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onOpenPricing={() => setIsPricingOpen(true)}
        />
        <SidebarInset className="flex-1">
          <DashboardHeader 
            onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
            onOpenPricing={() => setIsPricingOpen(true)}
          />
          <main className="p-4 sm:p-6 lg:p-8 space-y-6">
            {renderContent()}
          </main>
          <SupportAgent />
        </SidebarInset>

        <DynamicTerminalDialog 
          open={isCommandPaletteOpen}
          onOpenChange={setIsCommandPaletteOpen}
          onNavigate={(view) => {
            setActiveView(view);
          }}
        />

        <DynamicPricingModal
          open={isPricingOpen}
          onOpenChange={setIsPricingOpen}
        />
      </div>
    </SidebarProvider>
  );
}