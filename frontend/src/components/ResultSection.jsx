import React, { useState } from 'react'
import ChatSection from './ChatSection'

const ResultSection = ({ diagnosis, imagePreview, onReset, chatHistory, onSendMessage, sessionId }) => {
  const [activeTab, setActiveTab] = useState('diagnosis')

  const formatText = (text) => {
    if (!text) return null
    
    // Split content into lines
    const lines = text.split('\n')
    const elements = []
    let listItems = []
    let inList = false
    
    lines.forEach((line, i) => {
      // Skip empty lines
      if (!line.trim()) {
        if (inList && listItems.length > 0) {
          elements.push(
            <ul key={`list-${i}`} className="list-none space-y-2 my-4 ml-2">
              {listItems}
            </ul>
          )
          listItems = []
          inList = false
        }
        elements.push(<br key={`br-${i}`} />)
        return
      }

      // Main headers (#)
      if (line.startsWith('# ') && !line.startsWith('## ')) {
        if (inList && listItems.length > 0) {
          elements.push(
            <ul key={`list-${i}`} className="list-none space-y-2 my-4 ml-2">
              {listItems}
            </ul>
          )
          listItems = []
          inList = false
        }
        elements.push(
          <h2 key={i} className="text-2xl font-bold text-emerald-800 mt-6 mb-4">
            {line.replace(/^#\s*/, '')}
          </h2>
        )
        return
      }
      
      // Sub headers (##)
      if (line.startsWith('## ')) {
        if (inList && listItems.length > 0) {
          elements.push(
            <ul key={`list-${i}`} className="list-none space-y-2 my-4 ml-2">
              {listItems}
            </ul>
          )
          listItems = []
          inList = false
        }
        elements.push(
          <h3 key={i} className="text-xl font-bold text-emerald-700 mt-5 mb-3">
            {line.replace(/^##\s*/, '')}
          </h3>
        )
        return
      }

      // Smaller headers (###)
      if (line.startsWith('### ')) {
        if (inList && listItems.length > 0) {
          elements.push(
            <ul key={`list-${i}`} className="list-none space-y-2 my-4 ml-2">
              {listItems}
            </ul>
          )
          listItems = []
          inList = false
        }
        elements.push(
          <h4 key={i} className="text-lg font-semibold text-emerald-600 mt-4 mb-2">
            {line.replace(/^###\s*/, '')}
          </h4>
        )
        return
      }

      // Bullet points (-, *, •)
      if (line.match(/^\s*[-*•]\s+/)) {
        const content = line.replace(/^\s*[-*•]\s+/, '')
        listItems.push(
          <li key={`item-${i}`} className="flex items-start gap-3">
            <span className="text-emerald-500 font-bold text-lg mt-0.5">•</span>
            <span className="text-gray-700 flex-1">{formatInlineMarkdown(content)}</span>
          </li>
        )
        inList = true
        return
      }

      // Numbered lists (1. 2. etc)
      if (line.match(/^\s*\d+\.\s+/)) {
        const number = line.match(/^\s*(\d+)\./)[1]
        const content = line.replace(/^\s*\d+\.\s+/, '')
        listItems.push(
          <li key={`item-${i}`} className="flex items-start gap-3">
            <span className="text-emerald-600 font-bold">{number}.</span>
            <span className="text-gray-700 flex-1">{formatInlineMarkdown(content)}</span>
          </li>
        )
        inList = true
        return
      }

      // Close list if we're in one and hit regular text
      if (inList && listItems.length > 0) {
        elements.push(
          <ul key={`list-${i}`} className="list-none space-y-2 my-4 ml-2">
            {listItems}
          </ul>
        )
        listItems = []
        inList = false
      }

      // Bold text on its own line (**text**)
      if (line.match(/^\*\*.+\*\*$/)) {
        elements.push(
          <p key={i} className="font-bold text-gray-800 mt-3 mb-2">
            {line.replace(/\*\*/g, '')}
          </p>
        )
        return
      }

      // Regular paragraph with inline formatting
      elements.push(
        <p key={i} className="text-gray-700 mb-3 leading-relaxed">
          {formatInlineMarkdown(line)}
        </p>
      )
    })

    // Add any remaining list items
    if (inList && listItems.length > 0) {
      elements.push(
        <ul key="list-final" className="list-none space-y-2 my-4 ml-2">
          {listItems}
        </ul>
      )
    }

    return elements
  }

  const formatInlineMarkdown = (text) => {
    const parts = []
    let currentText = text
    let key = 0

    // Replace markdown with temporary markers
    currentText = currentText.replace(/\*\*(.+?)\*\*/g, '|||BOLD|||$1|||ENDBOLD|||')
    currentText = currentText.replace(/__(.+?)__/g, '|||BOLD|||$1|||ENDBOLD|||')
    currentText = currentText.replace(/\*(.+?)\*/g, '|||ITALIC|||$1|||ENDITALIC|||')
    currentText = currentText.replace(/_(.+?)_/g, '|||ITALIC|||$1|||ENDITALIC|||')
    currentText = currentText.replace(/`(.+?)`/g, '|||CODE|||$1|||ENDCODE|||')

    // Split and create elements
    const segments = currentText.split('|||')
    
    segments.forEach((segment) => {
      if (segment.startsWith('BOLD')) {
        parts.push(<strong key={key++} className="font-bold text-gray-900">{segment.replace('BOLD', '')}</strong>)
      } else if (segment.startsWith('ENDBOLD') || segment.startsWith('ENDITALIC') || segment.startsWith('ENDCODE')) {
        // Skip end markers
      } else if (segment.startsWith('ITALIC')) {
        parts.push(<em key={key++} className="italic text-gray-800">{segment.replace('ITALIC', '')}</em>)
      } else if (segment.startsWith('CODE')) {
        parts.push(
          <code key={key++} className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded text-sm font-mono">
            {segment.replace('CODE', '')}
          </code>
        )
      } else if (segment) {
        parts.push(<span key={key++}>{segment}</span>)
      }
    })

    return parts.length > 0 ? parts : text
  }

  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return 'text-green-600'
    if (confidence >= 60) return 'text-yellow-600'
    return 'text-orange-600'
  }

  const getConfidenceBg = (confidence) => {
    if (confidence >= 80) return 'bg-green-100 border-green-300'
    if (confidence >= 60) return 'bg-yellow-100 border-yellow-300'
    return 'bg-orange-100 border-orange-300'
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header with Image and Primary Diagnosis */}
      <div className="card mb-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Image */}
          <div>
            <img
              src={imagePreview}
              alt="Analyzed plant"
              className="w-full h-auto rounded-xl shadow-lg"
            />
          </div>

          {/* Primary Result */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="inline-block px-4 py-2 bg-emerald-100 rounded-full mb-4">
                <p className="text-emerald-700 font-semibold text-sm">DIAGNOSIS COMPLETE</p>
              </div>
              
              <h2 className="text-3xl font-bold text-gray-800 mb-4">
                {diagnosis.disease}
              </h2>

              <div className={`inline-flex items-center space-x-2 px-4 py-3 rounded-xl border-2 ${getConfidenceBg(diagnosis.confidence)} mb-6`}>
                <svg className={`w-6 h-6 ${getConfidenceColor(diagnosis.confidence)}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <div>
                  <p className="text-xs text-gray-600">Confidence Level</p>
                  <p className={`text-2xl font-bold ${getConfidenceColor(diagnosis.confidence)}`}>
                    {diagnosis.confidence.toFixed(1)}%
                  </p>
                </div>
              </div>

              {/* Alternative Diagnoses */}
              {diagnosis.alternative_diagnoses && diagnosis.alternative_diagnoses.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-gray-600 mb-2">Alternative Possibilities:</p>
                  {diagnosis.alternative_diagnoses.map((alt, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 px-4 py-2 rounded-lg">
                      <span className="text-gray-700 text-sm">{alt.disease}</span>
                      <span className="text-gray-600 text-sm font-medium">{alt.confidence.toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={onReset}
              className="btn-secondary w-full mt-6 flex items-center justify-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span>Analyze Another Plant</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="card mb-8">
        <div className="flex border-b border-gray-200 mb-6">
          <button
            onClick={() => setActiveTab('diagnosis')}
            className={`px-6 py-3 font-semibold transition-colors relative ${
              activeTab === 'diagnosis'
                ? 'text-emerald-600'
                : 'text-gray-600 hover:text-emerald-500'
            }`}
          >
            Detailed Diagnosis
            {activeTab === 'diagnosis' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-500 to-teal-600"></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('treatment')}
            className={`px-6 py-3 font-semibold transition-colors relative ${
              activeTab === 'treatment'
                ? 'text-emerald-600'
                : 'text-gray-600 hover:text-emerald-500'
            }`}
          >
            Treatment Plan
            {activeTab === 'treatment' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-500 to-teal-600"></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('prevention')}
            className={`px-6 py-3 font-semibold transition-colors relative ${
              activeTab === 'prevention'
                ? 'text-emerald-600'
                : 'text-gray-600 hover:text-emerald-500'
            }`}
          >
            Prevention Tips
            {activeTab === 'prevention' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-500 to-teal-600"></div>
            )}
          </button>
        </div>

        {/* Tab Content */}
        <div className="prose max-w-none">
          {activeTab === 'diagnosis' && (
            <div className="space-y-4">
              <div className="flex items-start space-x-3 mb-6">
                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-2">About This Disease</h3>
                  <div className="text-gray-700">{formatText(diagnosis.diagnosis)}</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'treatment' && (
            <div className="space-y-4">
              <div className="flex items-start space-x-3 mb-6">
                <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-2">Treatment Recommendations</h3>
                  <div className="text-gray-700">{formatText(diagnosis.treatment)}</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'prevention' && (
            <div className="space-y-4">
              <div className="flex items-start space-x-3 mb-6">
                <div className="w-10 h-10 bg-cyan-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-2">Prevention Strategies</h3>
                  <div className="text-gray-700">{formatText(diagnosis.prevention)}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Chat Section */}
      <ChatSection 
        chatHistory={chatHistory}
        onSendMessage={onSendMessage}
        sessionId={sessionId}
      />

      {/* Important Notes */}
      <div className="card bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200 mt-8">
        <div className="flex items-start space-x-3">
          <svg className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <h4 className="font-bold text-amber-800 mb-2">Important Note</h4>
            <p className="text-amber-900 text-sm leading-relaxed">
              This diagnosis is AI-assisted and based on image analysis. For severe cases or persistent issues, 
              please consult a local agricultural extension officer or plant pathologist. Treatment effectiveness 
              may vary based on environmental conditions and plant health.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ResultSection
