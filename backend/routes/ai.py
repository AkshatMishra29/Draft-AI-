from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from services.gemini import (
    format_content,
    generate_summary,
    generate_tags,
    process_note,
    detect_content_type
)
from database import get_db
from bson import ObjectId
from datetime import datetime, timezone

router = APIRouter()


# ── Request Models ────────────────────────────────────────
class FormatRequest(BaseModel):
    raw_text: str

class SummarizeRequest(BaseModel):
    content: str

class ProcessRequest(BaseModel):
    raw_text: str
    note_id: Optional[str] = None          # if provided, updates the note too


# ── 1. FORMAT ONLY ────────────────────────────────────────
@router.post("/ai/format")
async def format_note(data: FormatRequest):
    if not data.raw_text.strip():
        raise HTTPException(status_code=400, detail="raw_text cannot be empty")
    try:
        formatted = await format_content(data.raw_text)
        return {"formatted_content": formatted}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── 2. SUMMARIZE ONLY ─────────────────────────────────────
@router.post("/ai/summarize")
async def summarize_note(data: SummarizeRequest):
    if not data.content.strip():
        raise HTTPException(status_code=400, detail="content cannot be empty")
    try:
        summary = await generate_summary(data.content)
        tags    = await generate_tags(data.content)
        return {"summary": summary, "tags": tags}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── 3. FULL PROCESS (main endpoint frontend will use) ─────
@router.post("/ai/process")
async def process_full(data: ProcessRequest):
    """
    Main endpoint — takes raw pasted text, returns everything.
    If note_id is provided, also updates that note in MongoDB.
    """
    if not data.raw_text.strip():
        raise HTTPException(status_code=400, detail="raw_text cannot be empty")

    try:
        result = await process_note(data.raw_text)

        # if note_id provided → auto-update the note in DB
        if data.note_id:
            try:
                db = get_db()
                if ObjectId.is_valid(data.note_id):
                    update_fields = {"updated_at": datetime.now(timezone.utc)}
                    if result.get("formatted_content"):
                        update_fields["formatted_content"] = result["formatted_content"]
                    if result.get("summary"):
                        update_fields["summary"] = result["summary"]
                    if result.get("tags"):
                        update_fields["tags"] = result["tags"]

                    if len(update_fields) > 1:  # more than just updated_at
                        await db.notes.update_one(
                            {"_id": ObjectId(data.note_id)},
                            {"$set": update_fields}
                        )
            except Exception as db_err:
                print(f"[WARN] AI process DB update failed: {db_err}")
                # Don't raise — still return the AI result

        return result

    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


# ── 4. DETECT TYPE ────────────────────────────────────────
@router.post("/ai/detect")
async def detect_type(data: FormatRequest):
    try:
        content_type = await detect_content_type(data.raw_text)
        return {"content_type": content_type}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))