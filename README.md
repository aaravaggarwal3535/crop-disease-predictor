# Plant Disease Diagnosis System 🌱

An intelligent plant disease detection and diagnosis system powered by Vision Transformer (ViT) deep learning model and Google Gemini AI. The system provides accurate disease identification, treatment recommendations, and interactive chat support for plant health queries.

## 🌟 Features

- **AI-Powered Disease Detection**: Uses Vision Transformer (ViT-B/16) pretrained model fine-tuned on 15 plant disease classes
- **Intelligent Diagnosis**: Provides detailed disease information, symptoms, and causes
- **Treatment Recommendations**: AI-generated treatment plans with practical steps
- **Prevention Strategies**: Proactive measures to prevent future disease outbreaks
- **Interactive Chat**: Ask follow-up questions with context-aware AI assistant powered by Google Gemini
- **Beautiful UI**: Modern, nature-inspired design with glass morphism effects
- **High Accuracy**: Achieves excellent classification accuracy with confidence scores

## 🎯 Supported Plant Diseases

- Pepper (Bell) - Bacterial Spot & Healthy
- Potato - Early Blight, Late Blight & Healthy
- Tomato - Multiple diseases including:
  - Bacterial Spot
  - Early Blight
  - Late Blight
  - Leaf Mold
  - Septoria Leaf Spot
  - Spider Mites (Two-spotted)
  - Target Spot
  - Mosaic Virus
  - Yellow Leaf Curl Virus
  - Healthy

## 🏗️ Architecture

### Backend
- **Framework**: FastAPI
- **ML Model**: Vision Transformer (ViT-B/16) from PyTorch
- **AI Agent**: LangGraph for workflow orchestration
- **LLM**: Google Gemini 2.0 Flash for diagnosis and chat
- **Image Processing**: PyTorch & Torchvision

### Frontend
- **Framework**: React 19 with Vite
- **Styling**: Tailwind CSS 4
- **Components**: Modern, responsive UI components
- **Chat Interface**: Real-time messaging with formatted responses

## 📋 Prerequisites

- Python 3.8+
- Node.js 16+
- Google API Key (for Gemini AI)

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/aaravaggarwal3535/crop-disease-predictor.git
cd crop-disease-predictor
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
echo GOOGLE_API_KEY=your_google_api_key_here > .env
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install
```

### 4. Download Model

Place your trained model file `best_vit_plant_disease.pth` in the `models/` directory.

## 🎮 Usage

### Start Backend Server

```bash
cd backend
python main.py
```

The API will be available at `http://localhost:8000`

### Start Frontend Development Server

```bash
cd frontend
npm run dev
```

The application will be available at `http://localhost:5173`

## 📡 API Endpoints

### Main Endpoints

- `POST /api/diagnose` - Upload image and get diagnosis
- `POST /api/chat` - Chat with AI about diagnosis
- `GET /api/chat/{session_id}/history` - Get chat history
- `DELETE /api/chat/{session_id}` - Clear chat session
- `GET /health` - Health check

### Example Request

```bash
curl -X POST http://localhost:8000/api/diagnose \
  -F "file=@plant_image.jpg"
```

## 🧠 Model Training

The Vision Transformer model was trained on the PlantVillage dataset with:
- Differential learning rates (1e-5 for backbone, 1e-3 for classification head)
- Data augmentation (random flips, rotations, color jitter)
- Early stopping and best model checkpointing
- Training notebook available in `models/main.ipynb`

## 🎨 UI Features

- **Glass Morphism Design**: Modern translucent UI elements
- **Nature-Inspired Theme**: Emerald, teal, and cyan color palette
- **Responsive Layout**: Works on desktop and mobile devices
- **Real-time Chat**: Smooth animations and auto-scrolling
- **Markdown Support**: Formatted AI responses with bold, italic, lists, and code blocks
- **Confidence Visualization**: Color-coded confidence levels

## 🔒 Security

- CORS enabled for frontend communication
- File size limits (10MB max)
- Allowed file types: JPG, JPEG, PNG
- Input validation on all endpoints

## 📚 Technology Stack

**Backend:**
- FastAPI 0.104.1
- PyTorch 2.1.0
- Torchvision 0.16.0
- LangGraph 0.2.28
- LangChain Google GenAI 2.0.8
- Python-dotenv
- Pillow

**Frontend:**
- React 19.1.1
- Vite 7.1.7
- Tailwind CSS 4.1.16
- Modern ES6+ JavaScript

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is open source and available under the MIT License.

## 👨‍💻 Author

**Aarav Aggarwal**
- GitHub: [@aaravaggarwal3535](https://github.com/aaravaggarwal3535)

## 🙏 Acknowledgments

- PlantVillage Dataset for training data
- Google Gemini AI for intelligent responses
- Vision Transformer architecture from PyTorch
- LangGraph for agent orchestration

## 📞 Support

For issues and questions, please open an issue on GitHub.

---

Made with 💚 for healthier plants and sustainable agriculture
