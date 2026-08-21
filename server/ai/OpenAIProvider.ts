/**
 * DevGraph - OpenAI Compatible AI Provider Implementation
 */

import { AIExplanationPayload, AIProvider } from './AIProvider.js';

export class OpenAIProvider implements AIProvider {
  public name = 'OpenAI Provider';

  public isConfigured(): boolean {
    return Boolean(process.env.AI_API_KEY && process.env.AI_PROVIDER === 'openai');
  }

  public async explainGraphResult(payload: AIExplanationPayload): Promise<string> {
    const apiKey = process.env.AI_API_KEY;
    if (!apiKey) {
      return this.fallback(payload);
    }

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: 'You are DevGraph AI, an authoritative developer career and graph intelligence assistant. Ground all facts in the CognoDB query results provided.',
            },
            {
              role: 'user',
              content: `User Question: ${payload.question}\nIntent: ${payload.intent}\nCognoDB Results:\n${JSON.stringify(payload.graphResults, null, 2)}`,
            },
          ],
          temperature: 0.2,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI HTTP ${response.status}`);
      }

      const data = (await response.json()) as any;
      return data.choices?.[0]?.message?.content || this.fallback(payload);
    } catch (err: any) {
      console.warn('[DevGraph AI] OpenAI API error:', err?.message);
      return this.fallback(payload);
    }
  }

  private fallback(payload: AIExplanationPayload): string {
    return `CognoDB openCypher results for "${payload.question}": Retrieved structured graph entities matching your target role and technology pathways.`;
  }
}
