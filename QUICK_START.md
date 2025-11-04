# AgriGenius Quick Start Guide

## 🚀 Get Started in 5 Minutes

This guide will help you get AgriGenius up and running quickly.

---

## Prerequisites

- **Python**: 3.8 or higher
- **Internet Connection**: Required for GPU-accelerated AI
- **Web Browser**: Chrome, Firefox, Safari, or Edge

---

## Step 1: Navigate to Project Directory

```bash
cd c:\Users\Shafi\OneDrive\Documents\AgriGenius-main\AgriGenius-main
```

---

## Step 2: Activate Virtual Environment

### Windows (PowerShell):
```powershell
.venv\Scripts\activate
```

### Windows (Command Prompt):
```cmd
.venv\Scripts\activate.bat
```

### Linux/Mac:
```bash
source .venv/bin/activate
```

You should see `(.venv)` appear in your terminal prompt.

---

## Step 3: Install Dependencies (First Time Only)

```bash
pip install -r requirements.txt
```

**Note**: This may take a few minutes. Common packages include:
- Flask
- SQLAlchemy
- Requests
- Sentence-Transformers
- And more...

---

## Step 4: Verify Configuration

Check that your `.env` file exists and has the OpenRouter API key:

```bash
# View the .env file
cat .env  # Linux/Mac
type .env  # Windows
```

You should see:
```env
OPENROUTER_API_KEY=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
OPENROUTER_MODEL=openai/gpt-oss-20b:free
```

**✅ API Key is already configured!**

---

## Step 5: Initialize Database (First Time Only)

```bash
python
```

Then in the Python shell:
```python
from app import app, db
with app.app_context():
    db.create_all()
exit()
```

**Note**: If the database already exists, this step is safe to skip.

---

## Step 6: Start the Application

```bash
python app.py
```

You should see output like:
```
 * Serving Flask app 'app'
 * Debug mode: on
WARNING: This is a development server. Do not use it in a production deployment.
 * Running on http://127.0.0.1:5000
Press CTRL+C to quit
```

---

## Step 7: Open in Browser

Open your web browser and navigate to:

```
http://127.0.0.1:5000
```

or

```
http://localhost:5000
```

You should see the AgriGenius landing page! 🎉

---

## 🎯 Quick Navigation

Once the application is running, here are the key pages:

| Page | URL | Description |
|------|-----|-------------|
| **Landing** | `http://127.0.0.1:5000/` | Modern landing page with GPU badge |
| **Home** | `http://127.0.0.1:5000/home` | Main dashboard with features |
| **Chat** | `http://127.0.0.1:5000/chat` | AI assistant (main feature) |
| **Marketplace** | `http://127.0.0.1:5000/marketplace` | Agricultural products |
| **Articles** | `http://127.0.0.1:5000/articles` | Community knowledge |
| **Login** | `http://127.0.0.1:5000/login` | User authentication |
| **Signup** | `http://127.0.0.1:5000/signup` | Create account |

---

## 🤖 Testing the AI Chat

### Quick Test Questions

1. **Simple Question** (Fast response):
   ```
   What is composting?
   ```

2. **Medium Question**:
   ```
   How do I improve soil pH for tomatoes?
   ```

3. **Complex Question** (Comprehensive response):
   ```
   How can I implement a sustainable irrigation system for a 5-acre organic vegetable farm in a semi-arid climate with limited water resources?
   ```

### What to Expect

- **Response Time**: 3-15 seconds depending on complexity
- **Source Citations**: Look for [1], [2], [3] references
- **Comprehensive Answers**: Detailed, practical advice
- **Agricultural Focus**: Specialized farming knowledge

---

## 🔧 Troubleshooting

### Issue: "Module not found" error

**Solution**:
```bash
# Make sure virtual environment is activated
.venv\Scripts\activate

# Reinstall dependencies
pip install -r requirements.txt
```

---

### Issue: "Port 5000 already in use"

**Solution**:
```bash
# Find and kill the process using port 5000
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac:
lsof -ti:5000 | xargs kill -9
```

Or change the port in `app.py`:
```python
if __name__ == '__main__':
    app.run(debug=True, port=5001)  # Changed to 5001
```

---

### Issue: Chat not responding

**Solutions**:
1. **Check API Key**: Verify `.env` has correct `OPENROUTER_API_KEY`
2. **Check Internet**: Ensure you're connected to the internet
3. **Check Logs**: Look at terminal output for error messages
4. **Restart App**: Press `CTRL+C` and run `python app.py` again

---

### Issue: Database errors

**Solution**:
```bash
# Delete and recreate database
rm agrigenius.db  # Linux/Mac
del agrigenius.db  # Windows

# Then reinitialize
python
>>> from app import app, db
>>> with app.app_context():
...     db.create_all()
>>> exit()
```

---

### Issue: Static files not loading (CSS/JS)

**Solution**:
1. **Clear browser cache**: `CTRL+SHIFT+R` (hard refresh)
2. **Check file paths**: Ensure `static/` folder exists
3. **Check permissions**: Ensure files are readable

---

## 📊 Monitoring the Application

### View Server Logs

The terminal where you ran `python app.py` shows real-time logs:

