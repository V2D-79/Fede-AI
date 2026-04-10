import requests
from app.config import get_settings
from typing import List
import logging
import xml.etree.ElementTree as ET
from urllib.parse import quote

logger = logging.getLogger(__name__)
settings = get_settings()


def search_newsapi(query: str, page_size: int = 10) -> List[dict]:
    """Search articles via NewsAPI."""
    try:
        url = "https://newsapi.org/v2/everything"
        params = {
            "q": query,
            "pageSize": page_size,
            "sortBy": "relevancy",
            "language": "en",
            "apiKey": settings.NEWSAPI_KEY,
        }
        resp = requests.get(url, params=params, timeout=10)
        if resp.status_code == 200:
            data = resp.json()
            return [
                {
                    "source_name": a.get("source", {}).get("name", "Unknown"),
                    "source_url": a.get("url", ""),
                    "content_snippet": (a.get("description", "") or a.get("content", ""))[:300],
                    "image_url": a.get("urlToImage"),
                    "published_at": a.get("publishedAt"),
                    "title": a.get("title", ""),
                }
                for a in data.get("articles", [])
            ]
    except Exception as e:
        logger.error(f"NewsAPI error: {e}")
    return []


def search_gnews(query: str, max_results: int = 5) -> List[dict]:
    """Search articles via GNews API."""
    try:
        url = "https://gnews.io/api/v4/search"
        params = {
            "q": query,
            "max": max_results,
            "lang": "en",
            "token": settings.GNEWS_API_KEY,
        }
        resp = requests.get(url, params=params, timeout=10)
        if resp.status_code == 200:
            data = resp.json()
            return [
                {
                    "source_name": a.get("source", {}).get("name", "Unknown"),
                    "source_url": a.get("url", ""),
                    "content_snippet": (a.get("description", "") or a.get("content", ""))[:300],
                    "image_url": a.get("image"),
                    "published_at": a.get("publishedAt"),
                    "title": a.get("title", ""),
                }
                for a in data.get("articles", [])
            ]
    except Exception as e:
        logger.error(f"GNews API error: {e}")
    return []


def search_google_rss(query: str) -> List[dict]:
    """Search Google News RSS feed (no API key required)."""
    try:
        url = f"https://news.google.com/rss/search?q={quote(query)}&hl=en"
        resp = requests.get(url, timeout=10)
        if resp.status_code == 200:
            root = ET.fromstring(resp.content)
            articles = []
            for item in root.findall(".//item")[:5]:
                articles.append({
                    "source_name": item.findtext("source", "Google News"),
                    "source_url": item.findtext("link", ""),
                    "content_snippet": item.findtext("title", "")[:300],
                    "image_url": None,
                    "published_at": item.findtext("pubDate"),
                    "title": item.findtext("title", ""),
                })
            return articles
    except Exception as e:
        logger.error(f"Google RSS error: {e}")
    return []


def search_all_sources(query: str) -> List[dict]:
    """Aggregate results from all news APIs."""
    results = []
    results.extend(search_newsapi(query))
    results.extend(search_gnews(query))
    results.extend(search_google_rss(query))

    # Deduplicate by URL
    seen = set()
    unique = []
    for r in results:
        url = r.get("source_url", "")
        if url and url not in seen:
            seen.add(url)
            unique.append(r)

    return unique


def get_trending_news(country: str = "us", category: str = "general", page: int = 1) -> dict:
    """Fetch trending/top headlines."""
    articles = []
    try:
        url = "https://newsapi.org/v2/top-headlines"
        params = {
            "country": country,
            "category": category,
            "page": page,
            "pageSize": 20,
            "apiKey": settings.NEWSAPI_KEY,
        }
        resp = requests.get(url, params=params, timeout=10)
        if resp.status_code == 200:
            data = resp.json()
            for a in data.get("articles", []):
                articles.append({
                    "title": a.get("title", ""),
                    "source": a.get("source", {}).get("name", "Unknown"),
                    "url": a.get("url", ""),
                    "image_url": a.get("urlToImage"),
                    "published_at": a.get("publishedAt"),
                    "tag": "REAL",  # Default tag for headlines
                })
            return {
                "articles": articles,
                "total": data.get("totalResults", 0),
                "page": page,
            }
    except Exception as e:
        logger.error(f"Trending news error: {e}")

    return {"articles": articles, "total": 0, "page": page}
