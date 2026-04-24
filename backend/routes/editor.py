from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.realtime import live_process

router = APIRouter()

class LiveEditorRequest(BaseModel):
    raw_text: str

@router.post("/editor/live")
async def process_live_editor(data: LiveEditorRequest):
    """
    Endpoint for live processing of editor window text.
    Uses flash model for quick formatting.
    """
    if not data.raw_text.strip():
        return {
            "formatted_content": "",
            "image_count": 0,
            "word_count": 0,
            "read_time": 0
        }
        
    try:
        result = await live_process(data.raw_text)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
