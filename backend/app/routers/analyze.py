from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from app.models.schemas import AnalyzeResponse, SourceResponse, ChartData
from app.models.database import store_analysis, store_sources, get_analysis_by_id, get_analysis_by_hash, get_sources_for_analysis
from app.services.news_api import search_all_sources
from app.services.scraper import scrape_multiple
from app.services.gemini import extract_text_from_image, analyze_with_gemini
from app.services.openai_client import analyze_with_openai
from app.services.qwen_model import analyze_with_qwen
from app.utils.hashing import hash_text
from app.utils.validators import sanitize_text
from typing import Optional
import uuid
import logging

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_news(
    type: str = Form("text"),
    content: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
):
    """Full analysis pipeline: text/image → search → scrape → AI → verdict."""

    # Step 1: Get text content
    text_content = ""
    if type == "image" and image:
        image_bytes = await image.read()
        text_content = extract_text_from_image(image_bytes, image.content_type or "image/jpeg")
        if not text_content:
            raise HTTPException(400, "Could not extract text from image")
    elif type == "text" and content:
        text_content = sanitize_text(content)
    else:
        raise HTTPException(400, "Content or image is required")

    if not text_content.strip():
        raise HTTPException(400, "No analyzable content provided")

    # Step 2: Check cache
    query_hash = hash_text(text_content)
    cached = get_analysis_by_hash(query_hash)
    if cached:
        sources = get_sources_for_analysis(cached["id"])
        return AnalyzeResponse(
            id=cached["id"],
            verdict=cached.get("verdict", "UNCERTAIN"),
            confidence=cached.get("confidence", 50),
            reasoning=cached.get("ai_reasoning", ""),
            chart_data=ChartData(**(cached.get("chart_data") or {})),
            sources=[SourceResponse(**s) for s in sources],
            created_at=cached.get("created_at"),
            input_type=cached.get("input_type"),
            input_content=cached.get("input_content"),
        )

    # Step 3: Search news sources
    api_sources = search_all_sources(text_content[:200])

    # Step 4: Scrape top results
    urls = [s["source_url"] for s in api_sources if s.get("source_url")]
    scraped_data = scrape_multiple(urls, max_count=8)

    # Step 5: Build sources text for AI
    sources_text = "\n\n".join(
        f"SOURCE: {s.get('source_name', 'Unknown')}\nURL: {s.get('source_url', '')}\nCONTENT: {s.get('content_snippet', '')}"
        for s in api_sources[:10]
    )
    for sd in scraped_data:
        sources_text += f"\n\nSCRAPED: {sd.get('title', '')}\n{sd.get('content', '')[:500]}"

    # Step 6: AI Analysis (try Gemini → OpenAI → Qwen)
    ai_result = analyze_with_gemini(text_content, sources_text)
    if not ai_result or ai_result.get("verdict") == "UNCERTAIN":
        openai_result = analyze_with_openai(text_content, sources_text)
        if openai_result and openai_result.get("confidence", 0) > (ai_result or {}).get("confidence", 0):
            ai_result = openai_result
    if not ai_result or ai_result.get("verdict") == "UNCERTAIN":
        qwen_result = analyze_with_qwen(text_content, sources_text)
        if qwen_result and qwen_result.get("confidence", 0) > (ai_result or {}).get("confidence", 0):
            ai_result = qwen_result

    if not ai_result:
        ai_result = {"verdict": "UNCERTAIN", "confidence": 50, "reasoning": "Could not complete analysis."}

    # Step 7: Build chart data
    fake_count = sum(1 for s in api_sources if "fake" in (s.get("content_snippet", "") + s.get("title", "")).lower())
    real_count = len(api_sources) - fake_count
    chart_data = {
        "source_agreement": {"fake": fake_count or (len(api_sources) if ai_result["verdict"] == "FAKE" else 0), "real": real_count if ai_result["verdict"] != "FAKE" else 1, "uncertain": 0},
        "categories": {"relevance": ai_result.get("confidence", 50)},
    }

    # Step 8: Store in database
    analysis_id = str(uuid.uuid4())
    analysis_data = {
        "id": analysis_id,
        "input_type": type,
        "input_content": text_content[:2000],
        "verdict": ai_result["verdict"],
        "confidence": ai_result["confidence"],
        "ai_reasoning": ai_result["reasoning"],
        "chart_data": chart_data,
        "query_hash": query_hash,
    }
    store_analysis(analysis_data)

    # Store sources
    source_records = []
    for s in api_sources[:15]:
        source_records.append({
            "id": str(uuid.uuid4()),
            "analysis_id": analysis_id,
            "source_name": s.get("source_name", "Unknown"),
            "source_url": s.get("source_url", ""),
            "content_snippet": s.get("content_snippet", "")[:500],
            "image_url": s.get("image_url"),
            "published_at": s.get("published_at"),
        })
    if source_records:
        store_sources(source_records)

    return AnalyzeResponse(
        id=analysis_id,
        verdict=ai_result["verdict"],
        confidence=ai_result["confidence"],
        reasoning=ai_result["reasoning"],
        chart_data=ChartData(**chart_data),
        sources=[SourceResponse(**s) for s in source_records],
        created_at=analysis_data.get("created_at"),
        input_type=type,
        input_content=text_content[:500],
    )


@router.get("/analyze/{analysis_id}", response_model=AnalyzeResponse)
async def get_analysis(analysis_id: str):
    """Get a previously completed analysis by ID."""
    analysis = get_analysis_by_id(analysis_id)
    if not analysis:
        raise HTTPException(404, "Analysis not found")

    sources = get_sources_for_analysis(analysis_id)

    return AnalyzeResponse(
        id=analysis["id"],
        verdict=analysis.get("verdict", "UNCERTAIN"),
        confidence=analysis.get("confidence", 50),
        reasoning=analysis.get("ai_reasoning", ""),
        chart_data=ChartData(**(analysis.get("chart_data") or {})),
        sources=[SourceResponse(**s) for s in sources],
        created_at=analysis.get("created_at"),
        input_type=analysis.get("input_type"),
        input_content=analysis.get("input_content"),
    )
