from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


class VerdictType(str, Enum):
    FAKE = "FAKE"
    REAL = "REAL"
    UNCERTAIN = "UNCERTAIN"


class DeepfakeVerdictType(str, Enum):
    AUTHENTIC = "AUTHENTIC"
    MANIPULATED = "MANIPULATED"


class CategoryType(str, Enum):
    politics = "politics"
    health = "health"
    technology = "technology"
    entertainment = "entertainment"
    sports = "sports"
    other = "other"


# ─── Analysis ───
class AnalyzeRequest(BaseModel):
    type: str = Field(..., description="'text' or 'image'")
    content: Optional[str] = None


class SourceResponse(BaseModel):
    id: Optional[str] = None
    source_name: Optional[str] = None
    source_url: Optional[str] = None
    content_snippet: Optional[str] = None
    image_url: Optional[str] = None
    published_at: Optional[str] = None


class ChartData(BaseModel):
    source_agreement: Optional[dict] = None
    categories: Optional[dict] = None


class AnalyzeResponse(BaseModel):
    id: str
    verdict: str
    confidence: int
    reasoning: str
    chart_data: Optional[ChartData] = None
    sources: List[SourceResponse] = []
    created_at: Optional[str] = None
    input_type: Optional[str] = None
    input_content: Optional[str] = None


# ─── Deepfake ───
class DeepfakeResponse(BaseModel):
    id: str
    verdict: str
    confidence: int
    reasoning: str
    heatmap_url: Optional[str] = None
    created_at: Optional[str] = None


# ─── Report ───
class ReportRequest(BaseModel):
    title: str
    content: str
    source_url: Optional[str] = None
    category: Optional[str] = None
    image_url: Optional[str] = None


class ReportResponse(BaseModel):
    id: str
    ai_verdict: str
    ai_confidence: int
    ai_reasoning: str
    is_flagged: bool = True
    message: str = "Thank you for reporting. This news has been flagged."


# ─── Trending ───
class TrendingArticle(BaseModel):
    title: str
    source: str
    url: str
    image_url: Optional[str] = None
    published_at: Optional[str] = None
    tag: Optional[str] = None


class TrendingResponse(BaseModel):
    articles: List[TrendingArticle] = []
    total: int = 0
    page: int = 1


# ─── Chat ───
class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    reply: str
    suggested_actions: List[str] = []


# ─── Auth ───
class ForgotPasswordRequest(BaseModel):
    email: str


class VerifyOtpRequest(BaseModel):
    email: str
    otp: str


class ResetPasswordRequest(BaseModel):
    reset_token: str
    new_password: str


class MessageResponse(BaseModel):
    message: str


class OtpVerifyResponse(BaseModel):
    valid: bool
    reset_token: Optional[str] = None


# ─── Error ───
class ErrorResponse(BaseModel):
    error: str
