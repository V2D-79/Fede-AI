from fastapi import APIRouter, HTTPException
from app.models.schemas import ReportRequest, ReportResponse
from app.models.database import store_report
from app.services.gemini import analyze_with_gemini
from app.services.news_api import search_all_sources
import uuid

router = APIRouter()


@router.post("/report", response_model=ReportResponse, status_code=201)
async def report_fake_news(report: ReportRequest):
    """Submit a fake news report. AI verifies the claim."""

    if not report.title.strip() or not report.content.strip():
        raise HTTPException(400, "Title and content are required")

    # Search for sources
    sources = search_all_sources(report.title[:200])
    sources_text = "\n".join(
        f"{s['source_name']}: {s['content_snippet']}" for s in sources[:5]
    )

    # AI analysis
    ai_result = analyze_with_gemini(report.content, sources_text)

    report_id = str(uuid.uuid4())
    record = {
        "id": report_id,
        "title": report.title,
        "content": report.content[:5000],
        "source_url": report.source_url,
        "category": report.category,
        "image_url": report.image_url,
        "ai_verdict": ai_result.get("verdict", "UNCERTAIN"),
        "ai_confidence": ai_result.get("confidence", 50),
        "ai_reasoning": ai_result.get("reasoning", ""),
        "is_flagged": True,
        "report_count": 1,
    }
    store_report(record)

    return ReportResponse(
        id=report_id,
        ai_verdict=ai_result.get("verdict", "UNCERTAIN"),
        ai_confidence=ai_result.get("confidence", 50),
        ai_reasoning=ai_result.get("reasoning", "Analysis completed."),
    )
