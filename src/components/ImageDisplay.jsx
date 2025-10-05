import React from 'react'
import './ImageDisplay.css'

const ImageDisplay = ({ image, alt }) => {
  return (
    <div className="image-display">
      <div className="image-container">
        <img 
          src={image} 
          alt={alt} 
          className="display-image"
        />
      </div>
    </div>
  )
}

export default ImageDisplay
