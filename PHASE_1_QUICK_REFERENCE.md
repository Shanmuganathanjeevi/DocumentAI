# Phase 1: Quick Reference Card

## ⚡ TL;DR - What to Create

### New Files to Create (7 files)

```
1. app.py              ← Flask app (complete code provided)
2. templates/base.html ← HTML template base
3. templates/index.html ← Main chat interface  
4. static/css/style.css ← All styling
5. static/js/chat.js   ← Frontend logic
```

### New Folders
```
6. templates/          ← HTML templates
7. static/             ← CSS, JS, static files
8. static/css/         ← CSS folder
9. static/js/          ← JavaScript folder
10. uploads/           ← Temp files (auto-created)
```

### Files to Modify (1 file)
```
requirements.txt       ← Add: Flask==3.0.0, Werkzeug==3.0.0
```

### Files to Keep (unchanged)
```
main.py
document_processor.py
qa_engine.py
.env
.gitignore
README.md
```

---

## 📋 Implementation Steps (Simple Version)

### Step 1: Update Requirements
```bash
# Add to requirements.txt:
Flask==3.0.0
Werkzeug==3.0.0

# Install
pip install -r requirements.txt
```

### Step 2: Create Folders
```bash
mkdir templates
mkdir static
mkdir static/css
mkdir static/js
mkdir uploads
```

### Step 3: Create app.py
Copy full code from PHASE_1_COMPLETE_GUIDE.md

### Step 4: Create Templates
- base.html
- index.html

### Step 5: Create CSS
- static/css/style.css

### Step 6: Create JavaScript
- static/js/chat.js

### Step 7: Run It
```bash
python app.py
# Visit: http://localhost:5000
```

---

## 🔍 File-by-File Checklist

### ✅ app.py
- [ ] Copy full code from guide
- [ ] Save to project root
- [ ] No modifications needed

### ✅ templates/base.html
- [ ] Create file in templates/ folder
- [ ] Copy from guide
- [ ] Check indentation

### ✅ templates/index.html
- [ ] Create file in templates/ folder
- [ ] Copy from guide
- [ ] Make sure {% %} tags are present

### ✅ static/css/style.css
- [ ] Create in static/css/ folder
- [ ] Copy full code
- [ ] All colors defined in :root

### ✅ static/js/chat.js
- [ ] Create in static/js/ folder
- [ ] Copy full code
- [ ] Check function names match HTML

### ✅ requirements.txt
- [ ] Add: Flask==3.0.0
- [ ] Add: Werkzeug==3.0.0
- [ ] Keep existing packages

---

## 🧪 Testing Steps

### 1. Start App
```bash
python app.py
```

Expected output:
```
╔══════════════════════════════════════╗
║     DocumentAI Web Application       ║
║                                      ║
║  http://localhost:5000               ║
║                                      ║
║  Press Ctrl+C to stop                ║
╚══════════════════════════════════════╝
```

### 2. Open Browser
```
http://localhost:5000
```

Should see:
- DocumentAI header
- Upload section
- Chat area (disabled)

### 3. Upload Document
- Click upload box or drag file
- Select: example_docs/sample.txt
- Click Upload button
- Wait for processing

### 4. Ask Questions
- Type: "What was Q3 revenue?"
- Press Enter or click Send
- See answer appear

### 5. Verify Everything
- [ ] File uploads work
- [ ] Questions return answers
- [ ] Chat displays nicely
- [ ] Mobile view works
- [ ] No console errors

---

## 🐛 Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| `ModuleNotFoundError: flask` | `pip install flask werkzeug` |
| `404 Not Found` | Check templates folder exists |
| Port already in use | Change port in `app.run(port=5001)` |
| `GROQ_API_KEY not found` | Set env var before running |
| File upload fails | Check file size < 50MB |
| Slow responses | Normal for first embedding (2-3 sec) |
| CSS not loading | Check static/css/ path in HTML |
| JavaScript not working | Check console for errors (F12) |

---

## 📱 Testing on Phone

### Local Network Access
```bash
# Find your IP
ipconfig getifaddr en0  # Mac
ipconfig  # Windows

# Access from phone
http://YOUR_IP:5000
```

### Make sure it works:
- Upload works
- Chat displays
- Buttons respond
- Text is readable

---

## 💾 GitHub: What to Commit

### Add to Git
```bash
git add app.py templates/ static/
git add requirements.txt
git commit -m "Phase 1: Add Flask web UI"
git push
```

### Don't Commit
- uploads/ folder (temp files)
- .env file (API key)
- __pycache__ (Python cache)

### Check .gitignore includes:
```
.env
uploads/
__pycache__/
*.pyc
```

---

## 🎯 Success Checklist

- [ ] All 5 new files created
- [ ] All 5 new folders exist
- [ ] requirements.txt updated
- [ ] App runs without errors
- [ ] Browser loads http://localhost:5000
- [ ] Can upload document
- [ ] Can ask questions
- [ ] Get answers back
- [ ] Looks good on phone
- [ ] No console errors

If all checked: **Phase 1 is complete!** ✅

---

## ⏱️ Time Breakdown

| Task | Time |
|------|------|
| Create folders | 5 min |
| Create app.py | 2 min (copy-paste) |
| Create templates | 5 min (copy-paste) |
| Create CSS | 2 min (copy-paste) |
| Create JavaScript | 2 min (copy-paste) |
| Test & debug | 15-30 min |
| Polish & optimize | 15 min |
| **Total** | **45-60 min** |

---

## 🚀 After Phase 1

### Immediate
- [ ] Test with 3+ documents
- [ ] Test on phone
- [ ] Screenshot for portfolio
- [ ] Push to GitHub

### This Week
- [ ] Add to GitHub README
- [ ] Update portfolio site
- [ ] Tell people about it

### Next Phase (Phase 2)
- [ ] Multi-document support
- [ ] Chat memory
- [ ] Deployment

---

## 📞 Need Help?

### Check these in order:
1. **Browser console** (F12) - JavaScript errors
2. **Flask terminal** - Python errors
3. **File paths** - Make sure folders exist
4. **Requirements** - Make sure Flask installed
5. **Documentation** - Re-read the full guide

---

## 🎉 You've Got This!

The code is complete. The guide is detailed. Just follow the steps:

1. Create folders ✅
2. Copy-paste code ✅
3. Run app.py ✅
4. Test in browser ✅
5. Push to GitHub ✅

That's literally it. No complex logic. All provided.

**Estimated time: 60 minutes**

Good luck! 🚀

