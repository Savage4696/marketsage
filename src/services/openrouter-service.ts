'use server';

export interface OpenRouterMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OpenRouterChatOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

const DEFAULT_OPENROUTER_KEY = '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';
export const DEFAULT_QWEN_MODEL = 'qwen/qwen3.8-flash';

/**
 * Executes a chat completion against OpenRouter API using Alibaba Qwen 3.8 / configured models.
 */
export async function chatWithOpenRouter(
  messages: OpenRouterMessage[],
  options: OpenRouterChatOptions = {}
): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY || DEFAULT_OPENROUTER_KEY;
  const model = options.model || process.env.OPENROUTER_MODEL || DEFAULT_QWEN_MODEL;

  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://marketsage.terminal',
        'X-Title': 'MarketSage AI',
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: options.temperature ?? 0.7,
        max_tokens: options.maxTokens ?? 2048,
      }),
      cache: 'no-store',
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`OpenRouter API error ${res.status}: ${errText}`);
    }

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('No content returned from OpenRouter Qwen completion');
    }

    return content;
  } catch (error) {
    console.error('Error invoking OpenRouter API:', error);
    throw error;
  }
}
