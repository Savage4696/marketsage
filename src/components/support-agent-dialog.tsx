
'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { MessageCircle, Send, Sparkles, User as UserIcon, Loader2, X, HelpCircle } from 'lucide-react';
import { askSupportAgent } from '@/ai/flows/support-agent-flow';
import Textarea from 'react-textarea-autosize';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';


type Message = {
    role: 'user' | 'model';
    content: string;
};

const suggestedQuestions = [
  "Run Live Market Research on NVIDIA Blackwell & AI demand",
  "What is the latest Fed interest rate outlook?",
  "How do I generate an AI Trade Recommendation?",
  "How do I run a Portfolio Macro Stress Test?",
  "How do I use the Bloomberg Command Palette (⌘K)?",
];


export function SupportAgent() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [input, setInput] = React.useState('');
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (isOpen) {
        setMessages([
            {
                role: 'model',
                content: "Hello! I'm the MarketSage AI assistant. How can I help you navigate the app today? You can ask me a question or choose one of the suggestions below.",
            }
        ]);
        setInput('');
    }
  }, [isOpen]);

  React.useEffect(() => {
    // Auto-scroll to bottom
    if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTo({
            top: scrollAreaRef.current.scrollHeight,
            behavior: 'smooth'
        });
    }
  }, [messages]);


  const handleSend = async (e: React.FormEvent | React.MouseEvent, query?: string) => {
    e.preventDefault();
    const currentQuery = query || input;
    if (!currentQuery.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: currentQuery };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
        const result = await askSupportAgent({
            query: currentQuery,
            history: messages,
        });
        const modelMessage: Message = { role: 'model', content: result.response };
        setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
        console.error("Support agent error:", error);
        toast({
            variant: "destructive",
            title: "AI Assistant Error",
            description: "Sorry, I'm having trouble responding right now. Please try again later.",
        });
        // Remove the user's message if the call fails
        setMessages(prev => prev.slice(0, prev.length -1));
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <Button onClick={() => setIsOpen(true)} size="icon" className="rounded-full w-14 h-14 shadow-lg">
          <MessageCircle className="h-7 w-7" />
          <span className="sr-only">Open Support Chat</span>
        </Button>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-lg p-0 flex flex-col h-[70vh] max-h-[700px]">
          <DialogHeader className="p-6 pb-2">
            <DialogTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-accent"/>
                AI Support Assistant
            </DialogTitle>
            <DialogDescription>
                Ask me questions about how to use the MarketSage app.
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="flex-grow px-6" ref={scrollAreaRef}>
                <div className="space-y-4 pb-4">
                    {messages.map((msg, index) => (
                        <div key={index} className={cn("flex items-start gap-3", msg.role === 'user' && "justify-end")}>
                            {msg.role === 'model' && (
                                <Avatar className="w-8 h-8 border">
                                    <div className="w-full h-full flex items-center justify-center bg-primary rounded-full">
                                        <Sparkles className="h-5 w-5 text-primary-foreground" />
                                    </div>
                                </Avatar>
                            )}
                            <div className={cn("rounded-lg px-3 py-2 max-w-sm prose prose-sm", 
                                msg.role === 'model' ? "bg-muted text-foreground" : "bg-primary text-primary-foreground"
                            )}>
                                <p>{msg.content}</p>
                            </div>
                             {msg.role === 'user' && (
                                <Avatar className="w-8 h-8">
                                    <AvatarFallback>
                                        <UserIcon className="h-5 w-5" />
                                    </AvatarFallback>
                                </Avatar>
                            )}
                        </div>
                    ))}
                     {messages.length === 1 && !isLoading && (
                        <div className="pt-4 space-y-2">
                            {suggestedQuestions.map((q, i) => (
                                <Button
                                    key={i}
                                    variant="outline"
                                    size="sm"
                                    className="w-full justify-start h-auto py-2"
                                    onClick={(e) => handleSend(e, q)}
                                >
                                    <HelpCircle className="mr-2 h-4 w-4 text-muted-foreground" />
                                    {q}
                                </Button>
                            ))}
                        </div>
                    )}
                    {isLoading && (
                         <div className="flex items-start gap-3">
                            <Avatar className="w-8 h-8 border">
                                <div className="w-full h-full flex items-center justify-center bg-primary rounded-full">
                                    <Sparkles className="h-5 w-5 text-primary-foreground" />
                                </div>
                            </Avatar>
                            <div className="rounded-lg px-3 py-2 bg-muted text-foreground">
                                <Loader2 className="h-5 w-5 animate-spin"/>
                            </div>
                        </div>
                    )}
                </div>
          </ScrollArea>
          
          <div className="p-4 border-t">
              <form onSubmit={handleSend} className="flex items-center gap-2">
                  <Textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="e.g., How do I analyze a chart image?"
                    className="w-full resize-none"
                    minRows={1}
                    maxRows={5}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            handleSend(e);
                        }
                    }}
                    disabled={isLoading}
                  />
                  <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
                    <Send className="h-5 w-5" />
                    <span className="sr-only">Send</span>
                  </Button>
              </form>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
