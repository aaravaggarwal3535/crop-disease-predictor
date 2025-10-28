import React from 'react'

const LoadingAnimation = () => {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="card text-center py-16">
        <div className="relative w-32 h-32 mx-auto mb-8">
          {/* Animated plant icon */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full animate-pulse"></div>
          </div>
          <div className="absolute inset-0 flex items-center justify-center animate-float">
            <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
        </div>

        <h3 className="text-2xl font-bold text-gray-800 mb-3">
          Analyzing Your Plant...
        </h3>
        <p className="text-gray-600 mb-8">
          Our AI is examining the image and preparing detailed insights
        </p>

        {/* Progress steps */}
        <div className="space-y-4 max-w-md mx-auto">
          <div className="flex items-center space-x-3 animate-pulse-slow">
            <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-left text-gray-700">Processing image...</p>
          </div>
          
          <div className="flex items-center space-x-3 animate-pulse-slow" style={{animationDelay: '0.5s'}}>
            <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <p className="text-left text-gray-700">Detecting disease...</p>
          </div>
          
          <div className="flex items-center space-x-3 animate-pulse-slow" style={{animationDelay: '1s'}}>
            <div className="w-8 h-8 rounded-full bg-cyan-500 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <p className="text-left text-gray-700">Generating recommendations...</p>
          </div>
        </div>

        {/* Loading bar */}
        <div className="w-full max-w-md mx-auto mt-8">
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 rounded-full animate-pulse" style={{width: '100%'}}></div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoadingAnimation
