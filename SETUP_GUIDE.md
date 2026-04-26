# DocumentAI: Complete Setup & Execution Guide

## 🎯 What You'll Do (90 Minutes)

1. **Setup (10 mins)**: Clone project, install dependencies
2. **Get API Key (3 mins)**: Free Groq account
3. **Run First Test (10 mins)**: Test with sample document
4. **Customize & Learn (45 mins)**: Try with your own document, understand code
5. **Push to GitHub (12 mins)**: Upload your work

---

## ✅ Pre-Flight Checklist

Before starting, verify you have:

- [ ] Python 3.8+ installed
  ```bash
  python --version  # Should show 3.8 or higher
  ```
  
- [ ] Git installed
  ```bash
  git --version  # Should show a version number
  ```
  
- [ ] A text editor (VS Code recommended)
  - Download: https://code.visualstudio.com

- [ ] A GitHub account
  - Sign up: https://github.com/signup

---

## 📋 SECTION 1: Initial Setup (10 mins)

### Step 1.1: Download the Project

**Option A: Download ZIP (Easiest)**
1. Go to: https://github.com/yourusername/DocumentAI
2. Click "Code" → "Download ZIP"
3. Extract the ZIP file to a folder

**Option B: Clone with Git (Best)**
```bash
# Open terminal/command prompt
cd Desktop  # (or wherever you want the folder)
git clone https://github.com/yourusername/DocumentAI
cd DocumentAI
```

### Step 1.2: Create Virtual Environment

This isolates your project's Python setup (like a sandbox).

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**Mac/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

✅ You should see `(venv)` at the start of your terminal line.

### Step 1.3: Install Dependencies

```bash
pip install -r requirements.txt
```

This will take 1-2 minutes. You should see progress bars.

✅ When done, you'll see "Successfully installed..."

---

## 🔑 SECTION 2: Get Groq API Key (3 mins)

### Step 2.1: Sign Up for Groq (Free)

1. Go to: https://console.groq.com
2. Click "Sign In" (top right)
3. Click "Create Account"
4. Fill in your details (name, email, password)
5. Verify your email (check inbox for verification link)

### Step 2.2: Generate API Key

