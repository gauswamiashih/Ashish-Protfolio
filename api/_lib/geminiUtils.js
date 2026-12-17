import { readFileSync } from "node:fs";

const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = 10;
const ipRequests = new Map();

let cachedKb = null;

/**
 * Load and cache the grounded portfolio knowledge base JSON.
 */
export function loadKnowledgeBase() {
  if (!cachedKb) {
    const kbRaw = readFileSync(new URL("../../data/ashish-kb.json", import.meta.url), "utf8");
    cachedKb = JSON.parse(kbRaw);
  }
  return cachedKb;
}

/**
 * Apply standard CORS headers and allow only POST requests.
 * Returns true if the handler already sent a response (OPTIONS / wrong method).
 */
export function handlePreflightAndMethod(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return true;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed. Use POST." });
    return true;
  }

  return false;
}

/**
 * Extract client IP and enforce max 10 requests per minute per IP.
 * Returns true if rate limit was exceeded and HTTP 429 was sent.
 */
export function enforceRateLimit(req, res) {
  const forwarded = req.headers["x-forwarded-for"];
  const ip =
    (typeof forwarded === "string" ? forwarded.split(",")[0].trim() : null) ||
    req.headers["x-real-ip"] ||
    req.socket?.remoteAddress ||
    "unknown";

  const now = Date.now();
  const timestamps = (ipRequests.get(ip) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);

  if (timestamps.length >= RATE_LIMIT_MAX) {
    const oldest = timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000));
    res.setHeader("Retry-After", String(retryAfterSec));
    res.status(429).json({
      error: `Rate limit exceeded (max ${RATE_LIMIT_MAX} requests/minute). Please retry in ${retryAfterSec}s.`,
    });
    return true;
  }

  timestamps.push(now);
  ipRequests.set(ip, timestamps);

  // Prevent unbounded growth of IP map
  if (ipRequests.size > 1000) {
    for (const [key, list] of ipRequests.entries()) {
      if (list.every((ts) => now - ts >= RATE_LIMIT_WINDOW_MS)) {
        ipRequests.delete(key);
      }
    }
  }

  return false;
}

/**
 * Call Gemini REST API strictly on the server using process.env.GEMINI_API_KEY.
 */
export async function callGemini({ systemInstruction, contents, responseMimeType = "text/plain", temperature = 0.2 }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return {
      ok: false,
      status: 503,
      error: "AI assistant is not configured on the server yet (GEMINI_API_KEY missing). Please email Ashish directly.",
    };
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

  const payload = {
    systemInstruction: {
      parts: [{ text: systemInstruction }],
    },
    contents,
    generationConfig: {
      temperature,
      maxOutputTokens: 700,
      ...(responseMimeType !== "text/plain" ? { responseMimeType } : {}),
    },
  };

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const status = response.status === 429 ? 429 : 502;
      return {
        ok: false,
        status,
        error:
          status === 429
            ? "Upstream AI quota temporarily reached. Please try again in a moment."
            : "Unable to reach the AI service right now. Please try again shortly.",
      };
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts
      ?.map((p) => p?.text || "")
      .join("")
      .trim();

    if (!text) {
      return {
        ok: false,
        status: 502,
        error: "AI service returned an empty response. Please try rephrasing.",
      };
    }

    return { ok: true, text };
  } catch {
    return {
      ok: false,
      status: 502,
      error: "Network error communicating with AI service.",
    };
  }
}
