
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Sparkles, Compass, Upload, WandSparkles, Loader2, Image as ImageIcon, XCircle, Lightbulb } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { generateMarketInsights } from '@/ai/flows/generate-market-insights';
import { analyzeChartImage } from '@/ai/flows/analyze-chart-image';
import type { InsightDetail } from '@/lib/types';
import { Badge } from '@/components/ui/badge';

type MarketInsightsCardProps = {
  selectedMarkets: string[];
};

const presetPrompts = [
  "RSI & MACD Divergence",
  "Support & Resistance Levels",
  "Trend Continuation / Reversal",
  "Candlestick Patterns",
];

export function MarketInsightsCard({ selectedMarkets }: MarketInsightsCardProps) {
  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [imagePreview, setImagePreview] = React.useState<string | null>(null);
  const [prompt, setPrompt] = React.useState('');
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [isAnalyzing, setIsAnalyzing] = React.useState(false);
  const [insights, setInsights] = React.useState<InsightDetail[] | null>(null);
  const [chartAnalysis, setChartAnalysis] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) { // 4MB limit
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
      setInsights(null);
      try {
        const result = await analyzeChartImage({ imageDataUri: imagePreview, prompt });
        setChartAnalysis(result.analysis);
      } catch (error) {
        console.error("Error analyzing chart image:", error);
        toast({
          variant: "destructive",
          title: "Error Analyzing Image",
          description: error instanceof Error ? error.message : "An unexpected error occurred. Please try again later.",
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
    setChartAnalysis(null);
    try {
      const result = await generateMarketInsights({ marketCategories: selectedMarkets });
      setInsights(result.insights);
    } catch (error) {
      console.error("Error generating market insights:", error);
      toast({
        variant: "destructive",
        title: "Error Generating Insights",
        description: error instanceof Error ? error.message : "An unexpected error occurred. Please try again later.",
      });
    } finally {
      setIsGenerating(false);
    }
  };
  
  const totalLoading = isAnalyzing || isGenerating;
  const defaultAccordionValue = insights && insights.length > 0 ? [insights[0].category] : [];

  return (
    <Card className="w-full flex flex-col min-h-[420px] border-border/60 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Sparkles className="h-5 w-5 text-accent" />
              AI Market Insights & Vision
            </CardTitle>
            <CardDescription>Predictive thesis generation & computer-vision chart analysis.</CardDescription>
          </div>
          <div className="flex items-center gap-1.5">
            {selectedMarkets.map(m => (
              <Badge key={m} variant="secondary" className="capitalize text-xs font-normal">
                {m}
              </Badge>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-grow space-y-4">
        {totalLoading ? (
          <div className="space-y-4 py-6">
            <div className="flex items-center gap-2 text-sm text-primary font-medium">
              <Loader2 className="h-4 w-4 animate-spin" />
              Analyzing market data feeds and chart structures...
            </div>
            <Skeleton className="h-6 w-full rounded-lg" />
            <Skeleton className="h-16 w-full rounded-lg" />
            <Skeleton className="h-12 w-4/5 rounded-lg" />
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
        ) : chartAnalysis ? (
            <div className="p-4 rounded-xl bg-muted/20 border prose prose-sm max-w-none text-foreground whitespace-pre-wrap font-sans leading-relaxed">
              <h3 className="text-base font-bold text-primary mb-2 flex items-center gap-2">
                <ImageIcon className="h-4 w-4" />
                Vision AI Chart Breakdown
              </h3>
              {chartAnalysis}
            </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-xl h-full bg-muted/10">
            <Compass className="h-10 w-10 text-primary/60 mb-3 animate-pulse" />
            <p className="text-base font-semibold text-foreground">Ready for AI Market Intelligence?</p>
            <p className="text-xs text-muted-foreground max-w-md mt-1">
              Select your market preferences in the sidebar to generate macro insights, or upload a chart screenshot below for vision analysis.
            </p>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex flex-col items-start gap-4 border-t pt-4">
         <Button onClick={handleGenerateInsights} disabled={totalLoading} className="w-full font-semibold shadow-sm">
            {isGenerating ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            Generate Market Insights
          </Button>

        <div className="w-full flex items-center gap-3">
          <div className="h-px bg-border flex-1" />
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Or Analyze Chart Image</span>
          <div className="h-px bg-border flex-1" />
        </div>
        
        <div className="w-full space-y-3">
           <div className="flex flex-col sm:flex-row w-full items-stretch sm:items-center gap-3">
              <div 
                className="relative flex-shrink-0 h-24 w-full sm:w-36 border-2 border-dashed rounded-xl flex items-center justify-center text-muted-foreground hover:bg-muted/40 cursor-pointer transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                  <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/png, image/jpeg, image/webp" className="sr-only"/>
                  {imagePreview ? (
                      <div className="relative h-full w-full p-1">
                        <img src={imagePreview} alt="Chart preview" className="h-full w-full object-cover rounded-lg" />
                        <button 
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleClearImage(); }}
                          className="absolute -top-1 -right-1 bg-background text-destructive rounded-full"
                        >
                          <XCircle className="h-5 w-5" />
                        </button>
                      </div>
                  ) : (
                      <div className="text-center p-2">
                          <Upload className="mx-auto h-5 w-5 text-primary mb-1"/>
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
                  disabled={!imageFile || totalLoading}
                />
                
                {imageFile && (
                  <div className="flex flex-wrap gap-1.5">
                    <span className="text-[10px] text-muted-foreground self-center mr-1">Presets:</span>
                    {presetPrompts.map(p => (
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

           <Button onClick={handleAnalyzeClick} disabled={!imageFile || totalLoading} variant="secondary" className="w-full">
              {isAnalyzing ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                  <WandSparkles className="mr-2 h-4 w-4 text-accent" />
              )}
              Analyze Chart Image
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
