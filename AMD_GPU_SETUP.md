# AMD GPU Configuration for AgriGenius RAG System

This document outlines the changes made to adapt the AgriGenius RAG (Retrieval-Augmented Generation) system for AMD GPU compatibility.

## Changes Made

### 1. RAG Generation Module

The main RAG generation module (`rag.py`) has been updated to use AMD GPU acceleration:

```python
# Configure for AMD GPU compatibility
gpu_options = {"num_gpu": 1, "gpu_driver": "amd"}
resp = requests.post(
    url,
    json={
        "model": OLLAMA_MODEL,
        "prompt": prompt,
        "stream": False,
        "options": gpu_options,
    },
    timeout=120,
)
```

### 2. Embeddings Module

The embeddings generation module (`embeddings.py`) has been updated to use AMD GPU acceleration:

```python
# Configure for AMD GPU compatibility
gpu_options = {"num_gpu": 1, "gpu_driver": "amd"}
for text in texts:
    resp = requests.post(
        url, 
        json={
            "model": OLLAMA_EMBED_MODEL, 
            "prompt": text,
            "options": gpu_options
        }, 
        timeout=30
    )
```

## Requirements

To use the AMD GPU acceleration:

1. Ensure you have the latest AMD drivers installed
2. Ensure ROCm is properly installed and configured
3. Ollama must be configured to use ROCm backend

## Troubleshooting

If you encounter issues with AMD GPU acceleration:

1. Verify that Ollama is using the correct GPU driver by checking the logs
2. Ensure your AMD GPU is supported by ROCm
3. Try reducing the batch size if you encounter memory issues

## Performance Notes

AMD GPU acceleration should significantly improve the performance of both:
- Text generation in the RAG system
- Embedding generation for document retrieval

For optimal performance, consider adjusting the `num_gpu` parameter based on your specific hardware configuration.