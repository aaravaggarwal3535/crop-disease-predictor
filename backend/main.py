"""
FastAPI Backend for Plant Disease Diagnosis
Handles image uploads and returns AI-powered diagnosis with treatment recommendations
"""

import os
import shutil
from datetime import datetime
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, File, UploadFile, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel

# Import the agent
from agent import process_image_for_api, diagnose_plant_disease, chat_with_agent, get_chat_history, clear_chat_session
import uuid

# ==================== Configuration ====================
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

ALLOWED_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.JPG', '.JPEG', '.PNG'}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB

# ==================== FastAPI App ====================
app = FastAPI(
    title="Plant Disease Diagnosis API",
    description="AI-powered plant disease detection and treatment recommendations",
    version="1.0.0"
)

# CORS middleware to allow frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==================== Response Models ====================
class DiagnosisResponse(BaseModel):
    """Response model for diagnosis"""
    disease: str
    confidence: float
    alternative_diagnoses: list
    diagnosis: str
    treatment: str
    prevention: str
    image_filename: str
    session_id: str  # For chat continuity

class ChatRequest(BaseModel):
    """Request model for chat"""
    session_id: str
    message: str
    diagnosis_context: Optional[dict] = None

class ChatResponse(BaseModel):
    """Response model for chat"""
    success: bool
    response: Optional[str] = None
    chat_history: list
    session_id: str
    error: Optional[str] = None

class HealthCheckResponse(BaseModel):
    """Health check response"""
    status: str
    message: str
    timestamp: str

# ==================== Helper Functions ====================
def validate_image(file: UploadFile) -> tuple[bool, Optional[str]]:
    """
    Validate uploaded image file
    
    Returns:
        tuple: (is_valid, error_message)
    """
    # Check file extension
    file_ext = Path(file.filename).suffix.lower()
    if file_ext not in ALLOWED_EXTENSIONS:
        return False, f"Invalid file type. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
    
    # Check file size (read first chunk to estimate)
    file.file.seek(0, 2)  # Seek to end
    file_size = file.file.tell()
    file.file.seek(0)  # Reset to beginning
    
    if file_size > MAX_FILE_SIZE:
        return False, f"File too large. Maximum size: {MAX_FILE_SIZE / (1024*1024):.1f}MB"
    
    return True, None

def save_upload_file(upload_file: UploadFile) -> Path:
    """
    Save uploaded file to disk with unique filename
    
    Returns:
        Path: Path to saved file
    """
    # Create unique filename with timestamp
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    file_ext = Path(upload_file.filename).suffix
    unique_filename = f"plant_{timestamp}{file_ext}"
    file_path = UPLOAD_DIR / unique_filename
    
    # Save file
    with file_path.open("wb") as buffer:
        shutil.copyfileobj(upload_file.file, buffer)
    
    return file_path

# ==================== API Endpoints ====================

@app.get("/", response_model=HealthCheckResponse)
async def root():
    """Root endpoint - Health check"""
    return {
        "status": "online",
        "message": "Plant Disease Diagnosis API is running",
        "timestamp": datetime.now().isoformat()
    }

@app.get("/health", response_model=HealthCheckResponse)
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "message": "All systems operational",
        "timestamp": datetime.now().isoformat()
    }

@app.post("/api/diagnose", response_model=DiagnosisResponse)
async def diagnose_plant(file: UploadFile = File(...)):
    """
    Main endpoint to diagnose plant disease from uploaded image
    
    Args:
        file: Uploaded image file (JPG, JPEG, PNG)
    
    Returns:
        DiagnosisResponse: Complete diagnosis with treatment recommendations
    """
    try:
        # Validate file
        is_valid, error_msg = validate_image(file)
        if not is_valid:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=error_msg
            )
        
        # Save uploaded file
        file_path = save_upload_file(file)
        print(f"📁 File saved: {file_path}")
        
        # Process image through agent
        print(f"🔍 Processing image: {file.filename}")
        result = process_image_for_api(str(file_path))
        
        if not result.get('success'):
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to process image"
            )
        
        data = result['data']
        
        # Generate session ID for chat continuity
        session_id = str(uuid.uuid4())
        
        # Prepare response
        response = {
            "disease": data['primary_diagnosis']['disease'],
            "confidence": data['primary_diagnosis']['confidence'],
            "alternative_diagnoses": data['alternative_diagnoses'],
            "diagnosis": data['diagnosis'],
            "treatment": data['treatment'],
            "prevention": data['prevention'],
            "image_filename": file.filename,
            "session_id": session_id
        }
        
        print(f"✅ Diagnosis complete: {response['disease']} ({response['confidence']}%)")
        print(f"📝 Session ID: {session_id}")
        
        return response
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error processing request: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal server error: {str(e)}"
        )
    finally:
        # Close file
        if file:
            file.file.close()

