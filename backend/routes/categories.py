


from fastapi import APIRouter, HTTPException
from database import get_db
from models.category import CategoryCreate, CategoryResponse
from bson import ObjectId
from datetime import datetime, timezone

router = APIRouter()


def serialize_category(cat: dict) -> dict:
    cat["id"] = str(cat["_id"])
    del cat["_id"]
    return cat


# ── CREATE CATEGORY ───────────────────────────────────────
@router.post("/categories", response_model=dict)
async def create_category(data: CategoryCreate):
    db = get_db()

    existing = await db.categories.find_one({
        "name": data.name,
        "user_id": data.user_id
    })
    if existing:
        raise HTTPException(status_code=400, detail="Category already exists")

    cat_doc = {**data.model_dump(), "created_at": datetime.now(timezone.utc)}
    result = await db.categories.insert_one(cat_doc)
    created = await db.categories.find_one({"_id": result.inserted_id})
    return serialize_category(created)


# ── GET ALL CATEGORIES ────────────────────────────────────
@router.get("/categories", response_model=list)
async def get_categories(user_id: str = "default_user"):
    db = get_db()
    categories = []
    async for cat in db.categories.find({"user_id": user_id}).sort("name", 1):
        # count notes in this category
        count = await db.notes.count_documents({"category_id": str(cat["_id"])})
        cat["note_count"] = count
        categories.append(serialize_category(cat))
    return categories


# ── DELETE CATEGORY ───────────────────────────────────────
@router.delete("/categories/{cat_id}")
async def delete_category(cat_id: str):
    db = get_db()
    if not ObjectId.is_valid(cat_id):
        raise HTTPException(status_code=400, detail="Invalid category ID")

    result = await db.categories.delete_one({"_id": ObjectId(cat_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")

    # Remove category reference from notes
    await db.notes.update_many(
        {"category_id": cat_id},
        {"$set": {"category_id": None}}
    )
    return {"message": "Category deleted"}