from __future__ import annotations

from dataclasses import dataclass
from typing import Optional

import cv2


@dataclass
class EmotionDetector:
    """
    Wrapper around emotion detection backends.

    Preferred backend: DeepFace (more comprehensive, heavier).
    Optional fallback: FER (lighter; may vary by install).
    """

    backend: str = "auto"  # "auto" | "deepface" | "fer"

    def __post_init__(self) -> None:
        self._deepface = None
        self._fer = None

        if self.backend in ("auto", "deepface"):
            try:
                from deepface import DeepFace  # type: ignore

                self._deepface = DeepFace
                if self.backend == "deepface":
                    return
            except Exception:
                self._deepface = None
                if self.backend == "deepface":
                    raise

        if self.backend in ("auto", "fer"):
            try:
                try:
                    # fer<=22.x used to expose FER at top-level; newer builds may not.
                    from fer import FER  # type: ignore
                except Exception:  # pragma: no cover
                    from fer.fer import FER  # type: ignore

                self._fer = FER(mtcnn=False)
                if self.backend == "fer":
                    return
            except Exception:
                self._fer = None
                if self.backend == "fer":
                    raise

    def available(self) -> bool:
        return self._deepface is not None or self._fer is not None

    def get_emotion(self, face_bgr) -> str:
        """
        face_bgr: OpenCV BGR image (numpy array) cropped to a face region.
        Returns a lowercase emotion label (e.g., happy, sad, angry, fear, surprise, disgust, neutral).
        """
        if face_bgr is None:
            return "neutral"

        # Ensure non-empty ROI
        h, w = face_bgr.shape[:2]
        if h < 10 or w < 10:
            return "neutral"

        if self._deepface is not None:
            face_rgb = cv2.cvtColor(face_bgr, cv2.COLOR_BGR2RGB)
            try:
                result = self._deepface.analyze(
                    face_rgb,
                    actions=["emotion"],
                    enforce_detection=False,
                    silent=True,
                )
                if isinstance(result, list) and result:
                    dom = result[0].get("dominant_emotion")
                elif isinstance(result, dict):
                    dom = result.get("dominant_emotion")
                else:
                    dom = None
                return (dom or "neutral").strip().lower()
            except Exception:
                return "neutral"

        if self._fer is not None:
            try:
                # FER expects RGB
                face_rgb = cv2.cvtColor(face_bgr, cv2.COLOR_BGR2RGB)
                top = self._fer.top_emotion(face_rgb)
                if not top or top[0] is None:
                    return "neutral"
                return str(top[0]).strip().lower()
            except Exception:
                return "neutral"

        return "neutral"

