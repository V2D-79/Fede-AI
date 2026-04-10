from openai import OpenAI
from app.config import get_settings
import logging
import json

logger = logging.getLogger(__name__)
settings = get_settings()

client = None
if settings.OPENAI_API_KEY:
    client = OpenAI(api_key=settings.OPENAI_API_KEY)


def analyze_with_openai(query: str, sources_text: str) -> dict:
    """Use OpenAI ChatGPT for news analysis."""
    if not client:
        return {
            "verdict": "UNCERTAIN",
            "confidence": 50,
            "reasoning": "OpenAI API not configured.",
        }

    try:
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are FEDE, an advanced AI fact-checker. Analyze news claims "
                        "and determine if they are FAKE, REAL, or UNCERTAIN based on the "
                        "provided sources. Be thorough and cite specific sources in your reasoning."
                    ),
                },
                {
                    "role": "user",
                    "content": f"""Analyze this news claim:

CLAIM: "{query}"

SOURCES:
{sources_text[:3000]}

Respond ONLY with this JSON:
{{
    "verdict": "FAKE" or "REAL" or "UNCERTAIN",
    "confidence": <number 0-100>,
    "reasoning": "<detailed 2-3 sentence explanation citing sources>"
}}""",
                },
            ],
            temperature=0.3,
            max_tokens=500,
        )

        text = response.choices[0].message.content.strip()
        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]

        return json.loads(text.strip())
    except Exception as e:
        logger.error(f"OpenAI analysis error: {e}")
        return {
            "verdict": "UNCERTAIN",
            "confidence": 50,
            "reasoning": "Analysis could not be completed.",
        }


def chat_with_openai(message: str) -> str:
    """Use OpenAI for help center chatbot responses."""
    if not client:
        return "I'm sorry, the chat service is temporarily unavailable."

    try:
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are FEDE Bot, a helpful assistant for the FEDE fake news detection platform. "
                        "Help users with: reporting fake news, understanding misinformation, "
                        "copyright violations, deepfake reporting, and online safety. "
                        "Provide actionable steps and reference Indian cyber law (IT Act 2000) when relevant. "
                        "Keep responses concise (under 200 words)."
                    ),
                },
                {"role": "user", "content": message},
            ],
            temperature=0.7,
            max_tokens=300,
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        logger.error(f"OpenAI chat error: {e}")
        return "I'm sorry, I couldn't process your request right now. Please try again."
