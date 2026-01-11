import { CommentAnalysis } from "../types";

export const analyzeComment = async (
  comment: string,
  contextUrls: string[]
): Promise<CommentAnalysis> => {
  try {
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ comment, contextUrls }),
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    const data = await response.json();
    return data as CommentAnalysis;
  } catch (error) {
    console.error("Analysis Error:", error);
    return {
      isScam: false,
      scamScore: 0,
      sentiment: "Neutral",
      analysis: "Failed to analyze due to server error.",
      suggestedReply: "Thank you for your comment!",
    };
  }
};
