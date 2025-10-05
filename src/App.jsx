import React, { useState, useCallback } from 'react'
import ImageUpload from './components/ImageUpload'
import ImageDisplay from './components/ImageDisplay'
import DescriptionPanel from './components/DescriptionPanel'
import { resizeImage } from './utils/imageUtils'
import { describeImage } from './utils/ollamaUtils'
import './App.css'

function App() {
  const [selectedImage, setSelectedImage] = useState(null)
  const [resizedImage, setResizedImage] = useState(null)
  const [description, setDescription] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState(null)
  const [progressMessage, setProgressMessage] = useState('')
  const [imageDimensions, setImageDimensions] = useState(null)

  const handleImageSelect = useCallback(async (file) => {
    try {
      setError(null)
      setImageDimensions(null) // Reset dimensions
      
      // Check file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        throw new Error('Image size must be less than 10MB')
      }

      // Create preview URL
      const previewUrl = URL.createObjectURL(file)
      setSelectedImage({ file, previewUrl })

      // Resize image for display
      const resized = await resizeImage(file, { maxWidth: 800, maxHeight: 600 })
      setResizedImage(resized)
    } catch (err) {
      setError(err.message)
    }
  }, [])

  const handleDescribe = useCallback(async () => {
    if (!selectedImage) return

    try {
      setIsProcessing(true)
      setError(null)
      setDescription('')
      setProgressMessage('')

      const result = await describeImage(selectedImage.file, (progress) => {
        if (progress.status === 'downloading') {
          setProgressMessage(progress.message)
        } else if (progress.status === 'installing') {
          setProgressMessage('Installing model...')
        } else if (progress.status === 'analyzing') {
          setProgressMessage('Analyzing image with AI...')
        }
      })
      
      setDescription(result)
      setProgressMessage('')
    } catch (err) {
      setError(err.message)
      setProgressMessage('')
    } finally {
      setIsProcessing(false)
    }
  }, [selectedImage])

  return (
    <div className="app">
      <header className="app-header">
        <h1>Image Describe</h1>
        <p>Upload an image and get AI-powered descriptions using Llama 3.2 Vision</p>
      </header>

      <main className="app-main">
        <div className="left-panel">
          <ImageUpload onImageSelect={handleImageSelect} />
          {resizedImage && selectedImage && (
            <ImageDisplay 
              image={resizedImage} 
              alt="Selected image"
              fileInfo={{
                name: selectedImage.file.name,
                size: selectedImage.file.size,
                type: selectedImage.file.type,
                lastModified: selectedImage.file.lastModified,
                dimensions: imageDimensions,
                setDimensions: setImageDimensions,
                file: selectedImage.file
              }}
            />
          )}
        </div>

        <div className="right-panel">
          <DescriptionPanel
            onDescribe={handleDescribe}
            description={description}
            isProcessing={isProcessing}
            hasImage={!!selectedImage}
            progressMessage={progressMessage}
          />
        </div>
      </main>

      {error && (
        <div className="error-message">
          <strong>Error:</strong> {error}
        </div>
      )}
    </div>
  )
}

export default App
