from fastapi import APIRouter
from pydantic import BaseModel
from groq import Groq
import os
from dotenv import load_dotenv

load_dotenv()

router = APIRouter()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

class CommitRequest(BaseModel):
    changes: str
    project_type: str

@router.post("/generate")
async def generate_commit(request: CommitRequest):
    prompt = f"""
    You are an expert developer who writes perfect Git commit messages.
    
    Based on these code changes, generate 5 different commit messages:
    
    Project Type: {request.project_type}
    Code Changes: {request.changes}
    
    Format your response exactly like this:
    
    1. feat: short description
    2. fix: short description  
    3. chore: short description
    4. refactor: short description
    5. docs: short description
    
    Rules:
    - Use conventional commits format
    - Keep each message under 72 characters
    - Be specific and clear
    - No explanations, just the 5 commit messages
    """

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=300
    )
    return {"commits": response.choices[0].message.content}