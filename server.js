import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/status", (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(process.env.GEMINI_API_KEY) });
});

app.post("/api/ask", async (req, res) => {
  const question = String(req.body?.question || "").trim();
  const provider = req.body?.provider === "gemini" ? "gemini" : "dax";
  if (!question) return res.status(400).json({ error: "Enter a question first." });
  if (question.length > 8000) return res.status(400).json({ error: "Please keep the question under 8,000 characters." });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: "Dax AI is not configured yet. Add GEMINI_API_KEY in Render Environment settings." });

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: provider === "gemini" ? "You are Gemini, selected by the user inside Dax Browser. Be accurate, clear, safe, and concise. If you are unsure, say so. You cannot see the user's current webpage unless its text is included in their question." : "You are Dax, the helpful AI assistant built into Dax Browser. Be accurate, clear, safe, and concise. If you are unsure, say so. You cannot see the user's current webpage unless its text is included in their question." }] },
        contents: [{ role: "user", parts: [{ text: question }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 1200 }
      })
    });
    const data = await response.json();
    if (!response.ok) {
      const message = data?.error?.message || "The AI provider returned an error.";
      return res.status(502).json({ error: message });
    }
    const answer = data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
    if (!answer) return res.status(502).json({ error: "Dax did not receive a text answer. Please try again." });
    res.json({ answer });
  } catch {
    res.status(502).json({ error: "Could not reach Dax AI right now. Check the server connection and try again." });
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.listen(PORT, () => console.log(`Dax Browser listening on ${PORT}`));
