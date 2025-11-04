# AgriGenius Testing Guide

## 🧪 Comprehensive Testing Instructions

This guide will help you test all the improvements made to the AgriGenius platform, including the GPU-accelerated RAG system and UI/UX enhancements.

## Prerequisites

### 1. Environment Setup
```bash
# Ensure you're in the project directory
cd AgriGenius-main

# Activate virtual environment
.venv\Scripts\activate  # Windows
source .venv/bin/activate  # Linux/Mac

# Install dependencies (if not already installed)
pip install -r requirements.txt
```

### 2. Configuration Check
Verify your `.env` file has the OpenRouter API key:
```env
OPENROUTER_API_KEY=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
OPENROUTER_MODEL=openai/gpt-oss-20b:free
```

### 3. Start the Application
```bash
python app.py
```

The application should start on `http://127.0.0.1:5000`

---

## 🎨 UI/UX Testing

### Test 1: Landing Page (index.html)
**URL**: `http://127.0.0.1:5000/`

**What to Test:**
1. ✅ Full-screen hero section with gradient background
2. ✅ Floating seedling icon animation
3. ✅ Three feature badges (AI-Powered, GPU Accelerated, Real-time Monitoring)
4. ✅ "Get Started" button hover effect
5. ✅ "Chat with AI Assistant" link
6. ✅ Responsive design on mobile (resize browser)

**Expected Results:**
- Smooth animations
- Professional agricultural green theme
- All buttons clickable and functional
- Mobile-friendly layout

---

### Test 2: Home Page (home.html)
**URL**: `http://127.0.0.1:5000/home`

**What to Test:**
1. ✅ Hero section with parallax effects
2. ✅ Real-time sensor data display
3. ✅ Weather widget
4. ✅ Feature cards with icons
5. ✅ Statistics section
6. ✅ Testimonials
7. ✅ Call-to-action buttons
8. ✅ Scroll animations (AOS library)

**Expected Results:**
- All sections load properly
- Sensor data displays (or shows placeholder)
- Smooth scroll animations
- Professional appearance

---

### Test 3: Chat Interface (chat.html)
**URL**: `http://127.0.0.1:5000/chat`

**What to Test:**
1. ✅ Chat interface loads
2. ✅ AI mode selector visible
3. ✅ Conversation history sidebar
4. ✅ Message input field
5. ✅ Send button
6. ✅ File upload button
7. ✅ Theme toggle
8. ✅ Mobile responsive sidebar

**Expected Results:**
- Clean, modern interface
- All buttons functional
- Sidebar toggles on mobile
- Theme switcher works

---

### Test 4: Marketplace (marketplace.html)
**URL**: `http://127.0.0.1:5000/marketplace`

**What to Test:**
1. ✅ Marketplace hero section
2. ✅ Product filtering
3. ✅ Product cards display
4. ✅ Category navigation
5. ✅ Search functionality
6. ✅ Add product button (if logged in)

**Expected Results:**
- Professional marketplace layout
- Filters work correctly
- Products display in grid
- Search is functional

---

### Test 5: Login/Signup Pages
**URLs**: 
- `http://127.0.0.1:5000/login`
- `http://127.0.0.1:5000/signup`

**What to Test:**
1. ✅ Card-based design
2. ✅ Gradient header
3. ✅ Floating labels
4. ✅ Password toggle (eye icon)
5. ✅ Form validation
6. ✅ Submit buttons

**Expected Results:**
- Modern, professional design
- Form validation works
- Password visibility toggle
- Successful login/signup

---

## 🤖 RAG System Testing

### Test 6: Simple Question Handling
**URL**: `http://127.0.0.1:5000/chat`

**Test Cases:**

#### Simple Question 1: "What is tomato?"
**Expected Behavior:**
- Fast response (< 5 seconds)
- Temperature: 0.5 (focused answer)
- Max tokens: 1000
- Top-k: 5 documents
- Concise, accurate answer

**How to Verify:**
1. Open chat interface
2. Type: "What is tomato?"
3. Send message
4. Check response time
5. Verify answer quality

