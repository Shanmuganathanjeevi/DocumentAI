# DocumentAI: Smart Document Q&A System

## 🎯 What Is This?

**DocumentAI** is a Retrieval-Augmented Generation (RAG) system that lets you ask questions about any document and get instant, AI-powered answers.

Instead of reading through a 50-page document to answer one question, you can ask: *"What's the main topic?"* and get an answer in seconds.

### Quick Example
```
Document: quarterly_report.txt (45 pages)

You:        "What was Q3 revenue?"
DocumentAI: "Q3 revenue was $2.5M, up 15% from Q2. This is mentioned 
             on page 12 in the Financial Overview section."
```

---

## 🏗️ Architecture

### How It Works (High-Level)

```
┌─────────────────┐
│   Your Document │
└────────┬────────┘
         │
    ┌────▼────────────────────────────────────┐
    │  1. CHUNKING: Break into 500-char pieces│
    │  2. EMBEDDING: Convert text → numbers   │
    │  3. STORAGE: Store in ChromaDB          │
    └────┬────────────────────────────────────┘
         │
    ┌────▼────────────────────────────────────┐
    │         Ready for Q&A (offline)         │
    └────────────────────────────────────────┘
         │
    ┌────▼─────────────────┐
    │  "What's the topic?" │
    └────┬─────────────────┘
         │
    ┌────▼────────────────────────────────────┐
    │  1. SEARCH: Find 3 relevant chunks      │
    │  2. PROMPT: Create formatted question   │
    │  3. GROQ: Send to cloud AI              │
    │  4. ANSWER: Get response & return       │
    └────┬────────────────────────────────────┘
         │
    ┌────▼──────────────┐
    │  Answer + Sources │
    └───────────────────┘
```

### Component Breakdown

| Component | Purpose | Technology |
|-----------|---------|-----------|
| **Chunking** | Split document into manageable pieces | Custom Python |
| **Embeddings** | Convert text to searchable vectors | SentenceTransformers |
| **Storage** | Store chunks & embeddings | ChromaDB |
| **Retrieval** | Find relevant chunks for questions | Vector similarity search |
| **LLM** | Generate answers from context | Groq API (free tier) |

---

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Free Groq API key (takes 2 minutes to get)

### Installation

**1. Clone or download this project:**
```bash
git clone https://github.com/yourusername/DocumentAI
cd DocumentAI
```

**2. Create virtual environment:**
```bash
python -m venv venv

# Windows:
venv\Scripts\activate

# Mac/Linux:
source venv/bin/activate
```

**3. Install dependencies:**
```bash
pip install -r requirements.txt
```

**4. Get Groq API key:**
- Go to https://console.groq.com
- Sign up (free)
- Create an API key
- Create `.env` file in project root:
  ```
  GROQ_API_KEY=your_key_here
  ```

### Usage

**1. Prepare your document:**
```bash
# Copy your document to the project folder
# Supported: .txt, .md, .pdf (if you install pypdf)
```

**2. Run the CLI:**
```bash
python main.py
```

**3. Follow the prompts:**
```
Step 1: Load Your Document
Enter document path (e.g., document.txt): quarterly_report.txt
✅ Loaded: quarterly_report.txt

Step 2: Processing Document
Breaking document into chunks...
Converting to embeddings...
Storing in database...
✅ Document processed successfully!

Step 3: Ask Questions
❓ Ask a question: What was the Q3 revenue?

🤔 Thinking...

💡 Answer:
The Q3 revenue was $2.5M, representing a 15% increase from Q2.
This is found in the Financial Overview section.
```

---

## 📁 Project Structure

```
DocumentAI/
├── main.py                   # Entry point (CLI)
├── document_processor.py     # Chunking + embeddings
├── qa_engine.py             # Groq integration
├── requirements.txt         # Dependencies
├── .env                     # API key (create this)
├── .gitignore              # Hide sensitive files
├── README.md               # This file
└── example_docs/           # Sample documents
    └── sample.txt
```

### Code Explanation

#### `main.py` - The CLI
- **Purpose**: User interface for DocumentAI
- **What it does**: 
  - Gets document from user
  - Initializes processor
  - Runs Q&A loop
