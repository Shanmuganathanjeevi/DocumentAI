# DocumentAI: Complete Beginner's Guide

## What Are We Building? (Simple Version)

Imagine you have a 50-page PDF or text file. Normally, you'd have to read all 50 pages to answer one question. **DocumentAI does this for you automatically.**

**How it works (simple flow):**
```
You: "What's the main topic of my document?"
     ↓
[DocumentAI reads and understands your document]
     ↓
[Finds the relevant parts]
     ↓
[Uses AI to answer your question]
     ↓
DocumentAI: "The main topic is X, found in chapter 3."
```

---

## The 3 Core Ideas (Layman's Terms)

### **1. Chunking (Breaking It Into Pieces)**
**What:** Your document is too big to feed into the AI all at once. So we cut it into smaller chunks.

**Why:** Think of it like feeding a person. You can't give them a whole cake at once; you cut it into slices.

**Example:**
- Original document: 10,000 words
- Chunks: 500-word pieces (with 50 words of overlap so we don't lose context)
- Result: ~20 chunks

**Code snippet (you'll see this later):**
```python
# This takes your document and splits it into manageable chunks
chunks = chunk_document(document_text, chunk_size=500, overlap=50)
```

---

### **2. Embeddings (Converting Words to Numbers)**
**What:** Words are just text. AI needs numbers to work with. Embeddings convert text → numbers.

**Why:** Think of it like converting a recipe (text) into a DNA code (numbers). The AI can then compare recipes by comparing their DNA codes.

**Example:**
- Input: "The weather is sunny"
- Output: [0.2, -0.5, 0.8, 0.1, ...] (768 numbers)
- Input: "It's a nice sunny day"
- Output: [0.21, -0.48, 0.79, 0.12, ...] (similar numbers!)

**The magic:** Similar text → similar numbers. We use this to find relevant chunks.

**Code snippet:**
```python
# This converts text into numbers (embeddings)
embedding = embedder.embed("The weather is sunny")
# Result: a list of 384 numbers
```

---

### **3. Retrieval (Finding Relevant Chunks)**
**What:** When you ask a question, we find the 3-5 most relevant chunks from your document.

**Why:** We don't want to send all 20 chunks to the AI. That wastes tokens and costs money. We just send the relevant ones.

**How:** We convert your question to numbers (embedding) and find chunks with the most similar numbers.

**Example:**
- Your question: "What was the Q3 revenue?"
- We find chunks about revenue and financial data
- We ignore chunks about company history

**Code snippet:**
```python
# This finds the 3 most relevant chunks
relevant_chunks = retriever.retrieve(question, top_k=3)
```

---

### **4. Groq API (The AI Brain)**
**What:** Groq is a company that provides super-fast AI models for free (up to a limit).

**Why:** Instead of running AI on your laptop (slow, uses your CPU), Groq runs it on their servers (fast, free for us).

**How:** We send them: "Here are 3 relevant chunks + the question. Answer it."

**Code snippet:**
```python
# This sends a request to Groq and gets an answer
response = groq_client.chat.completions.create(
    model="mixtral-8x7b-32768",
    messages=[{"role": "user", "content": prompt}]
)
```

---

## The Architecture (Visual)**

```
┌─────────────────────────────────────────────────────────────┐
│                     User (You)                              │
│                  Asks a Question                            │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ↓
         ┌───────────────────────┐
         │   Your Document.txt   │
         └────────┬──────────────┘
                  │
    ┌─────────────┴──────────────┐
    │                            │
    ↓                            ↓
┌──────────────┐         ┌──────────────────┐
│  Chunking    │         │  Embedding       │
│  (Break it)  │         │  (Convert to #s) │
└──────┬───────┘         └──────┬───────────┘
       │                        │
       └────────┬───────────────┘
                ↓
        ┌──────────────────┐
        │  ChromaDB        │
        │  (Store chunks   │
        │   & embeddings)  │
        └────────┬─────────┘
                 │
              (later)
                 │
    ┌────────────┴────────────────┐
    │                             │
    ↓                             ↓
Question Embedding          ChromaDB Search
(Convert question to #s)    (Find similar chunks)
    │                             │
    └────────────┬────────────────┘
                 ↓
        ┌──────────────────┐
        │  Relevant Chunks │
        │  (Top 3-5)       │
        └────────┬─────────┘
                 │
                 ↓
        ┌──────────────────┐
        │  Format Prompt   │
        │  (Chunks + Q)    │
        └────────┬─────────┘
                 │
                 ↓
        ┌──────────────────┐
        │  Send to Groq    │
        │  (Cloud AI)      │
        └────────┬─────────┘
                 │
                 ↓
        ┌──────────────────┐
        │  Get Response    │
        │  (Answer)        │
        └────────┬─────────┘
                 │
                 ↓
        ┌──────────────────┐
        │  Return to User  │
        └──────────────────┘
```

---

## Why This Approach? (Why Groq? Why Free?)

### **Groq vs Alternatives**

| Choice | Cost | Speed | Free Tier | Best For |
|--------|------|-------|-----------|----------|
| **Groq** (Our choice) | FREE | ⚡⚡⚡ Fastest | 500 calls/month | Portfolio, demos |
| Ollama (local) | $0 but slow your PC | Slow | Unlimited | Learning only |
| Claude API | $$$ (paid) | Medium | No | Production (not us) |
| Hugging Face | Free but limited | Slow | 30 calls/day | Too restrictive |

**Why Groq for you:**
✅ Free (forever, for portfolio use)
✅ Fast (literally fastest LLM inference)
✅ No credit card needed
✅ Simple API
✅ Doesn't slow your laptop

---

## What You Need (Before We Start)

### **1. Python (Version 3.8+)**
- Download: https://python.org
- During installation, **CHECK the box** that says "Add Python to PATH"
- Verify: Open terminal, type `python --version`

### **2. A Groq API Key (Free)**
- Go to: https://console.groq.com
- Sign up (takes 2 minutes)
- Create an API key (it's a string of characters)
- Keep it safe (we'll use it later)

### **3. A Text Editor**
- Use VS Code (https://code.visualstudio.com) or any editor you like

### **4. Terminal Access**
- Windows: Command Prompt or PowerShell
- Mac: Terminal app
- Linux: Any terminal

---

## Step-by-Step Setup

### **Step 1: Create a Project Folder**

```bash
# Create a folder for your project
mkdir DocumentAI
cd DocumentAI
```

### **Step 2: Create a Virtual Environment**

**Why:** A virtual environment is like a sandbox. Your project gets its own Python setup, isolated from your system.

```bash
# Create the sandbox
python -m venv venv

# Activate it
# On Windows:
venv\Scripts\activate

# On Mac/Linux:
source venv/bin/activate
```

After this, your terminal should show `(venv)` at the start of the line.

### **Step 3: Install Dependencies**

Dependencies are like recipes. They're other people's code that does common tasks (like talking to Groq, handling embeddings, etc.).

```bash
pip install groq sentence-transformers chromadb
```

This installs:
- **groq**: Talk to Groq API
- **sentence-transformers**: Convert text to embeddings
- **chromadb**: Store and search embeddings

Wait for it to finish. This might take 2-3 minutes.

### **Step 4: Create Your API Key File**

Create a file called `.env` in your project folder:

```
GROQ_API_KEY=your_actual_key_here
```

Replace `your_actual_key_here` with the actual key from Groq.

**Security note:** Never push this file to GitHub. Add it to `.gitignore` (we'll handle this).

---

## Now Let's Code! (Next Section)

Your complete code files are coming next. Each file has comments explaining what every line does.

