from fastapi import APIRouter
from pydantic import BaseModel
from groq import Groq
import os
from dotenv import load_dotenv

load_dotenv()

router = APIRouter()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

class DocsRequest(BaseModel):
    code: str
    language: str
    doc_type: str

@router.post("/generate")
async def generate_docs(request: DocsRequest):
    prompt = f"""
    You are an expert technical documentation writer.
    
    Generate {request.doc_type} documentation for this {request.language} code:
    
    {request.code}
    
    Include:
    1. 📌 Overview - What this code does
    2. 📥 Parameters/Inputs - Each parameter explained
    3. 📤 Returns/Output - What it returns
    4. 💡 Usage Example - How to use it
    5. ⚠️ Notes - Important things to know
    
    Format it cleanly with markdown.
    Make it beginner-friendly and clear.
    """

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=1000
    )
    return {"documentation": response.choices[0].message.content}