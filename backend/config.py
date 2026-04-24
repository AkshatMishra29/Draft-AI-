

from dotenv import load_dotenv
import os

load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI")
DB_NAME = os.getenv("DB_NAME", "notewise")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")