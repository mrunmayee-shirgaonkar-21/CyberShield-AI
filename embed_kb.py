import json
import os
import time
from dotenv import load_dotenv
from sentence_transformers import SentenceTransformer

load_dotenv()

KB_FILE = "data/knowledge_base.json"
OUT_FILE = "data/vector_index.json"

def main():
    print("Loading knowledge base...")
    if not os.path.exists("data"):
        os.makedirs("data")

    try:
        with open(KB_FILE, "r", encoding="utf-8") as f:
            kb_data = json.load(f)
    except FileNotFoundError:
        print(f"Error: {KB_FILE} not found.")
        exit(1)

    print(f"Generating embeddings for {len(kb_data)} articles...")
    vector_index = []
    
    print("Loading sentence-transformers model...")
    model = SentenceTransformer("all-MiniLM-L6-v2")

    for item in kb_data:
        text_to_embed = f"Title: {item['title']}\n\n{item['content']}"
        print(f"Embedding: {item['title']}")
        
        # Generate the vector embedding using the local model
        embedding = model.encode(text_to_embed).tolist()
        
        vector_index.append({
            "id": item["id"],
            "title": item["title"],
            "content": item["content"],
            "embedding": embedding
        })

    with open(OUT_FILE, "w", encoding="utf-8") as f:
        json.dump(vector_index, f, indent=2)

    print(f"Successfully generated {OUT_FILE} with {len(vector_index)} documents.")

if __name__ == "__main__":
    main()
