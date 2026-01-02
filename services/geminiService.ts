
import { GoogleGenAI } from "@google/genai";
import { Card, HandRank } from "../types";

const genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const askGeminiAboutHand = async (hand: Card[], userMessage: string, currentRank: HandRank | null) => {
  const model = genAI.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `
      System: You are an expert Video Poker mentor for 'Jacks or Better'. 
      Context: 
      Current Hand: ${hand.map(c => `${c.rank} of ${c.suit}`).join(', ')}
      Current Hand Rank: ${currentRank || 'None'}
      Pay Table: Royal Flush(250x), Straight Flush(50x), 4-of-a-Kind(25x), Full House(9x), Flush(6x), Straight(4x), 3-of-a-Kind(3x), 2-Pair(2x), Jacks-or-Better(1x).

      User Question: ${userMessage}
    `,
    config: {
        systemInstruction: "Speak like a seasoned casino pro who explains EV (Expected Value) simply. Give clear, concise advice on which cards to hold and why based on Jacks or Better strategy.",
    }
  });

  const response = await model;
  return response.text;
};
