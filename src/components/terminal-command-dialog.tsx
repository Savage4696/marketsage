'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Terminal, Search, ArrowRight, Sparkles, TrendingUp, ShieldAlert, BookOpen, Flame, Newspaper } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type TerminalCommandDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigate: (view: string) => void;
};

const commands = [
  { code: 'DASH', name: 'Main Overview Terminal', category: 'VIEW', target: 'dashboard', icon: Terminal },
  { code: 'RESEARCH', name: 'Live Web Market Research (Exa/Qwen/Gemini)', category: 'AI TOOL', target: 'dashboard', icon: Sparkles },
  { code: 'RISK', name: 'Institutional Risk & Stress Tester', category: 'TOOL', target: 'risk', icon: ShieldAlert },
  { code: 'HEAT', name: 'S&P 500 Market Heatmap', category: 'VIEW', target: 'heatmap', icon: Flame },
  { code: 'NEWS', name: 'AI Real-Time News Feed', category: 'VIEW', target: 'stories', icon: Newspaper },
  { code: 'SCREEN', name: '13F Super Investor Screener', category: 'VIEW', target: 'screener', icon: Search },
  { code: 'LEARN', name: 'Trader E-Learning Hub', category: 'VIEW', target: 'elearning', icon: BookOpen },
  { code: 'AAPL', name: 'Apple Inc. Analysis', category: 'EQUITY', target: 'dashboard', icon: TrendingUp },
  { code: 'NVDA', name: 'NVIDIA Corp. Analysis', category: 'EQUITY', target: 'dashboard', icon: TrendingUp },
  { code: 'BTC', name: 'Bitcoin Liquidity & Chart', category: 'CRYPTO', target: 'dashboard', icon: TrendingUp },
];

export function TerminalCommandDialog({ open, onOpenChange, onNavigate }: TerminalCommandDialogProps) {
  const [query, setQuery] = React.useState('');
  const { toast } = useToast();

  const filteredCommands = commands.filter(
    (cmd) =>
      cmd.code.toLowerCase().includes(query.toLowerCase()) ||
      cmd.name.toLowerCase().includes(query.toLowerCase()) ||
      cmd.category.toLowerCase().includes(query.toLowerCase())
  );

  const handleExecute = (target: string, code: string) => {
    onNavigate(target);
    onOpenChange(false);
    setQuery('');
    toast({
      title: `Terminal Command Executed: ${code}`,
      description: `Navigating to ${target.toUpperCase()} workspace.`,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && filteredCommands.length > 0) {
      handleExecute(filteredCommands[0].target, filteredCommands[0].code);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl p-0 overflow-hidden border-border/80 shadow-2xl bg-card">
        <DialogTitle className="sr-only">Bloomberg Terminal Command Prompt</DialogTitle>
        <div className="p-3 bg-muted/40 border-b flex items-center gap-2">
          <Terminal className="h-5 w-5 text-primary shrink-0" />
          <div className="flex-1 relative">
            <Input
              autoFocus
              placeholder="Bloomberg Command Prompt (e.g. RISK, AAPL, DASH)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              className="border-0 bg-transparent focus-visible:ring-0 text-base font-mono pl-0 pr-4 placeholder:text-muted-foreground/60"
            />
          </div>
          <kbd className="hidden sm:inline-flex h-6 select-none items-center gap-1 rounded border bg-muted px-2 font-mono text-[10px] font-medium text-muted-foreground">
            ESC
          </kbd>
        </div>

        <div className="p-2 max-h-[350px] overflow-y-auto space-y-1">
          <p className="px-3 py-1.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            Terminal Quick Commands
          </p>
          {filteredCommands.length > 0 ? (
            filteredCommands.map((cmd) => {
              const IconComp = cmd.icon;
              return (
                <button
                  key={cmd.code}
                  onClick={() => handleExecute(cmd.target, cmd.code)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-primary/10 hover:text-primary transition-colors text-left group"
                >
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="font-mono text-xs font-bold border-primary/30 group-hover:border-primary">
                      {cmd.code}
                    </Badge>
                    <IconComp className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    <span className="text-sm font-medium">{cmd.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-[10px] font-normal uppercase">
                      {cmd.category}
                    </Badge>
                    <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </button>
              );
            })
          ) : (
            <div className="p-6 text-center text-sm text-muted-foreground">
              No Bloomberg terminal commands matching "{query}".
            </div>
          )}
        </div>

        <div className="p-2.5 bg-muted/20 border-t text-[11px] text-muted-foreground flex justify-between items-center px-4 font-mono">
          <span className="flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            Press <strong className="text-foreground">ENTER</strong> to execute top result
          </span>
          <span>MarketSage SaaS Terminal v2.5</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
