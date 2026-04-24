

from motor.motor_asyncio import AsyncIOMotorClient
from config import MONGODB_URI, DB_NAME

client = None
db = None

async def connect_db():
    global client, db
    client = AsyncIOMotorClient(MONGODB_URI)
    db = client[DB_NAME]
    print("[SUCCESS] MongoDB connected")

async def close_db():
    global client
    if client:
        client.close()
        print("[INFO] MongoDB disconnected")

def get_db():
    return db