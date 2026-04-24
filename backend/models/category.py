




from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class CategoryCreate(BaseModel):
    name: str
    color: Optional[str] = "#000000"       # hex color for UI pill
    icon: Optional[str] = "📁"
    user_id: str = "default_user"


class CategoryResponse(BaseModel):
    id: str
    name: str
    color: str
    icon: str
    user_id: str
    note_count: int = 0
    created_at: datetime