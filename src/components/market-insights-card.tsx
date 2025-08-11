
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Sparkles, Compass, Upload, WandSparkles, Loader2 } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { generateMarketInsights } from '@/ai/flows/generate-market-insights';
import { analyzeChartImage } from '@/ai/flows/analyze-chart-image';
import type { InsightDetail } from '@/lib/types';

type MarketInsightsCardProps = {
  selectedMarkets: string[];
};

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
        description: "Please select at least one market to generate insights.",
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
    <Card className="w-full flex flex-col min-h-[400px]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-accent" />
          AI Market Insights
        </CardTitle>
        <CardDescription>Predictive trends, or upload a chart for AI analysis.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        {totalLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        ) : insights ? (
            <Accordion type="multiple" defaultValue={defaultAccordionValue} className="w-full">
                {insights.map((insight) => (
                    <AccordionItem value={insight.category} key={insight.category}>
                    <AccordionTrigger className="text-base font-semibold">{insight.category}</AccordionTrigger>
                    <AccordionContent className="prose prose-sm max-w-none text-foreground prose-headings:font-semibold prose-headings:text-foreground">
                        <h4>Primary Thesis</h4>
                        <p>{insight.thesis}</p>
                        <h4>Key Drivers</h4>
                        <p>{insight.drivers}</p>
                        <h4>Potential Catalysts</h4>
                        <p>{insight.catalysts}</p>
                        <h4>Contrarian View</h4>
                        <p>{insight.contrarianView}</p>
                    </AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>
        ) : chartAnalysis ? (
            <div className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap font-sans">
                {chartAnalysis}
            </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-full">
            <Compass className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">Ready for Insights?</p>
            <p className="text-muted-foreground">Select markets and click "Generate Insights" below.</p>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex flex-col items-start gap-4 border-t pt-4">
         <Button onClick={handleGenerateInsights} disabled={totalLoading} className="w-full">
            {isGenerating ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            Generate Insights
          </Button>

        <div className="w-full text-center text-xs text-muted-foreground">Or</div>
        
        <div className="w-full space-y-2">
           <div className="flex w-full items-center gap-2">
              <div className="relative flex-grow h-24 border-2 border-dashed rounded-md flex items-center justify-center text-muted-foreground hover:bg-muted/50 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                  <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/png, image/jpeg, image/webp" className="sr-only"/>
                  {imagePreview ? (
                      <img src={imagePreview} alt="Chart preview" className="h-full w-full object-contain rounded-md" />
                  ) : (
                      <div className="text-center">
                          <Upload className="mx-auto h-6 w-6"/>
                          <p className="text-xs">Upload Chart Image</p>
                      </div>
                  )}
              </div>
              <Input
                type="text"
                placeholder="Optional: What should the AI focus on?"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full"
                disabled={!imageFile || totalLoading}
              />
           </div>
        </div>
        <Button onClick={handleAnalyzeClick} disabled={!imageFile || totalLoading} className="w-full">
            {isAnalyzing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
                <WandSparkles className="mr-2 h-4 w-4" />
            )}
            Analyze Chart Image
        </Button>
      </CardFooter>
    </Card>
  );
}
