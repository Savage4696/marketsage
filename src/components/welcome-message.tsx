
'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, TrendingUp, ShieldCheck, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const dailyQuotes = [
  "The stock market is a device for transferring money from the impatient to the patient.",
  "In investing, what is comfortable is rarely profitable.",
  "The four most dangerous words in investing are: 'This time it's different.'",
  "An investment in knowledge pays the best interest.",
  "Risk comes from not knowing what you're doing.",
  "The goal of a successful trader is to make the best trades. Money is secondary.",
  "It's not whether you're right or wrong that's important, but how much money you make when you're right and how much you lose when you're wrong.",
];

export function WelcomeMessage() {
  const [greeting, setGreeting] = React.useState('Welcome');
  const [quote, setQuote] = React.useState(dailyQuotes[0]);

  React.useEffect(() => {
    const date = new Date();
    const hours = date.getHours();

    if (hours < 12) {
      setGreeting('Good morning');
    } else if (hours < 18) {
      setGreeting('Good afternoon');
    } else {
      setGreeting('Good evening');
    }

    const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24);
    setQuote(dailyQuotes[dayOfYear % dailyQuotes.length]);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: -15, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="p-6 rounded-2xl bg-gradient-to-r from-primary/10 via-accent/5 to-primary/10 border border-primary/20 backdrop-blur-xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
    >
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary font-mono text-[11px] gap-1 px-2.5 py-0.5">
            <Sparkles className="h-3 w-3" />
            MarketSage Intelligence
          </Badge>
          <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-500 font-mono text-[11px] gap-1 px-2.5 py-0.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping inline-block" />
            Live Terminal
          </Badge>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
          {greeting}, Trader
        </h1>
        <p className="text-sm text-muted-foreground italic font-medium max-w-2xl">
          "{quote}"
        </p>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="text-right hidden sm:block font-mono">
          <div className="text-xs text-muted-foreground uppercase font-semibold">Gemini 2.0 Engine</div>
          <div className="text-sm font-bold text-emerald-500 flex items-center gap-1 justify-end">
            <ShieldCheck className="h-4 w-4" />
            Operational
          </div>
        </div>
      </div>
    </motion.div>
  );
}

