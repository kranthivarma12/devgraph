/**
 * DevGraph - AI Provider Interface & Abstraction Layer
 * The AI layer is decoupled and optional. The application works completely with or without an AI API key.
 */

export interface AIExplanationPayload {
  question: string;
  intent: string;
  cypher: string;
  cypherParameters: Record<string, any>;
  graphResults: any;
}

export interface AIProvider {
  name: string;
  isConfigured(): boolean;
  explainGraphResult(payload: AIExplanationPayload): Promise<string>;
}
