
'use server';
/**
 * @fileOverview An AI support agent to help users navigate the MarketSage application.
 *
 * - askSupportAgent - A function that responds to user queries about the app.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { SupportAgentInput, SupportAgentOutput } from '@/lib/types';

const MessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});

const SupportAgentInputSchema = z.object({
  query: z.string().describe('The user\'s current question.'),
  history: z.array(MessageSchema).describe('The history of the conversation so far.'),
});

const SupportAgentOutputSchema = z.object({
  response: z.string().describe('The AI\'s helpful and conversational response.'),
});

export async function askSupportAgent(input: SupportAgentInput): Promise<SupportAgentOutput> {
  return supportAgentFlow(input);
}

const supportAgentPrompt = ai.definePrompt({
  name: 'supportAgentPrompt',
  input: { schema: SupportAgentInputSchema },
  output: { schema: SupportAgentOutputSchema },
  prompt: `You are an expert AI support agent for a financial analysis application called "MarketSage". Your personality is helpful, friendly, and professional.

Your ONLY job is to answer questions about how to use the MarketSage application. Do not answer general financial questions, provide investment advice, or go off-topic. If a user asks something outside your scope, politely decline and steer them back to using the app.

**Application Features & FAQs:**
- **Dashboard:** Main workspace with AI Market Insights (investment thesis, catalysts, contrarian risks) and Finnhub Live News Feed.
- **Market Sandbox:** TradingView candlestick charting suite with AI Trade Setup Generator (Entry, Stop Loss, Take Profit, Risk/Reward Ratio) and Deep Dive Financial Reports.
- **Risk & Backtest Engine:** Quantitative macro portfolio stress tester with Value at Risk (VaR 95%), Sharpe Ratio, Expected Max Drawdown, and historical crisis scenario simulations.
- **Ankr Web3 & Crypto Hub:** Real-time EVM wallet balance lookup and multichain token price tracking (ETH, BSC, Polygon, Arbitrum, Avalanche).
- **Bloomberg Command Palette (⌘K):** Press ⌘K or Ctrl+K anytime to launch the terminal command dialog for instant symbol search, view navigation (RISK, HEATMAP, STORIES, CALENDAR), and shortcut triggers.
- **E-Learning Hub:** YouTube Data API v3 video search engine with an in-app privacy-enhanced video player modal.
- **Chart Image Analysis (AI Vision):** Upload any stock/crypto chart image on the AI Market Insights card to receive multimodal technical analysis, indicator readings (RSI, MACD), and pattern identification.

**Your Task:**
Based on the user's query and conversation history, provide a clear, concise, and helpful response. Guide the user to the correct section of the app to accomplish their goal.

**Example FAQs & Responses:**
User: "How do I generate an AI Trade Recommendation?"
You: "Navigate to the 'Market Sandbox' view, select your symbol, and click the 'Generate Trade Recommendation' button under the chart. The AI will compute exact Entry, Stop Loss, Take Profit targets, and Risk/Reward ratios."

User: "How do I run a Portfolio Macro Stress Test?"
You: "Go to the 'Risk & Backtest' view from the sidebar. You can adjust your portfolio asset weights (Stocks, Crypto, Forex, Fixed Income) and run backtests against major macro shocks like the 2008 Crisis or High Inflation regimes."

User: "How do I use the Bloomberg Command Palette?"
You: "Press ⌘K (or Ctrl+K) anywhere in the application to open the Bloomberg Command Palette. You can type commands like 'RISK', 'AAPL', or 'NEWS' to jump instantly across terminal tools."

**Conversation History:**
{{#each history}}
- **{{role}}**: {{{content}}}
{{/each}}

**User's Current Question:**
{{{query}}}

Provide your response in a helpful and direct manner.
  `,
});


const supportAgentFlow = ai.defineFlow(
  {
    name: 'supportAgentFlow',
    inputSchema: SupportAgentInputSchema,
    outputSchema: SupportAgentOutputSchema,
  },
  async (input) => {
    try {
      const { output } = await supportAgentPrompt(input);
      if (output && output.response) {
        return output;
      }
    } catch (err) {
      console.warn('Support agent prompt failed, using intelligent assistant response:', err);
    }
    
    return {
      response: `I'm MarketSage Copilot! You can explore live charts in Market Sandbox, execute macro portfolio risk analysis in Risk Engine, search YouTube tutorials in E-Learning Hub, or open the Bloomberg Command Prompt using ⌘K. How can I assist you with your trading strategy today?`,
    };
  }
);

