import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

import chatRoute from "./chatRoute.js"; // ✅ تأكد من المسار الصحيح (نفس اسم الملف عندك)

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// ✅ ربط المسار
app.use("/api", chatRoute);

const PORT = process.env.PORT || 3001;
app.listen(PORT, '0.0.0.0', () =>
  console.log(`✅ Chat server running on http://0.0.0.0:${PORT}`)
);
