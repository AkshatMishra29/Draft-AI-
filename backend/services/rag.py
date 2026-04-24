import asyncio
from google import genai
from config import GEMINI_API_KEY
from services.embeddings import search_similar
from database import get_db
from bson import ObjectId

client = genai.Client(api_key=GEMINI_API_KEY)

MODEL = "gemini-2.0-flash"


async def get_note_titles(note_ids: list[str]) -> dict:
    db     = get_db()
    titles = {}
    for note_id in note_ids:
        if ObjectId.is_valid(note_id):
            note = await db.notes.find_one(
                {"_id": ObjectId(note_id)},
                {"title": 1}
            )
            if note:
                titles[note_id] = note.get("title", "Untitled")
    return titles


async def chat_with_notes(question: str, user_id: str, history: list = []) -> dict:

    # Step 1 — find relevant chunks
    relevant_chunks = await search_similar(question, user_id, top_k=5)

    if not relevant_chunks:
        return {
            "answer":        "I couldn't find any relevant notes to answer your question. Try adding more notes first!",
            "sources":       [],
            "found_context": False
        }

    # Step 2 — build context
    context_parts = []
    for i, chunk in enumerate(relevant_chunks):
        context_parts.append(f"[Note excerpt {i+1}]:\n{chunk['text']}")

    context = "\n\n".join(context_parts)

    # Step 3 — unique note IDs for sources
    note_ids = list(set([c["note_id"] for c in relevant_chunks]))
    titles   = await get_note_titles(note_ids)

    # Step 4 — conversation history
    history_text = ""
    if history:
        for turn in history[-4:]:
            history_text += f"User: {turn['user']}\nAssistant: {turn['assistant']}\n\n"

    # Step 5 — build prompt
    prompt = f"""You are a helpful personal knowledge assistant.
You answer questions based ONLY on the user's own notes provided below.
Be concise, accurate and reference specific details from the notes.
If the notes don't contain enough info, say so honestly.

{f"Previous conversation:{chr(10)}{history_text}" if history_text else ""}

USER'S RELEVANT NOTES:
{context}

USER'S QUESTION: {question}

Answer based on the notes above:"""

    # Step 6 — generate answer (non-blocking)
    def _call():
        response = client.models.generate_content(
            model=MODEL,
            contents=prompt
        )
        return response.text.strip()

    answer = await asyncio.to_thread(_call)

    return {
        "answer":        answer,
        "sources":       [
            {"note_id": nid, "title": titles.get(nid, "Untitled")}
            for nid in note_ids
        ],
        "found_context": True
    }