```
INFO:werkzeug:127.0.0.1 - - [04/Nov/2025 10:30:15] "GET /chat HTTP/1.1" 200 -
INFO:app:Using OpenRouter API with GPU acceleration...
INFO:app:Retrieving RAG context with top_k=5
INFO:app:Retrieved 5 relevant document contexts
```

**Key things to watch for**:
- ✅ `Using OpenRouter API with GPU acceleration` - Confirms GPU mode
- ✅ `Retrieved X relevant document contexts` - RAG is working
- ❌ `Error` messages - Indicates problems

---

### Check Database

```bash
# Install SQLite browser (optional)
# Or use Python:
python
>>> from app import app, db, User, Conversation
>>> with app.app_context():
...     print(f"Users: {User.query.count()}")
...     print(f"Conversations: {Conversation.query.count()}")
>>> exit()
```

---

## 🎓 Creating a Test Account

1. Navigate to: `http://127.0.0.1:5000/signup`
2. Fill in the form:
   - **Username**: testuser
   - **Email**: test@example.com
   - **Password**: Test123!
3. Click "Sign Up"
4. You'll be redirected to login
5. Login with your credentials

---

## 📁 Project Structure

```
AgriGenius-main/
├── app.py                 # Main Flask application
├── config.py              # Configuration settings
├── .env                   # Environment variables (API keys)
├── requirements.txt       # Python dependencies
├── agrigenius.db         # SQLite database (created on first run)
├── templates/            # HTML templates
│   ├── index.html        # Landing page
│   ├── home.html         # Main dashboard
│   ├── chat.html         # AI chat interface
│   ├── marketplace.html  # Product marketplace
│   └── ...
├── static/               # Static files
│   ├── css/             # Stylesheets
│   ├── js/              # JavaScript
│   ├── images/          # Images
│   └── uploads/         # User uploads
└── rag_integration.py   # RAG system integration
```

---

## 🔐 Security Notes

### For Development
- ✅ Debug mode is ON (good for development)
- ✅ Detailed error messages shown
- ✅ Auto-reload on code changes

### For Production (Science Fair Demo)
Consider these changes in `app.py`:

```python
if __name__ == '__main__':
    app.run(debug=False, host='0.0.0.0', port=5000)
```

**Why?**
- `debug=False`: Hides sensitive error details
- `host='0.0.0.0'`: Allows access from other devices on network
- Useful if you want to demo from a tablet/phone

---

## 📱 Accessing from Mobile Device

### On Same Network

1. Find your computer's IP address:
   ```bash
   # Windows:
   ipconfig
   # Look for "IPv4 Address"
   
   # Linux/Mac:
   ifconfig
   # Look for "inet" under your network interface
   ```

2. Start app with host binding:
   ```python
   # In app.py, change:
   app.run(debug=True, host='0.0.0.0', port=5000)
   ```

3. On mobile device, navigate to:
   ```
   http://YOUR_IP_ADDRESS:5000
   ```
   Example: `http://192.168.1.100:5000`

---

## 🛑 Stopping the Application

Press `CTRL+C` in the terminal where the app is running.

You should see:
```
^C
 * Detected change, reloading...
```

---

## 🔄 Restarting the Application

```bash
# If virtual environment is still activated:
python app.py

# If you closed the terminal:
cd c:\Users\Shafi\OneDrive\Documents\AgriGenius-main\AgriGenius-main
.venv\Scripts\activate
python app.py
```

---

## 📚 Additional Resources

- **Full Documentation**: See `UI_UX_IMPROVEMENTS.md`
- **Testing Guide**: See `TESTING_GUIDE.md`
- **Science Fair Guide**: See `SCIENCE_FAIR_PRESENTATION.md`
- **Code**: Review `app.py` for implementation details

---

## ✅ Quick Start Checklist

- [ ] Virtual environment activated
- [ ] Dependencies installed
- [ ] `.env` file configured
- [ ] Database initialized
- [ ] Application running
- [ ] Browser opened to `http://127.0.0.1:5000`
- [ ] Landing page loads successfully
- [ ] Chat interface tested
- [ ] AI responds to questions

---

## 🎉 You're Ready!

If you've completed all the steps above, you're ready to:
- ✅ Demo the application
- ✅ Test all features
- ✅ Present at science fair
- ✅ Impress the judges!

---

## 💡 Pro Tips

1. **Keep Terminal Visible**: During demos, show the logs to demonstrate GPU acceleration
2. **Prepare Questions**: Have 2-3 test questions ready to show different complexity levels
3. **Test Before Demo**: Always test 5 minutes before presenting
4. **Have Backup**: Take screenshots in case of internet issues
5. **Know Your Code**: Be ready to explain how the RAG system works

---

## 🆘 Need Help?

If you encounter issues:

1. **Check Logs**: Terminal output usually shows the problem
2. **Restart**: Many issues are solved by restarting the app
3. **Check Internet**: GPU acceleration requires internet connection
4. **Verify API Key**: Ensure `.env` has valid OpenRouter API key
5. **Review Docs**: Check `TESTING_GUIDE.md` for specific issues

---

**Last Updated**: 2025-11-04
**Version**: 1.0.0
**Status**: Ready to Run

**Good luck with your science fair! 🌱🚀**

