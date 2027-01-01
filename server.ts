import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === "production";

interface RawIdea {
  name?: unknown;
  format?: unknown;
  targetAudience?: unknown;
  summary?: unknown;
  whyItFits?: unknown;
  whatToVerify?: unknown;
  firstSteps?: unknown;
  skillMatch?: unknown;
  likelyDemand?: unknown;
  competition?: unknown;
  easeOfCreation?: unknown;
}

interface NormalizedIdea {
  id: string;
  rank: number;
  name: string;
  format: string;
  targetAudience: string;
  summary: string;
  whyItFits: string;
  whatToVerify: string;
  firstSteps: string[];
  scores: {
    skillMatch: number;
    likelyDemand: number;
    competition: number;
    easeOfCreation: number;
  };
  total: number;
}

const MAX_TEXT_LENGTH = 1500;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 12;
const requestLog = new Map<string, number[]>();

function isRateLimited(clientKey: string): boolean {
  const now = Date.now();
  const timestamps = (requestLog.get(clientKey) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS,
  );
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    requestLog.set(clientKey, timestamps);
    return true;
  }
  timestamps.push(now);
  requestLog.set(clientKey, timestamps);

  if (requestLog.size > 500) {
    for (const [key, list] of requestLog.entries()) {
      const fresh = list.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
      if (fresh.length === 0) {
        requestLog.delete(key);
      } else {
        requestLog.set(key, fresh);
      }
    }
  }
  return false;
}

function cleanText(value: unknown, fallback = ""): string {
  if (typeof value !== "string") {
    return fallback;
  }
  return value.trim().slice(0, MAX_TEXT_LENGTH);
}

function clampScore(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return 3;
  }
  return Math.max(1, Math.min(5, Math.round(num)));
}

function parseJsonResponse(raw: string): RawIdea[] {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```json\s*([\s\S]*?)\s*```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const parsed = JSON.parse(candidate) as unknown;

  if (Array.isArray(parsed)) {
    return parsed as RawIdea[];
  }
  if (
    parsed &&
    typeof parsed === "object" &&
    "ideas" in parsed &&
    Array.isArray((parsed as { ideas: unknown }).ideas)
  ) {
    return (parsed as { ideas: RawIdea[] }).ideas;
  }
  throw new Error("Model response did not contain an ideas array.");
}

function mapGeminiError(error: unknown): { status: number; message: string } {
  const errObj = error as { status?: number; code?: number; message?: string };
  const rawMessage = typeof errObj?.message === "string" ? errObj.message : "";
  const statusCode =
    typeof errObj?.status === "number"
      ? errObj.status
      : typeof errObj?.code === "number"
        ? errObj.code
        : 0;

  if (
    statusCode === 403 ||
    rawMessage.includes("API_KEY_INVALID") ||
    rawMessage.includes("PERMISSION_DENIED") ||
    rawMessage.includes("API key")
  ) {
    return {
      status: 403,
      message:
        "The Gemini API key appears invalid or missing. Check your key in Settings > Secrets and try again.",
    };
  }

  if (statusCode === 429 || rawMessage.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message:
        "Rate limit or quota reached for the free Gemini text model. Please wait a moment and try again.",
    };
  }

  if (statusCode === 404 || rawMessage.includes("NOT_FOUND")) {
    return {
      status: 502,
      message:
        "The configured text model could not be reached. Please try again shortly.",
    };
  }

  return {
    status: 502,
    message:
      "Could not generate digital product ideas right now. Please try again in a moment.",
  };
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

const IDEAS_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    ideas: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: {
            type: "string",
            description: "Concise, specific digital product name (3-8 words).",
          },
          format: {
            type: "string",
            description:
              "Specific product format (e.g., Notion template, PDF playbook, Figma UI kit, spreadsheet calculator, mini-course, prompt pack, checklist).",
          },
          targetAudience: {
            type: "string",
            description: "Specific buyer group (3-10 words).",
          },
          summary: {
            type: "string",
            description:
              "One crisp sentence explaining what the product is and what problem it solves.",
          },
          whyItFits: {
            type: "string",
            description:
              "One or two concise sentences tying the product directly to the user's skills, past work, weekly hours, and budget.",
          },
          whatToVerify: {
            type: "string",
            description:
              "One concrete, actionable step to verify demand and competition (e.g., searching Gumroad/Etsy/Reddit, checking review counts, testing a landing page).",
          },
          firstSteps: {
            type: "array",
            items: {
              type: "string",
            },
            description:
              "Exactly 3 concise, concrete first steps the creator can take this week to validate and start building this product.",
          },
          skillMatch: {
            type: "integer",
            description: "1 to 5 score for how directly this uses the user's skills and past work.",
          },
          likelyDemand: {
            type: "integer",
            description:
              "1 to 5 AI estimate for likely buyer demand (must be realistic, not inflated).",
          },
          competition: {
            type: "integer",
            description:
              "1 to 5 AI estimate where 5 means LOW competition / underserved niche and 1 means heavily saturated.",
          },
          easeOfCreation: {
            type: "integer",
            description:
              "1 to 5 score for how fast and realistic this is to build within the user's hours per week and budget.",
          },
        },
        required: [
          "name",
          "format",
          "targetAudience",
          "summary",
          "whyItFits",
          "whatToVerify",
          "firstSteps",
          "skillMatch",
          "likelyDemand",
          "competition",
          "easeOfCreation",
        ],
      },
    },
  },
  required: ["ideas"],
};

