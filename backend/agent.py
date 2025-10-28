"""
Plant Disease Diagnosis Agent using LangGraph
Analyzes plant images, detects diseases, and provides treatment recommendations
"""

import os
import sys
from typing import TypedDict, Annotated, Sequence
import operator
from pathlib import Path
from datetime import datetime
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Add models directory to path
sys.path.append(str(Path(__file__).parent.parent / 'models'))

import torch
import torch.nn as nn
from torchvision.models import vit_b_16, ViT_B_16_Weights
from PIL import Image

# LangGraph and LangChain imports
from langgraph.graph import StateGraph, END
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

# ==================== Configuration ====================
MODEL_PATH = '../models/best_vit_plant_disease.pth'
GOOGLE_API_KEY = os.getenv('GOOGLE_API_KEY')

if not GOOGLE_API_KEY:
    print("⚠️  Warning: GOOGLE_API_KEY not set. Please set it in .env file")

CLASS_NAMES = [
    'Pepper__bell___Bacterial_spot',
    'Pepper__bell___healthy',
    'Potato___Early_blight',
    'Potato___healthy',
    'Potato___Late_blight',
    'Tomato_Bacterial_spot',
    'Tomato_Early_blight',
    'Tomato_healthy',
    'Tomato_Late_blight',
    'Tomato_Leaf_Mold',
    'Tomato_Septoria_leaf_spot',
    'Tomato_Spider_mites_Two_spotted_spider_mite',
    'Tomato__Target_Spot',
    'Tomato__Tomato_mosaic_virus',
    'Tomato__Tomato_YellowLeaf__Curl_Virus'
]

# ==================== State Definition ====================
class AgentState(TypedDict):
    """State for the plant disease diagnosis agent"""
    image_path: str
    predictions: list
    top_disease: str
    confidence: float
    diagnosis: str
    treatment: str
    prevention: str
    final_response: str
    messages: Annotated[Sequence[BaseMessage], operator.add]
    chat_history: list  # For ongoing conversations
    session_id: str  # To track conversation sessions


# ==================== Model Loading ====================
class PlantDiseaseModel:
    """Wrapper for the plant disease detection model"""
    
    def __init__(self, model_path, device='cpu'):
        self.device = device
        self.model = self._load_model(model_path)
        self.transform = self._get_transform()
    
    def _load_model(self, model_path):
        """Load the trained ViT model"""
        model = vit_b_16(weights=None)
        model.heads = nn.Sequential(
            nn.Linear(model.heads[0].in_features, len(CLASS_NAMES))
        )
        
        checkpoint = torch.load(model_path, map_location=self.device)
        model.load_state_dict(checkpoint['model_state_dict'])
        model.eval()
        model = model.to(self.device)
        
        print(f"✓ Model loaded successfully")
        return model
    
    def _get_transform(self):
        """Get preprocessing transform"""
        weights = ViT_B_16_Weights.DEFAULT
        return weights.transforms()
    
    def predict(self, image_path, top_k=3):
        """Predict disease from image"""
        image = Image.open(image_path).convert('RGB')
        image_tensor = self.transform(image).unsqueeze(0).to(self.device)
        
        with torch.no_grad():
            outputs = self.model(image_tensor)
            probabilities = torch.softmax(outputs, dim=1)
            top_probs, top_indices = torch.topk(probabilities, top_k)
        
        predictions = []
        for prob, idx in zip(top_probs[0], top_indices[0]):
            class_name = CLASS_NAMES[idx.item()]
            predictions.append({
                'disease': class_name,
                'confidence': prob.item() * 100
            })
        
        return predictions


# Initialize model globally
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
disease_model = PlantDiseaseModel(MODEL_PATH, device)


# ==================== Agent Nodes ====================

def analyze_image(state: AgentState) -> AgentState:
    """Node 1: Analyze the image and get disease predictions"""
    print("🔍 Analyzing image...")
    
    image_path = state['image_path']
    predictions = disease_model.predict(image_path, top_k=3)
    
    top_disease = predictions[0]['disease']
    confidence = predictions[0]['confidence']
    
    print(f"✓ Top prediction: {top_disease} ({confidence:.2f}%)")
    
    return {
        **state,
        'predictions': predictions,
        'top_disease': top_disease,
        'confidence': confidence,
        'messages': state.get('messages', []) + [
            AIMessage(content=f"Image analyzed. Detected: {top_disease} with {confidence:.2f}% confidence.")
        ]
    }


