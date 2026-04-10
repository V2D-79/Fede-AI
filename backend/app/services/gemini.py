import google.generativeai as genai
from app.config import get_settings
import logging
import base64

logger = logging.getLogger(__name__)
settings = get_settings()

# Configure Gemini
if settings.GEMINI_API_KEY:
    genai.configure(api_key=settings.GEMINI_API_KEY)


def extract_text_from_image(image_bytes: bytes, mime_type: str = "image/jpeg") -> str:
    """Extract text content from an image using Gemini Vision."""
    try:
        model = genai.GenerativeModel("gemini-1.5-flash")
        image_part = {
            "mime_type": mime_type,
            "data": image_bytes,
        }
        response = model.generate_content([
            "Extract and return ALL text visible in this image. If the image contains news content, "
            "return the full article text, headline, and any visible source information. "
            "If no text is found, describe what the image shows in detail.",
            image_part,
        ])
        return response.text.strip() if response.text else ""
    except Exception as e:
        logger.error(f"Gemini image extraction error: {e}")
        return ""


def analyze_with_gemini(query: str, sources_text: str) -> dict:
    """Use Gemini for news analysis as a fallback or supplementary analysis."""
    try:
        model = genai.GenerativeModel("gemini-1.5-flash")
        prompt = f"""You are a professional fact-checker. Analyze the following news claim and determine if it is FAKE, REAL, or UNCERTAIN.

NEWS CLAIM: "{query}"

SOURCES FOUND:
{sources_text[:3000]}

Respond in this exact JSON format:
{{
    "verdict": "FAKE" or "REAL" or "UNCERTAIN",
    "confidence": <number 0-100>,
    "reasoning": "<detailed explanation in 2-3 sentences>"
}}

Only return the JSON, nothing else."""

        response = model.generate_content(prompt)
        text = response.text.strip()
        # Clean up response
        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        
        import json
        return json.loads(text.strip())
    except Exception as e:
        logger.error(f"Gemini analysis error: {e}")
        return {
            "verdict": "UNCERTAIN",
            "confidence": 50,
            "reasoning": "Analysis could not be completed. Please try again.",
        }


def chat_with_gemini(message: str) -> str:
    """Use Gemini for help center chatbot responses."""
    try:
        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(
            f"""You are FEDE Bot, a helpful assistant for the FEDE fake news detection platform.
Help users with: reporting fake news, understanding misinformation,
copyright violations, deepfake reporting, and online safety.
Provide actionable steps and reference Indian cyber law (IT Act 2000) when relevant.
Keep responses concise (under 200 words).

User message: {message}"""
        )
        return response.text.strip() if response.text else "I'm sorry, I couldn't process your request."
    except Exception as e:
        logger.error(f"Gemini chat error: {e}")
        return ""
