"""
Qwen 2.5 0.5B local model for news analysis.
Falls back to API-based analysis if model is not available.
"""
import logging
import json

logger = logging.getLogger(__name__)

MODEL_LOADED = False
model = None
tokenizer = None


def load_model():
    """Attempt to load the Qwen 2.5 0.5B model."""
    global model, tokenizer, MODEL_LOADED
    try:
        from transformers import AutoModelForCausalLM, AutoTokenizer
        from app.config import get_settings
        
        settings = get_settings()
        model_path = settings.QWEN_MODEL_PATH

        tokenizer = AutoTokenizer.from_pretrained(model_path, trust_remote_code=True)
        model = AutoModelForCausalLM.from_pretrained(
            model_path, trust_remote_code=True, device_map="auto"
        )
        MODEL_LOADED = True
        logger.info("Qwen 2.5 0.5B model loaded successfully")
    except Exception as e:
        logger.warning(f"Qwen model not available, will use API fallback: {e}")
        MODEL_LOADED = False


def analyze_with_qwen(query: str, sources_text: str) -> dict:
    """Analyze news using local Qwen model. Falls back gracefully."""
    if not MODEL_LOADED:
        return None  # Signal to use fallback

    try:
        prompt = f"""<|im_start|>system
You are a fact-checking AI. Analyze the news claim and determine if it is FAKE, REAL, or UNCERTAIN.
<|im_end|>
<|im_start|>user
CLAIM: "{query}"

SOURCES:
{sources_text[:1500]}

Return JSON: {{"verdict": "FAKE/REAL/UNCERTAIN", "confidence": 0-100, "reasoning": "explanation"}}
<|im_end|>
<|im_start|>assistant
"""
        inputs = tokenizer(prompt, return_tensors="pt").to(model.device)
        outputs = model.generate(
            **inputs, max_new_tokens=256, temperature=0.3, do_sample=True
        )
        response = tokenizer.decode(outputs[0][inputs["input_ids"].shape[-1]:], skip_special_tokens=True)

        # Parse JSON from response
        try:
            result = json.loads(response.strip())
            return result
        except json.JSONDecodeError:
            # Try to extract JSON from text
            import re
            match = re.search(r'\{.*\}', response, re.DOTALL)
            if match:
                return json.loads(match.group())
    except Exception as e:
        logger.error(f"Qwen analysis error: {e}")

    return None  # Signal to use fallback


# Try to load model at module import
try:
    load_model()
except Exception:
    pass
