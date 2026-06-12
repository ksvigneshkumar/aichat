from fastapi import APIRouter
from pydantic import BaseModel
from groq import Groq
import os
from dotenv import load_dotenv

load_dotenv()

router = APIRouter()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

class GeneratorRequest(BaseModel):
    prompt: str
    language: str
    context: str = ""

@router.post("/generate")
async def generate_code(request: GeneratorRequest):
    prompt = f"""
    You are an expert {request.language} developer.
    
    Previous context: {request.context if request.context else "None"}
    
    User request: {request.prompt}
    
    Rules:
    - Write COMPLETE, working code only
    - No partial code, no placeholders
    - Add helpful comments
    - If fixing previous code, return the FULL fixed version
    - Structure your response EXACTLY like this:
    
    EXPLANATION:
    (Brief explanation of what the code does - 2-3 lines)
    
    CODE:
```{request.language}
    (complete working code here)
```
    
    USAGE:
    (How to run or use this code - 1-2 lines)
    """

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=2000
    )
    
    full_response = response.choices[0].message.content
    
    # Extract code block
    code = ""
    lines = full_response.split("\n")
    in_code = False
    code_lines = []
    
    for line in lines:
        if line.startswith("```") and not in_code:
            in_code = True
            continue
        elif line.startswith("```") and in_code:
            in_code = False
            continue
        if in_code:
            code_lines.append(line)
    
    code = "\n".join(code_lines)
    
    return {
        "full_response": full_response,
        "code": code
    }