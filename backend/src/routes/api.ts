import { Router } from "express";
import { summarizeText } from "../controllers/summarizeController";

const router = Router();

router.post("/summarize", summarizeText);

export default router;
