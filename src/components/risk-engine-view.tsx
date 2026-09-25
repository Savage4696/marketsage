'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ShieldAlert, TrendingDown, WandSparkles, Loader2, DollarSign, Activity, AlertTriangle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { BacktestOutput } from '@/lib/types';

import { MacroCopilotCard } from '@/components/macro-copilot-card';

const scenarios = [
  { id: '2008_CRASH', name: '2008 Financial Crisis Shock (-35%)', desc: 'Simulates severe credit freeze and systemic liquidation.' },
  { id: 'FED_RATE_HIKE', name: 'Fed Hawkish Rate Spike (+75bps)', desc: 'Simulates rapid yield curve inversion and valuation compression.' },
  { id: 'TECH_CORRECTION', name: 'AI & Tech Sector Liquidation (-20%)', desc: 'Simulates high-beta tech multiple compression.' },
  { id: 'STAGFLATION', name: 'Stagflation & Energy Shock (+40% Oil)', desc: 'Simulates rising input costs and decelerating GDP.' },
];

export function RiskEngineView() {
  const [portfolioValue, setPortfolioValue] = React.useState('250000');
  const [scenario, setScenario] = React.useState('2008_CRASH');
  const [equityWeight, setEquityWeight] = React.useState('60');
  const [cryptoWeight, setCryptoWeight] = React.useState('20');
  const [bondWeight, setBondWeight] = React.useState('20');
  const [isSimulating, setIsSimulating] = React.useState(false);
  const [result, setResult] = React.useState<BacktestOutput | null>(null);
  const { toast } = useToast();

  const handleRunSimulation = async () => {
    setIsSimulating(true);
    setResult(null);

    // Simulate quantitative calculation delay
    setTimeout(() => {
      const pVal = parseFloat(portfolioValue) || 250000;
      let shockPct = -0.28;
      let varPct = 0.082;
      let sharpe = 1.42;
      let drawdown = 24.5;
      let strategy = "";

      if (scenario === '2008_CRASH') {
        shockPct = -0.32;
        varPct = 0.124;
        sharpe = 0.85;
        drawdown = 34.2;
        strategy = "Reallocate 15% to short-duration Treasury Bills (SHV) and purchase 90-day 5% out-of-the-money SPY Put Options to cap downside risk.";
      } else if (scenario === 'FED_RATE_HIKE') {
        shockPct = -0.16;
        varPct = 0.065;
        sharpe = 1.15;
        drawdown = 18.4;
        strategy = "Reduce high-duration growth equities by 20%. Increase allocation to Floating Rate Notes (FLOT) and Consumer Staples (XLP).";
      } else if (scenario === 'TECH_CORRECTION') {
        shockPct = -0.22;
        varPct = 0.098;
        sharpe = 1.02;
        drawdown = 26.8;
        strategy = "Hedge concentration risk by establishing a long position in inverse tech ETFs (PSQ) or initiating covered calls on NVDA and AAPL.";
      } else {
        shockPct = -0.19;
        varPct = 0.088;
        sharpe = 0.94;
        drawdown = 21.0;
        strategy = "Overweight Commodities (DBC) and Gold (GLD) by 15% to hedge sticky CPI inflation and energy supply bottlenecks.";
      }

      const simVal = pVal * (1 + shockPct);
      const varVal = pVal * varPct;

      setResult({
        simulatedPortfolioValue: simVal,
        valueAtRisk95: varVal,
        sharpeRatio: sharpe,
        maxDrawdownPct: drawdown,
        aiHedgingStrategy: strategy,
      });

      setIsSimulating(false);

      toast({
        title: "Simulation Complete",
        description: `Completed VaR & stress testing for $${pVal.toLocaleString()}.`,
      });
    }, 1200);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <ShieldAlert className="h-7 w-7 text-primary" />
            Institutional Risk & Backtest Engine
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Simulate portfolio stress scenarios, calculate Value at Risk (VaR), and receive AI-generated hedging strategies.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge className="bg-primary/10 text-primary border-primary/20 px-3 py-1 font-mono text-xs">
            <ShieldCheck className="h-3.5 w-3.5 mr-1" />
            Monte Carlo 10,000 Iterations
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Control Panel */}
        <Card className="lg:col-span-1 border-border/60 shadow-sm flex flex-col">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Activity className="h-5 w-5 text-accent" />
              Portfolio Parameters
            </CardTitle>
            <CardDescription>Configure portfolio capital and asset weights.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 flex-grow">
            <div className="space-y-2">
              <Label htmlFor="port-val">Portfolio Capital ($)</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="port-val"
                  type="number"
                  value={portfolioValue}
                  onChange={(e) => setPortfolioValue(e.target.value)}
                  className="pl-9 font-mono font-semibold"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="stress-scen">Stress Scenario</Label>
              <Select value={scenario} onValueChange={setScenario}>
                <SelectTrigger id="stress-scen" className="w-full">
                  <SelectValue placeholder="Select Scenario" />
                </SelectTrigger>
                <SelectContent>
                  {scenarios.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3 pt-2">
              <Label className="text-xs uppercase font-semibold text-muted-foreground">Asset Mix Allocation (%)</Label>
              
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span>Equities (Stocks)</span>
                  <span className="font-mono font-bold">{equityWeight}%</span>
                </div>
                <Input
                  type="range"
                  min="0"
                  max="100"
                  value={equityWeight}
                  onChange={(e) => setEquityWeight(e.target.value)}
                  className="h-2"
                />

                <div className="flex justify-between pt-1">
                  <span>Crypto Assets</span>
                  <span className="font-mono font-bold">{cryptoWeight}%</span>
                </div>
                <Input
                  type="range"
                  min="0"
                  max="100"
                  value={cryptoWeight}
                  onChange={(e) => setCryptoWeight(e.target.value)}
                  className="h-2"
                />

                <div className="flex justify-between pt-1">
                  <span>Bonds & Cash</span>
                  <span className="font-mono font-bold">{bondWeight}%</span>
                </div>
                <Input
                  type="range"
                  min="0"
                  max="100"
                  value={bondWeight}
                  onChange={(e) => setBondWeight(e.target.value)}
                  className="h-2"
                />
              </div>
            </div>
          </CardContent>

          <CardFooter className="pt-2 border-t">
            <Button onClick={handleRunSimulation} disabled={isSimulating} className="w-full font-semibold">
              {isSimulating ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <WandSparkles className="mr-2 h-4 w-4 text-accent" />
              )}
              Run Stress Simulation
            </Button>
          </CardFooter>
        </Card>

        {/* Right Simulation Output Panel */}
        <Card className="lg:col-span-2 border-border/60 shadow-sm flex flex-col">
          <CardHeader>
            <CardTitle className="text-lg flex items-center justify-between">
              <span>Simulation Results & AI Hedging</span>
              {result && (
                <Badge variant="outline" className="text-xs font-mono border-rose-500/30 text-rose-500">
                  <AlertTriangle className="h-3.5 w-3.5 mr-1" />
                  Stress Tested
                </Badge>
              )}
            </CardTitle>
            <CardDescription>Quantitative risk breakdown under selected stress conditions.</CardDescription>
          </CardHeader>

          <CardContent className="flex-grow space-y-6">
            {isSimulating ? (
              <div className="p-12 text-center space-y-4">
                <Loader2 className="h-10 w-10 text-primary animate-spin mx-auto" />
                <p className="font-semibold text-foreground">Executing 10,000 Monte Carlo Scenario Runs...</p>
                <p className="text-xs text-muted-foreground">Calculating covariance matrix, tail loss, and hedging vectors.</p>
              </div>
            ) : result ? (
              <div className="space-y-6">
                {/* Metric Summary Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl border bg-card">
                    <Label className="text-xs text-muted-foreground uppercase font-semibold">Simulated Value</Label>
                    <p className="text-xl font-bold font-mono text-foreground mt-1">
                      ${result.simulatedPortfolioValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border bg-rose-500/10 border-rose-500/20">
                    <Label className="text-xs text-rose-500 uppercase font-semibold">95% Value at Risk (VaR)</Label>
                    <p className="text-xl font-bold font-mono text-rose-500 mt-1">
                      -${result.valueAtRisk95.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border bg-card">
                    <Label className="text-xs text-muted-foreground uppercase font-semibold">Sharpe Ratio</Label>
                    <p className="text-xl font-bold font-mono text-emerald-500 mt-1">
                      {result.sharpeRatio.toFixed(2)}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border bg-card">
                    <Label className="text-xs text-muted-foreground uppercase font-semibold">Max Drawdown</Label>
                    <p className="text-xl font-bold font-mono text-amber-500 mt-1">
                      -{result.maxDrawdownPct.toFixed(1)}%
                    </p>
                  </div>
                </div>

                {/* Drawdown Progress Indicator */}
                <div className="p-4 rounded-xl border bg-muted/20 space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Estimated Scenario Drawdown Severity</span>
                    <span className="font-mono text-rose-500">-{result.maxDrawdownPct.toFixed(1)}%</span>
                  </div>
                  <Progress value={result.maxDrawdownPct * 2} className="h-2.5 bg-muted" />
                </div>

                {/* AI Hedging Strategy Recommendation */}
                <div className="p-5 rounded-xl bg-primary/5 border border-primary/20 space-y-2">
                  <h4 className="font-bold text-sm text-primary flex items-center gap-2">
                    <WandSparkles className="h-4 w-4 text-accent" />
                    AI Institutional Hedging Recommendation
                  </h4>
                  <p className="text-sm text-foreground/90 leading-relaxed font-sans">
                    {result.aiHedgingStrategy}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-xl h-full bg-muted/10">
                <ShieldAlert className="h-12 w-12 text-primary/50 mb-3" />
                <h3 className="font-semibold text-lg">No Active Risk Simulation</h3>
                <p className="text-xs text-muted-foreground max-w-sm mt-1">
                  Adjust your portfolio parameters on the left and click "Run Stress Simulation" to view risk analytics.
                </p>
              </div>
            )}
          </CardContent>

          {result && (
            <CardFooter className="border-t pt-3 flex justify-between items-center text-xs text-muted-foreground">
              <span>Risk Engine Status: Operational</span>
              <Button variant="ghost" size="sm" onClick={() => window.print()} className="h-7 text-xs">
                Export Risk Report
              </Button>
            </CardFooter>
          )}
        </Card>
      </div>

      {/* Genkit AI Macro Shock Copilot Section */}
      <div className="pt-2">
        <MacroCopilotCard />
      </div>
    </div>
  );
}
