from fastapi import FastAPI
from pydantic import BaseModel, Field
from typing import Literal
import re

app = FastAPI(
    title="TrustHire Intelligence Service",
    version="0.1.0",
    description="Prototype rule-based signals for job and offer risk. Not a fraud verdict."
)

class AnalyzeRequest(BaseModel):
    text: str = Field(min_length=20, max_length=20000)
    source_type: Literal["job_or_offer_text", "message", "offer_letter"] = "job_or_offer_text"

@app.get("/health")
def health():
    return {"status": "ok", "service": "trusthire-ai"}

@app.post("/analyze")
def analyze(payload: AnalyzeRequest):
    text = payload.text
    lower = text.lower()
    flags = []

    fee_patterns = [
        r"\b(registration|processing|security|training|interview|verification)\s+fee\b",
        r"\b(pay|deposit|transfer)\b.{0,45}\b(fee|deposit|money|amount)\b",
        r"\b(refundable deposit|pay to get the job|guaranteed placement)\b",
    ]
    if any(re.search(pattern, lower) for pattern in fee_patterns):
        flags.append({
            "code": "UPFRONT_PAYMENT_LANGUAGE",
            "severity": "high",
            "explanation": "The text appears to request or mention an upfront payment. Legitimate employers generally should not require candidates to pay to secure a job."
        })

    pressure_patterns = [
        r"\b(urgent|immediately|within 1 hour|limited slots|act now)\b",
        r"\b(offer expires today|pay immediately)\b",
    ]
    if any(re.search(pattern, lower) for pattern in pressure_patterns):
        flags.append({
            "code": "HIGH_PRESSURE_LANGUAGE",
            "severity": "medium",
            "explanation": "Urgency or pressure language is present. Verify independently before sharing information or making decisions."
        })

    off_platform_patterns = [
        r"\b(telegram|whatsapp)\b",
        r"\b(contact only on|message only on)\b",
    ]
    if any(re.search(pattern, lower) for pattern in off_platform_patterns):
        flags.append({
            "code": "OFFICIAL_CHANNEL_NOT_ESTABLISHED",
            "severity": "medium",
            "explanation": "The text directs communication to a messaging platform. This alone does not prove fraud; confirm the recruiter through the company's independently located official channels."
        })

    unrealistic_patterns = [
        r"\b(no interview|without interview)\b",
        r"\b(easy money|earn\s+₹?\s?\d+.{0,20}(per day|daily))\b",
    ]
    if any(re.search(pattern, lower) for pattern in unrealistic_patterns):
        flags.append({
            "code": "UNUSUAL_RECRUITMENT_CLAIM",
            "severity": "medium",
            "explanation": "The text contains an unusual recruitment or earnings claim that deserves independent verification."
        })

    points = {"high": 35, "medium": 15, "low": 5}
    score = min(100, sum(points[item["severity"]] for item in flags))
    if score >= 50:
        level = "high"
    elif score >= 20:
        level = "medium"
    else:
        level = "low"

    return {
        "risk_score": score,
        "risk_level": level,
        "flags": flags,
        "source_type": payload.source_type,
        "disclaimer": "Prototype heuristic only. This is not a determination that a job, recruiter, or employer is fraudulent. Verify the opportunity through independently sourced official channels."
    }
