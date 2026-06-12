from fastapi import APIRouter, UploadFile, File
from pydantic import BaseModel
import os
import shutil
from services.rag_service import add_document, query_knowledge_base

router = APIRouter()

UPLOAD_DIR = "./uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

class QuestionRequest(BaseModel):
    question: str

@router.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    # Save file
    file_path = f"{UPLOAD_DIR}/{file.filename}"
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Detect type
    file_type = "pdf" if file.filename.endswith(".pdf") else "text"
    
    # Add to ChromaDB
    chunks = add_document(file_path, file_type)
    
    return {
        "message": f"✅ Document uploaded successfully!",
        "filename": file.filename,
        "chunks_stored": chunks
    }

@router.post("/ask")
async def ask_question(request: QuestionRequest):
    answer = query_knowledge_base(request.question)
    return {"answer": answer}