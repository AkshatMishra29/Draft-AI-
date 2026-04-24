

from services.gemini import format_content
from services.image import process_image_urls


# ── Core function powering the live split window ──────────
async def live_process(raw_text: str) -> dict:
    """
    Called every time user pastes or types in left panel.
    Returns formatted markdown with images processed.
    Fast path — uses flash model only.
    """
    if not raw_text.strip():
        return {
            "formatted_content": "",
            "image_count": 0,
            "word_count": 0,
            "read_time": 0
        }

    try:
        # Step 1 — process image URLs first
        text_with_images = await process_image_urls(raw_text)

        # Step 2 — format with Gemini
        formatted = await format_content(text_with_images)

        # Step 3 — stats
        word_count = len(raw_text.split())
        read_time  = max(1, round(word_count / 200))

        return {
            "formatted_content": formatted,
            "image_count": len([l for l in formatted.split("\n") if l.startswith("![")]),
            "word_count": word_count,
            "read_time": read_time
        }
    except Exception as e:
        print(f"[WARN] live_process formatting failed: {e}")
        # Return raw text as fallback so the preview still shows something
        word_count = len(raw_text.split())
        return {
            "formatted_content": raw_text,
            "image_count": 0,
            "word_count": word_count,
            "read_time": max(1, round(word_count / 200))
        }