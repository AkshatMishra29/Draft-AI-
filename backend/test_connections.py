import asyncio
import os
import sys

# Add current directory to path so we can import from backend modules
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from config import GEMINI_API_KEY
from database import connect_db, close_db, get_db

async def test_mongodb():
    print("Testing MongoDB connection...")
    try:
        await connect_db()
        db = get_db()
        # Verify connection by issuing a lightweight 'ping' command
        await db.command("ping")
        print("[SUCCESS] Successfully pinged MongoDB! Connection is working.")
    except Exception as e:
        print(f"[ERROR] MongoDB connection failed: {e}")
    finally:
        await close_db()

def test_gemini():
    print("\nTesting Gemini connection...")
    try:
        if not GEMINI_API_KEY:
            print("[ERROR] GEMINI_API_KEY is not set in your .env file.")
            return

        import google.generativeai as genai
        genai.configure(api_key=GEMINI_API_KEY)
        
        # Initialize standard text generation model
        model = genai.GenerativeModel("gemini-1.5-flash") 
        response = model.generate_content("Please reply with just the word 'PONG' to acknowledge.")
        
        if response.text:
            print(f"[SUCCESS] Successfully pinged Gemini API! Response: {response.text.strip()}")
            
    except ImportError:
         print("[ERROR] 'google-generativeai' is not installed. Run: pip install google-generativeai")
    except Exception as e:
         print(f"[ERROR] Gemini connection failed: {e}")

async def main():
    await test_mongodb()
    test_gemini()

if __name__ == "__main__":
    asyncio.run(main())
