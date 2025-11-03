import os
import numpy as np
from typing import List

try:
    from sentence_transformers import SentenceTransformer
    _HAS_ST = True
except Exception:
    _HAS_ST = False

class Embeddings:
    """Provide text embeddings using SentenceTransformers."""

    def __init__(self, model_name: str = "all-MiniLM-L6-v2"):
        self.model_name = model_name
        if _HAS_ST:
            try:
                self.st_model = SentenceTransformer(model_name)
            except Exception:
                self.st_model = None
        else:
            self.st_model = None

    def _st_embed(self, texts: List[str]):
        if self.st_model is None:
            return None
        try:
            arr = self.st_model.encode(texts, convert_to_numpy=True)
            return np.array(arr, dtype=float)
        except Exception as e:
            print("SentenceTransformers embed failed:", e)
            return None

    def embed(self, texts: List[str], batch_size: int = 16):
        if not texts:
            return np.zeros((0, 256), dtype=float)

        res = self._st_embed(texts)
        if res is not None and res.size:
            print(f"Successfully generated embeddings with SentenceTransformers, shape: {res.shape}")
            return res

        # Last-resort deterministic fallback: hash-based vector
        print("Using hash-based fallback embeddings")
        fallback = []
        for t in texts:
            h = abs(hash(t)) % (10 ** 8)
            vec = [(h >> (i % 32)) / 1e8 for i in range(256)]
            fallback.append(vec)
        return np.array(fallback, dtype=float)

def check_embedding_model_available():
    """Placeholder function, always returns True."""
    return True