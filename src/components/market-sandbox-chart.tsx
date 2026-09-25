
'use client';

import React, { useEffect, useRef, useState, memo, useId } from 'react';
import { useTheme } from 'next-themes';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { generateTradeRecommendation } from '@/ai/flows/generate-trade-recommendation';
import { generateFinancialReport } from '@/ai/flows/generate-financial-report';
import type { TradeRecommendation } from '@/lib/types';
import { Loader2, WandSparkles, FileText, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { marked } from 'marked';


const TradingViewWidget = memo(function TradingViewWidget({ symbol, timeframe, onSymbolChange }: { symbol: string; timeframe: string, onSymbolChange: (newSymbol: string) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<any>(null);
  const chartId = `tradingview_widget_${useId()}`;
  const { theme } = useTheme();

  useEffect(() => {
      const initializeWidget = () => {
        if (!containerRef.current || typeof (window as any).TradingView === 'undefined') {
          return;
        }

        if (widgetRef.current) {
          widgetRef.current.remove();
          widgetRef.current = null;
        }
        
        containerRef.current.innerHTML = '';
        
        const widgetOptions = {
          autosize: true,
          symbol: symbol,
          interval: timeframe,
          timezone: "Etc/UTC",
          theme: theme === 'dark' ? 'dark' : 'light',
          style: "1",
          locale: "en",
          enable_publishing: false,
          allow_symbol_change: true,
          container_id: chartId,
          hide_side_toolbar: false,
          details: true,
          hotlist: false,
          calendar: false,
          studies: ["RSI", "MACD", "MAExp"],
          onReady: (widget: any) => {
            widgetRef.current = widget;
            widget.subscribe('symbol_change', (newSymbolData: { ticker: string }) => {
              if (newSymbolData && newSymbolData.ticker) {
                onSymbolChange(newSymbolData.ticker);
              }
            });
          },
        };

        const widget = new (window as any).TradingView.widget(widgetOptions);
        
        widgetRef.current = widget;
      };
      
      if(containerRef.current) {
        containerRef.current.id = chartId;
      }
      initializeWidget();

  }, [symbol, timeframe, theme, chartId, onSymbolChange]);


  return (
      <div ref={containerRef} id={chartId} className="h-full w-full" />
  );
});
TradingViewWidget.displayName = 'TradingViewWidget';

const timeframes = [
    { value: '1', label: '1 Minute' },
    { value: '5', label: '5 Minutes' },
    { value: '15', label: '15 Minutes' },
    { value: '60', label: '1 Hour' },
    { value: '240', label: '4 Hours' },
    { value: 'D', label: '1 Day' },
    { value: 'W', label: '1 Week' },
];


export function MarketSandboxChart() {
  const defaultSymbol = 'NASDAQ:AAPL';
  const [currentSymbol, setCurrentSymbol] = useState(defaultSymbol);
  const [symbolInput, setSymbolInput] = useState(defaultSymbol);
  const [riskPercent, setRiskPercent] = useState(1);
  const [timeframe, setTimeframe] = useState('D');
  const [recommendation, setRecommendation] = useState<TradeRecommendation | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();
  const { theme } = useTheme();
  
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [report, setReport] = useState<string | null>(null);

  const handleSymbolChange = (newSymbol: string) => {
    setCurrentSymbol(newSymbol);
    setSymbolInput(newSymbol);
    setRecommendation(null);
    setReport(null);
  };
  
  const handleSymbolSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if(symbolInput) {
          handleSymbolChange(symbolInput.toUpperCase());
      }
  }

  const handleGenerateRecommendation = async () => {
    setIsAnalyzing(true);
    setRecommendation(null);
    try {
      const result = await generateTradeRecommendation({ symbol: currentSymbol, riskPercent, timeframe });
      setRecommendation(result);
    } catch (error) {
      console.error("Failed to generate trade recommendation:", error);
      const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred.";
      setRecommendation({
        signal: 'ERROR',
        confidence: 0,
        entryPrice: 0,
        stopLoss: 0,
        takeProfit: 0,
        rationale: `Failed to get recommendation: ${errorMessage}`,
      });
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: errorMessage,
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerateReport = async () => {
    setIsGeneratingReport(true);
    setReport(null);
    try {
        const result = await generateFinancialReport({ symbol: currentSymbol });
        const htmlContent = await marked.parse(result.report);
        setReport(htmlContent);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred.';
        setReport(`<div class="text-red-500">Failed to generate report: ${errorMessage}</div>`);
        toast({
            variant: "destructive",
            title: "Report Generation Failed",
            description: errorMessage,
        });
    } finally {
        setIsGeneratingReport(false);
    }
  };

  const AnalysisResult = ({ recommendation }: { recommendation: TradeRecommendation }) => {
    const isBuy = recommendation.signal === 'BUY';
    const isSell = recommendation.signal === 'SELL';
    
    if (recommendation.signal === 'ERROR') {
        return (
            <div className="text-center text-destructive p-4 border border-destructive/50 rounded-lg">
                <p className="font-bold">Analysis Failed</p>
                <p className="text-sm">{recommendation.rationale}</p>
            </div>
        )
    }

    if (recommendation.signal === 'HOLD') {
        return (
            <div className="text-center text-muted-foreground p-4 border rounded-lg">
                <p className="font-bold text-lg">HOLD</p>
                <p className="text-sm">{recommendation.rationale}</p>
            </div>
        )
    }


    const riskAmount = Math.abs(recommendation.entryPrice - recommendation.stopLoss);
    const rewardAmount = Math.abs(recommendation.takeProfit - recommendation.entryPrice);
    const rrRatio = riskAmount > 0 ? (rewardAmount / riskAmount).toFixed(2) : '1.50';

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-5 border rounded-xl bg-card/60 backdrop-blur-sm shadow-sm">
            <div className="md:col-span-1 flex flex-col items-center justify-center space-y-2 p-4 rounded-lg bg-muted/40 border">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">AI Signal</h3>
                <Badge className={cn("text-2xl font-bold px-6 py-2 shadow-sm", isBuy ? "bg-emerald-500 hover:bg-emerald-600 text-white" : isSell ? "bg-rose-500 hover:bg-rose-600 text-white" : "bg-slate-500 hover:bg-slate-600 text-white")}>
                    {recommendation.signal}
                </Badge>
                {(isBuy || isSell) && (
                  <Badge variant="outline" className="text-xs font-mono border-primary/30 text-primary">
                    R:R Ratio {rrRatio} : 1
                  </Badge>
                )}
            </div>
            <div className="md:col-span-2 grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-lg bg-muted/30 border">
                    <Label className="text-xs text-muted-foreground uppercase font-semibold">Entry Price</Label>
                    <p className="text-xl font-bold font-mono text-foreground">${recommendation.entryPrice.toFixed(2)}</p>
                </div>
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20">
                    <Label className="text-xs text-rose-500 uppercase font-semibold">Stop Loss</Label>
                    <p className="text-xl font-bold font-mono text-rose-500">${recommendation.stopLoss.toFixed(2)}</p>
                </div>
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <Label className="text-xs text-emerald-500 uppercase font-semibold">Take Profit</Label>
                    <p className="text-xl font-bold font-mono text-emerald-500">${recommendation.takeProfit.toFixed(2)}</p>
                </div>
            </div>
            <div className="md:col-span-3">
                <div className="flex justify-between items-center mb-1">
                  <Label className="text-xs font-semibold uppercase text-muted-foreground">Analysis Confidence</Label>
                  <span className="font-bold text-xs font-mono text-primary">{recommendation.confidence.toFixed(0)}%</span>
                </div>
                <Progress value={recommendation.confidence} className="h-2 w-full" />
            </div>
            <div className="md:col-span-3 pt-1">
                <Label className="text-xs font-semibold uppercase text-muted-foreground">Rationale & Strategy</Label>
                <p className="text-sm text-foreground/90 mt-1 leading-relaxed bg-muted/20 p-3 rounded-lg border italic">
                  "{recommendation.rationale}"
                </p>
            </div>
        </div>
    )
  }

  const quickSymbols = ['NASDAQ:AAPL', 'NASDAQ:NVDA', 'NASDAQ:TSLA', 'BINANCE:BTCUSDT', 'FX:EURUSD', 'NASDAQ:AMZN'];

  return (
    <Dialog open={isReportOpen} onOpenChange={setIsReportOpen}>
      <Card className="border-border/60 shadow-sm">
        <CardHeader>
            <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4">
                <div>
                    <CardTitle className="text-xl flex items-center gap-2">
                      Market Sandbox Chart
                    </CardTitle>
                    <CardDescription>Live interactive trading view and technical AI engine.</CardDescription>
                </div>
                
                <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                      {quickSymbols.map(sym => (
                        <Button
                          key={sym}
                          variant={currentSymbol === sym ? "default" : "outline"}
                          size="sm"
                          className="h-7 text-xs font-mono px-2.5 rounded-lg"
                          onClick={() => handleSymbolChange(sym)}
                        >
                          {sym.replace(/.*:/, '')}
                        </Button>
                      ))}
                    </div>

                    <form onSubmit={handleSymbolSubmit} className="flex items-center gap-1.5 w-full sm:w-auto">
                        <Input 
                            placeholder="Symbol e.g. TSLA"
                            value={symbolInput}
                            onChange={(e) => setSymbolInput(e.target.value)}
                            className="w-full sm:w-[130px] h-8 text-xs font-mono"
                        />
                        <Button type="submit" size="sm" className="h-8 px-2.5" aria-label="Change Symbol">
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                    </form>
                </div>
            </div>
        </CardHeader>
        <CardContent className="h-[500px] p-0 border-y">
          <div key={`${theme}-${currentSymbol}`} className="h-full w-full">
            <TradingViewWidget symbol={currentSymbol} timeframe={timeframe} onSymbolChange={handleSymbolChange}/>
          </div>
        </CardContent>
        <CardFooter className="flex-col items-start pt-6 space-y-4">
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="risk-slider" className="font-semibold">Risk Percentage: {riskPercent}%</Label>
                <p className="text-xs text-muted-foreground">Define your max risk for the trade.</p>
                <Slider
                  id="risk-slider"
                  min={0.25}
                  max={5}
                  step={0.25}
                  value={[riskPercent]}
                  onValueChange={(value) => setRiskPercent(value[0])}
                  className="w-full mt-2"
                  disabled={isAnalyzing}
                />
              </div>
              <div>
                  <Label htmlFor="timeframe-select" className="font-semibold">Analysis Timeframe</Label>
                  <p className="text-xs text-muted-foreground">Select the primary chart timeframe.</p>
                  <Select value={timeframe} onValueChange={setTimeframe} disabled={isAnalyzing}>
                      <SelectTrigger id="timeframe-select" className="w-full mt-2">
                          <SelectValue placeholder="Select timeframe" />
                      </SelectTrigger>
                      <SelectContent>
                          {timeframes.map(tf => (
                              <SelectItem key={tf.value} value={tf.value}>{tf.label}</SelectItem>
                          ))}
                      </SelectContent>
                  </Select>
              </div>
          </div>
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button onClick={handleGenerateRecommendation} disabled={isAnalyzing} className="w-full">
                {isAnalyzing ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <WandSparkles className="mr-2 h-4 w-4" />
                )}
                Generate Trade Recommendation
            </Button>
            <DialogTrigger asChild>
                <Button onClick={handleGenerateReport} disabled={isAnalyzing || isGeneratingReport} className="w-full" variant="outline">
                    {isGeneratingReport ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                        <FileText className="mr-2 h-4 w-4" />
                    )}
                    Deep Dive
                </Button>
            </DialogTrigger>
          </div>
          <div className="w-full pt-4">
              {isAnalyzing && (
                  <div className="space-y-4 p-4 border rounded-lg">
                      <Skeleton className="h-8 w-1/3 mx-auto" />
                      <div className="grid grid-cols-3 gap-4">
                          <Skeleton className="h-10 w-full" />
                          <Skeleton className="h-10 w-full" />
                          <Skeleton className="h-10 w-full" />
                      </div>
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-12 w-full" />
                  </div>
              )}
              {recommendation && <AnalysisResult recommendation={recommendation} />}
          </div>
        </CardFooter>
      </Card>
      <DialogContent className="sm:max-w-3xl h-[90vh]">
        <DialogHeader>
            <DialogTitle>Deep Dive: {currentSymbol}</DialogTitle>
            <DialogDescription>A comprehensive AI-generated financial report.</DialogDescription>
        </DialogHeader>
        <div className="h-full overflow-y-auto pr-4">
            {isGeneratingReport ? (
                <div className="space-y-4">
                    <Skeleton className="h-6 w-1/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-4/5" />
                    <Skeleton className="h-6 w-1/3 mt-4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                </div>
            ) : (
                report && <div className="prose dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: report }} />
            )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

    