- **Key functions**:
  - `get_document_path()`: Validates document
  - `initialize_system()`: Processes document
  - `run_qa_loop()`: Main interaction loop

#### `document_processor.py` - The Brain
- **Purpose**: Handle document processing
- **Key concepts**:
  - **Chunking**: Splits text into overlapping pieces (500 chars, 50 char overlap)
  - **Embeddings**: Converts chunks to 384-dimensional vectors
  - **Storage**: Saves in ChromaDB for fast retrieval
- **Key methods**:
  - `chunk_document()`: Splits text into chunks
  - `process_and_store()`: Full pipeline
  - `search()`: Finds relevant chunks using cosine similarity

#### `qa_engine.py` - The AI Brain
- **Purpose**: Answer questions using Groq
- **Key concepts**:
  - **Retrieval**: Gets top-3 relevant chunks
  - **Prompt engineering**: Formats chunks + question for LLM
  - **Groq API**: Sends to cloud AI
- **Key methods**:
  - `create_prompt()`: Formats query
  - `answer()`: Main Q&A function
  - `answer_with_context()`: Returns answer + sources

---

## 🔧 How Each Part Works

### 1. Chunking (Why 500 characters?)

**Problem**: Documents are huge. LLMs have limits.

**Solution**: Break into small, overlapping pieces.

```
Original: "The company was founded in 2020. It grew rapidly..."
                              ↓
Chunks (500 chars, 50 overlap):
├─ Chunk 1: "The company was founded in 2020. It grew rapidly. By 2022,..."
├─ Chunk 2: "...By 2022, it had 50 employees. Revenue was $1M..."
└─ Chunk 3: "...Revenue was $1M. This made them profitable..."

Why overlap? 
→ Prevents losing context at boundaries
```

### 2. Embeddings (Text → Numbers)

**Problem**: AI works with numbers, not text.

**Solution**: Convert text to vector space.

```
Text:      "The company was founded in 2020"
           ↓ (SentenceTransformer model)
Embedding: [0.2, -0.5, 0.8, 0.1, ...] (384 numbers)

Why SentenceTransformers?
→ Small (~27MB), fast, free, works offline
→ Similar sentences = similar embeddings
```

### 3. Storage (ChromaDB)

**Problem**: How do we find the right chunks quickly?

**Solution**: Use vector database (ChromaDB).

```
ChromaDB stores:
├─ ID: "chunk_0"
├─ Text: "The company was founded in 2020..."
└─ Embedding: [0.2, -0.5, 0.8, ...]

When you ask "founding date?":
1. Convert question to embedding
2. Find closest embeddings (cosine similarity)
3. Return top-3 chunks
```

### 4. Groq API (The AI)

**Problem**: Running LLMs locally is slow. Our office PC can't handle it.

**Solution**: Use Groq's cloud inference.

```python
# Send request
response = groq.chat.completions.create(
    model="mixtral-8x7b-32768",
    messages=[...chunks + question...],
    max_tokens=512
)

# Get answer
answer = response.choices[0].message.content
```

**Why Groq?**
- ✅ Free tier: 500 API calls/month
- ✅ Fast: 50+ tokens/second
- ✅ No credit card needed
- ✅ Simple API

---

## 💰 Cost Analysis

### Free Forever (For Portfolio Use)

| Component | Cost | Monthly Limit |
|-----------|------|--------------|
| Embeddings | $0 | Unlimited (local) |
| Storage | $0 | Unlimited (local) |
| Groq API | $0 | 500 API calls |
| Bandwidth | $0 | Free tier |
| **Total** | **$0** | - |

**What this means:**
- You can answer ~500 questions/month for free
- Perfect for portfolio demos
- Scales: upgrade Groq plan if you need more

---

## 🎓 Key Concepts Explained (Beginner-Friendly)

### Retrieval-Augmented Generation (RAG)

**What**: Using retrieved documents to improve AI answers.

**Why**: 
- AI alone can hallucinate (make stuff up)
- With documents, it answers accurately

**Flow**:
```
Question → Find relevant docs → Ask AI with docs → Better answer
```

### Cosine Similarity