#### Simple Question 2: "What is pH?"
**Expected Behavior:**
- Quick, focused response
- Scientific definition
- Agricultural context

---

### Test 7: Complex Question Handling
**URL**: `http://127.0.0.1:5000/chat`

**Test Cases:**

#### Complex Question 1: "How do I optimize irrigation for tomatoes in clay soil with high pH during summer drought conditions?"
**Expected Behavior:**
- Longer response time (< 15 seconds)
- Temperature: 0.7 (creative problem-solving)
- Max tokens: 1500
- Top-k: 8 documents
- Comprehensive answer with multiple strategies
- Source citations [1], [2], etc.

**How to Verify:**
1. Open chat interface
2. Type the complex question
3. Send message
4. Wait for response
5. Check for:
   - Multiple recommendations
   - Source citations
   - Detailed explanations
   - Practical advice

#### Complex Question 2: "What are the best practices for organic pest control in a greenhouse environment with high humidity and limited ventilation?"
**Expected Behavior:**
- Detailed, multi-faceted answer
- References to retrieved documents
- Practical solutions
- Safety considerations

---

### Test 8: RAG Context Retrieval
**URL**: `http://127.0.0.1:5000/chat`

**Test Cases:**

#### Test with Agricultural Document
**Prerequisites:**
1. Upload a PDF document about farming (if not already uploaded)
2. Wait for processing

**Test Question:** "Based on the uploaded documents, what are the best practices for soil preparation?"

**Expected Behavior:**
- AI retrieves relevant sections from uploaded PDFs
- Response includes citations like [Document 1], [Document 2]
- Answer is based on actual document content
- Accurate information extraction

**How to Verify:**
1. Check server logs for RAG retrieval messages:
   ```
   Retrieving RAG context with top_k=5
   Retrieved 5 relevant document contexts
   ```
2. Verify response includes document references
3. Compare answer with actual document content

---

### Test 9: GPU Acceleration Verification
**URL**: Check server logs

**How to Test:**
1. Send any message in chat
2. Check terminal/console output
3. Look for log messages:
   ```
   Using OpenRouter API with GPU acceleration...
   OpenRouter Model: openai/gpt-oss-20b:free
   API Key present: True
   ```

**Expected Results:**
- Logs confirm GPU acceleration
- OpenRouter API is being used
- No fallback to local responses (unless API fails)

---

### Test 10: Adaptive Parameter Testing
**URL**: `http://127.0.0.1:5000/chat`

**Test Cases:**

| Question Type | Example | Expected top_k | Expected temp | Expected tokens |
|--------------|---------|----------------|---------------|-----------------|
| Very Simple | "Hi" | 5 | 0.5 | 1000 |
| Simple | "What is nitrogen?" | 5 | 0.5 | 1000 |
| Medium | "How to grow tomatoes?" | 5 | 0.7 | 1000 |
| Complex | "Explain the nitrogen cycle in agricultural soil and its impact on crop yield" | 8 | 0.7 | 1500 |

**How to Verify:**
Check server logs for each question to see the adaptive parameters being applied.

---

## 🔍 Error Handling Testing

### Test 11: API Failure Handling
**How to Test:**
1. Temporarily set invalid API key in `.env`:
   ```env
   OPENROUTER_API_KEY=invalid-key
   ```
2. Restart application
3. Send a chat message
4. Check for graceful fallback

**Expected Behavior:**
- Error logged: "OpenRouter API not configured, using local fallback"
- Application doesn't crash
- User receives a response (even if generic)

**Cleanup:**
Restore correct API key after testing.

---

### Test 12: Network Timeout Testing
**How to Test:**
1. Disconnect internet
2. Send a chat message
3. Observe behavior

**Expected Behavior:**
- Timeout after 45 seconds
- Error message displayed
- Application remains functional

---

## 📊 Performance Testing

### Test 13: Response Time Benchmarks
**URL**: `http://127.0.0.1:5000/chat`

**Benchmark Tests:**

