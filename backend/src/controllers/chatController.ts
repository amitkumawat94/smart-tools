import type { Request, Response } from "express";
import {
  chatWithInputText,
  streamChatWithInputText,
} from "../services/chatService";

interface ChatRequestBody {
  text?: unknown;
}

export const chatText = async (
  req: Request<unknown, unknown, ChatRequestBody>,
  res: Response,
) => {
  try {
    const { text } = req.body;

    if (typeof text !== "string" || text.trim().length === 0) {
      return res.status(400).json({ message: "Text is required." });
    }

    const reply = await chatWithInputText(text);

    return res.json({
      success: true,
      reply,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unable to chat.";

    return res.status(400).json({
      success: false,
      reply: null,
      message,
    });
  }
};

export const streamChatText = async (
  req: Request<unknown, unknown, ChatRequestBody>,
  res: Response,
) => {
  try {
    const { text } = req.body;

    if (typeof text !== "string" || text.trim().length === 0) {
      return res.status(400).json({ message: "Text is required." });
    }

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    for await (const content of streamChatWithInputText(text)) {
      res.write(content);
    }

    return res.end();
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unable to chat.";

    if (res.headersSent) {
      res.write(`\n\n${message}`);
      return res.end();
    }

    return res.status(400).json({
      success: false,
      reply: null,
      message,
    });
  }
};
