'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Sparkles, Compass, Upload, WandSparkles } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

type MarketInsightsCardProps = {
  insights: string | null | undefined;
  isLoading: boolean;
  onAnalyzeChart: (imageDataUri: string, prompt?: string) => void;
};

export function MarketInsightsCard({ insights, isLoading, onAnalyzeChart }: MarketInsightsCardProps) {
  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [imagePreview, setImagePreview] = React.useState<string | null>(null);
  const [prompt, setPrompt] = React.useState('');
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

  const handleAnalyzeClick = () => {
    if (imagePreview) {
      onAnalyzeChart(imagePreview, prompt);
    }
  };

  const hasContent = isLoading || insights;

  return (
    <Card className="w-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-accent" />
          AI Market Insights
        </CardTitle>
        <CardDescription>Predictive trends, or upload a chart for AI analysis.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </div>
        ) : insights ? (
          <div className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap font-sans">
            {insights}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-lg h-full">
            <Compass className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">Ready for Insights?</p>
            <p className="text-muted-foreground">Select markets and click "Generate Insights" in the sidebar, or upload a chart below.</p>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex flex-col items-start gap-4 border-t pt-4">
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
                disabled={!imageFile || isLoading}
              />
           </div>
        </div>
        <Button onClick={handleAnalyzeClick} disabled={!imageFile || isLoading} className="w-full">
            <WandSparkles className="mr-2 h-4 w-4" />
            Analyze Chart Image
        </Button>
      </CardFooter>
    </Card>
  );
}