async function startServer() {
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "16kb" }));

  app.post("/api/find-products", async (req, res) => {
    const clientIp = req.ip || "unknown";
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        error: "Too many requests. Please wait a minute before trying again.",
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          "Gemini API key is not configured. Check your key in Settings > Secrets.",
      });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const skills = cleanText(body.skills);
    const interests = cleanText(body.interests);
    const pastWork = cleanText(body.pastWork);
    const hoursRaw = Number(body.hoursPerWeek);
    const budgetRaw = Number(body.budget);

    if (!skills && !interests && !pastWork) {
      res.status(400).json({
        error:
          "Please fill in at least your skills, interests, or past work so ideas can be tailored to you.",
      });
      return;
    }

    if (!Number.isFinite(hoursRaw) || hoursRaw < 1 || hoursRaw > 100) {
      res.status(400).json({
        error: "Hours per week must be a number between 1 and 100.",
      });
      return;
    }

    if (!Number.isFinite(budgetRaw) || budgetRaw < 0 || budgetRaw > 1_000_000) {
      res.status(400).json({
        error: "Budget must be a number between $0 and $1,000,000.",
      });
      return;
    }

    const hoursPerWeek = Math.round(hoursRaw);
    const budget = Math.round(budgetRaw);

    const userPrompt = [
      `Skills: ${skills || "Not specified"}`,
      `Interests: ${interests || "Not specified"}`,
      `Past work & experience: ${pastWork || "Not specified"}`,
      `Available time: ${hoursPerWeek} hours per week`,
      `Budget: $${budget} USD`,
      "",
      "Suggest exactly 5 distinct, specific, sellable digital product ideas tailored to this exact profile.",
      "Do not suggest generic ideas like 'Start a blog' or 'Write an ebook about productivity'. Every idea should be a concrete niche product with a clear buyer and format.",
      "Respect the user's weekly hours and budget (e.g., if budget is $0, stick to tools/platforms with free tiers).",
      "Score realistically across the 1-5 scale—use the full range (avoid giving everything 4s and 5s) so the ranking genuinely helps decide what to build first.",
      "Remember: competition score 5 = LOW competition (underserved niche), 1 = VERY HIGH competition (crowded market).",
    ].join("\n");

    const systemInstruction = [
      "You are a pragmatic digital product strategist helping an independent creator choose what digital product to build and sell.",
      "Return strictly valid JSON matching the requested schema with exactly 5 ideas.",
      "For each idea, provide honest, grounded 1-5 integer scores for skillMatch, likelyDemand, competition (where 5 = low competition), and easeOfCreation.",
      "Treat likelyDemand and competition explicitly as rough estimates that the creator must validate externally, and provide a concrete verification step in whatToVerify.",
      "Include exactly 3 practical, concrete firstSteps tailored to the user's weekly hours and budget.",
      "Keep all text concise, specific, and plain-language with no hype or filler.",
    ].join(" ");

    try {
      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        system_instruction: systemInstruction,
        input: userPrompt,
        store: false,
        generation_config: {
          thinking_level: "low",
        },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: IDEAS_RESPONSE_SCHEMA,
        },
      });

      const outputText = interaction.output_text;
      if (!outputText) {
        res.status(502).json({
          error:
            "The model returned an empty response. Please try clicking Find my products again.",
        });
        return;
      }

      const rawIdeas = parseJsonResponse(outputText);
      if (rawIdeas.length === 0) {
        res.status(502).json({
          error: "No product ideas were returned. Please try again.",
        });
        return;
      }

      const scored: NormalizedIdea[] = rawIdeas.slice(0, 5).map((item, idx) => {
        const skillMatch = clampScore(item.skillMatch);
        const likelyDemand = clampScore(item.likelyDemand);
        const competition = clampScore(item.competition);
        const easeOfCreation = clampScore(item.easeOfCreation);
        const total = skillMatch + likelyDemand + competition + easeOfCreation;

        const firstSteps = Array.isArray(item.firstSteps)
          ? item.firstSteps
              .map((step) => cleanText(step).slice(0, 240))
              .filter((step) => step.length > 0)
              .slice(0, 3)
          : [];

        return {
          id: `idea-${Date.now()}-${idx + 1}`,
          rank: 0,
          name: cleanText(item.name, `Digital Product Idea ${idx + 1}`).slice(0, 120),
          format: cleanText(item.format, "Digital Download").slice(0, 80),
          targetAudience: cleanText(item.targetAudience, "General audience").slice(0, 120),
          summary: cleanText(item.summary, "A tailored digital product concept.").slice(0, 320),
          whyItFits: cleanText(item.whyItFits, "Matches your background and constraints.").slice(0, 420),
          whatToVerify: cleanText(
            item.whatToVerify,
            "Search relevant marketplaces and communities to check pricing, reviews, and competing offers.",
          ).slice(0, 420),
          firstSteps,
          scores: {
            skillMatch,
            likelyDemand,
            competition,
            easeOfCreation,
          },
          total,
        };
      });

      scored.sort((a, b) => {
        if (b.total !== a.total) return b.total - a.total;
        if (b.scores.skillMatch !== a.scores.skillMatch) {
          return b.scores.skillMatch - a.scores.skillMatch;
        }
        if (b.scores.easeOfCreation !== a.scores.easeOfCreation) {
          return b.scores.easeOfCreation - a.scores.easeOfCreation;
        }
        return b.scores.competition - a.scores.competition;
      });

      const ranked = scored.map((idea, index) => ({
        ...idea,
        rank: index + 1,
      }));

      res.json({
        ideas: ranked,
        generatedAt: new Date().toISOString(),
      });
    } catch (error) {
      const mapped = mapGeminiError(error);
      console.error("Error in /api/find-products:", mapped.status);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Digital Product Finder server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
