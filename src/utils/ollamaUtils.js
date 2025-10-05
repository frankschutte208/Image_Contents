/**
 * Check if Ollama is running and available
 * @returns {Promise<boolean>} - True if Ollama is available
 */
export const checkOllamaStatus = async () => {
  try {
    const response = await fetch('http://localhost:11434/api/tags', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })
    return response.ok
  } catch (error) {
    return false
  }
}

/**
 * Check if llama3.2-vision model is available
 * @returns {Promise<{available: boolean, modelName: string}>} - Object with availability status and model name
 */
export const checkModelAvailability = async () => {
  try {
    const response = await fetch('http://localhost:11434/api/tags')
    if (!response.ok) return { available: false, modelName: null }
    
    const data = await response.json()
    const models = data.models || []
    
    // Check for various possible model names
    const visionModel = models.find(model => 
      model.name.includes('llama3.2-vision') || 
      model.name.includes('llama3.2:vision') ||
      model.name.includes('llama3.2-vision:latest') ||
      model.name.includes('llama3.2-vision:11b')
    )
    
    return {
      available: !!visionModel,
      modelName: visionModel?.name || 'llama3.2-vision'
    }
  } catch (error) {
    return { available: false, modelName: 'llama3.2-vision' }
  }
}

/**
 * Pull the llama3.2-vision model with progress tracking
 * @param {Function} onProgress - Progress callback function
 * @returns {Promise<void>}
 */
export const pullModel = async (onProgress = null) => {
  try {
    const response = await fetch('http://localhost:11434/api/pull', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'llama3.2-vision',
        stream: true
      })
    })

    if (!response.ok) {
      throw new Error(`Failed to pull model: ${response.statusText}`)
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (line.trim()) {
          try {
            const data = JSON.parse(line)
            if (onProgress && data.status) {
              onProgress(data)
            }
          } catch (e) {
            // Ignore non-JSON lines
          }
        }
      }
    }

    return { success: true }
  } catch (error) {
    throw new Error(`Error pulling model: ${error.message}`)
  }
}

// Cache for model availability to avoid repeated API calls
let modelAvailabilityCache = {
  isAvailable: false,
  modelName: null,
  lastChecked: 0,
  cacheTimeout: 60000 // Cache for 1 minute
}

/**
 * Convert file to base64 for API transmission
 * @param {File} file - The image file
 * @returns {Promise<string>} - Base64 string
 */
const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const base64 = reader.result.split(',')[1] // Remove data:image/...;base64, prefix
      resolve(base64)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/**
 * Get cached model availability or check if cache is still valid
 * @returns {Promise<{available: boolean, modelName: string}>}
 */
const getCachedModelAvailability = async () => {
  const now = Date.now()
  
  // Return cached result if still valid
  if (modelAvailabilityCache.isAvailable && 
      (now - modelAvailabilityCache.lastChecked) < modelAvailabilityCache.cacheTimeout) {
    return {
      available: modelAvailabilityCache.isAvailable,
      modelName: modelAvailabilityCache.modelName
    }
  }

  // Cache expired or not available, check again
  const result = await checkModelAvailability()
  
  // Update cache
  modelAvailabilityCache = {
    isAvailable: result.available,
    modelName: result.modelName,
    lastChecked: now,
    cacheTimeout: 60000
  }

  return result
}

/**
 * Ensure llama3.2-vision model is available, install if needed
 * @param {Function} onProgress - Progress callback for installation
 * @returns {Promise<{modelName: string, wasInstalled: boolean}>}
 */