@app.post("/api/diagnose/detailed")
async def diagnose_plant_detailed(file: UploadFile = File(...)):
    """
    Alternative endpoint that returns the full report with markdown formatting
    
    Args:
        file: Uploaded image file
    
    Returns:
        dict: Complete diagnosis including full markdown report
    """
    try:
        # Validate file
        is_valid, error_msg = validate_image(file)
        if not is_valid:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=error_msg
            )
        
        # Save uploaded file
        file_path = save_upload_file(file)
        print(f"📁 File saved: {file_path}")
        
        # Process image through agent
        print(f"🔍 Processing image: {file.filename}")
        result = diagnose_plant_disease(str(file_path))
        
        # Return complete result
        return {
            "success": True,
            "data": {
                "disease": result['top_disease'].replace('_', ' '),
                "confidence": round(result['confidence'], 2),
                "predictions": result['predictions'],
                "diagnosis": result['diagnosis'],
                "treatment": result['treatment'],
                "prevention": result['prevention'],
                "full_report": result['full_report'],
                "image_filename": file.filename
            }
        }
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error processing request: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal server error: {str(e)}"
        )
    finally:
        if file:
            file.file.close()

@app.delete("/api/cleanup")
async def cleanup_uploads():
    """
    Clean up old uploaded files (admin endpoint)
    
    Returns:
        dict: Number of files deleted
    """
    try:
        files = list(UPLOAD_DIR.glob("*"))
        count = 0
        
        for file in files:
            if file.is_file():
                # Delete files older than 1 hour
                file_age = datetime.now().timestamp() - file.stat().st_mtime
                if file_age > 3600:  # 1 hour
                    file.unlink()
                    count += 1
        
        return {
            "success": True,
            "message": f"Deleted {count} old files",
            "remaining_files": len(list(UPLOAD_DIR.glob("*")))
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Cleanup failed: {str(e)}"
        )

@app.get("/api/stats")
async def get_stats():
    """
    Get API statistics
    
    Returns:
        dict: Current statistics
    """
    return {
        "total_uploads": len(list(UPLOAD_DIR.glob("*"))),
        "upload_directory": str(UPLOAD_DIR.absolute()),
        "max_file_size_mb": MAX_FILE_SIZE / (1024 * 1024),
        "allowed_extensions": list(ALLOWED_EXTENSIONS),
        "api_version": "1.0.0"
    }

# ==================== Error Handlers ====================

@app.exception_handler(404)
async def not_found_handler(request, exc):
    """Handle 404 errors"""
    return JSONResponse(
        status_code=404,
        content={
            "error": "Not Found",
            "message": "The requested endpoint does not exist",
            "path": str(request.url)
        }
    )

@app.exception_handler(500)
async def internal_error_handler(request, exc):
    """Handle 500 errors"""
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal Server Error",
            "message": "An unexpected error occurred",
            "detail": str(exc)
        }
    )

# ==================== Chat Endpoints ====================

@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Chat with the agent about plant disease diagnosis
    
    Args:
        request: ChatRequest with session_id, message, and optional diagnosis context
    
    Returns:
        ChatResponse: Agent's response with chat history
    """
    try:
        result = chat_with_agent(
            session_id=request.session_id,
            user_message=request.message,
            diagnosis_context=request.diagnosis_context
        )
        
        return ChatResponse(
            success=result['success'],
            response=result.get('response'),
            chat_history=result['chat_history'],
            session_id=result['session_id'],
            error=result.get('error')
        )
    
    except Exception as e:
        print(f"❌ Chat error: {str(e)}")
        return ChatResponse(
            success=False,
            response=None,
            chat_history=[],
            session_id=request.session_id,
            error=str(e)
        )

@app.get("/api/chat/{session_id}/history")
async def get_chat_history_endpoint(session_id: str):
    """
    Get chat history for a session
    
    Args:
        session_id: Session identifier
    
    Returns:
        dict: Chat history and context
    """
    result = get_chat_history(session_id)
    
    if not result['success']:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found"
        )
    
    return result

@app.delete("/api/chat/{session_id}")
async def clear_chat(session_id: str):
    """
    Clear a chat session
    
    Args:
        session_id: Session identifier
    
    Returns:
        dict: Success message
    """
    result = clear_chat_session(session_id)
    
    if not result['success']:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found"
        )
    
    return result

# ==================== Startup/Shutdown Events ====================

@app.on_event("startup")
async def startup_event():
    """Run on application startup"""
    print("\n" + "="*70)
    print("🌿 Plant Disease Diagnosis API Starting...")
    print("="*70)
    print(f"📁 Upload directory: {UPLOAD_DIR.absolute()}")
    print(f"📊 Max file size: {MAX_FILE_SIZE / (1024*1024):.1f}MB")
    print(f"🖼️  Allowed extensions: {', '.join(ALLOWED_EXTENSIONS)}")
    print("="*70 + "\n")

@app.on_event("shutdown")
async def shutdown_event():
    """Run on application shutdown"""
    print("\n" + "="*70)
    print("🛑 Plant Disease Diagnosis API Shutting Down...")
    print("="*70 + "\n")

# ==================== Run Server ====================

if __name__ == "__main__":
    import uvicorn
    
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
