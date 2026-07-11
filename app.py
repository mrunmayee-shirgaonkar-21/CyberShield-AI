import os
import json
import asyncio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from fastapi.responses import StreamingResponse
from groq import AsyncGroq
from sentence_transformers import SentenceTransformer
from dotenv import load_dotenv

# Load environment variables from the .env file
load_dotenv()

# Initialize FastAPI app
app = FastAPI(title="CyberShield AI Backend")

# Allow frontend to communicate with backend (CORS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allows all origins for local testing
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Fetch the API key securely from the .env file
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "YOUR_API_KEY_HERE")

print("Loading sentence-transformers model...")
embedding_model = SentenceTransformer("all-MiniLM-L6-v2")

# Load Vector Index for RAG
VECTOR_INDEX_FILE = "data/vector_index.json"
vector_index = []
if os.path.exists(VECTOR_INDEX_FILE):
    with open(VECTOR_INDEX_FILE, "r", encoding="utf-8") as f:
        vector_index = json.load(f)
    print(f"Loaded {len(vector_index)} documents into vector index.")
else:
    print(f"Warning: {VECTOR_INDEX_FILE} not found. RAG search context will be empty. Run embed_kb.py first.")

def cosine_similarity(v1, v2):
    dot_product = sum(a * b for a, b in zip(v1, v2))
    norm_v1 = sum(a * a for a in v1) ** 0.5
    norm_v2 = sum(a * a for a in v2) ** 0.5
    if norm_v1 == 0 or norm_v2 == 0:
        return 0.0
    return dot_product / (norm_v1 * norm_v2)

class ChatRequest(BaseModel):
    message: str

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    # If the API key is not set up yet, simulate a response so the frontend doesn't break
    if GROQ_API_KEY == "YOUR_API_KEY_HERE":
        async def mock_streamer():
            text = f"Hello! The Python backend is successfully connected to your frontend. To get real AI answers to '{request.message}', please get a free Groq API Key and paste it into your .env file!"
            for word in text.split(" "):
                yield word + " "
                await asyncio.sleep(0.1) # Simulate the LLM typing delay
        return StreamingResponse(mock_streamer(), media_type="text/plain")

    # If API key is provided, use Groq API
    try:
        client = AsyncGroq(api_key=GROQ_API_KEY)
        
        # 1. RAG Retrieval - Embed User Query
        retrieved_context = ""
        if vector_index:
            query_embedding = embedding_model.encode(request.message).tolist()
            
            # Calculate similarities
            for doc in vector_index:
                doc['score'] = cosine_similarity(query_embedding, doc['embedding'])
            
            # Sort by highest score
            sorted_docs = sorted(vector_index, key=lambda x: x['score'], reverse=True)
            
            # Take top 2 most relevant chunks
            top_matches = sorted_docs[:2]
            
            context_blocks = []
            for match in top_matches:
                if match['score'] > 0.4: # Arbitrary threshold to ensure relevance
                    context_blocks.append(f"Title: {match['title']}\nContent: {match['content']}")
            
            if context_blocks:
                retrieved_context = "Verified Safety Context:\n" + "\n\n".join(context_blocks) + "\n\n"

        # 2. Generation - Construct Prompt
        system_prompt = (
            "You are CyberShield AI, an expert cybersecurity assistant for India. "
            "IMPORTANT: If the user asks for an example of a scam (like phishing), you MUST create a realistic, fake scenario (e.g., a fake SMS or email from a bank). Do NOT just list definitions or safety tips when asked for an example. "
            "Keep your answers concise, professional, and conversational. "
            "Use the provided Context to inform your answer, but NEVER copy-paste the context verbatim."
        )
        if retrieved_context:
            system_prompt += f"\n\nContext:\n{retrieved_context}"

        # Request a streaming response from Groq
        chat_completion = await client.chat.completions.create(
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": request.message}
            ],
            model="llama-3.1-8b-instant",
            stream=True
        )

        async def generate():
            async for chunk in chat_completion:
                if chunk.choices[0].delta.content is not None:
                    yield chunk.choices[0].delta.content
                await asyncio.sleep(0.01) # tiny delay for smooth UI rendering
                
        return StreamingResponse(generate(), media_type="text/plain")

    except Exception as e:
        error_msg = str(e)
        async def error_stream():
            yield f"Error connecting to AI Model: {error_msg}"
        return StreamingResponse(error_stream(), media_type="text/plain")

