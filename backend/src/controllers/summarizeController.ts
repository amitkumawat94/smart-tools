import type { Request, Response } from "express";
import { summarizeInputText } from "../services/summarizeService";
import "dotenv/config";

interface SummarizeRequestBody {
  text?: unknown;
}

export const summarizeText = async (
  req: Request<unknown, unknown, SummarizeRequestBody>,
  res: Response,
) => {
  try {
    const { text } = req.body;

    if (typeof text !== "string" || text.trim().length === 0) {
      return res.status(400).json({ message: "Text is required." });
    }

    const summary = await summarizeInputText(text);

    return res.json({
      success: true,
      summary,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Unable to summarize text.";

    return res.status(400).json({
      success: false,
      summary: null,
      message,
    });
  }
};
