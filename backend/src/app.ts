import cors from "cors";
import express from "express";
import api from "./routes/api";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api", api);

export default app;
