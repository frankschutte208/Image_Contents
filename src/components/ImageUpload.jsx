import React, { useCallback } from 'react'
import './ImageUpload.css'

const ImageUpload = ({ onImageSelect }) => {
  const handleFileChange = useCallback((event) => {
    const file = event.target.files?.[0]
    if (file) {
      onImageSelect(file)
    }
  }, [onImageSelect])

  const handleDragOver = useCallback((event) => {
    event.preventDefault()
    event.stopPropagation()
  }, [])

  const handleDrop = useCallback((event) => {
    event.preventDefault()
    event.stopPropagation()
    
    const files = event.dataTransfer.files
    if (files.length > 0) {
      const file = files[0]
      if (file.type.startsWith('image/')) {
        onImageSelect(file)
      }
    }
  }, [onImageSelect])

  return (
    <div 
      className="image-upload"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div className="upload-content">
        <div className="upload-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7,10 12,15 17,10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
        </div>
        <h3>Upload Image</h3>
        <p>Drag and drop an image here, or click to browse</p>
        <p className="file-info">Supports: JPG, PNG, GIF, WebP (Max: 10MB)</p>
        
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="file-input"
          id="image-upload-input"
        />
        <label htmlFor="image-upload-input" className="upload-button">
          Choose File
        </label>
      </div>
    </div>
  )
}

export default ImageUpload
