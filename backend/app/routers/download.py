from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from app.models.database import get_analysis_by_id, get_sources_for_analysis
from app.services.pdf_generator import create_pdf_report
import io

router = APIRouter()


@router.get("/download/analysis/{analysis_id}")
async def download_analysis_pdf(analysis_id: str):
    """Download analysis-only PDF report."""
    analysis = get_analysis_by_id(analysis_id)
    if not analysis:
        raise HTTPException(404, "Analysis not found")

    pdf_bytes = create_pdf_report(analysis, report_type="analysis")
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=FEDE_Analysis_{analysis_id[:8]}.pdf"},
    )


@router.get("/download/sources/{analysis_id}")
async def download_sources_pdf(analysis_id: str):
    """Download sources-only PDF report."""
    analysis = get_analysis_by_id(analysis_id)
    if not analysis:
        raise HTTPException(404, "Analysis not found")

    sources = get_sources_for_analysis(analysis_id)
    analysis["sources"] = sources

    pdf_bytes = create_pdf_report(analysis, report_type="sources")
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=FEDE_Sources_{analysis_id[:8]}.pdf"},
    )


@router.get("/download/full/{analysis_id}")
async def download_full_pdf(analysis_id: str):
    """Download full combined PDF report."""
    analysis = get_analysis_by_id(analysis_id)
    if not analysis:
        raise HTTPException(404, "Analysis not found")

    sources = get_sources_for_analysis(analysis_id)
    analysis["sources"] = sources

    pdf_bytes = create_pdf_report(analysis, report_type="full")
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=FEDE_Full_Report_{analysis_id[:8]}.pdf"},
    )
