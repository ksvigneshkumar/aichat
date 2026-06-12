from fastapi import APIRouter
from pydantic import BaseModel
from groq import Groq
import os
from dotenv import load_dotenv

load_dotenv()

router = APIRouter()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

class LearningRequest(BaseModel):
    topic: str
    level: str
    duration: str

@router.post("/roadmap")
async def generate_roadmap(request: LearningRequest):
    prompt = f"""
    You are an expert programming mentor.
    
    Create a detailed learning roadmap for:
    Topic: {request.topic}
    Current Level: {request.level}
    Available Time: {request.duration}
    
    Format exactly like this:
    
    ## 🎯 Goal
    What they will achieve
    
    ## 📅 Week-by-Week Plan
    
    ### Week 1: Topic Name
    - Day 1-2: What to learn
    - Day 3-4: What to practice
    - Day 5-7: What to build
    ✅ Milestone: What they can do after this week
    
    ### Week 2: Topic Name
    (same format)
    
    (continue for all weeks)
    
    ## 🛠️ Projects to Build
    1. Beginner project
    2. Intermediate project
    3. Final project
    
    ## 📚 Best Resources
    - Free resources only
    - YouTube channels
    - Websites
    - Documentation
    
    ## ⚡ Pro Tips
    - 3 important tips for learning this topic
    
    Make it practical, specific, and motivating!
    """

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=2000
    )
    return {"roadmap": response.choices[0].message.content}