def generate_diagnosis(state: AgentState) -> AgentState:
    """Node 2: Generate detailed diagnosis using LLM"""
    print("📋 Generating diagnosis...")
    
    llm = ChatGoogleGenerativeAI(
        model="models/gemini-2.0-flash",
        google_api_key=GOOGLE_API_KEY
    )
    
    disease_name = state['top_disease'].replace('_', ' ')
    confidence = state['confidence']
    
    prompt = ChatPromptTemplate.from_messages([
        ("system", """You are an expert plant pathologist. Provide a detailed diagnosis of the plant disease.
        Include:
        1. Disease name and description
        2. Common symptoms
        3. Causes and how it spreads
        4. Affected plant parts
        
        Be professional, clear, and educational."""),
        ("human", "Disease detected: {disease} (Confidence: {confidence}%)\n\nProvide a detailed diagnosis.")
    ])
    
    chain = prompt | llm | StrOutputParser()
    diagnosis = chain.invoke({
        "disease": disease_name,
        "confidence": f"{confidence:.1f}"
    })
    
    print("✓ Diagnosis generated")
    
    return {
        **state,
        'diagnosis': diagnosis,
        'messages': state.get('messages', []) + [
            AIMessage(content=f"Diagnosis completed.")
        ]
    }


def generate_treatment(state: AgentState) -> AgentState:
    """Node 3: Generate treatment recommendations"""
    print("💊 Generating treatment plan...")
    
    llm = ChatGoogleGenerativeAI(
        model="models/gemini-2.0-flash",
        google_api_key=GOOGLE_API_KEY
    )
    
    disease_name = state['top_disease'].replace('_', ' ')
    
    prompt = ChatPromptTemplate.from_messages([
        ("system", """You are an agricultural expert specializing in plant disease treatment.
        Provide practical treatment recommendations including:
        1. Immediate actions to take
        2. Organic/natural treatment methods
        3. Chemical treatment options (if necessary)
        4. Step-by-step treatment process
        5. Expected recovery timeline
        
        Be specific, actionable, and prioritize safe, effective methods."""),
        ("human", "Disease: {disease}\n\nProvide comprehensive treatment recommendations.")
    ])
    
    chain = prompt | llm | StrOutputParser()
    treatment = chain.invoke({"disease": disease_name})
    
    print("✓ Treatment plan generated")
    
    return {
        **state,
        'treatment': treatment,
        'messages': state.get('messages', []) + [
            AIMessage(content="Treatment recommendations prepared.")
        ]
    }


def generate_prevention(state: AgentState) -> AgentState:
    """Node 4: Generate prevention strategies"""
    print("🛡️ Generating prevention strategies...")
    
    llm = ChatGoogleGenerativeAI(
        model="models/gemini-2.0-flash",
        google_api_key=GOOGLE_API_KEY
    )
    
    disease_name = state['top_disease'].replace('_', ' ')
    
    prompt = ChatPromptTemplate.from_messages([
        ("system", """You are an agricultural consultant specializing in disease prevention.
        Provide prevention strategies including:
        1. Cultural practices (watering, spacing, crop rotation)
        2. Environmental management
        3. Resistant varieties (if available)
        4. Monitoring and early detection tips
        5. Long-term prevention strategies
        
        Focus on sustainable and practical approaches."""),
        ("human", "Disease: {disease}\n\nProvide prevention strategies to avoid this disease in the future.")
    ])
    
    chain = prompt | llm | StrOutputParser()
    prevention = chain.invoke({"disease": disease_name})
    
    print("✓ Prevention strategies generated")
    
    return {
        **state,
        'prevention': prevention,
        'messages': state.get('messages', []) + [
            AIMessage(content="Prevention strategies compiled.")
        ]
    }


