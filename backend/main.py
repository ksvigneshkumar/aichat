from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import (
    code_review,
    commit_generator,
    docs_generator,
    learning,
    project_explainer,
    knowledge_base,
    code_generator
)

app = FastAPI(title="DevMate AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(code_review.router, prefix="/api/code", tags=["Code Review"])
app.include_router(commit_generator.router, prefix="/api/commit", tags=["Commit Generator"])
app.include_router(docs_generator.router, prefix="/api/docs", tags=["Docs Generator"])
app.include_router(learning.router, prefix="/api/learning", tags=["Learning"])
app.include_router(project_explainer.router, prefix="/api/project", tags=["Project Explainer"])
app.include_router(knowledge_base.router, prefix="/api/kb", tags=["Knowledge Base"])
app.include_router(code_generator.router, prefix="/api/generate", tags=["Code Generator"])

@app.get("/")
def home():
    return {"message": "DevMate AI Backend Running ✅"}