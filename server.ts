import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY!,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  const SYSTEM_INSTRUCTION = `你是一位專業的資料分析師，請針對使用者提供的 CSV 格式資料進行深入分析，並產出專業且具洞察力的報告。
請務必遵守以下規範：
1. 以繁體中文回答。
2. 輸出格式必須使用 Markdown，包含標題、重點分析、建議等區塊，結構清晰。
3. 如果資料有異常或需要注意的點，請特別點出。`;

  app.post("/api/analyze", async (req, res) => {
    const { csvData } = req.body;
    
    if (!csvData) {
      return res.status(400).json({ error: "Missing CSV data" });
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `請分析以下 CSV 資料：\n\n${csvData}`,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });

      res.json({ result: response.text });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to analyze data" });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
