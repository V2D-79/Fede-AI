"""
Firebase Firestore database module.
Handles all CRUD operations using Firebase Admin SDK.
"""
import firebase_admin
from firebase_admin import credentials, firestore
from app.config import get_settings
from typing import Optional
import logging

logger = logging.getLogger(__name__)
settings = get_settings()

# Initialize Firebase Admin SDK
_firebase_initialized = False
_db = None


def _init_firebase():
    """Initialize Firebase Admin SDK with service account credentials."""
    global _firebase_initialized, _db
    if _firebase_initialized:
        return

    try:
        cred = credentials.Certificate(settings.FIREBASE_CREDENTIALS_PATH)
        firebase_admin.initialize_app(cred)
        _db = firestore.client()
        _firebase_initialized = True
        logger.info("Firebase Admin SDK initialized successfully")
    except Exception as e:
        logger.error(f"Failed to initialize Firebase: {e}")
        raise


def get_db():
    """Get Firestore client instance."""
    if not _firebase_initialized:
        _init_firebase()
    return _db


# ─── CRUD Helpers ───

def store_analysis(data: dict) -> dict:
    """Store analysis result in Firestore."""
    try:
        db = get_db()
        doc_ref = db.collection("analyses").document(data["id"])
        data["created_at"] = firestore.SERVER_TIMESTAMP
        doc_ref.set(data)
        return data
    except Exception as e:
        logger.error(f"Failed to store analysis: {e}")
        return data


def get_analysis_by_id(analysis_id: str) -> Optional[dict]:
    """Retrieve analysis by ID."""
    try:
        db = get_db()
        doc_ref = db.collection("analyses").document(analysis_id)
        doc = doc_ref.get()
        if doc.exists:
            result = doc.to_dict()
            result["id"] = doc.id
            # Convert Firestore timestamp to string
            if result.get("created_at") and hasattr(result["created_at"], "isoformat"):
                result["created_at"] = result["created_at"].isoformat()
            return result
        return None
    except Exception as e:
        logger.error(f"Failed to get analysis: {e}")
        return None


def get_analysis_by_hash(query_hash: str) -> Optional[dict]:
    """Check if analysis exists in cache by query hash."""
    try:
        db = get_db()
        docs = (
            db.collection("analyses")
            .where("query_hash", "==", query_hash)
            .limit(1)
            .stream()
        )
        for doc in docs:
            result = doc.to_dict()
            result["id"] = doc.id
            if result.get("created_at") and hasattr(result["created_at"], "isoformat"):
                result["created_at"] = result["created_at"].isoformat()
            return result
        return None
    except Exception as e:
        logger.error(f"Failed to get analysis by hash: {e}")
        return None


def get_sources_for_analysis(analysis_id: str) -> list:
    """Get all sources for an analysis."""
    try:
        db = get_db()
        docs = (
            db.collection("sources")
            .where("analysis_id", "==", analysis_id)
            .stream()
        )
        results = []
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id
            results.append(data)
        return results
    except Exception as e:
        logger.error(f"Failed to get sources: {e}")
        return []


def store_sources(sources: list) -> list:
    """Store multiple sources in Firestore."""
    try:
        db = get_db()
        batch = db.batch()
        for source in sources:
            doc_ref = db.collection("sources").document(source["id"])
            batch.set(doc_ref, source)
        batch.commit()
        return sources
    except Exception as e:
        logger.error(f"Failed to store sources: {e}")
        return sources


def store_report(data: dict) -> dict:
    """Store reported news in Firestore."""
    try:
        db = get_db()
        doc_ref = db.collection("reported_news").document(data["id"])
        data["created_at"] = firestore.SERVER_TIMESTAMP
        doc_ref.set(data)
        return data
    except Exception as e:
        logger.error(f"Failed to store report: {e}")
        return data


def store_deepfake_analysis(data: dict) -> dict:
    """Store deepfake analysis in Firestore."""
    try:
        db = get_db()
        doc_ref = db.collection("deepfake_analyses").document(data["id"])
        data["created_at"] = firestore.SERVER_TIMESTAMP
        doc_ref.set(data)
        return data
    except Exception as e:
        logger.error(f"Failed to store deepfake analysis: {e}")
        return data


def store_chat_message(data: dict) -> dict:
    """Store chat message in Firestore."""
    try:
        db = get_db()
        doc_ref = db.collection("chat_messages").document()
        data["created_at"] = firestore.SERVER_TIMESTAMP
        doc_ref.set(data)
        data["id"] = doc_ref.id
        return data
    except Exception as e:
        logger.error(f"Failed to store chat: {e}")
        return data
