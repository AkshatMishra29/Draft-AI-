

from fastapi import APIRouter, HTTPException
from fastapi.responses import Response
from database import get_db
from services.export import export_pdf, export_docx, export_markdown
from bson import ObjectId

router = APIRouter()


async def get_note_or_404(note_id: str):
    db = get_db()
    if not ObjectId.is_valid(note_id):
        raise HTTPException(status_code=400, detail="Invalid note ID")
    note = await db.notes.find_one({"_id": ObjectId(note_id)})
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    return note


# ── EXPORT TO PDF ─────────────────────────────────────────
@router.get("/notes/{note_id}/export/pdf")
async def download_pdf(note_id: str):
    note    = await get_note_or_404(note_id)
    content = note.get("formatted_content") or note.get("raw_content", "")
    title   = note.get("title", "Untitled")

    pdf_bytes = export_pdf(content, title)

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{title}.pdf"'
        }
    )


# ── EXPORT TO DOCX ────────────────────────────────────────
@router.get("/notes/{note_id}/export/docx")
async def download_docx(note_id: str):
    note    = await get_note_or_404(note_id)
    content = note.get("formatted_content") or note.get("raw_content", "")
    title   = note.get("title", "Untitled")

    docx_bytes = export_docx(content, title)

    return Response(
        content=docx_bytes,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={
            "Content-Disposition": f'attachment; filename="{title}.docx"'
        }
    )


# ── EXPORT TO MARKDOWN ────────────────────────────────────
@router.get("/notes/{note_id}/export/md")
async def download_markdown(note_id: str):
    note    = await get_note_or_404(note_id)
    content = note.get("formatted_content") or note.get("raw_content", "")
    title   = note.get("title", "Untitled")

    md_bytes = export_markdown(content, title)

    return Response(
        content=md_bytes,
        media_type="text/markdown",
        headers={
            "Content-Disposition": f'attachment; filename="{title}.md"'
        }
    )