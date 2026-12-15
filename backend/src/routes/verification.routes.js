import { Router } from "express";

const router = Router();

router.post("/analyze", async (req, res, next) => {
  try {
    const { text, sourceType = "job_or_offer_text" } = req.body;
    if (typeof text !== "string" || text.trim().length < 20) {
      return res.status(400).json({ message: "Provide at least 20 characters to analyze." });
    }
    if (text.length > 20000) {
      return res.status(413).json({ message: "Text is too long. Maximum is 20,000 characters." });
    }

    const baseUrl = process.env.AI_SERVICE_URL || "http://localhost:8000";
    const response = await fetch(`${baseUrl}/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, source_type: sourceType })
    });

    if (!response.ok) {
      const detail = await response.text();
      return res.status(502).json({ message: "AI analysis service failed.", detail });
    }

    const result = await response.json();
    res.json({ data: result });
  } catch (error) {
    next(error);
  }
});

export default router;