| Question Type | Target Time | Acceptable Range |
|--------------|-------------|------------------|
| Simple (< 10 words) | 3-5 seconds | 2-8 seconds |
| Medium (10-20 words) | 5-10 seconds | 4-15 seconds |
| Complex (> 20 words) | 10-15 seconds | 8-30 seconds |

**How to Test:**
1. Use browser DevTools Network tab
2. Send questions of varying complexity
3. Measure time from send to response
4. Record results

---

### Test 14: Concurrent User Testing
**How to Test:**
1. Open multiple browser tabs
2. Login with different accounts (or same account)
3. Send messages simultaneously
4. Verify all responses are correct

**Expected Behavior:**
- No cross-contamination of conversations
- All users receive appropriate responses
- No server crashes

---

## 🎓 Science Fair Demonstration

### Recommended Demo Flow

#### 1. Introduction (2 minutes)
- Show landing page (index.html)
- Explain GPU-accelerated RAG technology
- Highlight agricultural focus

#### 2. Feature Tour (3 minutes)
- Navigate to home page
- Show real-time sensor data
- Demonstrate marketplace
- Show community features

#### 3. AI Chat Demo (5 minutes)
**Simple Question Demo:**
- Ask: "What is composting?"
- Show fast response
- Explain focused answer

**Complex Question Demo:**
- Ask: "How can I implement a sustainable irrigation system for a 5-acre organic vegetable farm in a semi-arid climate with limited water resources?"
- Show comprehensive response
- Point out source citations
- Explain adaptive parameters

#### 4. Technical Deep Dive (3 minutes)
- Show server logs
- Explain GPU acceleration
- Demonstrate RAG retrieval
- Show adaptive top-k selection

#### 5. Q&A (2 minutes)
- Answer questions
- Show additional features
- Discuss future enhancements

---

## ✅ Testing Checklist

### UI/UX Tests
- [ ] Landing page loads and animates
- [ ] Home page displays all sections
- [ ] Chat interface is functional
- [ ] Marketplace displays products
- [ ] Login/signup forms work
- [ ] Mobile responsive design works
- [ ] Theme toggle works
- [ ] All navigation links work

### RAG System Tests
- [ ] Simple questions get fast responses
- [ ] Complex questions get detailed answers
- [ ] Source citations appear in responses
- [ ] GPU acceleration is active
- [ ] Adaptive parameters work correctly
- [ ] RAG context retrieval works
- [ ] Error handling is graceful
- [ ] Performance meets benchmarks

### Integration Tests
- [ ] User authentication works
- [ ] Conversation history saves
- [ ] File uploads work
- [ ] Sensor data displays
- [ ] Database operations work
- [ ] API calls succeed

---

## 🐛 Troubleshooting

### Issue: Chat not responding
**Solution:**
1. Check OpenRouter API key in `.env`
2. Verify internet connection
3. Check server logs for errors
4. Restart application

### Issue: Slow responses
**Solution:**
1. Check internet speed
2. Verify GPU acceleration is active
3. Check OpenRouter API status
4. Consider using faster model

### Issue: UI not loading properly
**Solution:**
1. Clear browser cache
2. Check browser console for errors
3. Verify static files are loading
4. Check CSS/JS file paths

---

## 📝 Test Results Template

```
Test Date: ___________
Tester: ___________

UI/UX Tests:
- Landing Page: PASS / FAIL
- Home Page: PASS / FAIL
- Chat Interface: PASS / FAIL
- Marketplace: PASS / FAIL
- Login/Signup: PASS / FAIL

RAG System Tests:
- Simple Questions: PASS / FAIL
- Complex Questions: PASS / FAIL
- Source Citations: PASS / FAIL
- GPU Acceleration: PASS / FAIL
- Adaptive Parameters: PASS / FAIL

Performance:
- Simple Q Response Time: _____ seconds
- Complex Q Response Time: _____ seconds
- Overall Rating: _____ / 10

Notes:
_________________________________
_________________________________
```

---

**Last Updated**: 2025-11-04
**Version**: 1.0.0
**Status**: Ready for Testing

