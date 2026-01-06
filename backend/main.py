from fastapi import FastAPI, UploadFile, File, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import os
import json
from dotenv import load_dotenv
import google.generativeai as genai
from pydantic import BaseModel
from typing import List

# Load environment variables
load_dotenv()

# Configure Gemini
API_KEY = os.getenv("GEMINI_API_KEY")
if not API_KEY:
    print("WARNING: GEMINI_API_KEY not found in .env")

genai.configure(api_key=API_KEY)

app = FastAPI(title="MediLens AI API")

# Simple In-Memory DB for Hackathon Demo
IN_MEMORY_DB = []

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str

def get_file_content(filename):
    try:
        prompt_path = os.path.join(os.path.dirname(__file__), "..", "prompts", filename)
        with open(prompt_path, "r") as f:
            return f.read()
    except Exception as e:
        print(f"Error reading prompt file {filename}: {e}")
        return ""

@app.get("/")
async def root():
    return {"message": "MediLens AI Backend is running"}

@app.get("/health")
async def health_check():
    return {"status": "ok"}

@app.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    if not API_KEY:
        raise HTTPException(status_code=500, detail="Gemini API Key not configured")

    try:
        content = await file.read()
        model = genai.GenerativeModel('gemini-1.5-pro')
        system_prompt = get_file_content("ingestion_prompt.md")
        
        response = model.generate_content([
            {'mime_type': file.content_type, 'data': content},
            system_prompt
        ])
        
        text_response = response.text
        clean_json = text_response.replace("```json", "").replace("```", "").strip()
        
        try:
            data = json.loads(clean_json)
        except json.JSONDecodeError:
            data = {"raw_text": text_response, "error": "Failed to parse JSON"}

        # Store in Memory
        IN_MEMORY_DB.append(data)
        
        return data

    except Exception as e:
        print(f"Error processing file: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/chat")
async def chat(request: ChatRequest):
    if not API_KEY:
        raise HTTPException(status_code=500, detail="Gemini API Key not configured")

    try:
        model = genai.GenerativeModel('gemini-1.5-pro')
        system_prompt = get_file_content("chat_prompt.md")
        
        # Construct Context from DB
        history_context = json.dumps(IN_MEMORY_DB, indent=2)
        
        full_prompt = f"""
{system_prompt}

*** CURRENT MEDICAL HISTORY (Extracted from User Files) ***
{history_context}

*** USER QUESTION ***
{request.message}
"""
        response = model.generate_content(full_prompt)
        return {"response": response.text}

    except Exception as e:
        print(f"Error in chat: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/history")
async def get_history():
    return IN_MEMORY_DB

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
