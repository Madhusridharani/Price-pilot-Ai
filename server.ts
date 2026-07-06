import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Init Gemini client using process.env.GEMINI_API_KEY
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
} else {
  console.warn("WARNING: GEMINI_API_KEY environment variable is missing.");
}

const app = express();
const PORT = 3000;

app.use(express.json());

// API route for pricing copilot (uses Gemini!)
app.post("/api/copilot", async (req, res) => {
  const { messages, context } = req.body;
  
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages array is required." });
  }

  if (!ai) {
    return res.status(503).json({ 
      error: "Gemini API client not initialized. Please ensure GEMINI_API_KEY is configured in your secrets." 
    });
  }

  try {
    // Construct the context instructions
    const systemPrompt = `You are "PricePilot Copilot", an expert AI pricing analyst and strategic retail consultant.
Your job is to help the e-commerce pricing managers optimize their pricing strategies, analyze competitor behaviors, understand demand forecasts, and make data-driven decisions.

Use the following real-time data context to ground your analysis:
Active Products:
${JSON.stringify(context?.products || [], null, 2)}

System Alerts:
${JSON.stringify(context?.alerts || [], null, 2)}

Competitor Prices:
${JSON.stringify(context?.competitorPrices || [], null, 2)}

When the user asks questions, be highly professional, scannable, and practical. Use formatting (bullet points, bold text, markdown tables) to display financial metrics and price recommendations. Frame your suggestions in terms of Revenue, Profit Margin, Stock Velocity, and Competitive Moat. Avoid technical jargon or engineering details. Give concrete numbers whenever possible based on the context.
IMPORTANT: All currency values are strictly in Indian Rupees (INR / ₹). When discussing or recommending prices, always format them as Indian Rupees (using the '₹' symbol) and Indian numbering standards (e.g. ₹15,200.00) instead of dollars. Do not make up facts; explain things strictly in the context of PricePilot's current e-commerce catalog.`;

    // Reconstruct conversation as a prompt
    let fullPrompt = "";
    for (const msg of messages) {
      const roleName = msg.role === "user" ? "User" : "Copilot";
      fullPrompt += `${roleName}: ${msg.content}\n\n`;
    }
    fullPrompt += "Copilot: ";

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: fullPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      },
    });

    res.json({ content: response.text });
  } catch (error: any) {
    console.error("Gemini Copilot Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate AI response." });
  }
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Serve static app in production, or mount Vite middleware in development
async function startServer() {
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
