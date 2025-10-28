# 🌿 PlantCare AI - Quick Start Guide

## Complete Setup Instructions

### 1️⃣ Start the Backend

```bash
# Navigate to backend folder
cd backend

# Install Python dependencies (if not done)
pip install -r requirements.txt

# Create .env file and add your Google API key
echo GOOGLE_API_KEY=your-gemini-api-key-here > .env

# Start the FastAPI server
python main.py
```

Backend will run on: **http://localhost:8000**

### 2️⃣ Start the Frontend

```bash
# Open a new terminal
# Navigate to frontend folder
cd frontend

# Install dependencies (if not done)
npm install

# Start the development server
npm run dev
```

Frontend will run on: **http://localhost:5173**

### 3️⃣ Use the Application

1. **Open your browser** to `http://localhost:5173`

2. **Upload a plant image:**
   - Drag and drop an image
   - Or click to browse and select

3. **Click "Analyze Plant"** button

4. **View Results:**
   - See the disease diagnosis
   - Check confidence level
   - Read detailed diagnosis
   - View treatment recommendations
   - Learn prevention strategies

5. **Analyze Another:** Click "Analyze Another Plant" to start over

## 🎯 API Endpoints

- **Health Check:** `GET http://localhost:8000/health`
- **Diagnose Plant:** `POST http://localhost:8000/api/diagnose`
- **Detailed Report:** `POST http://localhost:8000/api/diagnose/detailed`
- **Statistics:** `GET http://localhost:8000/api/stats`
- **API Docs:** `http://localhost:8000/docs`

## 🔑 Getting Google Gemini API Key

1. Visit: https://aistudio.google.com/app/apikey
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key
5. Paste it in your `.env` file

## 🐛 Troubleshooting

**Backend won't start?**
- Check if model file exists: `models/best_vit_plant_disease.pth`
- Verify Google API key is set in `.env`
- Ensure all dependencies are installed

**Frontend can't connect to backend?**
- Make sure backend is running on port 8000
- Check CORS settings in `backend/main.py`
- Verify the API URL in `frontend/src/App.jsx`

**Slow analysis?**
- First request might be slow (model loading)
- GPU will be faster if available
- Check your internet connection (for Gemini API calls)

## 📊 System Requirements

### Backend
- Python 3.10+
- 4GB RAM minimum
- GPU optional (faster with CUDA)

### Frontend
- Node.js 16+
- Modern web browser
- 2GB RAM minimum

## 🎨 Design Highlights

- **Modern UI:** Nature-inspired emerald/teal color scheme
- **Glass Effects:** Frosted glass morphism design
- **Smooth Animations:** Floating elements and transitions
- **Responsive:** Works on desktop, tablet, and mobile
- **Accessible:** Clear typography and visual hierarchy

## 📸 Supported Plants

Currently supports:
- 🌶️ Pepper (Bell)
- 🥔 Potato
- 🍅 Tomato

Diseases detected: 15+ including bacterial spot, early blight, late blight, leaf mold, mosaic virus, and more!

## 🚀 Next Steps

- Add more plant species
- Implement user authentication
- Add history tracking
- Export diagnosis reports
- Mobile app version

Enjoy using PlantCare AI! 🌱
