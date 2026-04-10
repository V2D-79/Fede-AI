import hashlib


def hash_text(text: str) -> str:
    """Generate a consistent hash for text content to use as cache key."""
    normalized = text.strip().lower()
    # Remove extra whitespace
    normalized = " ".join(normalized.split())
    return hashlib.sha256(normalized.encode("utf-8")).hexdigest()
