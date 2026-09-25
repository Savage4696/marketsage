'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { BrainCircuit, Sparkles, TrendingUp, TrendingDown, ShieldAlert, Loader2, ArrowUpRight, Zap } from 'lucide-react';
import { runMacroScenarioAction } from '@/app/actions/macro-actions';
import type { MacroScenarioOutput } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

const PRESET_SCENARIOS = [
  'Fed 50bps Rate Cut & USD Weakness',
  'Stagflation & Crude Oil Supply Shock',
  'AI Earnings Expansion & Bull Rally',
  'Credit Spread Widening & Recession Risk',
];

export function MacroCopilotCard() {
  const [selectedScenario, setSelectedScenario] = React.useState('Fed 50bps Rate Cut & USD Weakness');
  const [tickersInput, setTickersInput] = React.useState('AAPL, NVDA, BTCUSD, GOLD');
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<MacroScenarioOutput | null>(null);
  const { toast } = useToast();

  const handleRunSimulation = async (scenarioOverride?: string) => {
    const scenario = scenarioOverride || selectedScenario;
    setLoading(true);
    try {
      const tickers = tickersInput
        .split(',')
        .map((t) => t.trim().toUpperCase())
        .filter((t) => t.length > 0);

      const res = await runMacroScenarioAction({
        scenarioName: scenario,
        portfolioTickers: tickers.length > 0 ? tickers : ['AAPL', 'NVDA', 'BTCUSD', 'GOLD'],
      });
      setResult(res);
      toast({
        title: "Genkit Macro Analysis Complete",
        description: `Simulated portfolio impact for ${scenario}.`,
      });
    } catch (err) {
      console.error('Error running macro simulation:', err);
      toast({
        title: "Simulation Warning",
        description: "Falling back to hedge fund simulation models.",
      });
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    // Run initial simulation on mount
    handleRunSimulation();
  }, []);

  return (
    <Card className="border-border/60 shadow-md bg-card overflow-hidden">
      <CardHeader className="pb-4 bg-gradient-to-r from-primary/10 via-accent/5 to-transparent border-b">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-lg flex items-center gap-2 font-bold">
              <BrainCircuit className="h-5 w-5 text-primary animate-pulse" />
              Genkit AI Macro Scenario Copilot
            </CardTitle>
            <CardDescription className="text-xs">
              Simulate macro shock transmission channels & options hedging strategies
            </CardDescription>
          </div>
          <Badge variant="outline" className="font-mono text-xs border-primary/40 bg-primary/10 text-primary w-fit">
            POWERED BY GENKIT AI
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-5 space-y-5">
        {/* Preset Buttons */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Select Macro Shock Regime
          </p>
          <div className="flex flex-wrap gap-2">
            {PRESET_SCENARIOS.map((sc) => (
              <button
                key={sc}
                onClick={() => {
                  setSelectedScenario(sc);
                  handleRunSimulation(sc);
                }}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-all text-left font-medium ${
                  selectedScenario === sc
                    ? 'border-primary bg-primary/15 text-primary font-semibold shadow-sm'
                    : 'border-border/60 hover:bg-muted/60 text-muted-foreground'
                }`}
              >
                {sc}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Input & Trigger Bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              value={tickersInput}
              onChange={(e) => setTickersInput(e.target.value)}
              placeholder="Portfolio tickers (e.g. AAPL, NVDA, BTCUSD, GOLD)..."
              className="h-9 text-xs font-mono"
            />
          </div>
          <Button
            onClick={() => handleRunSimulation()}
            disabled={loading}
            size="sm"
            className="h-9 gap-2 font-semibold shadow-sm shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing Macro Regimes...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-amber-300" />
                Run AI Stress Test
              </>
            )}
          </Button>
        </div>

        {/* AI Results Output */}
        {result && (
          <div className="space-y-4 pt-2 border-t">
            {/* Top Summary Banner */}
            <div className="p-4 rounded-xl bg-muted/40 border space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-foreground flex items-center gap-1.5">
                  <Zap className="h-4 w-4 text-amber-500" />
                  {result.scenarioTitle}
                </span>
                <Badge
                  className={`font-mono text-xs font-bold ${
                    result.projectedPortfolioImpactPct >= 0
                      ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
                      : 'bg-rose-500/15 text-rose-500 border-rose-500/30'
                  }`}
                  variant="outline"
                >
                  {result.projectedPortfolioImpactPct >= 0 ? '+' : ''}
                  {result.projectedPortfolioImpactPct}% Est. Portfolio Impact
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {result.macroSummary}
              </p>
            </div>

            {/* Ticker Breakdown Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {result.assetImpacts.map((asset) => (
                <div
                  key={asset.ticker}
                  className="p-3.5 rounded-lg border bg-card hover:border-primary/40 transition-all space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-foreground text-sm flex items-center gap-1">
                      {asset.ticker}
                      <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
                    </span>
                    <span
                      className={`font-mono font-bold ${
                        asset.projectedReturnPct >= 0 ? 'text-emerald-500' : 'text-rose-500'
                      }`}
                    >
                      {asset.projectedReturnPct >= 0 ? '+' : ''}
                      {asset.projectedReturnPct}%
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Risk Driver: <strong className="text-foreground font-normal">{asset.riskFactor}</strong></span>
                    <Badge variant="secondary" className="text-[10px] uppercase font-mono">
                      {asset.sensitivityTier} SENSITIVITY
                    </Badge>
                  </div>

                  <div className="p-2 rounded bg-muted/50 text-[11px] font-mono text-foreground flex items-center gap-1.5 border border-border/40">
                    <ShieldAlert className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                    <span className="truncate">{asset.hedgingAction}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Institutional Recommendation Box */}
            <div className="p-3.5 rounded-lg border border-amber-500/30 bg-amber-500/10 text-xs space-y-1">
              <span className="font-bold text-amber-600 dark:text-amber-400 uppercase font-mono tracking-wider flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                Institutional Portfolio Allocation Advice:
              </span>
              <p className="text-foreground/90 leading-relaxed font-medium">
                {result.institutionalRecommendation}
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
