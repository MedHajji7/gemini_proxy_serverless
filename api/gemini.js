// gemini-proxy.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config(); // load .env

const app = express();
app.use(cors());
app.use(express.json());

const GEMINI_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_KEY) {
  console.error("Missing GEMINI_API_KEY in .env");
  process.exit(1);
}

// POST /gemini
app.post("/gemini", async (req, res) => {
  const prompt = req.body.prompt || "";

  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_KEY}`,

      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ]
        }),
      }
    );

    const data = await r.json();

    if (!r.ok) {
      return res.status(r.status).json({ error: data });
    }

    return res.json(data);
  } catch (error) {
    console.error("Proxy error:", error);
    return res.status(500).json({ error: "Proxy failed", detail: String(error) });
  }
});

app.listen(3000, () => {
  console.log("Gemini proxy running on http://localhost:3000/gemini");
});
