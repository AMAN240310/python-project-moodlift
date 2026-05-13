from __future__ import annotations

import random
import time
from dataclasses import dataclass, field
from typing import Dict, List, Optional


DEFAULT_FEEDBACK: Dict[str, List[str]] = {
    "sad": [
        "Every storm runs out of rain. You're stronger than you feel right now.",
        "One small step is still progress. Be gentle with yourself today.",
        "This feeling won't last forever. Brighter moments are on the way.",
        "You matter. Take a slow breath—you're doing the best you can.",
        "It's okay to pause. Rest is part of moving forward.",
        "Your heart has carried you through tough days before—trust it again.",
    ],
    "angry": [
        "Take a deep breath. Your calm is your superpower.",
        "Pause, unclench your jaw, and soften your shoulders—you're in control.",
        "You can respond with strength, not heat. Give yourself a moment.",
        "Breathe in for four, out for six. Let the tension leave with the exhale.",
        "Your peace is worth protecting. Choose what helps you feel steady.",
        "Even strong emotions can pass—ride the wave, then regroup.",
    ],
    "fear": [
        "Courage isn't the absence of fear—it's taking the step anyway. You've got this.",
        "You're safer than you think in this moment. Focus on one thing you can do now.",
        "Bravery can be quiet. A small step forward is still brave.",
        "Name 3 things you can see, 2 you can feel, 1 you can hear. You're here, and you're okay.",
        "Fear is a signal, not a verdict. You can handle what's next.",
        "You've made it through uncertain moments before—this one too.",
    ],
    "happy": [
        "Your smile is contagious—keep spreading that energy.",
        "Keep shining. The world needs your light.",
        "This is your moment—enjoy it and share it.",
        "Hold onto this feeling. You're doing something right.",
        "Celebrate the little wins—they add up.",
        "Your good energy looks great on you.",
    ],
    "neutral": [
        "A fresh moment, a fresh start. What will you make of today?",
        "You’re steady and present—great place to begin.",
        "No rush. One clear intention can shape your whole day.",
        "Take a breath and reset. You're allowed to start again, anytime.",
        "Quiet focus is powerful. Keep going.",
        "Today can be simple and good. Choose one helpful thing next.",
    ],
    "surprise": [
        "Life is full of wonders—enjoy the ride.",
        "Unexpected moments can become great stories. Stay curious.",
        "Pause and take it in—new possibilities are opening.",
        "Let curiosity lead. You might discover something amazing.",
        "A surprise can be a gift. What good could come from this?",
        "Stay open—your day can still turn out beautifully.",
    ],
    "disgust": [
        "Shift your focus to what lifts you up—your attention is your power.",
        "You can step back from what drains you and choose something better.",
        "Protect your space—choose what feels clean and calm.",
        "Reset your mind: a sip of water, a breath, a fresh thought.",
        "You deserve good energy around you. Keep your standards high.",
        "Let it pass—then return to what matters to you.",
    ],
}


def normalize_emotion(label: str) -> str:
    if not label:
        return "neutral"
    label = label.strip().lower()
    aliases = {
        "fearful": "fear",
        "scared": "fear",
        "surprised": "surprise",
        "disgusted": "disgust",
    }
    return aliases.get(label, label)


@dataclass
class _RotatingPool:
    messages: List[str]
    index: int = 0

    def next(self) -> str:
        if not self.messages:
            return "You're doing great. Keep going."
        msg = self.messages[self.index % len(self.messages)]
        self.index = (self.index + 1) % len(self.messages)
        return msg


@dataclass
class FeedbackEngine:
    feedback: Dict[str, List[str]] = field(default_factory=lambda: {k: list(v) for k, v in DEFAULT_FEEDBACK.items()})
    rotate_every_s: float = 5.0
    _pools: Dict[str, _RotatingPool] = field(default_factory=dict, init=False)
    _last_rotate_by_key: Dict[str, float] = field(default_factory=dict, init=False)
    _last_message_by_key: Dict[str, str] = field(default_factory=dict, init=False)

    def __post_init__(self) -> None:
        for emotion, msgs in self.feedback.items():
            msgs = list(msgs)
            random.shuffle(msgs)
            self._pools[emotion] = _RotatingPool(messages=msgs)

    def get_feedback(self, emotion: str, *, key: Optional[str] = None, now: Optional[float] = None) -> str:
        """
        Returns a motivational message, rotating at most once per rotate interval for each key.

        - If key is None, rotation is global (single shared stream).
        - If key is provided (e.g., recognized name or "face-0"), each person rotates independently.
        """
        emotion = normalize_emotion(emotion)
        if now is None:
            now = time.time()
        key = key or "__global__"

        last_t = self._last_rotate_by_key.get(key, 0.0)
        if (now - last_t) < self.rotate_every_s and key in self._last_message_by_key:
            return self._last_message_by_key[key]

        pool = self._pools.get(emotion)
        if pool is None:
            pool = self._pools.get("neutral") or _RotatingPool(messages=["You're doing great. Keep going."])

        msg = pool.next()
        self._last_rotate_by_key[key] = now
        self._last_message_by_key[key] = msg
        return msg

