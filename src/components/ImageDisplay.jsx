import React, { useState, useEffect } from 'react'
import './ImageDisplay.css'
import { extractMetadata, formatExposureTime, formatFNumber, formatFocalLength } from '../utils/metadataUtils'

const ImageDisplay = ({ image, alt, fileInfo }) => {
  const [metadata, setMetadata] = useState(null)
  const [loading, setLoading] = useState(false)

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getFileName = (filePath) => {
    if (!filePath) return 'Unknown'
    return filePath.split('\\').pop().split('/').pop()
  }

  const getFileLocation = (filePath) => {
    if (!filePath) return 'Unknown'
    const parts = filePath.split('\\').join('/').split('/')
    parts.pop() // Remove filename
    return parts.join('/') || '/'
  }

  // Extract metadata when file changes
  useEffect(() => {
    if (fileInfo && fileInfo.file) {
      console.log('Starting metadata extraction for file:', fileInfo.file.name)
      setLoading(true)
      setMetadata(null)
      
      extractMetadata(fileInfo.file)
        .then(meta => {
          console.log('✅ Metadata extracted successfully:', meta)
          console.log('✅ ImageDescription found:', meta.iptcDescription)
          console.log('✅ Dimensions found:', meta.width, 'x', meta.height)
          setMetadata(meta)
          setLoading(false)
        })
        .catch(error => {
          console.error('❌ Metadata extraction failed:', error)
          setLoading(false)
          // Set basic metadata even if EXIF extraction fails
          setMetadata({
            fileName: fileInfo.file.name,
            fileSize: fileInfo.file.size,
            fileType: fileInfo.file.type,
            lastModified: fileInfo.file.lastModified,
            width: fileInfo.dimensions?.width,
            height: fileInfo.dimensions?.height,
            iptcDescription: null,
            hasDescription: false,
            extractionFailed: true
          })
        })
    }
  }, [fileInfo])

  return (
    <div className="image-display">
      <div className="image-container">
        <img 
          src={image} 
          alt={alt} 
          className="display-image"
          onLoad={(e) => {
            // Update dimensions when image loads
            if (fileInfo && fileInfo.setDimensions) {
              fileInfo.setDimensions({
                width: e.target.naturalWidth,
                height: e.target.naturalHeight
              })
            }
            // Also update metadata with dimensions
            setMetadata(prev => prev ? {
              ...prev,
              width: e.target.naturalWidth,
              height: e.target.naturalHeight
            } : null)
          }}
        />
      </div>
      
      {fileInfo && (
        <div className="image-info-panel">
          {/* Basic File Information */}
          <div className="info-section">
            <h4 className="info-section-title">File Information</h4>
            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">Filename:</span>
                <span className="info-value" title={fileInfo.name}>
                  {getFileName(fileInfo.name)}
                </span>
              </div>
              
              <div className="info-item">
                <span className="info-label">Location:</span>
                <span className="info-value" title={fileInfo.name}>
                  {getFileLocation(fileInfo.name)}
                </span>
              </div>
              
              <div className="info-item">
                <span className="info-label">Dimensions:</span>
                <span className="info-value">
                  {fileInfo.dimensions ? 
                    `${fileInfo.dimensions.width} × ${fileInfo.dimensions.height} px` : 
                    'Loading...'
                  }
                </span>
              </div>
              
              <div className="info-item">
                <span className="info-label">Size:</span>
                <span className="info-value">
                  {fileInfo.size ? formatFileSize(fileInfo.size) : 'Unknown'}
                </span>
              </div>
              
              <div className="info-item">
                <span className="info-label">Type:</span>
                <span className="info-value">
                  {fileInfo.type || 'Unknown'}
                </span>
              </div>
              
              <div className="info-item">
                <span className="info-label">Last Modified:</span>
                <span className="info-value">
                  {fileInfo.lastModified ? 
                    new Date(fileInfo.lastModified).toLocaleString() : 
                    'Unknown'
                  }
                </span>
              </div>
            </div>
          </div>

          {/* EXIF/IPTC Metadata */}
          {loading && (
            <div className="info-section">
              <p className="loading-text">Loading metadata...</p>
            </div>
          )}

          {metadata && (
            <>
              {/* IPTC Description - Highlighted */}
              {metadata.iptcDescription && (
                <div className="info-section highlight-section">
                  <h4 className="info-section-title">IPTC Description</h4>
                  <div className="description-content">
                    {metadata.iptcDescription}
                  </div>
                </div>
              )}

              {/* Camera Information */}
              {(metadata.make || metadata.model || metadata.software) && (
                <div className="info-section">
                  <h4 className="info-section-title">Camera Information</h4>
                  <div className="info-grid">
                    {metadata.make && (
                      <div className="info-item">
                        <span className="info-label">Make:</span>
                        <span className="info-value">{metadata.make}</span>
                      </div>
                    )}
                    {metadata.model && (
                      <div className="info-item">
                        <span className="info-label">Model:</span>
                        <span className="info-value">{metadata.model}</span>
                      </div>
                    )}
                    {metadata.software && (
                      <div className="info-item">
                        <span className="info-label">Software:</span>
                        <span className="info-value">{metadata.software}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Photo Settings */}
              {(metadata.fNumber || metadata.exposureTime || metadata.iso || metadata.focalLength) && (
                <div className="info-section">
                  <h4 className="info-section-title">Photo Settings</h4>
                  <div className="info-grid">
                    {metadata.fNumber && (
                      <div className="info-item">
                        <span className="info-label">Aperture:</span>
                        <span className="info-value">{formatFNumber(metadata.fNumber)}</span>
                      </div>
                    )}
                    {metadata.exposureTime && (
                      <div className="info-item">
                        <span className="info-label">Shutter:</span>
                        <span className="info-value">{formatExposureTime(metadata.exposureTime)}</span>
                      </div>
                    )}
                    {metadata.iso && (
                      <div className="info-item">
                        <span className="info-label">ISO:</span>
                        <span className="info-value">{metadata.iso}</span>
                      </div>
                    )}
                    {metadata.focalLength && (
                      <div className="info-item">
                        <span className="info-label">Focal Length:</span>
                        <span className="info-value">{formatFocalLength(metadata.focalLength)}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Additional IPTC Data */}
              {(metadata.iptcKeywords || metadata.iptcCopyright || metadata.iptcArtist || metadata.iptcTitle) && (
                <div className="info-section">
                  <h4 className="info-section-title">IPTC Metadata</h4>
                  <div className="info-grid">
                    {metadata.iptcTitle && (
                      <div className="info-item">
                        <span className="info-label">Title:</span>
                        <span className="info-value">{metadata.iptcTitle}</span>
                      </div>
                    )}
                    {metadata.iptcArtist && (
                      <div className="info-item">
                        <span className="info-label">Artist:</span>
                        <span className="info-value">{metadata.iptcArtist}</span>
                      </div>
                    )}
                    {metadata.iptcCopyright && (
                      <div className="info-item">
                        <span className="info-label">Copyright:</span>
                        <span className="info-value">{metadata.iptcCopyright}</span>
                      </div>
                    )}
                    {metadata.iptcKeywords && (
                      <div className="info-item">
                        <span className="info-label">Keywords:</span>
                        <span className="info-value">{metadata.iptcKeywords}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}


            </>
          )}

          {metadata && metadata.extractionFailed && (
            <div className="info-section">
              <p className="no-metadata-text">
                No embedded metadata found in this image. This could be due to:
                <br />• Image was processed/compressed and metadata was stripped
                <br />• Image format doesn't support EXIF/IPTC data
                <br />• Metadata extraction timed out
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default ImageDisplay
