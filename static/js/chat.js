/**
 * DocumentAI Frontend Logic
 * Handles UI interactions and API calls
 */

// ============================================================
// STATE
// ============================================================

let isDocumentLoaded = false;
let isWaiting = false;

// ============================================================
// DOM ELEMENTS
// ============================================================

const fileInput = document.getElementById('fileInput');
const uploadBtn = document.getElementById('uploadBtn');
const sendBtn = document.getElementById('sendBtn');
const questionInput = document.getElementById('questionInput');
const chatMessages = document.getElementById('chatMessages');
const uploadStatus = document.getElementById('uploadStatus');
const uploadBox = document.getElementById('uploadBox');
const documentInfo = document.getElementById('documentInfo');
const inputArea = document.getElementById('inputArea');
const docName = document.getElementById('docName');

// ============================================================
// FILE UPLOAD
// ============================================================

function handleFileSelect() {
    const file = fileInput.files[0];
    
    // Enable/disable upload button based on file selection
    if (uploadBtn) {
        uploadBtn.disabled = !file;
    }
    
    if (file) {
        console.log(`📁 File selected: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`);
    }
}

async function uploadFile() {
    const file = fileInput.files[0];
    if (!file) return;
    
    // Disable upload button
    uploadBtn.disabled = true;
    uploadStatus.textContent = '⏳ Processing...';
    uploadStatus.className = 'status-message loading';
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
        console.log('📤 Uploading file...');
        
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (response.ok) {
            console.log('✅ Upload successful');
            
            uploadStatus.textContent = `✅ ${data.message}`;
            uploadStatus.className = 'status-message success';
            
            isDocumentLoaded = true;
            
            // Update UI
            if (fileInput) fileInput.disabled = true;
            if (uploadBox) uploadBox.style.display = 'none';
            if (documentInfo) documentInfo.style.display = 'block';
            if (docName) docName.textContent = data.document_name;
            if (inputArea) inputArea.style.display = 'flex';
            
            // Clear chat and show ready message
            chatMessages.innerHTML = `
                <div style="text-align: center; color: #999; padding: 2rem;">
                    <p>✅ Document loaded! Start asking questions below.</p>
                </div>
            `;
            
            // Enable question input
            if (questionInput) {
                questionInput.disabled = false;
                questionInput.focus();
            }
            if (sendBtn) {
                sendBtn.disabled = false;
            }
            
        } else {
            throw new Error(data.message || 'Upload failed');
        }
        
    } catch (error) {
        console.error('❌ Upload error:', error);
        uploadStatus.textContent = `❌ Error: ${error.message}`;
        uploadStatus.className = 'status-message error';
        uploadBtn.disabled = false;
    }
}

// ============================================================
// CHAT INTERFACE
// ============================================================

async function askQuestion() {
    const question = questionInput.value.trim();
    
    if (!question) return;
    if (isWaiting) return;
    
    // Add user message to chat
    addMessageToChat(question, 'user');
    questionInput.value = '';
    
    // Show loading state
    isWaiting = true;
    sendBtn.disabled = true;
    questionInput.disabled = true;
    
    try {
        console.log(`❓ Question: ${question}`);
        
        const response = await fetch('/api/answer', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ question })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            console.log('✅ Answer received');
            
            // Add AI message to chat
            addMessageToChat(
                data.answer,
                'ai',
                data.sources_count
            );
            
        } else {
            throw new Error(data.message || 'Failed to get answer');
        }
        
    } catch (error) {
        console.error('❌ Error:', error);
        addMessageToChat(
            `❌ Error: ${error.message}`,
            'error'
        );
        
    } finally {
        // Re-enable input
        isWaiting = false;
        sendBtn.disabled = false;
        questionInput.disabled = false;
        questionInput.focus();
    }
}

/**
 * Add message to chat display
 */
function addMessageToChat(text, type = 'ai', sources = 0) {
    const now = new Date();
    const time = now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    
    let messageHTML;
    
    if (type === 'user') {
        messageHTML = `
            <div class="message user-message">
                <div class="message-content">${escapeHtml(text)}</div>
                <div class="message-time">${time}</div>
            </div>
        `;
    } else if (type === 'ai') {
        messageHTML = `
            <div class="message ai-message">
                <div class="message-content">${escapeHtml(text)}</div>
                <div class="message-sources">Sources: ${sources} chunk(s)</div>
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
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * Reset and load new document
 */
async function resetDocument() {
    if (!confirm('Clear current document and start over?')) return;
    
    try {
        const response = await fetch('/api/reset', {
            method: 'POST'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Reload page
            location.reload();
        }
        
    } catch (error) {
        console.error('❌ Error:', error);
        alert('Error resetting document');
    }
}

// ============================================================
// INITIALIZATION
// ============================================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('📄 DocumentAI Web UI loaded');
    
    // File upload events
    if (fileInput) {
        fileInput.addEventListener('change', handleFileSelect);
    }
    
    // Drag and drop
    if (uploadBox) {
        uploadBox.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadBox.classList.add('dragover');
        });
        
        uploadBox.addEventListener('dragleave', () => {
            uploadBox.classList.remove('dragover');
        });
        
        uploadBox.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadBox.classList.remove('dragover');
            
            const files = e.dataTransfer.files;
            if (files.length) {
                fileInput.files = files;
                handleFileSelect();
            }
        });
    }
    
    // Chat input events
    if (questionInput) {
        questionInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !isWaiting) {
                askQuestion();
            }
        });
    }
    
    // Check initial status
    checkStatus();
});

/**
 * Check if document is already loaded (for page refresh)
 */
async function checkStatus() {
    try {
        const response = await fetch('/api/status');
        const data = await response.json();
        
        if (data.has_document) {
            console.log('✅ Document already loaded');
            isDocumentLoaded = true;
            
            // Hide upload, show chat
            if (uploadBox) uploadBox.style.display = 'none';
            if (documentInfo) {
                documentInfo.style.display = 'block';
                if (docName) docName.textContent = data.document_name;
            }
            if (inputArea) inputArea.style.display = 'flex';
            
            // Enable chat
            if (questionInput) {
                questionInput.disabled = false;
            }
            if (sendBtn) {
                sendBtn.disabled = false;
            }
        }
        
    } catch (error) {
        console.warn('⚠️ Could not check status:', error);
    }
}

console.log('%cDocumentAI v1.0', 'color: #5B5FDE; font-size: 14px; font-weight: bold;');