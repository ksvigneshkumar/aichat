from fastapi import APIRouter
from pydantic import BaseModel
from groq import Groq
import os
from dotenv import load_dotenv

load_dotenv()

router = APIRouter()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

class CodeRequest(BaseModel):
    code: str
    language: str

@router.post("/review")
async def review_code(request: CodeRequest):
    prompt = f"""
    You are an expert code reviewer.
    Review the following {request.language} code and provide:
    
    1. 🐛 Bugs Found
    2. ⚡ Optimization Suggestions  
    3. 🔒 Security Issues
    4. ✅ Good Practices Used
    5. 📊 Overall Score (out of 10)
    
    Code:
    {request.code}
    
    Give clear, beginner-friendly explanations.
    """

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=1000
    )
    return {"review": response.choices[0].message.content}