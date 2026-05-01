# Phase 2: Multi-Document Support (Concise Guide)

## 🎯 What You're Adding
Upload 3+ documents. Search across all. Show which doc each answer came from.

---

## 📝 Step 1: Modify document_processor.py

Find this method:
```python
def process_and_store(self, document_path: str) -> None:
```

Replace ENTIRE method with:
```python
def process_and_store(self, document_path: str, doc_name: str = None) -> None:
    """Process single document with metadata."""
    if doc_name is None:
        doc_name = os.path.basename(document_path)
    
    with open(document_path, 'r', encoding='utf-8-sig') as f:
        text = f.read()
    
    text = ' '.join(text.split())
    chunks = self.chunk_document(text, chunk_size=500, overlap=50)
    embeddings = self.model.encode(chunks)
    
    # Add doc_name to each chunk ID and metadata
    ids = [f"{doc_name}_chunk_{i}" for i in range(len(chunks))]
    metadatas = [{"document": doc_name} for i in range(len(chunks))]
    
    self.collection.add(
        ids=ids,
        documents=chunks,
        embeddings=embeddings.tolist(),
        metadatas=metadatas
    )
    
    print(f"✅ Stored {len(chunks)} chunks from {doc_name}\n")
```

Add at top of file:
```python
import os
```

---

## 📝 Step 2: Modify app.py

**Find this section in app.py:**
```python
@app.route('/api/upload', methods=['POST'])
def upload_file():
```

**Replace entire function with:**
```python
@app.route('/api/upload', methods=['POST'])
def upload_file():
    """Handle single or multiple file uploads."""
    try:
        if 'file' not in request.files:
            return jsonify({'status': 'error', 'message': 'No file provided'}), 400
        
        files = request.files.getlist('file')  # Support multiple files
        
        if not files or files[0].filename == '':
            return jsonify({'status': 'error', 'message': 'No file selected'}), 400
        
        session_id = get_session_id()
        session_data = get_session_data(session_id)
        
        # Initialize processor if needed
        if session_data['processor'] is None:
            session_data['processor'] = DocumentProcessor()
            session_data['documents'] = []
        
        processor = session_data['processor']
        uploaded_files = []
        
        # Process each file
        for file in files:
            if not allowed_file(file.filename):
                continue
            
            filename = secure_filename(file.filename)
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(filepath)
            
            print(f"Processing: {filename}")
            processor.process_and_store(filepath, doc_name=filename)
            
            uploaded_files.append(filename)
            session_data['documents'].append(filename)
        
        if not uploaded_files:
            return jsonify({'status': 'error', 'message': 'No valid files'}), 400
        
        session_data['qa_engine'] = QAEngine(processor)
        
        return jsonify({
            'status': 'success',
            'message': f'Loaded {len(uploaded_files)} document(s)',
            'documents': uploaded_files
        })
    
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return jsonify({'status': 'error', 'message': str(e)}), 500
```

---

## 📝 Step 3: Modify app.py - Add documents list

**In the `get_session_data()` function, add:**
```python
def get_session_data(session_id):
    """Get session data"""
    if session_id not in sessions_data:
        sessions_data[session_id] = {
            'processor': None,
            'qa_engine': None,
            'documents': [],  # NEW: track documents
            'history': []
        }
    return sessions_data[session_id]
```

---

## 📝 Step 4: Update app.py - Show document sources

**Find `@app.route('/api/answer', methods=['POST'])`**

**Modify the response to include source documents:**
```python
# Inside the try block, after qa_engine.answer_with_context():
result = qa_engine.answer_with_context(question)

# Extract document names from sources
source_docs = set()
for source in result['sources']:
    # Source chunks are named like "filename_chunk_0"
    doc_name = '_'.join(source.split('_')[:-2])  # Extract filename
    if doc_name:
        source_docs.add(doc_name)

return jsonify({
    'status': 'success',
    'question': question,
    'answer': result['answer'],
    'sources': result['sources'],
    'sources_count': len(result['sources']),
    'source_documents': list(source_docs)  # NEW: documents used
})
```

---

## 📝 Step 5: Update templates/index.html

**Find the upload section, replace with:**
```html
<div class="upload-box" id="uploadBox">
    <input 
        type="file" 
        id="fileInput" 
        accept=".txt,.md,.pdf"
        multiple
        onchange="handleFileSelect()"
    >
    <label for="fileInput" class="file-label">
        📁 Click to upload or drag and drop (multiple allowed)
        <span class="file-hint">Supported: TXT, MD, PDF</span>
    </label>
    <button id="uploadBtn" onclick="uploadFile()">Upload</button>
    <div id="uploadStatus" class="status-message"></div>
</div>

<div class="documents-list" id="documentsList" style="display: none;">
    <h3>📚 Loaded Documents</h3>
    <ul id="docsUL"></ul>
    <button onclick="clearDocuments()" class="btn-secondary">Clear All</button>
</div>
```

---

## 📝 Step 6: Update static/js/chat.js

**Find `async function uploadFile()`**

