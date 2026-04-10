from fastapi import APIRouter
from app.models.schemas import ChatRequest, ChatResponse
from app.services.gemini import chat_with_gemini
from app.services.openai_client import chat_with_openai

router = APIRouter()

FALLBACK_RESPONSES = {
    "report": "To report fake news:\n1. Take a screenshot as evidence\n2. Report on the platform\n3. File a complaint at cybercrime.gov.in\n4. Call the National Cyber Crime Helpline: 1930",
    "deepfake": "To report deepfakes:\n1. Use FEDE's Deepfake Detection tool\n2. Report to the platform hosting it\n3. File a complaint under IT Act, Section 66D\n4. Contact cyber police",
    "copyright": "For copyright violations:\n1. Document the violation\n2. Send a DMCA takedown notice\n3. Report to the platform\n4. Consult a cyber law attorney",
    "default": "I can help you with:\n• Reporting fake news\n• Understanding deepfakes\n• Copyright violations\n• Online safety tips\n\nWhat would you like to know more about?",
}


@router.post("/chat", response_model=ChatResponse)
async def chat_bot(request: ChatRequest):
    """Help center chatbot endpoint."""
    message = request.message.lower()

    # Try Gemini first (primary), then OpenAI fallback
    reply = chat_with_gemini(request.message)
    if not reply:
        reply = chat_with_openai(request.message)

    # If both fail, use local fallback
    if not reply or "sorry" in reply.lower():
        for key, fallback in FALLBACK_RESPONSES.items():
            if key in message:
                reply = fallback
                break
        if not reply:
            reply = FALLBACK_RESPONSES["default"]

    # Determine suggested actions
    suggested = []
    if "report" in message or "fake" in message:
        suggested.append("Report Fake News")
    if "deepfake" in message or "image" in message or "photo" in message:
        suggested.append("Detect Deepfake")
    if "copyright" in message or "stolen" in message:
        suggested.append("Report Copyright Violation")
    if "help" in message or "contact" in message:
        suggested.append("Contact Cyber Cell")

    if not suggested:
        suggested = ["Report Fake News", "Detect Deepfake"]

    return ChatResponse(reply=reply, suggested_actions=suggested)
