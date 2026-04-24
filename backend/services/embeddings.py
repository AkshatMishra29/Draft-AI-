import asyncio
from google import genai
from google.genai import types
from config import GEMINI_API_KEY
from database import get_db

client = genai.Client(api_key=GEMINI_API_KEY)

EMBED_MODEL = "gemini-embedding-001"


def chunk_text(text: str, chunk_size: int = 300) -> list[str]:
    words  = text.split()
    chunks = []
    for i in range(0, len(words), chunk_size):
        chunk = " ".join(words[i:i + chunk_size])
        if chunk.strip():
            chunks.append(chunk.strip())
    return chunks


def _embed_sync(text: str, task_type: str) -> list[float]:
    """Synchronous embedding call — run via asyncio.to_thread."""
    result = client.models.embed_content(
        model=EMBED_MODEL,
        contents=text,
        config=types.EmbedContentConfig(task_type=task_type)
    )
    return result.embeddings[0].values


async def get_embedding(text: str) -> list[float]:
    return await asyncio.to_thread(_embed_sync, text, "RETRIEVAL_DOCUMENT")


async def get_query_embedding(text: str) -> list[float]:
    return await asyncio.to_thread(_embed_sync, text, "RETRIEVAL_QUERY")


async def embed_and_store(note_id: str, user_id: str, content: str, title: str = ""):
    """Generate embeddings for a note and store them in MongoDB."""
    try:
        db = get_db()
        await db.embeddings.delete_many({"note_id": note_id})

        full_text = f"{title}\n\n{content}" if title else content
        chunks    = chunk_text(full_text)

        if not chunks:
            return

        docs = []
        for i, chunk in enumerate(chunks):
            try:
                vector = await get_embedding(chunk)
                docs.append({
                    "note_id":     note_id,
                    "user_id":     user_id,
                    "chunk_index": i,
                    "text":        chunk,
                    "vector":      vector,
                })
            except Exception as e:
                print(f"[WARN] Error embedding chunk {i}: {e}")
                continue

        if docs:
            await db.embeddings.insert_many(docs)
            print(f"[INFO] Embedded {len(docs)} chunks for note {note_id}")

    except Exception as e:
        # Don't let embedding failures crash the note save
        print(f"[WARN] embed_and_store failed for note {note_id}: {e}")


async def delete_embeddings(note_id: str):
    """Delete all embeddings for a note — never raises, so delete always succeeds."""
    try:
        db = get_db()
        await db.embeddings.delete_many({"note_id": note_id})
    except Exception as e:
        print(f"[WARN] delete_embeddings failed for note {note_id}: {e}")


async def search_similar(query: str, user_id: str, top_k: int = 5) -> list[dict]:
    """
    Vector similarity search using MongoDB Atlas $vectorSearch.
    Falls back to empty list if the vector index is not configured.
    """
    try:
        db           = get_db()
        query_vector = await get_query_embedding(query)

        pipeline = [
            {
                "$vectorSearch": {
                    "index":         "vector_index",
                    "path":          "vector",
                    "queryVector":   query_vector,
                    "numCandidates": top_k * 10,
                    "limit":         top_k,
                    "filter":        {"user_id": user_id}
                }
            },
            {
                "$project": {
                    "note_id": 1,
                    "text":    1,
                    "score":   {"$meta": "vectorSearchScore"},
                    "_id":     0
                }
            }
        ]

        results = []
        async for doc in db.embeddings.aggregate(pipeline):
            results.append(doc)
        return results

    except Exception as e:
        print(f"[WARN] search_similar failed: {e}")
        return []