'use client';

import * as React from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from "@/hooks/use-toast";
import { realtimeMarketAnalysis } from '@/ai/flows/realtime-market-analysis';
import type { RealtimeMarketAnalysisOutput } from '@/lib/types';
import { Loader2, TrendingUp, TrendingDown, Minus, Shield, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Skeleton } from './ui/skeleton';

const FormSchema = z.object({
  newsSummary: z.string().min(50, {
    message: "News summary must be at least 50 characters.",
  }),
  marketCategory: z.string({
    required_error: "Please select a market to analyze.",
  }),
});

const TrendIcon = ({ trend }: { trend: 'uptrend' | 'downtrend' | 'sideways' | undefined }) => {
  if (trend === 'uptrend') return <TrendingUp className="h-4 w-4 mr-2 text-green-500" />;
  if (trend === 'downtrend') return <TrendingDown className="h-4 w-4 mr-2 text-red-500" />;
  if (trend === 'sideways') return <Minus className="h-4 w-4 mr-2 text-gray-500" />;
  return null;
}

export function RealtimeAnalysisCard() {
  const { toast } = useToast();
  const [analysisResult, setAnalysisResult] = React.useState<RealtimeMarketAnalysisOutput | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: { newsSummary: '', marketCategory: 'stocks' },
  });

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    setIsLoading(true);
    setAnalysisResult(null);
    try {
      const result = await realtimeMarketAnalysis({
        newsSummary: data.newsSummary,
        marketCategories: data.marketCategory,
      });
      setAnalysisResult(result);
    } catch (error) {
      console.error("Error running real-time analysis:", error);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: "Could not get real-time analysis. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="col-span-1 md:col-span-2 lg:col-span-1">
      <CardHeader>
        <CardTitle>Real-time Market Analysis</CardTitle>
        <CardDescription>Get instant analysis from news snippets.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="newsSummary"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>News Summary</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Paste a relevant news article summary here..."
                      className="resize-none"
                      rows={5}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="marketCategory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Market</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a market" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="stocks">Stocks</SelectItem>
                      <SelectItem value="crypto">Cryptocurrency</SelectItem>
                      <SelectItem value="forex">Forex</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Run Analysis
            </Button>
          </form>
        </Form>
        
        {isLoading && (
            <div className="mt-6 space-y-4">
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-4 w-full" />
            </div>
        )}

        {analysisResult && (
          <div className="mt-6 space-y-4">
            <div>
              <h4 className="font-semibold text-sm mb-2">Trend Prediction</h4>
              <Badge variant="outline" className="text-base">
                <TrendIcon trend={analysisResult.trendPrediction} />
                {analysisResult.trendPrediction}
              </Badge>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-2">Analysis</h4>
              <p className="text-sm text-muted-foreground">{analysisResult.analysisSummary}</p>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-2">Risk Assessment</h4>
              <p className="text-sm text-muted-foreground">{analysisResult.riskAssessment}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
