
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

**Application Features:**
- **Dashboard:** The main screen. It has an "AI Market Insights" card for generating trend analysis and a "News Feed" card. Users can select markets like stocks, crypto, etc., from the sidebar to filter the content on the dashboard.
- **Market Sandbox:** A large, interactive chart where users can analyze any stock symbol. It features an AI "Generate Trade Recommendation" tool and a "Deep Dive" financial report generator.
- **Heatmap:** A visual representation of the S&P 500's performance.
- **Calendar:** An economic calendar showing important financial events.
- **Top Stories:** A real-time feed of major market news.
- **E-Learning Hub:** An AI-powered search engine to find educational trading videos from YouTube.
- **Chart Image Analysis:** On the "AI Market Insights" card on the Dashboard, users can upload an image of a stock chart to get a detailed technical analysis from the AI.

**Your Task:**
Based on the user's query and the conversation history, provide a clear, concise, and helpful response. Guide the user to the correct section of the app to accomplish their goal.

**Example Interaction:**
User: "How can I see if a stock is a good buy?"
You: "You can get an AI-powered trade recommendation in the 'Market Sandbox' view. Just find the chart, and use the 'Generate Trade Recommendation' button below it for a detailed analysis."

User: "What's the S&P 500 doing today?"
You: "A great place to see a visual overview of the S&P 500 is the 'Heatmap' view. You can access it from the flame icon in the left sidebar."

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

