'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import {
  Sparkles,
  Compass,
  Upload,
  WandSparkles,
  Loader2,
  Image as ImageIcon,
  XCircle,
  Lightbulb,
  Globe,
  Search,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  Cpu,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { generateMarketInsights } from '@/ai/flows/generate-market-insights';
import { analyzeChartImage } from '@/ai/flows/analyze-chart-image';
import { executeMarketResearch, MarketResearchOutput } from '@/ai/flows/market-research-flow';
import { cn, parseResearchContent } from '@/lib/utils';
import type { InsightDetail } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

type MarketInsightsCardProps = {
  selectedMarkets: string[];
};

const presetPrompts = [
  "RSI & MACD Divergence",
  "Support & Resistance Levels",
  "Trend Continuation / Reversal",
  "Candlestick Patterns",
];

const researchPresets = [
  "NVIDIA Blackwell Demand & Hyperscaler CapEx",
  "Fed Rate Cut Path & Inflation CPI",
  "Bitcoin Spot ETF Institutional Inflows",
  "Crude Oil & Geopolitical Risk Premium",
];

function formatCleanText(str: string): string {
  if (!str) return '';
  const trimmed = str.trim();
  // If the LLM returned a long string in 100% ALL CAPS, normalize to sentence case for readability
  if (trimmed.length > 25 && trimmed === trimmed.toUpperCase()) {
    return trimmed.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase());
  }
  return trimmed;
}