**Replace with:**
```javascript
async function uploadFile() {
    const files = fileInput.files;
    if (files.length === 0) return;
    
    uploadBtn.disabled = true;
    uploadStatus.textContent = '⏳ Processing ' + files.length + ' file(s)...';
    uploadStatus.className = 'status-message loading';
    
    const formData = new FormData();
    for (let file of files) {
        formData.append('file', file);
    }
    
    try {
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (response.ok) {
            uploadStatus.textContent = `✅ ${data.message}`;
            uploadStatus.className = 'status-message success';
            
            isDocumentLoaded = true;
            
            // Show documents list
            showDocumentsList(data.documents);
            
            // Hide upload, show chat
            if (uploadBox) uploadBox.style.display = 'none';
            if (inputArea) inputArea.style.display = 'flex';
            if (questionInput) {
                questionInput.disabled = false;
                questionInput.focus();
            }
            if (sendBtn) sendBtn.disabled = false;
            
            chatMessages.innerHTML = `<div style="text-align: center; color: #999; padding: 2rem;">
                <p>✅ Documents loaded! Start asking questions.</p>
            </div>`;
            
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        uploadStatus.textContent = `❌ Error: ${error.message}`;
        uploadStatus.className = 'status-message error';
        uploadBtn.disabled = false;
    }
}
```

**Add new functions:**
```javascript
function showDocumentsList(documents) {
    const docsList = document.getElementById('documentsList');
    const docsUL = document.getElementById('docsUL');
    
    docsUL.innerHTML = documents.map(doc => `<li>📄 ${doc}</li>`).join('');
    docsList.style.display = 'block';
}

function clearDocuments() {
    if (confirm('Clear all documents?')) {
        location.reload();
    }
}
```

**Modify `addMessageToChat()` to show source documents:**
```javascript
function addMessageToChat(text, type = 'ai', sources = 0, sourceDocs = []) {
    const now = new Date();
    const time = now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    
    let messageHTML;
    
    if (type === 'ai') {
        const docInfo = sourceDocs.length > 0 
            ? `Sources: ${sourceDocs.join(', ')}`
            : `Sources: ${sources} chunk(s)`;
            
        messageHTML = `
            <div class="message ai-message">
                <div class="message-content">${escapeHtml(text)}</div>
                <div class="message-sources">${docInfo}</div>
            </div>
        `;
    } else if (type === 'user') {
        messageHTML = `
            <div class="message user-message">
                <div class="message-content">${escapeHtml(text)}</div>
                <div class="message-time">${time}</div>
            </div>
        `;
    } else if (type === 'error') {
        messageHTML = `
            <div class="message ai-message">
                <div class="message-content" style="color: #EF4444;">${escapeHtml(text)}</div>
            </div>
        `;
    }
    
    chatMessages.innerHTML += messageHTML;
    chatMessages.scrollTop = chatMessages.scrollHeight;
}
```

**Update `askQuestion()` to pass source docs:**
```javascript
async function askQuestion() {
    const question = questionInput.value.trim();
    if (!question) return;
    if (isWaiting) return;
    
    addMessageToChat(question, 'user');
    questionInput.value = '';
    
    isWaiting = true;
    sendBtn.disabled = true;
    questionInput.disabled = true;
    
    try {
        const response = await fetch('/api/answer', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({question})
        });
        
        const data = await response.json();
        
        if (response.ok) {
            addMessageToChat(
                data.answer,
                'ai',
                data.sources_count,
                data.source_documents  // NEW
            );
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        addMessageToChat(`❌ Error: ${error.message}`, 'error');
    } finally {
        isWaiting = false;
        sendBtn.disabled = false;
        questionInput.disabled = false;
        questionInput.focus();
    }
}
```

---

## 📝 Step 7: Add CSS styling

Add to `static/css/style.css`:
```css
.documents-list {
    background: white;
    padding: 1rem;
    border-radius: var(--radius);
    margin-top: 1rem;
    border-left: 4px solid var(--secondary);
}

.documents-list h3 {
    margin-bottom: 0.75rem;
    color: var(--primary);
}

.documents-list ul {
    list-style: none;
    margin-bottom: 1rem;
}

.documents-list li {
    padding: 0.5rem 0;
    color: var(--text);
}
```

---

## ✅ Testing Phase 2

1. **Upload 3 documents:**
   - example_docs/sample.txt
   - Create test2.txt and test3.txt with different content
   - Click Upload (upload all at once)

2. **See documents listed:**
   - All 3 filenames should show below upload section

3. **Ask questions:**
   - "What's in the first document?"
   - "Compare revenue figures"
   - Check which documents appear in sources

4. **Verify:**
   - [ ] Multiple files upload together
   - [ ] All documents search simultaneously
   - [ ] Sources show which document answered
   - [ ] Can ask about different documents

---

## 🎯 What Changed

| What | Before | After |
|------|--------|-------|
| Upload | Single file | Multiple files |
| Search | One doc | All docs at once |
| Sources | Generic chunks | Document names |
| UI | Hide upload | Show doc list |

---

## ⏱️ Time: 30-45 minutes

---

## 🚀 Next: Phase 5 (Deployment)

After testing Phase 2:
1. Push to GitHub
2. Deploy to Render (live URL)
3. Share link

Done. You're shipped. 💪

