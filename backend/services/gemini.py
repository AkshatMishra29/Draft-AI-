import asyncio
import json
import re
from google import genai
from config import GEMINI_API_KEY

client = genai.Client(api_key=GEMINI_API_KEY)

MODEL = "gemini-2.0-flash"


def extract_json(text: str) -> dict:
    cleaned = re.sub(r"```json|```", "", text).strip()
    return json.loads(cleaned)


def _generate_sync(prompt: str) -> str:
    """Synchronous Gemini call — run via asyncio.to_thread to avoid blocking."""
    try:
        response = client.models.generate_content(
            model=MODEL,
            contents=prompt
        )
        return response.text.strip()
    except Exception as e:
        print(f"[ERROR] Gemini generate failed: {e}")
        raise


async def generate(prompt: str) -> str:
    """Async wrapper around the synchronous Gemini call."""
    return await asyncio.to_thread(_generate_sync, prompt)


async def format_content(raw_text: str) -> str:
    prompt = f"""You are an expert note formatter. Convert the following raw text into \
clean, well-structured Markdown.

Rules:
- Detect content type (tutorial, meeting notes, research, code, list, article)
- Add appropriate headings (##, ###)
- Format code blocks with correct language tags
- Convert lists into proper markdown lists
- Bold important terms
- Add horizontal rule (---) between major sections
- Keep ALL original information
- Return ONLY the formatted markdown, no explanation

Raw text:
{raw_text}"""
    return await generate(prompt)


async def generate_summary(content: str) -> str:
    prompt = f"""Write a concise 2-sentence summary (TL;DR) of the following note.
Capture the core topic and key takeaway.
Return ONLY the summary text, nothing else.

Content:
{content}"""
    return await generate(prompt)


async def generate_tags(content: str) -> list[str]:
    prompt = f"""Analyze this note and generate 3 to 6 relevant tags.
Tags should be lowercase, single words or short phrases (max 2 words).

Return ONLY a JSON array like:
["python", "backend", "authentication", "jwt"]

No explanation, no markdown, just the JSON array.

Content:
{content}"""
    try:
        response = await generate(prompt)
        # Strip markdown fences if present
        cleaned = re.sub(r"```json|```", "", response).strip()
        tags = json.loads(cleaned)
        return tags if isinstance(tags, list) else []
    except Exception:
        return []


async def detect_content_type(raw_text: str) -> str:
    prompt = f"""Classify the following text into exactly one of these categories:
tutorial, meeting_notes, research, code, list, article, other

Return ONLY the category word, nothing else.

Text:
{raw_text[:500]}"""
    return (await generate(prompt)).lower()


async def process_note(raw_text: str) -> dict:
    """Full AI processing — format, summarize, tag, detect type."""
    try:
        # Run format + detect concurrently
        formatted, content_type = await asyncio.gather(
            format_content(raw_text),
            detect_content_type(raw_text),
        )
        # Run summary + tags concurrently (on formatted text)
        summary, tags = await asyncio.gather(
            generate_summary(formatted),
            generate_tags(formatted),
        )

        return {
            "formatted_content": formatted,
            "summary":           summary,
            "tags":              tags,
            "content_type":      content_type,
        }
    except Exception as e:
        print(f"[ERROR] process_note failed: {e}")
        # Return partial results so save doesn't fail
        return {
            "formatted_content": "",
            "summary":           "",
            "tags":              [],
            "content_type":      "other",
        }