1. Go to: https://console.groq.com/keys
2. Click "+ Create New Secret Key"
3. Name it: "DocumentAI" (for your reference)
4. Click "Create"
5. **Copy the key** (you'll only see it once!)

It looks like: `gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

### Step 2.3: Add Key to Project

In your project folder, create a file called `.env`:

**Windows (Command Prompt):**
```bash
echo GROQ_API_KEY=your_key_here > .env
```

**Mac/Linux (Terminal):**
```bash
echo "GROQ_API_KEY=your_key_here" > .env
```

**Or manually:** Create a file named `.env` and add:
```
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

✅ Replace `your_key_here` with your actual key from Groq.

---

## 🧪 SECTION 3: Test with Sample Document (10 mins)

### Step 3.1: Run the Program

In your terminal (with `(venv)` active):

```bash
python main.py
```

### Step 3.2: Follow the Prompts

```
============================================================
  DocumentAI: Smart Document Q&A System
============================================================

Step 1: Load Your Document
----------------------------------------
Enter document path (e.g., document.txt): 
```

Type:
```
example_docs/sample.txt
```

### Step 3.3: Wait for Processing

```
Step 2: Processing Document
----------------------------------------
Reading document: example_docs/sample.txt
Document size: 4500 characters
Chunking document...
Created 8 chunks
Creating embeddings...
Storing in database...
✅ Stored 8 chunks in database
```

This takes 5-10 seconds (first time only).

### Step 3.4: Ask Test Questions

```
Step 3: Ask Questions
----------------------------------------
You can now ask questions about your document!
Type 'quit' to exit.

❓ Ask a question: 
```

Try these questions (answers are in sample_docs/sample.txt):

```
1. What was Q3 revenue?
2. How many employees does TechCorp have?
3. What's the main product?
4. What are the company challenges?
5. When is the funding round expected to close?
```

### Step 3.5: See the Answers

The AI will answer based on the document:

```
❓ Ask a question: What was Q3 revenue?

🤔 Thinking...

💡 Answer:
Q3 revenue was $2.5 million, representing a 15% increase 
from Q2 2024. This demonstrates strong growth for TechCorp 
in the quarter.
```

### Step 3.6: Exit

```bash
❓ Ask a question: quit

👋 Goodbye!
```

✅ **If you got here, everything works!**

---

## 🎓 SECTION 4: Understand the Code (45 mins)

Now let's understand what happened under the hood.

### Understanding: Chunking

Open `document_processor.py` and find `chunk_document()` function.

**What it does:**
```python
def chunk_document(self, text: str, chunk_size: int = 500, overlap: int = 50):
    """Split document into overlapping chunks."""
```

**In plain English:**
- Takes your document (text)
- Cuts it into 500-character pieces
- Overlaps them by 50 characters (so context isn't lost at boundaries)

**Why?**
- Groq has token limits
- We only send relevant chunks, not the whole document
- Saves API calls and money

**Example from sample.txt:**
```
Original: "TechCorp had a successful Q3 2024, with revenue reaching 
$2.5 million, representing a 15% increase from Q2 2024..."

Chunk 1: "TechCorp had a successful Q3 2024, with revenue reaching 
$2.5 million, representing a 15% increase from Q2 2024. The company 
added 12 new team members, bringing..."

Chunk 2: "The company added 12 new team members, bringing the total 
headcount to 65 employees across engineering, sales, and operations. 
Our primary product, CloudSync, continues to..."

(chunks overlap by 50 characters)
```

### Understanding: Embeddings

Find `SentenceTransformer` in `document_processor.py`.

```python
self.model = SentenceTransformer('all-MiniLM-L6-v2')
```

**What it does:**
- Converts text → 384 numbers
- Similar text → similar numbers

**Why?**
- We can find relevant chunks using math
- Cosine similarity finds closest matches

**Example:**
```
Text 1: "What was Q3 revenue?"
Embedding 1: [0.2, -0.5, 0.8, 0.1, ...384 numbers total...]

Text 2: "Q3 revenue was $2.5 million"
Embedding 2: [0.21, -0.48, 0.79, 0.12, ...384 numbers total...]

Cosine Similarity: 0.92 (very similar!)
→ These chunks are relevant to the question
```

### Understanding: Retrieval

Find `search()` in `document_processor.py`.

```python
def search(self, query: str, top_k: int = 3) -> List[str]:
    """Search for relevant chunks."""
```

**What it does:**
1. Converts your question to embedding
2. Compares it to all chunk embeddings
3. Returns top 3 most similar

**Why?**
- Saves time (doesn't read whole document)
- Saves money (fewer tokens sent to Groq)

### Understanding: Groq API Call

Find `answer()` in `qa_engine.py`.

```python
response = self.client.chat.completions.create(
    model="mixtral-8x7b-32768",
    messages=[{"role": "user", "content": prompt}],
    max_tokens=512,
    temperature=0.7,
)
```

**What it does:**
1. Takes retrieved chunks
2. Formats them into a prompt
3. Sends to Groq's servers
4. Gets back an answer

**Why Groq?**
- Free tier: 500 API calls/month
- Super fast: 50+ tokens/second
- No credit card needed
- Easy API

### Key Architectural Decision: Why This Approach?

**Trade-off Analysis:**

| Aspect | Why We Chose This |
|--------|------------------|
| Chunking | 500 chars: balanced. Too small = loses context. Too big = wasted tokens. |
| Overlap | 50 chars: preserves sentence boundaries. Prevents losing info. |
| Embeddings | SentenceTransformers: small (~27MB), fast, free, works offline. |
| Storage | ChromaDB: simple, vectordb built for this, free. |
| Groq | Free tier sufficient for portfolio. Fast. Simple API. No vendor lock-in. |

---

## 🏗️ SECTION 5: Customize with Your Document (30 mins)

### Step 5.1: Prepare Your Document

1. Create a `.txt` file with your content
2. Place it in the project folder

**Supported formats:**
- `.txt` (text files) ✅
- `.md` (markdown) ✅
- `.pdf` (if you install pypdf) - optional

### Step 5.2: Run with Your Document

```bash
python main.py
```

When prompted:
```
Enter document path (e.g., document.txt): your_file.txt
```

### Step 5.3: Test Your Knowledge

Ask questions and trace through the code:

1. **Question asked** → main.py `run_qa_loop()`
2. **Chunks retrieved** → document_processor.py `search()`
3. **Prompt created** → qa_engine.py `create_prompt()`
4. **Groq called** → qa_engine.py `answer()`
5. **Answer returned** → back to main.py

### Step 5.4: Try Advanced Function

At the end of `main.py`, the Q&A engine has two methods:
- `answer(question)` - returns answer
- `answer_with_context(question)` - returns answer + sources used

Try modifying `main.py` to use the advanced version:

```python
# Replace this:
answer = qa_engine.answer(question)
print(f"\n💡 Answer:\n{answer}")

# With this:
result = qa_engine.answer_with_context(question)
print(f"\n💡 Answer:\n{result['answer']}")
print(f"\n📚 Sources Used ({result['sources_count']} chunks):")
for i, source in enumerate(result['sources'], 1):
    print(f"  {i}. {source[:100]}...")
```

This shows transparency - which parts of your document were used to answer!

---

## 📤 SECTION 6: Push to GitHub (12 mins)

### Step 6.1: Create GitHub Repository

1. Go to https://github.com/new
2. Name it: `DocumentAI`
3. Description: "Smart Document Q&A System using RAG"
4. Make it **PUBLIC** (so people can see it)
5. Click "Create repository"

### Step 6.2: Push Your Code

```bash
# Initialize git (if not already done)
git init

# Add your files
git add .

# Create initial commit
git commit -m "Initial commit: DocumentAI project"

# Add remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/DocumentAI.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Step 6.3: Verify on GitHub

1. Go to your repository: https://github.com/YOUR_USERNAME/DocumentAI
2. You should see all files there
3. Click on README.md to see the documentation

### Step 6.4: Add to Portfolio

Your GitHub profile now shows:
- ✅ Complete project
- ✅ Clean code with comments
- ✅ Professional documentation
- ✅ Working demo (sample.txt)

---

## 🎯 SECTION 7: What You've Learned

Congratulations! You now understand:

**Architecture:**
- [ ] RAG (Retrieval-Augmented Generation)
- [ ] Vector embeddings
- [ ] Similarity search
- [ ] LLM API integration

**Technical Skills:**
- [ ] Python project structure
- [ ] Working with APIs
- [ ] Virtual environments
- [ ] Git and GitHub
- [ ] Prompt engineering

**Professional Patterns:**
- [ ] Error handling
- [ ] Code comments
- [ ] Configuration management (.env)
- [ ] Documentation
- [ ] Clean code principles

---

## 🚀 Next Steps (After 90 mins)

**Level 2: Add Web Interface**
```bash
pip install flask
# Create web_app.py with Flask routes
# Add HTML template for chat interface
```

**Level 3: Add Features**
- [ ] Multi-document support
- [ ] Chat history
- [ ] Export answers as PDF
- [ ] User authentication

**Level 4: Deploy**
- Deploy to Heroku, Railway, or Render (free tier)
- Make it accessible via URL
- Portfolio impact: "Live demo at..."

---

## 🆘 Troubleshooting

### "GROQ_API_KEY not found"
- Verify `.env` file exists in project root
- Verify syntax: `GROQ_API_KEY=gsk_xxx...`
- Restart terminal after creating .env

### "No module named 'groq'"
- Run: `pip install -r requirements.txt`
- Verify `(venv)` is active in terminal

### "File not found"
- Put document in project folder
- Use relative path: `example_docs/sample.txt`
- Or full path: `/Users/yourname/Desktop/document.txt`

### "Slow responses from Groq"
- This is normal (network latency)
- Groq is still faster than alternatives
- First request might be slightly slower

### "API rate limit hit"
- You've used 500+ API calls
- Wait for next month
- Or upgrade Groq plan (optional)

---

## 📊 Completion Checklist

After 90 minutes, you should have:

- [ ] Project downloaded/cloned
- [ ] Virtual environment created
- [ ] Dependencies installed (groq, chromadb, sentence-transformers)
- [ ] Groq API key obtained
- [ ] `.env` file created with API key
- [ ] Tested with sample document
- [ ] Understood code structure (chunking, embeddings, retrieval, Groq)
- [ ] Tested with your own document
- [ ] Code pushed to GitHub
- [ ] README visible on GitHub

**If you have all these, you're done!** 🎉

---

## 🎤 How to Talk About This in Interviews

**"Tell me about this project..."**

*Response:*
"I built DocumentAI, a Retrieval-Augmented Generation (RAG) system that lets users ask questions about documents. 

The architecture uses:
1. **Chunking**: Breaking documents into overlapping pieces
2. **Embeddings**: Converting text to vectors using SentenceTransformers
3. **Vector Search**: Finding relevant chunks using ChromaDB
4. **LLM Integration**: Using Groq API for inference

The project demonstrates understanding of modern AI patterns: vector databases, embeddings, prompt engineering, and API integration. It's completely free to run (Groq's free tier), uses no paid services, and taught me about production-grade pattern decisions."

**Why this works:**
- Shows you understand **architecture** (not just coding)
- Demonstrates **thoughtful choices** (why each tool?)
- Shows **production thinking** (cost, scalability, reliability)
- Proves **full-stack understanding** (backend, APIs, databases)

---

## Final Words

You have built something real. Not a tutorial copy-paste, but a system where you understand every architectural decision.

**That's the kind of work that gets noticed.**

Good luck! 🚀

