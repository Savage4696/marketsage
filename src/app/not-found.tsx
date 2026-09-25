import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sparkles, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 text-center bg-background">
      <div className="p-3 rounded-full bg-primary/10 text-primary mb-4">
        <Sparkles className="h-10 w-10 text-accent" />
      </div>
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">404 - Page Not Found</h1>
      <p className="mt-3 text-lg text-muted-foreground max-w-md">
        The market view or page you requested could not be found. Let's get you back to the trading terminal.
      </p>
      <div className="mt-6">
        <Button asChild className="font-semibold">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>
      </div>
    </div>
  );
}
