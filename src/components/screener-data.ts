
export type Holding = {
  symbol: string;
  name: string;
  weight: number;
  change: number;
};

export type Investor = {
  id: string;
  name: string;
  type: string;
  description: string;
  avatarUrl: string;
  topHoldings: Holding[];
};

export const screenerData: Investor[] = [
  {
    id: 'berkshire',
    name: 'Berkshire Hathaway',
    type: 'Conglomerate',
    description: 'Led by Warren Buffett, known for a long-term, value-investing strategy in strong, established companies.',
    avatarUrl: 'https://placehold.co/40x40/E8EAF6/3F51B5?text=BH',
    topHoldings: [
      { symbol: 'AAPL', name: 'Apple Inc.', weight: 41.2, change: 1.5 },
      { symbol: 'BAC', name: 'Bank of America', weight: 10.1, change: -0.8 },
      { symbol: 'AXP', name: 'American Express', weight: 9.2, change: 0.3 },
      { symbol: 'KO', name: 'Coca-Cola Co.', weight: 7.2, change: 0.1 },
      { symbol: 'CVX', name: 'Chevron Corp.', weight: 5.9, change: -2.1 },
    ],
  },
  {
    id: 'ark',
    name: 'ARK Invest',
    type: 'Innovation ETF',
    description: 'Managed by Cathie Wood, focusing on disruptive innovation across technology, genomics, and industrial sectors.',
    avatarUrl: 'https://placehold.co/40x40/FDF4E3/E49B0F?text=AI',
    topHoldings: [
      { symbol: 'TSLA', name: 'Tesla, Inc.', weight: 9.8, change: 3.2 },
      { symbol: 'COIN', name: 'Coinbase Global', weight: 7.5, change: -5.4 },
      { symbol: 'ROKU', name: 'Roku, Inc.', weight: 6.1, change: 1.2 },
      { symbol: 'ZM', name: 'Zoom Video Comm.', weight: 5.5, change: 0.5 },
      { symbol: 'U', name: 'Unity Software', weight: 4.9, change: -1.9 },
    ],
  },
  {
    id: 'pershing',
    name: 'Pershing Square',
    type: 'Hedge Fund',
    description: 'Activist hedge fund led by Bill Ackman, taking large, concentrated positions in a few publicly traded companies.',
    avatarUrl: 'https://placehold.co/40x40/E0F2F1/009688?text=PS',
    topHoldings: [
      { symbol: 'HGV', name: 'Hilton Grand Vacations', weight: 16.2, change: 0.7 },
      { symbol: 'CMG', name: 'Chipotle Mexican Grill', weight: 15.8, change: 2.1 },
      { symbol: 'QSR', name: 'Restaurant Brands', weight: 14.5, change: -0.2 },
      { symbol: 'LOW', name: 'Lowe\'s Companies', weight: 13.9, change: 1.1 },
      { symbol: 'HHC', name: 'Howard Hughes Corp', weight: 11.3, change: -1.3 },
    ],
  },
   {
    id: 'scion',
    name: 'Scion Asset Management',
    type: 'Private Fund',
    description: 'Run by Michael Burry, famous for his "Big Short". Known for contrarian bets and deep value analysis.',
    avatarUrl: 'https://placehold.co/40x40/FCE4EC/D81B60?text=SA',
    topHoldings: [
      { symbol: 'JD', name: 'JD.com, Inc.', weight: 9.5, change: 4.1 },
      { symbol: 'BABA', name: 'Alibaba Group', weight: 8.9, change: 3.8 },
      { symbol: 'CVS', name: 'CVS Health', weight: 6.2, change: 0.4 },
      { symbol: 'C', name: 'Citigroup Inc.', weight: 5.8, change: -1.1 },
      { symbol: 'GOOGL', name: 'Alphabet Inc.', weight: 5.5, change: 1.8 },
    ],
  },
];
