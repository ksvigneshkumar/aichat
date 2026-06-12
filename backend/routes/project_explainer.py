from fastapi import APIRouter
from pydantic import BaseModel
from groq import Groq
import os
from dotenv import load_dotenv

load_dotenv()

router = APIRouter()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

class ProjectRequest(BaseModel):
    project_description: str
    tech_stack: str
    code_snippet: str = ""

@router.post("/explain")
async def explain_project(request: ProjectRequest):
    prompt = f"""
    You are an expert software architect and mentor.
    
    Explain this project clearly:
    
    Project Description: {request.project_description}
    Tech Stack: {request.tech_stack}
    Code Snippet (if any): {request.code_snippet}
    
    Provide explanation in this exact format:
    
    ## 🏗️ Project Overview
    Simple 2-3 line summary anyone can understand
    
    ## 🎯 What Problem It Solves
    Real world problem this project addresses
    
    ## 🔧 Architecture Breakdown
    How different parts connect and work together
    
    ## 📁 Folder Structure (Recommended)
    Show ideal folder structure
    
    ## 🔄 How Data Flows
    Step by step data flow explanation
    
    ## 🛠️ Tech Stack Explanation
    Why each technology is used
    
    ## 🚀 Key Features to Build
    5 most important features
    
    ## ⚡ Quick Start Steps
    How to run this project locally
    
    Make it super clear for a fresher developer!
    """

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=2000
    )
    return {"explanation": response.choices[0].message.content}