from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import get_settings
from app.routers import analyze, deepfake, report, trending, chat, auth, download

settings = get_settings()

app = FastAPI(
    title=settings.APP_NAME,
    description="FEDE — Fake Evidence Detection Engine API",
    version="1.0.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(analyze.router, prefix="/api", tags=["Analysis"])
app.include_router(deepfake.router, prefix="/api", tags=["Deepfake"])
app.include_router(report.router, prefix="/api", tags=["Report"])
app.include_router(trending.router, prefix="/api", tags=["Trending"])
app.include_router(chat.router, prefix="/api", tags=["Chat"])
app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(download.router, prefix="/api", tags=["Download"])


@app.get("/")
async def root():
    return {
        "name": "FEDE API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy"}