def compile_response(state: AgentState) -> AgentState:
    """Node 5: Compile final comprehensive response"""
    print("📝 Compiling final response...")
    
    disease_name = state['top_disease'].replace('_', ' ')
    confidence = state['confidence']
    predictions = state['predictions']
    
    # Parse and clean the strings (remove any markdown artifacts, extra whitespace)
    diagnosis_clean = state['diagnosis'].strip()
    treatment_clean = state['treatment'].strip()
    prevention_clean = state['prevention'].strip()
    
    # Format all predictions
    pred_text = "\n".join([
        f"  {i+1}. {p['disease'].replace('_', ' ')}: {p['confidence']:.2f}%"
        for i, p in enumerate(predictions)
    ])
    
    final_response = f"""
# 🌿 Plant Disease Diagnosis Report

## 🔬 Detection Results
**Primary Diagnosis:** {disease_name}
**Confidence Level:** {confidence:.2f}%

**Alternative Possibilities:**
{pred_text}

---

## 📋 Detailed Diagnosis
{diagnosis_clean}

---

## 💊 Treatment Recommendations
{treatment_clean}

---

## 🛡️ Prevention Strategies
{prevention_clean}

---

## 📌 Important Notes
- This diagnosis is AI-assisted and based on image analysis
- For severe cases, consult a local agricultural extension officer
- Treatment effectiveness may vary based on environmental conditions
- Always follow safety guidelines when applying treatments
- Monitor plant progress and adjust treatment as needed

**Analyzed on:** {Path(state['image_path']).name}
"""
    
    print("✓ Final response compiled")
    
    return {
        **state,
        'final_response': final_response,
        'messages': state.get('messages', []) + [
            AIMessage(content="Complete diagnosis report ready.")
        ]
    }


# ==================== Build LangGraph ====================

def create_diagnosis_graph():
    """Create the LangGraph workflow for plant disease diagnosis"""
    
    workflow = StateGraph(AgentState)
    
    # Add nodes
    workflow.add_node("analyze_image", analyze_image)
    workflow.add_node("generate_diagnosis", generate_diagnosis)
    workflow.add_node("generate_treatment", generate_treatment)
    workflow.add_node("generate_prevention", generate_prevention)
    workflow.add_node("compile_response", compile_response)
    
    # Define edges (workflow sequence)
    workflow.set_entry_point("analyze_image")
    workflow.add_edge("analyze_image", "generate_diagnosis")
    workflow.add_edge("generate_diagnosis", "generate_treatment")
    workflow.add_edge("generate_treatment", "generate_prevention")
    workflow.add_edge("generate_prevention", "compile_response")
    workflow.add_edge("compile_response", END)
    
    return workflow.compile()


# ==================== Main Agent Function ====================

def diagnose_plant_disease(image_path: str) -> dict:
    """
    Main function to diagnose plant disease from image
    
    Args:
        image_path (str): Path to the plant image
    
    Returns:
        dict: Complete diagnosis including predictions, treatment, and prevention
    """
    print("\n" + "="*70)
    print("🌱 Plant Disease Diagnosis Agent Starting...")
    print("="*70 + "\n")
    
    # Create the graph
    graph = create_diagnosis_graph()
    
    # Initial state
    initial_state = {
        'image_path': image_path,
        'predictions': [],
        'top_disease': '',
        'confidence': 0.0,
        'diagnosis': '',
        'treatment': '',
        'prevention': '',
        'final_response': '',
        'messages': [HumanMessage(content=f"Please analyze this plant image: {image_path}")]
    }
    
    # Run the graph
    final_state = graph.invoke(initial_state)
    
    print("\n" + "="*70)
    print("✅ Diagnosis Complete!")
    print("="*70 + "\n")
    
    return {
        'predictions': final_state['predictions'],
        'top_disease': final_state['top_disease'],
        'confidence': final_state['confidence'],
        'diagnosis': final_state['diagnosis'],
        'treatment': final_state['treatment'],
        'prevention': final_state['prevention'],
        'full_report': final_state['final_response']
    }


# ==================== API Endpoint Helper ====================

def process_image_for_api(image_path: str) -> dict:
    """
    Process image and return JSON-friendly response for API
    
    Args:
        image_path (str): Path to uploaded image
    
    Returns:
        dict: JSON-serializable diagnosis result with cleaned strings
    """
    result = diagnose_plant_disease(image_path)
    
    # Clean and parse strings
    diagnosis_clean = result['diagnosis'].strip()
    treatment_clean = result['treatment'].strip()
    prevention_clean = result['prevention'].strip()
    
    return {
        'success': True,
        'data': {
            'primary_diagnosis': {
                'disease': result['top_disease'].replace('_', ' '),
                'confidence': round(result['confidence'], 2)
            },
            'alternative_diagnoses': [
                {
                    'disease': p['disease'].replace('_', ' '),
                    'confidence': round(p['confidence'], 2)
                }
                for p in result['predictions'][1:]
            ],
            'diagnosis': diagnosis_clean,
            'treatment': treatment_clean,
            'prevention': prevention_clean,
            'full_report': result['full_report']
        }
    }


