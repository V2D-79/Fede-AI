from fastapi import APIRouter, UploadFile, File, HTTPException
from app.models.schemas import DeepfakeResponse
from app.models.database import store_deepfake_analysis
from app.services.deepfake import analyze_deepfake
from app.utils.validators import validate_image_mime, validate_file_size
import uuid

router = APIRouter()


@router.post("/deepfake", response_model=DeepfakeResponse)
async def detect_deepfake(image: UploadFile = File(...)):
    """Analyze an uploaded image for deepfake manipulation."""

    if not validate_image_mime(image.content_type or ""):
        raise HTTPException(400, "Please upload a valid image file (JPG, PNG, or WebP).")

    image_bytes = await image.read()

    if not validate_file_size(len(image_bytes)):
        raise HTTPException(413, "Image too large. Max 10MB.")

    result = analyze_deepfake(image_bytes, image.filename or "")

    analysis_id = str(uuid.uuid4())
    record = {
        "id": analysis_id,
        "image_url": None,
        "verdict": result["verdict"],
        "confidence": result["confidence"],
        "reasoning": result["reasoning"],
        "heatmap_url": result.get("heatmap_url"),
    }
    store_deepfake_analysis(record)

    return DeepfakeResponse(
        id=analysis_id,
        verdict=result["verdict"],
        confidence=result["confidence"],
        reasoning=result["reasoning"],
        heatmap_url=result.get("heatmap_url"),
    )
