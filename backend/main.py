


from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from database import connect_db, close_db
from routes import categories, notes
from routes.ai import router as ai_router
from routes.export import router as export_router
from routes.rag import router as rag_router

# added imports
from fastapi.staticfiles import StaticFiles
from routes.editor import router as editor_router
import os


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    yield
    await close_db()


app = FastAPI(lifespan=lifespan, title="NoteWise API")

# create static folder
os.makedirs("static/images", exist_ok=True)

# mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")

# Setup CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include the routers
app.include_router(categories.router, prefix="/api", tags=["Categories"])
app.include_router(notes.router, prefix="/api", tags=["Notes"])
app.include_router(ai_router, prefix="/api", tags=["AI"])
app.include_router(export_router, prefix="/api", tags=["Export"])
app.include_router(editor_router, prefix="/api", tags=["Editor"])  # added
app.include_router(rag_router, prefix="/api", tags=["RAG"])

@app.get("/")
async def root():
    return {"message": "Welcome to NoteWise API"}