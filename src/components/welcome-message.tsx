
'use client';

import * as React from 'react';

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
  const [greeting, setGreeting] = React.useState('');
  const [quote, setQuote] = React.useState('');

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

  if (!greeting) {
    return null; // Don't render until the client-side logic has run
  }

  return (
    <div className="mb-6">
      <h1 className="text-3xl font-bold tracking-tight">{greeting}, Trader.</h1>
      <p className="text-muted-foreground italic">"{quote}"</p>
    </div>
  );
}
