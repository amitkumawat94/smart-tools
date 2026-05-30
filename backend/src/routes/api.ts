import { Router } from "express";
import { chatText, streamChatText } from "../controllers/chatController";
import { summarizeText } from "../controllers/summarizeController";

const router = Router();

router.post("/chat", chatText);
router.post("/chat/stream", streamChatText);
router.post("/summarize", summarizeText);

export default router;
