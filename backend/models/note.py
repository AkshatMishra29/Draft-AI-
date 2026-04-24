from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class NoteCreate(BaseModel):
    title: str
    raw_content: str
    formatted_content: Optional[str] = ""
    summary: Optional[str] = ""
    tags: Optional[List[str]] = []
    category_id: Optional[str] = None
    user_id: str = "default_user"          # hardcoded for now, auth later

class NoteUpdate(BaseModel):
    title: Optional[str] = None
    raw_content: Optional[str] = None
    formatted_content: Optional[str] = None
    summary: Optional[str] = None
    tags: Optional[List[str]] = None
    category_id: Optional[str] = None

class NoteResponse(BaseModel):
    id: str
    title: str
    raw_content: str
    formatted_content: str
    summary: str
    tags: List[str]
    category_id: Optional[str]
    user_id: str
    word_count: int
    read_time: int                          # in minutes
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True