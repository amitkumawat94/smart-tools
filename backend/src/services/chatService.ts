import "../config/env";
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const DEFAULT_MODEL = "llama-3.1-8b-instant";
const SYSTEM_PROMPT =
  "You are a helpful assistant. Answer user messages clearly and conversationally.";

const getChatMessages = (text: string) => [
  {
    role: "system" as const,
    content: SYSTEM_PROMPT,
  },
  {
    role: "user" as const,
    content: text.trim(),
  },
];

export const chatWithInputText = async (text: string): Promise<string> => {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is not configured.");
  }

  const completion = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || DEFAULT_MODEL,
    messages: getChatMessages(text),
    temperature: 0.7,
    max_tokens: 500,
  });

  const reply = completion.choices[0]?.message.content?.trim();

  if (!reply) {
    throw new Error("Groq did not return a reply.");
  }

  return reply;
};

export async function* streamChatWithInputText(
  text: string,
): AsyncGenerator<string> {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is not configured.");
  }

  const stream = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || DEFAULT_MODEL,
    messages: getChatMessages(text),
    temperature: 0.7,
    max_tokens: 500,
    stream: true,
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;

    if (content) {
      yield content;
    }
  }
}
