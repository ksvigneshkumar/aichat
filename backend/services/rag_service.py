import os
from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import Chroma
from langchain_huggingface import HuggingFaceEmbeddings
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))

embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

# ChromaDB store
CHROMA_PATH = "./chroma_db"

def get_vectorstore():
    return Chroma(
        persist_directory=CHROMA_PATH,
        embedding_function=embeddings
    )

def add_document(file_path: str, file_type: str):
    # Load document
    if file_type == "pdf":
        loader = PyPDFLoader(file_path)
    else:
        loader = TextLoader(file_path, encoding="utf-8")
    
    documents = loader.load()
    
    # Split into chunks
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=50
    )
    chunks = splitter.split_documents(documents)
    
    # Store in ChromaDB
    vectorstore = Chroma.from_documents(
        documents=chunks,
        embedding=embeddings,
        persist_directory=CHROMA_PATH
    )
    vectorstore.persist()
    
    return len(chunks)

def query_knowledge_base(question: str):
    vectorstore = get_vectorstore()
    
    # Find relevant chunks
    docs = vectorstore.similarity_search(question, k=3)
    
    if not docs:
        return "No relevant information found. Please upload documents first."
    
    # Build context
    context = "\n\n".join([doc.page_content for doc in docs])
    
    # Ask Groq with context
    prompt = f"""
    You are a helpful technical assistant.
    Answer the question based ONLY on the provided context.
    If the answer is not in the context, say "I couldn't find this in the uploaded documents."
    
    Context:
    {context}
    
    Question: {question}
    
    Give a clear, detailed answer.
    """
    
    response = groq_client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=1000
    )
    
    return response.choices[0].message.content