@app.post("/emergency_triage")
async def emergency_triage_endpoint(request: ChatRequest):
    if GROQ_API_KEY == "YOUR_API_KEY_HERE":
        async def mock_streamer():
            text = f"Mock Emergency Response: Please call 1930 immediately to report the incident: '{request.message}'"
            for word in text.split(" "):
                yield word + " "
                await asyncio.sleep(0.1)
        return StreamingResponse(mock_streamer(), media_type="text/plain")

    try:
        client = AsyncGroq(api_key=GROQ_API_KEY)
        
        system_prompt = (
            "You are the CyberShield Incident Response Agent. You are dealing with a user who is currently "
            "experiencing a cyber emergency (scam, hack, data loss). "
            "Your tone must be calm, urgent, and highly structured. "
            "Provide a prioritized, step-by-step triage list (1. 2. 3.) on what they should do IMMEDIATELY. "
            "Always include calling the National Cybercrime Helpline 1930 if money was lost. "
            "Keep the response concise and action-oriented."
        )

        chat_completion = await client.chat.completions.create(
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": request.message}
            ],
            model="llama-3.1-8b-instant",
            stream=True
        )

        async def generate():
            async for chunk in chat_completion:
                if chunk.choices[0].delta.content is not None:
                    yield chunk.choices[0].delta.content
                await asyncio.sleep(0.01)
                
        return StreamingResponse(generate(), media_type="text/plain")

    except Exception as e:
        error_msg = str(e)
        async def error_stream():
            yield f"Error connecting to AI Model: {error_msg}"
        return StreamingResponse(error_stream(), media_type="text/plain")

@app.post("/analyze_scam")
async def analyze_scam_endpoint(request: ChatRequest):
    if GROQ_API_KEY == "YOUR_API_KEY_HERE":
        return {
            "is_suspicious": True,
            "confidence": 85,
            "flags": ["Mock Flag: API Key not set", "Mock Flag: Urgent tone detected"],
            "analysis": "This is a mock response because the Groq API key is not set. Please set the API key to enable the AI Scam Analyzer."
        }

    try:
        client = AsyncGroq(api_key=GROQ_API_KEY)
        
        system_prompt = (
            "You are the CyberShield Scam Analyzer Agent. Your job is to analyze the provided text (email, SMS, or chat) "
            "for scam patterns, phishing attempts, and psychological manipulation (urgency, greed, fear). "
            "You must return the response EXCLUSIVELY as a valid JSON object with the following schema: "
            "{ \"is_suspicious\": boolean, \"confidence\": integer (0-100), \"flags\": [list of string red flags found], \"analysis\": \"string explaining the verdict concisely\" }"
        )

        chat_completion = await client.chat.completions.create(
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": request.message}
            ],
            model="llama-3.1-8b-instant",
            response_format={"type": "json_object"}
        )

        response_content = chat_completion.choices[0].message.content
        return json.loads(response_content)

    except Exception as e:
        print(f"Error in /analyze_scam: {str(e)}")
        # Fallback response in case of error
        return {
            "is_suspicious": False,
            "confidence": 0,
            "flags": [],
            "analysis": f"Error analyzing text: {str(e)}"
        }

@app.post("/generate_report")
async def generate_report_endpoint(request: ChatRequest):
    if GROQ_API_KEY == "YOUR_API_KEY_HERE":
        async def mock_streamer():
            text = "Mock Report:\n\nDate: 2026-07-09\nIncident: User reported an emergency.\nAction: Advised to call 1930."
            for word in text.split(" "):
                yield word + " "
                await asyncio.sleep(0.05)
        return StreamingResponse(mock_streamer(), media_type="text/plain")

    try:
        client = AsyncGroq(api_key=GROQ_API_KEY)
        
        system_prompt = (
            "You are the CyberShield AI Security Report Generator. "
            "Your task is to analyze the following chat history between the user and the Incident Response Agent, "
            "and extract the facts to generate a formal, professional Cybercrime Incident Report. "
            "The report must include:\n"
            "1. Title (e.g., Cybercrime Incident Report)\n"
            "2. Date of Report\n"
            "3. Summary of Incident\n"
            "4. Suspected Vectors/Platforms\n"
            "5. Recommended Legal Actions (e.g., File on cybercrime.gov.in, Call 1930)\n\n"
            "Format the output strictly as plain text using clear headings. Do not include introductory conversational filler."
        )

        chat_completion = await client.chat.completions.create(
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"Chat History:\n{request.message}"}
            ],
            model="llama-3.1-8b-instant",
            stream=True
        )

        async def generate():
            async for chunk in chat_completion:
                if chunk.choices[0].delta.content is not None:
                    yield chunk.choices[0].delta.content
                await asyncio.sleep(0.01)
                
        return StreamingResponse(generate(), media_type="text/plain")

    except Exception as e:
        error_msg = str(e)
        async def error_stream():
            yield f"Error generating report: {error_msg}"
        return StreamingResponse(error_stream(), media_type="text/plain")

# Mount static files at the root (must be after all other routes)
from fastapi.staticfiles import StaticFiles
app.mount("/", StaticFiles(directory=".", html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    # Run the server
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
