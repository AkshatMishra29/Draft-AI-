from fastapi import APIRouter, HTTPException
from database import get_db
from models.note import NoteCreate, NoteUpdate, NoteResponse
from bson import ObjectId
from datetime import datetime, timezone
from services.embeddings import embed_and_store, delete_embeddings

router = APIRouter()


def calculate_read_time(text: str) -> int:
    words = len(text.split())
    return max(1, round(words / 200))


def serialize_note(note: dict) -> dict:
    note["id"] = str(note["_id"])
    del note["_id"]
    return note


# ── CREATE NOTE ──────────────────────────────────────────
@router.post("/notes", response_model=dict)
async def create_note(data: NoteCreate):
    try:
        db = get_db()
        now = datetime.now(timezone.utc)
        word_count = len(data.raw_content.split())

        note_doc = {
            **data.model_dump(),
            "word_count": word_count,
            "read_time": calculate_read_time(data.raw_content),
            "created_at": now,
            "updated_at": now,
        }

        result  = await db.notes.insert_one(note_doc)
        created = await db.notes.find_one({"_id": result.inserted_id})

        # ── Auto embed for RAG (fire-and-forget, never blocks save) ──
        try:
            await embed_and_store(
                note_id=str(result.inserted_id),
                user_id=data.user_id,
                content=data.formatted_content or data.raw_content,
                title=data.title
            )
        except Exception as emb_err:
            print(f"[WARN] Embedding failed (note still saved): {emb_err}")

        return serialize_note(created)
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


# ── GET ALL NOTES ─────────────────────────────────────────
@router.get("/notes", response_model=list)
async def get_notes(user_id: str = "default_user", category_id: str = None):
    db = get_db()
    query = {"user_id": user_id}
    if category_id:
        query["category_id"] = category_id

    notes = []
    async for note in db.notes.find(query).sort("updated_at", -1):
        notes.append(serialize_note(note))
    return notes


# ── SEARCH NOTES ──────────────────────────────────────────
@router.get("/notes/search/query", response_model=list)
async def search_notes(q: str, user_id: str = "default_user"):
    db = get_db()
    notes = []
    async for note in db.notes.find({
        "user_id": user_id,
        "$or": [
            {"title": {"$regex": q, "$options": "i"}},
            {"tags": {"$in": [q.lower()]}},
            {"summary": {"$regex": q, "$options": "i"}}
        ]
    }).sort("updated_at", -1):
        notes.append(serialize_note(note))
    return notes


# ── GET SINGLE NOTE ───────────────────────────────────────
@router.get("/notes/{note_id}", response_model=dict)
async def get_note(note_id: str):
    db = get_db()
    if not ObjectId.is_valid(note_id):
        raise HTTPException(status_code=400, detail="Invalid note ID")

    note = await db.notes.find_one({"_id": ObjectId(note_id)})
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    return serialize_note(note)


# ── UPDATE NOTE ───────────────────────────────────────────
@router.put("/notes/{note_id}", response_model=dict)
async def update_note(note_id: str, data: NoteUpdate):
    db = get_db()
    if not ObjectId.is_valid(note_id):
        raise HTTPException(status_code=400, detail="Invalid note ID")

    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc)

    if "raw_content" in update_data:
        update_data["word_count"] = len(update_data["raw_content"].split())
        update_data["read_time"]  = calculate_read_time(update_data["raw_content"])

    await db.notes.update_one(
        {"_id": ObjectId(note_id)},
        {"$set": update_data}
    )

    updated = await db.notes.find_one({"_id": ObjectId(note_id)})
    if not updated:
        raise HTTPException(status_code=404, detail="Note not found")

    # ── Auto re-embed for RAG (never blocks the update) ──
    try:
        content_to_embed = update_data.get("formatted_content") or update_data.get("raw_content", "")
        if content_to_embed:
            await embed_and_store(
                note_id=note_id,
                user_id=updated.get("user_id", "default_user"),
                content=content_to_embed,
                title=update_data.get("title", updated.get("title", ""))
            )
    except Exception as emb_err:
        print(f"[WARN] Re-embedding failed (note still updated): {emb_err}")

    return serialize_note(updated)


# ── DELETE NOTE ───────────────────────────────────────────
@router.delete("/notes/{note_id}")
async def delete_note(note_id: str):
    db = get_db()
    if not ObjectId.is_valid(note_id):
        raise HTTPException(status_code=400, detail="Invalid note ID")

    result = await db.notes.delete_one({"_id": ObjectId(note_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Note not found")

    # ── Delete embeddings for RAG ─────────────────────────
    await delete_embeddings(note_id)

    return {"message": "Note deleted successfully"}