**What**: How similar are two pieces of text?

**How**:
- Convert both to embeddings (vectors)
- Calculate angle between them
- Closer angle = more similar

**Example**:
```
"The company was founded in 2020" → Embedding A
"When was the company created?" → Embedding B
Cosine similarity: 0.92 (very similar!)
```

### Token Counting

**What**: LLMs count "words" as tokens.

**Why**: Groq charges per token (but free tier hides this).

**Example**:
```
"Hello world" = 2 tokens
"The company's quarterly report" = 6 tokens
Groq limit: ~500 requests of 512 tokens each = safe for demos
```

---

## 🐛 Troubleshooting

### Error: "GROQ_API_KEY not found"
**Solution**: Create `.env` file with your API key:
```
GROQ_API_KEY=gsk_xxxxx
```

### Error: "File not found"
**Solution**: Use full path or put file in project folder:
```bash
python main.py
# Then enter: example_docs/sample.txt
```

### Error: "No module named 'groq'"
**Solution**: Install dependencies:
```bash
pip install -r requirements.txt
```

### Slow response from Groq
**Solution**: This is normal. Groq is fast, but internet latency varies.

### "I cannot find this information in the document"
**This is good!** It means:
- The question isn't in the document
- Or retrieval didn't find relevant chunks
- Try rephrasing your question

---

## 🚀 Advanced Usage

### Using with Different Models

Groq supports multiple models. Fastest to most capable:

```python
# Current (balanced)
model = "mixtral-8x7b-32768"

# Faster (less capable)
model = "gemma-7b-it"

# More capable (slightly slower)
model = "llama2-70b-4096"
```

### Processing PDF Files

Add PDF support:
```bash
pip install pypdf
```

Then modify `document_processor.py`:
```python
from pypdf import PdfReader

def read_pdf(path):
    reader = PdfReader(path)
    return "\n".join(page.extract_text() for page in reader.pages)
```

### Batch Processing

Ask multiple questions without reprocessing:
```python
processor = initialize_system("document.txt")
qa_engine = QAEngine(processor)

questions = [
    "What's the main topic?",
    "When was it founded?",
    "What's the revenue?"
]

for q in questions:
    print(f"Q: {q}")
    print(f"A: {qa_engine.answer(q)}\n")
```

---

## 📊 Performance Metrics

On a typical 10-page document:

| Metric | Time |
|--------|------|
| Chunking | <1 sec |
| Embedding | 2-3 sec |
| Storage | <1 sec |
| Question answering | 2-4 sec |
| **Total first load** | **~6 sec** |
| **Per question** | **2-4 sec** |

---

## 🎯 Learning Outcomes

After building this, you understand:

✅ **RAG Architecture**: How modern AI systems work
✅ **Vector Embeddings**: Converting text to numbers
✅ **Vector Search**: Finding similar documents quickly
✅ **API Integration**: Working with cloud services
✅ **Prompt Engineering**: Crafting questions for LLMs
✅ **Production Patterns**: Error handling, logging, etc.

---

## 📝 Next Steps (After Completing This)

1. **Add Web UI**: Create a Flask/FastAPI web interface
2. **Multi-document**: Support multiple documents simultaneously
3. **Chat Memory**: Remember conversation history
4. **Performance**: Add caching and optimization
5. **Deployment**: Host on cloud platform (free tier)

---

## 📚 Resources

- **Groq Docs**: https://console.groq.com/docs
- **ChromaDB Docs**: https://docs.trychroma.com
- **SentenceTransformers**: https://www.sbert.net
- **RAG Paper**: https://arxiv.org/abs/2005.11401

---

## 📄 License

MIT License - Free to use and modify

---

## 🙋 Questions?

This project is designed to be learnable. Every line has comments explaining:
- **What** it does
- **Why** it does it
- **How** it works

Read the code comments first. They're your best resource.

---

## 🎉 You Did It!

You now have a professional RAG system on your GitHub. This demonstrates:
- ✅ Understanding of modern AI architecture
- ✅ Real API integration skills
- ✅ Clean, production-ready code
- ✅ Thoughtful documentation

**That's portfolio-grade work.**

