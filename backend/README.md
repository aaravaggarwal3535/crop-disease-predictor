# Plant Disease Diagnosis API - Backend

FastAPI backend for AI-powered plant disease detection and treatment recommendations.

## 🚀 Features

- **Image Upload**: Accept plant images from frontend
- **Disease Detection**: Uses trained ViT model for accurate disease classification
- **AI-Powered Insights**: LangGraph agent generates detailed diagnosis, treatment, and prevention strategies
- **RESTful API**: Clean, documented endpoints
- **CORS Enabled**: Ready for frontend integration

## 📋 Prerequisites

- Python 3.10 or higher
- Google Gemini API key (free at https://makersuite.google.com/app/apikey)
- Trained model file: `../models/best_vit_plant_disease.pth`

## 🛠️ Installation

1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Set up environment variables:**
   ```bash
   copy .env.example .env
   ```
   
   Edit `.env` and add your Google API key:
   ```
   GOOGLE_API_KEY=your-actual-key-here
   ```

3. **Ensure model file exists:**
   ```
   ../models/best_vit_plant_disease.pth
   ```

## 🏃‍♂️ Running the Server

### Development Mode:
```bash
python main.py
```

### Or using uvicorn directly:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at: `http://localhost:8000`

## 📚 API Endpoints

### 1. Health Check
```
GET /
GET /health
```
Response:
```json
{
  "status": "healthy",
  "message": "All systems operational",
  "timestamp": "2025-10-26T..."
}
```

### 2. Diagnose Plant Disease
```
POST /api/diagnose
```
**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: `file` (image file - JPG, JPEG, PNG)

**Response:**
```json
{
  "disease": "Tomato Early blight",
  "confidence": 95.5,
  "alternative_diagnoses": [
    {"disease": "Tomato Late blight", "confidence": 3.2},
    {"disease": "Tomato Bacterial spot", "confidence": 1.3}
  ],
  "diagnosis": "Detailed diagnosis text...",
  "treatment": "Treatment recommendations...",
  "prevention": "Prevention strategies...",
  "image_filename": "plant_image.jpg"
}
```

### 3. Detailed Diagnosis (with full report)
```
POST /api/diagnose/detailed
```
Returns the same data plus a `full_report` field with markdown-formatted complete report.

### 4. Get Statistics
```
GET /api/stats
```
Returns API statistics and configuration.

### 5. Cleanup Old Files
```
DELETE /api/cleanup
```
Removes uploaded files older than 1 hour.

## 🧪 Testing

### Using cURL:
```bash
curl -X POST "http://localhost:8000/api/diagnose" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@path/to/plant_image.jpg"
```

### Using Python:
```python
import requests

url = "http://localhost:8000/api/diagnose"
files = {"file": open("plant_image.jpg", "rb")}
response = requests.post(url, files=files)
print(response.json())
```

### Using the interactive docs:
Navigate to: `http://localhost:8000/docs`

## 📁 Project Structure

```
backend/
├── main.py              # FastAPI application
├── agent.py             # LangGraph agent for diagnosis
├── requirements.txt     # Python dependencies
├── .env.example        # Environment variables template
├── .env                # Your environment variables (not in git)
└── uploads/            # Temporary upload directory
```

## 🔒 Security Notes

- Set specific CORS origins in production
- Implement rate limiting for production
- Add authentication if needed
- Keep `.env` file secure and out of version control
- Regularly clean up uploaded files

## 🐛 Troubleshooting

**Model not found error:**
- Ensure `best_vit_plant_disease.pth` exists in `../models/` directory
- Check the path in `agent.py` if needed

**CUDA/GPU errors:**
- The code automatically falls back to CPU if CUDA is not available
- For GPU support, ensure PyTorch CUDA version matches your system

**Google Gemini API errors:**
- Verify your API key is correct in `.env`
- Get a free API key at: https://makersuite.google.com/app/apikey
- Check API quota limits if you're making many requests

## 📝 License

This project is part of the Plant Disease Classification system.
