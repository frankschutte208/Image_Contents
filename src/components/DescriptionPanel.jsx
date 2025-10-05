import React from 'react'
import './DescriptionPanel.css'

const DescriptionPanel = ({ onDescribe, description, isProcessing, hasImage, progressMessage }) => {
  return (
    <div className="description-panel">
      <div className="panel-header">
        <h2>AI Description</h2>
        <p>Generate a detailed description of your image</p>
      </div>

      <div className="panel-content">
        <button
          className={`describe-button ${!hasImage ? 'disabled' : ''} ${isProcessing ? 'processing' : ''}`}
          onClick={onDescribe}
          disabled={!hasImage || isProcessing}
        >
          {isProcessing ? (
            <>
              <div className="spinner"></div>
              {progressMessage || 'Processing...'}
            </>
          ) : (
            <>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9"/>
              </svg>
              Describe Image
            </>
          )}
        </button>

        <div className="description-output">
          {isProcessing && progressMessage ? (
            <div className="progress-indicator">
              <div className="progress-icon">
                <div className="spinner large"></div>
              </div>
              <div className="progress-text">
                <h4>Installing AI Model</h4>
                <p>{progressMessage}</p>
                {progressMessage.includes('Downloading') && (
                  <div className="download-info">
                    <p>This is a one-time download of ~7.8GB. Future descriptions will be instant!</p>
                  </div>
                )}
              </div>
            </div>
          ) : description ? (
            <div className="description-text">
              <h3>Description:</h3>
              <p>{description}</p>
            </div>
          ) : (
            <div className="placeholder">
              <div className="placeholder-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                  <polyline points="7,10 12,15 17,10"/>
                  <line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
              </div>
              <p>Upload an image and click "Describe Image" to get started</p>
            </div>
          )}
        </div>

        {hasImage && !description && !isProcessing && (
          <div className="instructions">
            <h4>Ready to describe!</h4>
            <p>Your image is loaded and ready for AI analysis. Click the button above to generate a description.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default DescriptionPanel
