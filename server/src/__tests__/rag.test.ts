import { describe, it, expect } from "vitest";
import { geminiService } from "../services/gemini";
import { AssistantResponseSchema } from "@resolve-ai/shared";

describe("Phase 6: Grounded RAG Assistant & Semantic Retrieval", () => {
  it("should generate 768-dimensional vector embeddings for query", async () => {
    const text = "What are the legal time limits to file a consumer complaint under CPA 2019?";
    const embedding = await geminiService.generateEmbedding(text);

    expect(Array.isArray(embedding)).toBe(true);
    expect(embedding.length).toBe(768);
    // Values should be normalized floats
    expect(typeof embedding[0]).toBe("number");
  });

  it("should validate grounded assistant responses against schema", () => {
    const validResponse = {
      answer: "Under Section 35 of the Consumer Protection Act, 2019, a complaint must be filed within two years from the date on which the cause of action arose.",
      citations: [
        {
          sourceId: "source-1",
          sourceTitle: "Consumer Protection Act, 2019",
          sourceUrl: "https://consumeraffairs.nic.in/act-2019",
          section: "Section 35 / Section 69",
          relevanceScore: 0.89,
        },
      ],
      isSufficientEvidence: true,
      disclaimer: "Informational guidance only. Does not constitute legal advice or formal representation.",
    };

    const parseResult = AssistantResponseSchema.safeParse(validResponse);
    expect(parseResult.success).toBe(true);
  });

  it("should format insufficient evidence responses correctly when threshold is not met", () => {
    const insufficientResponse = {
      answer: "Based on the verified statutory sources, there is insufficient evidence in the approved knowledge base to provide a reliable answer for your query.",
      citations: [],
      isSufficientEvidence: false,
      disclaimer: "Informational guidance only.",
    };

    const parseResult = AssistantResponseSchema.safeParse(insufficientResponse);
    expect(parseResult.success).toBe(true);
    if (parseResult.success) {
      expect(parseResult.data.isSufficientEvidence).toBe(false);
      expect(parseResult.data.citations.length).toBe(0);
    }
  });

  it("should compute cosine similarity accurately", () => {
    // Testing cosine similarity math
    const calculateCosineSimilarity = (vecA: number[], vecB: number[]): number => {
      let dotProduct = 0;
      let normA = 0;
      let normB = 0;
      for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
      }
      if (normA === 0 || normB === 0) return 0;
      return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
    };

    const v1 = [1, 0, 0];
    const v2 = [1, 0, 0];
    const v3 = [0, 1, 0];
    const v4 = [-1, 0, 0];

    expect(calculateCosineSimilarity(v1, v2)).toBeCloseTo(1.0, 5);
    expect(calculateCosineSimilarity(v1, v3)).toBeCloseTo(0.0, 5);
    expect(calculateCosineSimilarity(v1, v4)).toBeCloseTo(-1.0, 5);
  });
});
