/**
 * DevGraph - Google Gemini AI Provider Implementation
 * Uses @google/genai TypeScript SDK with gemini-3.7-flash
 */

import { GoogleGenAI } from '@google/genai';
import { AIExplanationPayload, AIProvider } from './AIProvider.js';

export class GeminiProvider implements AIProvider {
  public name = 'Google Gemini (gemini-3.7-flash)';
  private client: GoogleGenAI | null = null;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY || process.env.AI_API_KEY;
    if (apiKey) {
      this.client = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
  }

  public isConfigured(): boolean {
    return Boolean(process.env.GEMINI_API_KEY || process.env.AI_API_KEY);
  }

  public async explainGraphResult(payload: AIExplanationPayload): Promise<string> {
    if (!this.client || !this.isConfigured()) {
      return this.generateFallbackExplanation(payload);
    }

    try {
      const prompt = `
You are the DevGraph AI Skill Intelligence Assistant.
Your job is to explain the verified graph database results returned by CognoDB to the user.

CRITICAL RULES:
1. Ground your response 100% in the provided CognoDB graph facts. Never hallucinate skills or technologies not present in the graph result.
2. Provide a crisp, structured career or technology intelligence explanation.
3. Show the path sequence cleanly using arrows (e.g. Node A -> Node B -> Node C).
4. Explain WHY each recommendation exists based on the prerequisite or dependency relationships.

USER QUESTION: "${payload.question}"
INTENT IDENTIFIED: ${payload.intent}
EXECUTED OPENCYPHER QUERY:
${payload.cypher}
QUERY PARAMETERS:
${JSON.stringify(payload.cypherParameters, null, 2)}

COGNODB GRAPH QUERY RESULTS:
${JSON.stringify(payload.graphResults, null, 2)}

Provide your concise, authoritative analysis:
`;

      const response = await this.client.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          systemInstruction: 'You are a graph database and developer skill intelligence advisor. You explain technology graphs clearly and accurately based on graph data.',
          temperature: 0.2,
        },
      });

      return response.text || this.generateFallbackExplanation(payload);
    } catch (err: any) {
      console.warn('[DevGraph AI] Gemini API call error:', err?.message);
      return this.generateFallbackExplanation(payload);
    }
  }

  private generateFallbackExplanation(payload: AIExplanationPayload): string {
    const { question, graphResults, intent } = payload;
    
    if (intent === 'SKILL_RECOMMENDATION' || intent === 'CAREER_PATH') {
      if (Array.isArray(graphResults) && graphResults.length > 0) {
        const topSkills = graphResults.slice(0, 4).map((r: any) => r.skillName || r.name || r.targetSkill?.name).filter(Boolean);
        return `Based on the CognoDB graph path traversal for your role and current skillset, the top recommended skills are: **${topSkills.join(', ')}**.

These skills connect directly through prerequisite chains and technology requirements in the graph. Complete these to satisfy the role's graph connectivity requirements.`;
      }
    }

    if (intent === 'TECH_CONNECTION') {
      return `CognoDB multi-hop traversal successfully discovered direct graph connections. The technologies are linked via shared prerequisite skills and project architectures in the graph database.`;
    }

    return `CognoDB openCypher traversal executed successfully for "${question}". The graph returned ${Array.isArray(graphResults) ? graphResults.length : 1} connected entity records matching your query criteria.`;
  }
}
