# 🛡️ CyberShield-AI
**A Gen-AI powered Personal Digital Safety Assistant**

A comprehensive AI solution to combat digital fraud and protect vulnerable citizens.

## 🚀 Overview
India is experiencing a massive surge in sophisticated digital scams (e.g., Digital Arrests, deepfake voice cloning, UPI fraud). CyberShield-AI shifts away from being a passive FAQ bot by utilizing an **Agentic AI architecture** capable of taking direct action to protect vulnerable citizens.

## ✨ Key Features
1. **RAG-Powered Knowledge Base:** Delivers instant, context-aware answers regarding Indian cyber laws (IT Act, DPDP Act) and the latest scam types using localized vector embeddings.
2. **AI Scam Analyzer:** A specialized agent that forces structured JSON outputs to analyze pasted WhatsApp chats or emails for psychological manipulation (urgency, greed) and phishing patterns.
3. **Emergency Incident Response Agent:** A specialized triage mode that interrupts normal chat flow to provide panicked victims with a prioritized, immediate step-by-step remediation plan.
4. **AI Police Report Generator:** An automated paralegal agent that parses the chat context to draft formal, structured, and ready-to-file legal reports for the national cybercrime portal (cybercrime.gov.in).

## 🛠️ Tech Stack
* **Frontend:** HTML5, CSS3 (Glassmorphism UI), Vanilla JavaScript
* **Backend:** FastAPI (Python)
* **LLM Engine:** Groq API (Llama-3.1-8B for ultra-low latency)
* **Embeddings:** Local `SentenceTransformers` (all-MiniLM-L6-v2)
* **Vector Search:** Custom Cosine Similarity Pipeline

## 💻 How to Run Locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com/YourUsername/CyberShield-AI.git
   cd "CyberShield-AI"
   ```

2. **Install Backend Dependencies:**
   Ensure you have Python 3.8+ installed.
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up Environment Variables:**
   Create a `.env` file in the root directory and add your Groq API Key:
   ```env
   GROQ_API_KEY=your_api_key_here
   ```

4. **Generate Vector Index:**
   Before running the server, generate the local vector embeddings:
   ```bash
   python embed_kb.py
   ```

5. **Start the FastAPI Server:**
   ```bash
   python app.py
   ```
   The backend will start on `http://localhost:8000`.

6. **Open the Frontend:**
   You can access the UI directly by visiting `http://localhost:8000` in your web browser.