# ==================== Chat Functionality ====================

# Store chat sessions in memory (use Redis/DB in production)
chat_sessions = {}

def chat_with_agent(session_id: str, user_message: str, diagnosis_context: dict = None) -> dict:
    """
    Chat with the agent about the plant disease diagnosis
    
    Args:
        session_id: Unique session identifier
        user_message: User's question or message
        diagnosis_context: Initial diagnosis context (for first message)
    
    Returns:
        dict: Response with answer and chat history
    """
    # Initialize session if it doesn't exist
    if session_id not in chat_sessions:
        chat_sessions[session_id] = {
            'context': diagnosis_context or {},
            'history': []
        }
    
    session = chat_sessions[session_id]
    
    # Add user message to history
    session['history'].append({
        'role': 'user',
        'content': user_message,
        'timestamp': datetime.now().isoformat()
    })
    
    # Create LLM with context
    llm = ChatGoogleGenerativeAI(
        model="models/gemini-2.0-flash",
        google_api_key=GOOGLE_API_KEY
    )
    
    # Build context-aware prompt
    context_str = ""
    if session['context']:
        context_str = f"""
Context from previous diagnosis:
- Disease: {session['context'].get('disease', 'N/A')}
- Confidence: {session['context'].get('confidence', 'N/A')}%
- Diagnosis: {session['context'].get('diagnosis', 'N/A')}
- Treatment: {session['context'].get('treatment', 'N/A')}
- Prevention: {session['context'].get('prevention', 'N/A')}
"""
    
    # Build conversation history
    history_str = "\n".join([
        f"{msg['role'].upper()}: {msg['content']}" 
        for msg in session['history'][-10:]  # Last 10 messages
    ])
    
    prompt = ChatPromptTemplate.from_messages([
        ("system", f"""You are a helpful plant disease expert assistant. Answer questions about plant diseases, 
treatments, and prevention strategies. Be conversational, helpful, and educational.

{context_str}

Previous conversation:
{history_str}

Provide clear, concise answers. If the user asks something outside your expertise, 
politely redirect them to consult a local agricultural expert."""),
        ("human", "{question}")
    ])
    
    chain = prompt | llm | StrOutputParser()
    
    try:
        # Get response from LLM
        response = chain.invoke({"question": user_message})
        
        # Add assistant response to history
        session['history'].append({
            'role': 'assistant',
            'content': response,
            'timestamp': datetime.now().isoformat()
        })
        
        return {
            'success': True,
            'response': response,
            'chat_history': session['history'],
            'session_id': session_id
        }
    
    except Exception as e:
        print(f"❌ Chat error: {str(e)}")
        return {
            'success': False,
            'error': str(e),
            'chat_history': session['history'],
            'session_id': session_id
        }


def get_chat_history(session_id: str) -> dict:
    """Get chat history for a session"""
    if session_id in chat_sessions:
        return {
            'success': True,
            'history': chat_sessions[session_id]['history'],
            'context': chat_sessions[session_id]['context']
        }
    return {
        'success': False,
        'error': 'Session not found'
    }


def clear_chat_session(session_id: str) -> dict:
    """Clear a chat session"""
    if session_id in chat_sessions:
        del chat_sessions[session_id]
        return {'success': True, 'message': 'Session cleared'}
    return {'success': False, 'error': 'Session not found'}


# ==================== Main Execution ====================

if __name__ == "__main__":
    # Example usage
    import argparse
    
    parser = argparse.ArgumentParser(description='Plant Disease Diagnosis Agent')
    parser.add_argument('--image', type=str, help='Path to plant image', 
                       default='../models/PlantVillage/Tomato_Early_blight/00f0a572-03d4-47c5-b7d8-7517290aed76___RS_Erly.B 7740.JPG')
    args = parser.parse_args()
    
    if os.path.exists(args.image):
        result = diagnose_plant_disease(args.image)
        print(result['full_report'])
    else:
        print(f"Error: Image file not found: {args.image}")