export const ensureModelAvailable = async (onProgress = null) => {
  try {
    // Check if Ollama is running
    const ollamaRunning = await checkOllamaStatus()
    if (!ollamaRunning) {
      throw new Error('Ollama is not running. Please start Ollama first.')
    }

    // Check if model is available (using cache)
    const { available, modelName } = await getCachedModelAvailability()
    
    if (available) {
      return { modelName, wasInstalled: false }
    }

    // Model not available, install it
    if (onProgress) {
      onProgress({ status: 'downloading', message: 'Downloading llama3.2-vision model (7.8GB)...' })
    }

    await pullModel((progress) => {
      if (onProgress) {
        if (progress.status === 'downloading') {
          onProgress({
            status: 'downloading',
            message: `Downloading: ${progress.completed || 0}/${progress.total || 1} layers`
          })
        } else if (progress.status === 'success') {
          onProgress({ status: 'installing', message: 'Installing model...' })
        }
      }
    })

    // Verify installation and update cache
    const { available: nowAvailable, modelName: installedModelName } = await checkModelAvailability()
    
    if (!nowAvailable) {
      throw new Error('Model installation failed. Please try again.')
    }

    // Update cache with new model info
    modelAvailabilityCache = {
      isAvailable: true,
      modelName: installedModelName,
      lastChecked: Date.now(),
      cacheTimeout: 60000
    }

    return { modelName: installedModelName, wasInstalled: true }
  } catch (error) {
    if (error.message.includes('fetch')) {
      throw new Error('Cannot connect to Ollama. Please make sure Ollama is running on localhost:11434')
    }
    throw error
  }
}

/**
 * Describe an image using Llama 3.2 Vision
 * @param {File} imageFile - The image file to describe
 * @param {Function} onProgress - Progress callback for model installation
 * @returns {Promise<string>} - The description text
 */
export const describeImage = async (imageFile, onProgress = null) => {
  try {
    // Ensure model is available (install if needed) - now uses caching
    const { modelName } = await ensureModelAvailable(onProgress)

    // Convert image to base64
    const base64Image = await fileToBase64(imageFile)

    if (onProgress) {
      onProgress({ status: 'analyzing', message: 'Analyzing image with AI...' })
    }

    // Make optimized API call to Ollama with GPU acceleration
    const response = await fetch('http://localhost:11434/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: modelName,
        messages: [
          {
            role: 'user',
            content: 'Please provide a detailed description of this image. Include information about objects, people, colors, composition, mood, and any other relevant details you can observe.',
            images: [base64Image]
          }
        ],
        stream: false,
        options: getOptimizedOptions()
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`API request failed: ${response.statusText} - ${errorText}`)
    }

    const data = await response.json()
    
    if (!data.message || !data.message.content) {
      throw new Error('Invalid response from Ollama API')
    }

    return data.message.content.trim()
  } catch (error) {
    if (error.message.includes('fetch')) {
      throw new Error('Cannot connect to Ollama. Please make sure Ollama is running on localhost:11434')
    }
    throw error
  }
}

/**
 * Get available models from Ollama
 * @returns {Promise<Array>} - Array of available models
 */
export const getAvailableModels = async () => {
  try {
    const response = await fetch('http://localhost:11434/api/tags')
    if (!response.ok) return []
    
    const data = await response.json()
    return data.models || []
  } catch (error) {
    return []
  }
}

/**
 * Get optimized options based on system capabilities
 * @returns {Object} - Optimized options for the API call
 */
const getOptimizedOptions = () => {
  return {
    // GPU acceleration and performance optimizations
    gpu_layers: -1,        // Use all available GPU layers
    num_ctx: 4096,         // Context window size
    num_predict: 512,      // Limit response length for faster processing
    temperature: 0.7,      // Balanced creativity vs consistency
    top_p: 0.9,           // Nucleus sampling
    top_k: 40,            // Top-k sampling
    repeat_penalty: 1.1,   // Reduce repetition
    num_thread: 0,        // Use all available CPU threads
    use_mmap: true,       // Memory mapping for faster model loading
    use_mlock: true,      // Lock model in memory for faster access
    num_batch: 512,       // Batch size for processing
    num_gqa: 1,           // Grouped query attention
    low_vram: false,      // Use full VRAM if available
    f16_kv: true,         // Use 16-bit for key-value cache
    logits_all: false,    // Don't return all logits (faster)
    vocab_only: false,    // Load full model, not just vocab
    embedding_only: false // Full inference, not just embeddings
  }
}

/**
 * Clear the model availability cache (useful for debugging or when models change)
 */
export const clearModelCache = () => {
  modelAvailabilityCache = {
    isAvailable: false,
    modelName: null,
    lastChecked: 0,
    cacheTimeout: 60000
  }
}
