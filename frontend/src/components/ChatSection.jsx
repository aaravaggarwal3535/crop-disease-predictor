import { useState, useRef, useEffect } from 'react'

function ChatSection({ chatHistory, onSendMessage, sessionId }) {
  const [message, setMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const chatEndRef = useRef(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatHistory])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!message.trim() || isSending) return

    setIsSending(true)
    await onSendMessage(message)
    setMessage('')
    setIsSending(false)
  }

  const formatTime = (timestamp) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  const formatMessageContent = (content) => {
    if (!content) return ''
    
    // Split content into lines for processing
    const lines = content.split('\n')
    const formattedElements = []
    
    lines.forEach((line, lineIndex) => {
      // Skip empty lines
      if (!line.trim()) {
        formattedElements.push(<br key={`br-${lineIndex}`} />)
        return
      }

      // Headers (##, ###)
      if (line.startsWith('###')) {
        formattedElements.push(
          <h4 key={lineIndex} className="font-bold text-base mt-3 mb-2">
            {line.replace(/^###\s*/, '')}
          </h4>
        )
        return
      }
      if (line.startsWith('##')) {
        formattedElements.push(
          <h3 key={lineIndex} className="font-bold text-lg mt-4 mb-2">
            {line.replace(/^##\s*/, '')}
          </h3>
        )
        return
      }

      // Bullet points (-, *, •)
      if (line.match(/^\s*[-*•]\s+/)) {
        const bulletContent = line.replace(/^\s*[-*•]\s+/, '')
        formattedElements.push(
          <div key={lineIndex} className="flex items-start gap-2 ml-4 mb-1">
            <span className="text-emerald-600 font-bold mt-1">•</span>
            <span>{formatInlineText(bulletContent)}</span>
          </div>
        )
        return
      }

      // Numbered lists (1. 2. etc)
      if (line.match(/^\s*\d+\.\s+/)) {
        const number = line.match(/^\s*(\d+)\./)[1]
        const listContent = line.replace(/^\s*\d+\.\s+/, '')
        formattedElements.push(
          <div key={lineIndex} className="flex items-start gap-2 ml-4 mb-1">
            <span className="text-emerald-600 font-bold">{number}.</span>
            <span>{formatInlineText(listContent)}</span>
          </div>
        )
        return
      }

      // Regular paragraph with inline formatting
      formattedElements.push(
        <p key={lineIndex} className="mb-2">
          {formatInlineText(line)}
        </p>
      )
    })

    return formattedElements
  }

  const formatInlineText = (text) => {
    // Process bold text (**text** or __text__)
    let parts = []
    let currentText = text
    let key = 0

    // Handle **bold**
    const boldRegex = /\*\*(.+?)\*\*/g
    const underscoreBoldRegex = /__(.+?)__/g
    
    // Replace both ** and __ with bold
    currentText = currentText.replace(boldRegex, '|||BOLD|||$1|||ENDBOLD|||')
    currentText = currentText.replace(underscoreBoldRegex, '|||BOLD|||$1|||ENDBOLD|||')

    // Handle *italic* or _italic_
    const italicRegex = /\*(.+?)\*/g
    const underscoreItalicRegex = /_(.+?)_/g
    
    currentText = currentText.replace(italicRegex, '|||ITALIC|||$1|||ENDITALIC|||')
    currentText = currentText.replace(underscoreItalicRegex, '|||ITALIC|||$1|||ENDITALIC|||')

    // Handle `code`
    const codeRegex = /`(.+?)`/g
    currentText = currentText.replace(codeRegex, '|||CODE|||$1|||ENDCODE|||')

    // Split by markers and create elements
    const segments = currentText.split('|||')
    
    segments.forEach((segment, index) => {
      if (segment.startsWith('BOLD')) {
        parts.push(<strong key={key++} className="font-bold text-gray-900">{segment.replace('BOLD', '')}</strong>)
      } else if (segment.startsWith('ENDBOLD') || segment.startsWith('ENDITALIC') || segment.startsWith('ENDCODE')) {
        // Skip end markers
      } else if (segment.startsWith('ITALIC')) {
        parts.push(<em key={key++} className="italic">{segment.replace('ITALIC', '')}</em>)
      } else if (segment.startsWith('CODE')) {
        parts.push(
          <code key={key++} className="bg-gray-100 px-1.5 py-0.5 rounded text-sm font-mono">
            {segment.replace('CODE', '')}
          </code>
        )
      } else if (segment) {
        parts.push(<span key={key++}>{segment}</span>)
      }
    })

    return parts.length > 0 ? parts : text
  }

  return (
    <div className="card mt-8">
      <div className="flex items-center gap-3 mb-4">
        <div className="text-3xl">💬</div>
        <div>
          <h2 className="text-2xl font-bold text-emerald-800">Ask Questions</h2>
          <p className="text-sm text-gray-600">Chat with our AI expert about this diagnosis</p>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="chat-container bg-white/50 rounded-xl p-4 mb-4 min-h-[300px] max-h-[500px] overflow-y-auto">
        {chatHistory.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <div className="text-5xl mb-3">🌱</div>
            <p className="text-center">Start a conversation! Ask me anything about this plant disease.</p>
            <div className="mt-4 text-sm space-y-1 text-gray-400">
              <p>• "What are the early signs?"</p>
              <p>• "Can I use organic treatments?"</p>
              <p>• "How long until recovery?"</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {chatHistory.map((msg, index) => (
              <div
                key={index}
                className={`chat-message flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white'
                      : msg.isError
                      ? 'bg-red-100 text-red-800'
                      : 'bg-white/80 text-gray-800 border border-emerald-100'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <div className="text-lg">
                      {msg.role === 'user' ? '👤' : '🤖'}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm whitespace-pre-wrap">
                        {msg.role === 'user' ? msg.content : formatMessageContent(msg.content)}
                      </div>
                      <p className={`text-xs mt-1 ${
                        msg.role === 'user' ? 'text-emerald-100' : 'text-gray-500'
                      }`}>
                        {formatTime(msg.timestamp)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
        )}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ask a question about the diagnosis..."
          className="input-field flex-1"
          disabled={isSending}
        />
        <button
          type="submit"
          disabled={!message.trim() || isSending}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSending ? (
            <span className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Sending...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              Send 📤
            </span>
          )}
        </button>
      </form>

      {sessionId && (
        <p className="text-xs text-gray-400 mt-2 text-center">
          Session ID: {sessionId.slice(0, 8)}...
        </p>
      )}
    </div>
  )
}

export default ChatSection
