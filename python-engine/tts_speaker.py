from __future__ import annotations

import time
from dataclasses import dataclass
from typing import Optional


@dataclass
class TTSSpeaker:
    enabled: bool = False
    min_interval_s: float = 6.0
    _last_spoken_t: float = 0.0

    def __post_init__(self) -> None:
        self._engine = None
        if not self.enabled:
            return
        try:
            import pyttsx3  # type: ignore

            self._engine = pyttsx3.init()
        except Exception:
            self._engine = None
            self.enabled = False

    def available(self) -> bool:
        return self.enabled and self._engine is not None

    def say(self, text: str, *, now: Optional[float] = None) -> None:
        if not self.available():
            return
        if not text:
            return
        if now is None:
            now = time.time()
        if (now - self._last_spoken_t) < self.min_interval_s:
            return
        self._last_spoken_t = now
        try:
            self._engine.say(text)
            self._engine.runAndWait()
        except Exception:
            # fail silently; TTS should never crash the app
            return

