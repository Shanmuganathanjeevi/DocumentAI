"""
DocumentAI Web Application
Flask backend for DocumentAI RAG system
"""

import os
import json
from datetime import datetime
from flask import Flask, render_template, request, jsonify, session
from werkzeug.utils import secure_filename
import traceback

# Import your existing modules
from document_processor import DocumentProcessor
from qa_engine import QAEngine

# ============================================================
# CONFIGURATION
# ============================================================

app = Flask(__name__)
app.secret_key = 'documentai-secret-key-change-in-prod'  # For sessions
app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024  # 50MB max upload
app.config['UPLOAD_FOLDER'] = 'uploads'

# Create uploads folder if it doesn't exist
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# Allowed file extensions
ALLOWED_EXTENSIONS = {'txt', 'md', 'pdf'}

# In-memory storage for demo (in production, use database)
# Each session gets its own processor
sessions_data = {}

# ============================================================
# HELPER FUNCTIONS
# ============================================================

def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def get_session_id():
    """Get or create session ID"""
    if 'session_id' not in session:
        session['session_id'] = os.urandom(16).hex()
    return session['session_id']

def get_session_data(session_id):
    """Get session data (processor, history, etc)"""
    if session_id not in sessions_data:
        sessions_data[session_id] = {
            'processor': None,
            'qa_engine': None,
            'current_document': None,
            'history': []
        }
    return sessions_data[session_id]

# ============================================================
# ROUTES: Pages
# ============================================================

@app.route('/')
def index():
    """Main chat interface"""
    session_id = get_session_id()
    session_data = get_session_data(session_id)
    
    context = {
        'has_document': session_data['processor'] is not None,
        'document_name': session_data['current_document'],
        'history': session_data['history']
    }
    
    return render_template('index.html', **context)

# ============================================================
# ROUTES: API
# ============================================================

@app.route('/api/upload', methods=['POST'])
def upload_file():
    """
    Handle document upload and processing.
    
    What happens:
    1. User selects file in browser
    2. We receive it here
    3. We process it (chunk + embed)
    4. We store the processor for this user's session
    5. We return success
    """
    try:
        # Check if file was provided
        if 'file' not in request.files:
            return jsonify({
                'status': 'error',
                'message': 'No file provided'
            }), 400
        
        file = request.files['file']
        
        # Check if file was selected
        if file.filename == '':
            return jsonify({
                'status': 'error',
                'message': 'No file selected'
            }), 400
        
        # Check if file type is allowed
        if not allowed_file(file.filename):
            return jsonify({
                'status': 'error',
                'message': f'File type not allowed. Allowed: {", ".join(ALLOWED_EXTENSIONS)}'
            }), 400
        
        # Save file securely
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        print(f"✓ File saved: {filepath}")
        
        # Process document
        print("Processing document...")
        processor = DocumentProcessor()
        processor.process_and_store(filepath)
        
        print("✓ Document processed")
        
        # Store processor in session
        session_id = get_session_id()
        session_data = get_session_data(session_id)
        session_data['processor'] = processor
        session_data['qa_engine'] = QAEngine(processor)
        session_data['current_document'] = filename
        session_data['history'] = []  # Reset history
        
        return jsonify({
            'status': 'success',
            'message': f'Successfully loaded: {filename}',
            'document_name': filename
        })
    
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        print(traceback.format_exc())
        
        return jsonify({
            'status': 'error',
            'message': f'Error processing file: {str(e)}'
        }), 500


@app.route('/api/answer', methods=['POST'])
def answer_question():
    """
    Answer a question about the loaded document.
    
    What happens:
    1. User types question in browser
    2. We receive it here
    3. We retrieve relevant chunks
    4. We send to Groq
    5. We return answer + sources
    """
    try:
        # Get session data
        session_id = get_session_id()
        session_data = get_session_data(session_id)
        
        # Check if document is loaded
        if session_data['processor'] is None:
            return jsonify({
                'status': 'error',
                'message': 'Please upload a document first'
            }), 400
        
        # Get question from request
        data = request.json
        question = data.get('question', '').strip()
        
        # Validate question
        if not question:
            return jsonify({
                'status': 'error',
                'message': 'Please enter a question'
            }), 400
        
        # Answer the question
        print(f"\n❓ Question: {question}")
        
        qa_engine = session_data['qa_engine']
        result = qa_engine.answer_with_context(question)
        
        print(f"✓ Answer generated")
        
        # Add to history
        exchange = {
            'timestamp': datetime.now().isoformat(),
            'question': question,
            'answer': result['answer'],
            'sources_count': len(result['sources'])
        }
        session_data['history'].append(exchange)
        
        return jsonify({
            'status': 'success',
            'question': question,
            'answer': result['answer'],
            'sources': result['sources'],
            'sources_count': len(result['sources'])
        })
    
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        print(traceback.format_exc())
        
        return jsonify({
            'status': 'error',
            'message': f'Error answering question: {str(e)}'
        }), 500


@app.route('/api/history', methods=['GET'])
def get_history():
    """Get conversation history for this session"""
    try:
        session_id = get_session_id()
        session_data = get_session_data(session_id)
        
        return jsonify({
            'status': 'success',
            'history': session_data['history']
        })
    
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500


@app.route('/api/reset', methods=['POST'])
def reset_session():
    """Clear current document and history"""
    try:
        session_id = get_session_id()
        session_data = get_session_data(session_id)
        
        session_data['processor'] = None
        session_data['qa_engine'] = None
        session_data['current_document'] = None
        session_data['history'] = []
        
        return jsonify({
            'status': 'success',
            'message': 'Session cleared. Upload a new document to continue.'
        })
    
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500


@app.route('/api/status', methods=['GET'])
def get_status():
    """Get current session status"""
    try:
        session_id = get_session_id()
        session_data = get_session_data(session_id)
        
        return jsonify({
            'status': 'success',
            'has_document': session_data['processor'] is not None,
            'document_name': session_data['current_document'],
            'history_length': len(session_data['history'])
        })
    
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500


# ============================================================
# ERROR HANDLERS
# ============================================================

@app.errorhandler(413)
def request_entity_too_large(error):
    """Handle file too large"""
    return jsonify({
        'status': 'error',
        'message': 'File too large. Maximum size: 50MB'
    }), 413


@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({
        'status': 'error',
        'message': 'Endpoint not found'
    }), 404


@app.errorhandler(500)
def server_error(error):
    """Handle 500 errors"""
    return jsonify({
        'status': 'error',
        'message': 'Internal server error'
    }), 500


# ============================================================
# MAIN
# ============================================================

if __name__ == '__main__':
    print("""
    ╔══════════════════════════════════════╗
    ║     DocumentAI Web Application       ║
    ║                                      ║
    ║  http://localhost:5000               ║
    ║                                      ║
    ║  Press Ctrl+C to stop                ║
    ╚══════════════════════════════════════╝
    """)
    
    app.run(debug=True, port=5000)