function parseSubListItems(raw: string): string[] {
  // Strip leading label like "CATALYSTS:" or "CONTRARIAN RISKS:"
  const clean = raw
    .replace(/^[-—•\s]*(?:KEY\s+)?CATALYSTS\s*:\s*/i, '')
    .replace(/^[-—•\s]*(?:CONTRARIAN RISKS|INVALIDATION TRIGGERS)(?:\s*\/[^\n:]*)?\s*:\s*/i, '')
    .trim();

  if (!clean) return [];

  // Split on list markers: inline " - ", newlines with "- ", "• ", etc.
  const parts = clean
    .split(/(?:^|\n|\s+)[-—•]\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  if (parts.length > 0) {
    return parts;
  }
  return [clean];
}

function CatalystsOrRisksCard({
  type,
  text,
}: {
  type: 'catalysts' | 'risks';
  text: string;
}) {
  const isCatalyst = type === 'catalysts';
  const items = parseSubListItems(text);

  return (
    <div
      className={cn(
        'rounded-lg p-3.5 space-y-2.5 my-2.5 border transition-all shadow-sm',
        isCatalyst
          ? 'bg-card/70 border-emerald-500/25 dark:bg-emerald-950/10'
          : 'bg-card/70 border-amber-500/30 dark:bg-amber-950/15'
      )}
    >
      <div
        className={cn(
          'flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider',
          isCatalyst
            ? 'text-emerald-600 dark:text-emerald-400'
            : 'text-amber-600 dark:text-amber-400'
        )}
      >
        {isCatalyst ? (
          <>
            <Zap className="h-3.5 w-3.5 text-emerald-500" />
            Upcoming Catalysts & Macro Drivers
          </>
        ) : (
          <>
            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
            Contrarian Risks & Invalidation Triggers
          </>
        )}
      </div>

      <div className="space-y-2 text-xs sm:text-sm font-sans leading-relaxed text-foreground/90">
        {items.map((item, idx) => {
          const readable = formatCleanText(item);
          const colonIdx = readable.indexOf(':');

          // Highlight bold topic label if present before colon
          if (colonIdx > 0 && colonIdx < 80) {
            const title = readable.slice(0, colonIdx).trim();
            const desc = readable.slice(colonIdx + 1).trim();

            return (
              <div key={idx} className="flex items-start gap-2 pl-0.5">
                <span
                  className={cn(
                    'font-bold select-none mt-0.5 text-sm',
                    isCatalyst ? 'text-emerald-500' : 'text-amber-500'
                  )}
                >
                  •
                </span>
                <div>
                  <span className="font-semibold text-foreground">{title}: </span>
                  <span className="text-foreground/85">{desc}</span>
                </div>
              </div>
            );
          }

          return (
            <div key={idx} className="flex items-start gap-2 pl-0.5">
              <span
                className={cn(
                  'font-bold select-none mt-0.5 text-sm',
                  isCatalyst ? 'text-emerald-500' : 'text-amber-500'
                )}
              >
                •
              </span>
              <span className="text-foreground/85">{readable}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function isMainSectionHeader(text: string): boolean {
  const trimmed = text.trim();
  // True section titles are single-line and concise (< 80 chars)
  if (trimmed.length > 80 || trimmed.includes('\n')) return false;
  // Match "1. EXECUTIVE SUMMARY & WHAT CHANGED", "4. CATALYSTS & CONTRARIAN RISKS"
  if (/^\d+\.\s+[A-Za-z0-9\s&/\-_—:()]+$/i.test(trimmed)) return true;
  // Match exact standalone section titles without numbers
  if (/^(EXECUTIVE SUMMARY(\s*&.*)?|QUANTITATIVE METRICS(\s*&.*)?|ACTIONABLE TRADE(\s*&.*)?|CATALYSTS\s*&\s*CONTRARIAN RISKS)$/i.test(trimmed)) return true;
  return false;
}

function ResearchReportRenderer({ content }: { content: string }) {
  const sections = parseResearchContent(content);

  return (
    <div className="space-y-4">
      {sections.map((section, sIdx) => {
        if (section.type === 'table') {
          return (
            <div key={sIdx} className="overflow-x-auto rounded-lg border border-border/70 bg-card/70 shadow-sm my-3">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-muted/70 text-muted-foreground uppercase text-[10px] tracking-wider font-semibold border-b border-border/60">
                  <tr>
                    {section.headers.map((h, hIdx) => (
                      <th key={hIdx} className="px-3.5 py-2.5 font-bold whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {section.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-muted/40 transition-colors">
                      {row.map((cell, cIdx) => {
                        const isBullish = /bullish|long|buy|\+\d/i.test(cell);
                        const isBearish = /bearish|short|sell|\-\d+(\.\d+)?%/i.test(cell);
                        const isNumeric = /[\$\%]|bps|1\s*:\s*\d/i.test(cell);

                        return (
                          <td key={cIdx} className="px-3.5 py-2.5 whitespace-nowrap">
                            {isBullish ? (
                              <Badge variant="outline" className="border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 font-mono text-[11px] font-semibold">
                                {cell}
                              </Badge>
                            ) : isBearish ? (
                              <Badge variant="outline" className="border-rose-500/30 text-rose-600 dark:text-rose-400 bg-rose-500/10 font-mono text-[11px] font-semibold">
                                {cell}
                              </Badge>
                            ) : isNumeric ? (
                              <span className="font-mono text-foreground font-semibold">
                                {cell}
                              </span>
                            ) : (
                              <span className="text-foreground/90 font-medium">
                                {cell}
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        // Text Section
        const paragraphs = section.content.split('\n\n').filter((p) => p.trim().length > 0);

        return (
          <div key={sIdx} className="space-y-3">
            {paragraphs.map((p, pIdx) => {
              if (isMainSectionHeader(p)) {
                return (
                  <div key={pIdx} className="pt-2 first:pt-0">
                    <h4 className="text-xs font-bold text-primary uppercase tracking-wider border-b border-border/50 pb-1.5 flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-accent" />
                      {p}
                    </h4>
                  </div>
                );
              }

              const isCatalystsBlock = /(?:^|\n)\s*(?:[-—•]\s*)?(?:KEY\s+)?CATALYSTS\s*:/i.test(p);
              const isRisksBlock = /(?:^|\n)\s*(?:[-—•]\s*)?(?:CONTRARIAN RISKS|INVALIDATION TRIGGERS)/i.test(p);

              // If paragraph contains both Catalysts and Contrarian Risks, cleanly split them into separate cards
              if (isCatalystsBlock && isRisksBlock) {
                const splitParts = p.split(/(?=(?:^|\n)\s*(?:[-—•]\s*)?(?:CONTRARIAN RISKS|INVALIDATION TRIGGERS))/i);
                const catPart = splitParts[0] || '';
                const riskPart = splitParts.slice(1).join('\n') || '';

                return (
                  <div key={pIdx} className="space-y-3">
                    {catPart.trim() && <CatalystsOrRisksCard type="catalysts" text={catPart} />}
                    {riskPart.trim() && <CatalystsOrRisksCard type="risks" text={riskPart} />}
                  </div>
                );
              }

              if (isCatalystsBlock) {
                return <CatalystsOrRisksCard key={pIdx} type="catalysts" text={p} />;
              }

              if (isRisksBlock) {
                return <CatalystsOrRisksCard key={pIdx} type="risks" text={p} />;
              }

              const lines = p.split('\n');
              return (
                <div key={pIdx} className="space-y-1.5 text-xs sm:text-sm leading-relaxed text-foreground/90 font-sans">
                  {lines.map((line, lIdx) => {
                    const trimmed = line.trim();
                    if (trimmed.startsWith('•')) {
                      return (
                        <div key={lIdx} className="flex items-start gap-2 pl-2">
                          <span className="text-primary font-bold select-none">•</span>
                          <span>{trimmed.replace(/^•\s*/, '')}</span>
                        </div>
                      );
                    }
                    return <p key={lIdx}>{trimmed}</p>;
                  })}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export function MarketInsightsCard({ selectedMarkets }: MarketInsightsCardProps) {
  const [activeTab, setActiveTab] = React.useState<'macro' | 'research' | 'vision'>('macro');

  // Macro Insights State
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [insights, setInsights] = React.useState<InsightDetail[] | null>(null);

  // Vision State
  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [imagePreview, setImagePreview] = React.useState<string | null>(null);
  const [prompt, setPrompt] = React.useState('');
  const [isAnalyzing, setIsAnalyzing] = React.useState(false);
  const [chartAnalysis, setChartAnalysis] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Live Web Research State
  const [researchQuery, setResearchQuery] = React.useState('NVIDIA Blackwell demand and AI infrastructure CapEx');
  const [isResearching, setIsResearching] = React.useState(false);
  const [researchResult, setResearchResult] = React.useState<MarketResearchOutput | null>(null);
  const [preferredModel, setPreferredModel] = React.useState<'qwen' | 'gemini'>('qwen');

  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) {
        toast({
          variant: "destructive",
          title: "Image Too Large",
          description: "Please upload an image smaller than 4MB.",
        });
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleClearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setPrompt('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyzeClick = async () => {
    if (imagePreview) {
      setIsAnalyzing(true);
      setChartAnalysis(null);
      try {
        const result = await analyzeChartImage({ imageDataUri: imagePreview, prompt });
        setChartAnalysis(result.analysis);
      } catch (error) {
        console.error("Error analyzing chart image:", error);
        toast({
          variant: "destructive",
          title: "Error Analyzing Image",
          description: error instanceof Error ? error.message : "An unexpected error occurred.",
        });
      } finally {
        setIsAnalyzing(false);
      }
    }
  };

  const handleGenerateInsights = async () => {
    if (selectedMarkets.length === 0) {
      toast({
        variant: "destructive",
        title: "No Markets Selected",
        description: "Please select at least one market category in the sidebar to generate insights.",
      });
      return;
    }
    setIsGenerating(true);
    setInsights(null);
    try {
      const result = await generateMarketInsights({ marketCategories: selectedMarkets });
      if (result && Array.isArray(result.insights)) {
        setInsights(result.insights);
      } else {
        throw new Error('Received invalid market insights payload.');
      }
    } catch (error) {
      console.error("Error generating market insights:", error);
      toast({
        variant: "destructive",
        title: "Error Generating Insights",
        description: error instanceof Error ? error.message : "An unexpected error occurred.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExecuteResearch = async (overrideQuery?: string) => {
    const targetQuery = overrideQuery || researchQuery;
    if (!targetQuery.trim()) {
      toast({
        variant: "destructive",
        title: "Query Required",
        description: "Please enter a market research topic or select a preset.",
      });
      return;
    }

    setIsResearching(true);
    try {
      const output = await executeMarketResearch({
        query: targetQuery,
        preferredModel,
        maxSources: 5,
      });
      if (output) {
        setResearchResult(output);
        toast({
          title: "Live Web Intelligence Synthesized",
          description: `Grounded via ${output.searchEngine || 'Live Web'} • Analyzed by ${output.provider || 'AI'}`,
        });
      } else {
        throw new Error('Research synthesis returned empty result.');
      }
    } catch (error) {
      console.error("Error executing market research:", error);
      toast({
        variant: "destructive",
        title: "Research Failed",
        description: error instanceof Error ? error.message : "Multi-model research failed.",
      });
    } finally {
      setIsResearching(false);
    }
  };

  const defaultAccordionValue = insights && insights.length > 0 ? [insights[0].category] : [];

  return (
    <Card className="w-full flex flex-col min-h-[460px] border-border/60 shadow-sm">
      <CardHeader className="pb-3 border-b bg-muted/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-lg flex items-center gap-2 font-bold tracking-tight">
              <Sparkles className="h-5 w-5 text-primary animate-pulse" />
              AI Market Intelligence & Live Research
            </CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Multi-model macro analysis, Exa live web telemetry, and chart computer vision.
            </CardDescription>
          </div>

          {/* Tab Navigation */}
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-auto">
            <TabsList className="grid grid-cols-3 h-8 text-xs p-1">
              <TabsTrigger value="macro" className="text-xs px-2.5 py-1">
                Macro Theses
              </TabsTrigger>
              <TabsTrigger value="research" className="text-xs px-2.5 py-1 flex items-center gap-1">
                <Globe className="h-3 w-3 text-primary" />
                Live Research
              </TabsTrigger>
              <TabsTrigger value="vision" className="text-xs px-2.5 py-1 flex items-center gap-1">
                <ImageIcon className="h-3 w-3" />
                Chart Vision
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>

      <CardContent className="flex-grow p-4">
        {/* TAB 1: Macro Theses */}
        {activeTab === 'macro' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-medium">Selected Markets:</span>
              <div className="flex flex-wrap gap-1.5">
                {selectedMarkets.map((m) => (
                  <Badge key={m} variant="secondary" className="capitalize text-xs font-normal">
                    {m}
                  </Badge>
                ))}
              </div>
            </div>

            {isGenerating ? (
              <div className="space-y-4 py-8">
                <div className="flex items-center gap-2 text-sm text-primary font-medium">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Synthesizing multi-asset macroeconomic trends...
                </div>
                <Skeleton className="h-6 w-full rounded-lg" />
                <Skeleton className="h-20 w-full rounded-lg" />
                <Skeleton className="h-16 w-4/5 rounded-lg" />
              </div>
            ) : insights ? (
              <Accordion type="multiple" defaultValue={defaultAccordionValue} className="w-full">
                {insights.map((insight) => (
                  <AccordionItem value={insight.category} key={insight.category} className="border-b last:border-b-0">
                    <AccordionTrigger className="text-base font-semibold py-3 hover:text-primary transition-colors">
                      <span className="flex items-center gap-2">
                        <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-0 font-normal">
                          {insight.category}
                        </Badge>
                        {insight.thesis.slice(0, 75)}...
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-3 pt-2 text-sm">
                      <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                        <h4 className="font-semibold text-xs text-primary uppercase tracking-wider mb-1">Primary Thesis</h4>
                        <p className="text-foreground/90 leading-relaxed">{insight.thesis}</p>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="p-3 rounded-lg bg-muted/30 border">
                          <h4 className="font-semibold text-xs text-muted-foreground uppercase tracking-wider mb-1">Key Drivers</h4>
                          <p className="text-foreground/80 leading-relaxed">{insight.drivers}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-muted/30 border">
                          <h4 className="font-semibold text-xs text-muted-foreground uppercase tracking-wider mb-1">Upcoming Catalysts</h4>
                          <p className="text-foreground/80 leading-relaxed">{insight.catalysts}</p>
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400">
                        <h4 className="font-semibold text-xs uppercase tracking-wider mb-1 flex items-center gap-1">
                          <Lightbulb className="h-3.5 w-3.5" />
                          Contrarian Risk View
                        </h4>
                        <p className="leading-relaxed">{insight.contrarianView}</p>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-xl h-full bg-muted/10">
                <Compass className="h-10 w-10 text-primary/60 mb-3 animate-pulse" />
                <p className="text-base font-semibold text-foreground">Ready for Macro Theses?</p>
                <p className="text-xs text-muted-foreground max-w-md mt-1">
                  Select your market preferences in the sidebar and click generate below.
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Live Web Research (Exa / Qwen 3.8 / Gemini) */}
        {activeTab === 'research' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search live market intelligence, breaking macro, earnings..."
                    value={researchQuery}
                    onChange={(e) => setResearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleExecuteResearch();
                    }}
                    className="pl-9 text-xs"
                    disabled={isResearching}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs font-mono"
                    onClick={() => setPreferredModel(preferredModel === 'qwen' ? 'gemini' : 'qwen')}
                    title="Click to toggle primary AI model"
                  >
                    <Cpu className="h-3.5 w-3.5 mr-1 text-primary" />
                    {preferredModel === 'qwen' ? 'Primary: Qwen 3.8' : 'Primary: Gemini 2.5'}
                  </Button>
                  <Button
                    onClick={() => handleExecuteResearch()}
                    disabled={isResearching || !researchQuery.trim()}
                    className="text-xs font-semibold shadow-sm"
                  >
                    {isResearching ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                    ) : (
                      <Globe className="h-3.5 w-3.5 mr-1.5 text-accent" />
                    )}
                    Research
                  </Button>
                </div>
              </div>

              {/* Research Preset Pills */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[10px] text-muted-foreground font-medium mr-1">Trending:</span>
                {researchPresets.map((preset) => (
                  <button
                    key={preset}
                    onClick={() => {
                      setResearchQuery(preset);
                      handleExecuteResearch(preset);
                    }}
                    className="text-[10px] px-2 py-0.5 rounded-full border border-border/80 bg-muted/40 hover:bg-primary/10 hover:border-primary/40 hover:text-primary transition-all text-muted-foreground"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {isResearching ? (
              <div className="space-y-4 py-8">
                <div className="flex items-center gap-2 text-sm text-primary font-medium">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Querying live web telemetry via Exa & synthesizing multi-model intelligence...
                </div>
                <Skeleton className="h-8 w-full rounded-lg" />
                <Skeleton className="h-28 w-full rounded-lg" />
                <Skeleton className="h-16 w-3/4 rounded-lg" />
              </div>
            ) : researchResult ? (
              <div className="space-y-4">
                {/* Meta Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-muted/30 border text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {researchResult.provider}
                    </Badge>
                    <Badge variant="secondary" className="text-[10px] flex items-center gap-1">
                      <Globe className="h-3 w-3 text-primary" />
                      {researchResult.searchEngine}
                    </Badge>
                    {researchResult.fallbackTriggered ? (
                      <Badge variant="destructive" className="text-[10px] flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" />
                        Failover Active
                      </Badge>
                    ) : (
                      <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 text-[10px] flex items-center gap-1">
                        <ShieldCheck className="h-3 w-3" />
                        Zero-Fault Dual Pipeline
                      </Badge>
                    )}
                  </div>
                  <span className="text-[10px] text-muted-foreground font-mono">
                    {new Date(researchResult.timestamp).toLocaleTimeString()}
                  </span>
                </div>

                {/* Research Body */}
                <div className="p-4 rounded-xl bg-muted/20 border text-sm text-foreground font-sans leading-relaxed">
                  <ResearchReportRenderer content={researchResult.analysis} />
                </div>

                {/* Live Grounded Citations */}
                {researchResult.sources.length > 0 && (
                  <div className="p-3 rounded-lg bg-muted/30 border space-y-2">
                    <h5 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <Globe className="h-3.5 w-3.5 text-primary" />
                      Grounded Real-Time Sources
                    </h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                      {researchResult.sources.map((src, idx) => (
                        <a
                          key={idx}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-start justify-between gap-2 p-2 rounded-md bg-background/80 hover:bg-background border hover:border-primary/50 transition-all group"
                        >
                          <div className="overflow-hidden">
                            <p className="text-xs font-medium truncate text-foreground group-hover:text-primary transition-colors">
                              {src.title || src.url}
                            </p>
                            <p className="text-[10px] text-muted-foreground truncate mt-0.5">
                              {src.source} • {src.snippet.slice(0, 70)}...
                            </p>
                          </div>
                          <ExternalLink className="h-3 w-3 text-muted-foreground group-hover:text-primary shrink-0 mt-0.5" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-xl h-full bg-muted/10">
                <Globe className="h-10 w-10 text-primary/60 mb-3 animate-pulse" />
                <p className="text-base font-semibold text-foreground">Live Web Market Research Engine</p>
                <p className="text-xs text-muted-foreground max-w-md mt-1">
                  Enter any stock, crypto, or macroeconomic topic above to search live web data via Exa with dual-model synthesis across Qwen 3.8 and Gemini 2.5.
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Vision AI Chart */}
        {activeTab === 'vision' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row w-full items-stretch sm:items-center gap-3">
              <div
                className="relative flex-shrink-0 h-28 w-full sm:w-44 border-2 border-dashed rounded-xl flex items-center justify-center text-muted-foreground hover:bg-muted/40 cursor-pointer transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/png, image/jpeg, image/webp"
                  className="sr-only"
                />
                {imagePreview ? (
                  <div className="relative h-full w-full p-1">
                    <img src={imagePreview} alt="Chart preview" className="h-full w-full object-cover rounded-lg" />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClearImage();
                      }}
                      className="absolute -top-1 -right-1 bg-background text-destructive rounded-full shadow"
                    >
                      <XCircle className="h-5 w-5" />
                    </button>
                  </div>
                ) : (
                  <div className="text-center p-2">
                    <Upload className="mx-auto h-5 w-5 text-primary mb-1" />
                    <p className="text-xs font-medium text-foreground">Upload Chart</p>
                    <p className="text-[10px] text-muted-foreground">PNG, JPG up to 4MB</p>
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-2">
                <Input
                  type="text"
                  placeholder="Optional prompt (e.g. Focus on RSI divergence)..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full text-xs"
                  disabled={!imageFile || isAnalyzing}
                />

                {imageFile && (
                  <div className="flex flex-wrap gap-1.5">
                    <span className="text-[10px] text-muted-foreground self-center mr-1">Presets:</span>
                    {presetPrompts.map((p) => (
                      <Button
                        key={p}
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-6 text-[10px] px-2"
                        onClick={() => setPrompt(p)}
                      >
                        {p}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <Button
              onClick={handleAnalyzeClick}
              disabled={!imageFile || isAnalyzing}
              variant="secondary"
              className="w-full font-semibold"
            >
              {isAnalyzing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <WandSparkles className="mr-2 h-4 w-4 text-accent" />
              )}
              Analyze Chart Image with Vision AI
            </Button>

            {chartAnalysis && (
              <div className="p-4 rounded-xl bg-muted/20 border prose prose-sm max-w-none text-foreground whitespace-pre-wrap font-sans leading-relaxed">
                <h3 className="text-base font-bold text-primary mb-2 flex items-center gap-2">
                  <ImageIcon className="h-4 w-4" />
                  Vision AI Technical Breakdown
                </h3>
                {chartAnalysis}
              </div>
            )}
          </div>
        )}
      </CardContent>

      {/* Footer only displayed on macro tab */}
      {activeTab === 'macro' && (
        <CardFooter className="border-t pt-3">
          <Button onClick={handleGenerateInsights} disabled={isGenerating} className="w-full font-semibold shadow-sm">
            {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
            Generate Macro Theses
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
