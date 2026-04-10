import requests
from bs4 import BeautifulSoup
from typing import Optional
import logging

logger = logging.getLogger(__name__)

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
}


def scrape_article(url: str) -> Optional[dict]:
    """Scrape article content from a URL."""
    try:
        resp = requests.get(url, headers=HEADERS, timeout=10, allow_redirects=True)
        if resp.status_code != 200:
            return None

        soup = BeautifulSoup(resp.text, "html.parser")

        # Extract title
        title = ""
        title_tag = soup.find("title")
        if title_tag:
            title = title_tag.get_text(strip=True)

        # Extract main content
        content = ""
        # Try article tag first, then main, then body
        article = soup.find("article") or soup.find("main") or soup.find("body")
        if article:
            paragraphs = article.find_all("p")
            content = " ".join(p.get_text(strip=True) for p in paragraphs[:20])

        # Extract first image
        image_url = None
        og_image = soup.find("meta", property="og:image")
        if og_image and og_image.get("content"):
            image_url = og_image["content"]
        else:
            img = soup.find("img", src=True)
            if img:
                image_url = img.get("src", "")

        # Extract publish date
        published_at = None
        date_meta = soup.find("meta", property="article:published_time")
        if date_meta:
            published_at = date_meta.get("content")

        return {
            "title": title,
            "content": content[:2000],  # Limit content length
            "image_url": image_url,
            "published_at": published_at,
        }

    except Exception as e:
        logger.error(f"Scraping error for {url}: {e}")
        return None


def scrape_multiple(urls: list, max_count: int = 8) -> list:
    """Scrape multiple URLs and return enriched data."""
    results = []
    for url in urls[:max_count]:
        data = scrape_article(url)
        if data and data.get("content"):
            results.append(data)
    return results
