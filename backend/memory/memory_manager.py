import json
import os
import math
import re
from datetime import datetime
from typing import List, Dict, Any, Optional

class MemoryManager:
    def __init__(self, storage_path: str = "backend/data/user_memory.json"):
        self.storage_path = storage_path
        # Ensure directories exist
        os.makedirs(os.path.dirname(self.storage_path), exist_ok=True)
        self.memory = {
            "threat_history": [],
            "user_preferences": {
                "alert_threshold": "medium",
                "theme": "dark"
            },
            "learning_history": []
        }
        self.load_memory()

    def load_memory(self):
        """Loads memory from local JSON file."""
        if os.path.exists(self.storage_path):
            try:
                with open(self.storage_path, "r", encoding="utf-8") as f:
                    self.memory = json.load(f)
            except Exception as e:
                print(f"Error loading memory: {e}. Starting fresh.")

    def save_memory(self):
        """Saves memory to local JSON file."""
        try:
            with open(self.storage_path, "w", encoding="utf-8") as f:
                json.dump(self.memory, f, indent=4, ensure_ascii=False)
        except Exception as e:
            print(f"Error saving memory: {e}")

    def add_threat(self, query: str, threat_type: str, risk_score: int, embedding: Optional[List[float]] = None):
        """Adds an analyzed threat to the history."""
        entry = {
            "id": len(self.memory["threat_history"]) + 1,
            "timestamp": datetime.utcnow().isoformat(),
            "query": query,
            "threat_type": threat_type,
            "risk_score": risk_score,
            "embedding": embedding
        }
        self.memory["threat_history"].append(entry)
        self.save_memory()

    def get_history(self) -> List[Dict[str, Any]]:
        """Returns the threat scan history (newest first)."""
        return sorted(self.memory["threat_history"], key=lambda x: x["timestamp"], reverse=True)

    def update_preference(self, key: str, value: Any):
        """Updates user preferences."""
        self.memory["user_preferences"][key] = value
        self.save_memory()

    def add_learning_record(self, topic: str, quiz_passed: bool, score: int):
        """Adds a concept learning record."""
        record = {
            "timestamp": datetime.utcnow().isoformat(),
            "topic": topic,
            "quiz_passed": quiz_passed,
            "score": score
        }
        self.memory["learning_history"].append(record)
        self.save_memory()

    @staticmethod
    def _cosine_similarity(vec1: List[float], vec2: List[float]) -> float:
        """Calculates Cosine Similarity between two embedding vectors."""
        if not vec1 or not vec2 or len(vec1) != len(vec2):
            return 0.0
        dot_product = sum(a * b for a, b in zip(vec1, vec2))
        norm1 = math.sqrt(sum(a * a for a in vec1))
        norm2 = math.sqrt(sum(b * b for b in vec2))
        if norm1 == 0.0 or norm2 == 0.0:
            return 0.0
        return dot_product / (norm1 * norm2)

    def _fallback_keyword_similarity(self, text1: str, text2: str) -> float:
        """Heuristic word-overlap similarity to use if embedding matches fail."""
        def tokenize(text):
            return set(re.findall(r"\w+", text.lower()))

        words1 = tokenize(text1)
        words2 = tokenize(text2)
        if not words1 or not words2:
            return 0.0
        intersection = words1.intersection(words2)
        union = words1.union(words2)
        return len(intersection) / len(union)

    def find_similar_threat(self, query: str, query_embedding: Optional[List[float]] = None) -> Optional[str]:
        """
        Searches historical threats to find similar items.
        Checks embeddings first, falls back to token overlap.
        """
        best_match = None
        highest_score = 0.0

        for entry in self.memory["threat_history"]:
            score = 0.0
            # 1. Try Cosine Similarity if embedding is provided
            if query_embedding and entry.get("embedding"):
                score = self._cosine_similarity(query_embedding, entry["embedding"])
                # Embedding match threshold
                match_threshold = 0.75
            else:
                # 2. Fall back to keyword token similarity
                score = self._fallback_keyword_similarity(query, entry["query"])
                match_threshold = 0.35

            if score > highest_score and score >= match_threshold:
                highest_score = score
                best_match = entry

        if best_match:
            return (
                f"Note: This looks similar to a previous {best_match['threat_type']} you checked "
                f"(\"{best_match['query'][:35]}...\"). The previous risk score was {best_match['risk_score']}/100."
            )
        return None
