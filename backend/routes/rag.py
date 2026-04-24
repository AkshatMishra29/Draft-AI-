


from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from services.rag import chat_with_notes
from services.embeddings import embed_and_store, delete_embeddings

router = APIRouter()


class ChatRequest(BaseModel):
    question: str
    user_id:  str = "default_user"
    history:  list = []


class EmbedRequest(BaseModel):
    note_id:  str
    user_id:  str = "default_user"
    content:  str
    title:    Optional[str] = ""


# ── 1. CHAT WITH NOTES ────────────────────────────────────
@router.post("/rag/chat")
async def chat(data: ChatRequest):
    if not data.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")
    try:
        result = await chat_with_notes(
            question=data.question,
            user_id=data.user_id,
            history=data.history
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── 2. MANUALLY EMBED A NOTE ──────────────────────────────
@router.post("/rag/embed")
async def embed_note(data: EmbedRequest):
    if not data.content.strip():
        raise HTTPException(status_code=400, detail="Content cannot be empty")
    try:
        await embed_and_store(
            note_id=data.note_id,
            user_id=data.user_id,
            content=data.content,
            title=data.title
        )
        return {"message": "Note embedded successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── 3. DELETE NOTE EMBEDDINGS ─────────────────────────────
@router.delete("/rag/embed/{note_id}")
async def remove_embeddings(note_id: str):
    try:
        await delete_embeddings(note_id)
        return {"message": "Embeddings deleted"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))