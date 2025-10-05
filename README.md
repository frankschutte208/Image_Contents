# Image Describe - AI-Powered Image Description App

A modern web application that uses Llama 3.2 Vision to generate detailed descriptions of images. The app automatically handles model installation and provides a clean, intuitive interface for batch image processing.

## Features

- 🖼️ **Image Upload**: Drag & drop or click to select images (JPG, PNG, GIF, WebP)
- 🔄 **Auto-Resize**: Automatically resizes images while maintaining aspect ratio (10MB limit)
- 🤖 **AI Description**: Uses Llama 3.2 Vision for detailed image analysis
- 📦 **Auto-Installation**: Automatically downloads and installs the AI model
- 🎨 **Modern UI**: Clean, responsive design with real-time progress tracking
- 🚀 **Local Processing**: Runs entirely on your machine for privacy

## Automatic Model Installation

The app automatically handles the installation of the Llama 3.2 Vision model:

1. **First Run**: When you click "Describe Image" for the first time, the app will:
   - Check if Ollama is running
   - Detect if llama3.2-vision is installed
   - Automatically download the model (~7.8GB) if needed
   - Show real-time progress during download
   - Install and verify the model

2. **Subsequent Uses**: After the initial installation, descriptions will be instant

## Prerequisites

1. **Ollama**: Install Ollama from [ollama.com](https://ollama.com)
2. **Start Ollama**: Make sure Ollama is running on your machine

## Installation

1. Clone or download this repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open your browser to `http://localhost:3201`

## Usage

1. **Upload Image**: Drag & drop an image or click to browse
2. **Describe**: Click the "Describe Image" button
3. **Wait for Installation**: On first use, the app will download the AI model (one-time ~7.8GB download)
4. **Get Description**: Receive detailed AI-generated descriptions

## Technical Details

- **Frontend**: React with Vite
- **Port**: 3201 (as requested, not 3000)
- **Model**: llama3.2-vision (11B parameters)
- **API**: Direct connection to local Ollama instance
- **Image Processing**: Client-side resizing with Canvas API

## Model Information

- **Size**: ~7.8GB
- **Parameters**: 11B
- **Context Window**: 128K
- **Supported**: Text + Images → Text output
- **Languages**: English (for image tasks)

## Error Handling

The app provides clear error messages for common issues:
- Ollama not running
- Network connectivity issues
- Model installation failures
- Image processing errors

## Future Enhancements

The architecture is designed to support:
- Batch processing of multiple images
- Queue management for large image sets
- Export of descriptions
- Multiple model support
- Custom prompt templates

## Troubleshooting

**"Cannot connect to Ollama"**: Make sure Ollama is running on your machine
**"Model installation failed"**: Check your internet connection and disk space
**"Image too large"**: Images must be under 10MB

## License

MIT License - feel free to use and modify as needed.
