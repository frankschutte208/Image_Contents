/**
 * Extract basic metadata from an image file
 * @param {File} file - The image file
 * @returns {Promise<Object>} - Basic metadata object
 */
export const extractMetadata = (file) => {
  return new Promise((resolve) => {
    const img = new Image()
    
    img.onload = () => {
      const metadata = {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        lastModified: file.lastModified,
        width: img.naturalWidth,
        height: img.naturalHeight,
        iptcDescription: null,
        hasDescription: false
      }
      
      resolve(metadata)
    }
    
    img.onerror = () => {
      const fallbackMetadata = {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        lastModified: file.lastModified,
        width: null,
        height: null,
        iptcDescription: null,
        hasDescription: false,
        extractionFailed: true
      }
      resolve(fallbackMetadata)
    }
    
    img.src = URL.createObjectURL(file)
  })
}

/**
 * Format EXIF exposure time
 * @param {number} exposureTime - EXIF exposure time value
 * @returns {string} - Formatted exposure time
 */
export const formatExposureTime = (exposureTime) => {
  if (!exposureTime) return 'Unknown'
  
  if (exposureTime < 1) {
    return `1/${Math.round(1/exposureTime)}s`
  } else {
    return `${exposureTime}s`
  }
}

/**
 * Format EXIF f-number
 * @param {number} fNumber - EXIF f-number value
 * @returns {string} - Formatted f-number
 */
export const formatFNumber = (fNumber) => {
  if (!fNumber) return 'Unknown'
  return `f/${fNumber}`
}

/**
 * Format EXIF focal length
 * @param {number} focalLength - EXIF focal length value
 * @returns {string} - Formatted focal length
 */
export const formatFocalLength = (focalLength) => {
  if (!focalLength) return 'Unknown'
  return `${focalLength}mm`
}
