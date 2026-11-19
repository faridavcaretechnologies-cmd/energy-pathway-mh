// Vercel serverless function: forwards POST /api/energy-demand to backend.
const BACKEND_URL = process.env.BACKEND_URL_DEMAND || "http://82.112.234.108:3006/api/energy-demand";

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Use POST" });
    return;
  }
  try {
    const payload = typeof req.body === "string" ? JSON.parse(req.body || "{}") : { ...(req.body || {}) };
    if (payload.levels) {
      payload.levels.commercialFloorSpace = 0;
      payload.levels.commercialEfficiency = 0;
      payload.levels.commercialSmartShare = 0;
    }
    const response = await fetch(BACKEND_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const text = await response.text();
    res.status(response.status);
    res.setHeader("Content-Type", "application/json");
    res.send(text);
  } catch (error) {
    res.status(502).json({ error: `Backend unreachable: ${error.message}` });
  }
};
