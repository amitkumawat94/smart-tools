import "../config/env";
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const DEFAULT_MODEL = "llama-3.1-8b-instant";

export const summarizeInputText = async (text: string): Promise<string> => {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is not configured.");
  }

  const completion = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || DEFAULT_MODEL,
    messages: [
      {
        role: "system",
        content:
          "You summarize user-provided text clearly and concisely. Return only the summary.",
      },
      {
        role: "user",
        content: text.trim(),
      },
    ],
    temperature: 0.2,
    max_tokens: 300,
  });

  const summary = completion.choices[0]?.message.content?.trim();

  if (!summary) {
    throw new Error("Groq did not return a summary.");
  }

  return summary;
};
