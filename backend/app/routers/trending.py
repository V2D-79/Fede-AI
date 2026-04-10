from fastapi import APIRouter
from app.models.schemas import TrendingResponse
from app.services.news_api import get_trending_news

router = APIRouter()


@router.get("/trending", response_model=TrendingResponse)
async def trending_news(country: str = "us", category: str = "general", page: int = 1):
    """Fetch trending news headlines."""
    result = get_trending_news(country=country, category=category, page=page)
    return TrendingResponse(**result)
