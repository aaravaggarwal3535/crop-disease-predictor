import { useState } from 'react'
import './App.css'
import UploadSection from './components/UploadSection'
import ResultSection from './components/ResultSection'
import Header from './components/Header'
import Footer from './components/Footer'
import LoadingAnimation from './components/LoadingAnimation'

function App() {
  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [diagnosis, setDiagnosis] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [sessionId, setSessionId] = useState(null)
  const [chatHistory, setChatHistory] = useState([])

  const handleImageSelect = (file) => {
    setSelectedImage(file)
    setImagePreview(URL.createObjectURL(file))
    setDiagnosis(null)
    setError(null)
    setSessionId(null)
    setChatHistory([])
  }

  const handleAnalyze = async () => {
    if (!selectedImage) {
      setError('Please select an image first')
      return
    }

    setIsLoading(true)
    setError(null)

    const formData = new FormData()
    formData.append('file', selectedImage)

    try {
      const response = await fetch('http://localhost:8000/api/diagnose', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Failed to analyze image')
      }

      const data = await response.json()
      setDiagnosis(data)
      setSessionId(data.session_id)
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
      console.error('Error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setSelectedImage(null)
    setImagePreview(null)
    setDiagnosis(null)
    setError(null)
    setSessionId(null)
    setChatHistory([])
  }

  const handleSendMessage = async (message) => {
    if (!sessionId || !message.trim()) return

    // Add user message to chat history immediately
    const userMessage = {
      role: 'user',
      content: message,
      timestamp: new Date().toISOString()
    }
    setChatHistory(prev => [...prev, userMessage])

    try {
      const response = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          session_id: sessionId,
          message: message,
          diagnosis_context: diagnosis ? {
            disease: diagnosis.disease,
            confidence: diagnosis.confidence,
            diagnosis: diagnosis.diagnosis,
            treatment: diagnosis.treatment,
            prevention: diagnosis.prevention
          } : null
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to send message')
      }

      const data = await response.json()
      
      if (data.success) {
        // Add assistant response to chat history
        const assistantMessage = {
          role: 'assistant',
          content: data.response,
          timestamp: new Date().toISOString()
        }
        setChatHistory(prev => [...prev, assistantMessage])
      } else {
        throw new Error(data.error || 'Failed to get response')
      }
    } catch (err) {
      console.error('Chat error:', err)
      const errorMessage = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date().toISOString(),
        isError: true
      }
      setChatHistory(prev => [...prev, errorMessage])
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Decorative background elements */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-emerald-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-float"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-teal-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-float" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-cyan-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float" style={{animationDelay: '2s'}}></div>
      </div>

      <Header />

      <main className="flex-grow container mx-auto px-4 py-8 max-w-7xl">
        {isLoading ? (
          <LoadingAnimation />
        ) : !diagnosis ? (
          <UploadSection
            onImageSelect={handleImageSelect}
            onAnalyze={handleAnalyze}
            imagePreview={imagePreview}
            error={error}
          />
        ) : (
          <ResultSection
            diagnosis={diagnosis}
            imagePreview={imagePreview}
            onReset={handleReset}
            chatHistory={chatHistory}
            onSendMessage={handleSendMessage}
            sessionId={sessionId}
          />
        )}
      </main>

      <Footer />
    </div>
  )
}

export default App
