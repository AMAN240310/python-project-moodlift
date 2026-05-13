from __future__ import annotations

import os
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Tuple


@dataclass
class FaceRecognizer:
    """
    Known-face matcher using `face_recognition` encodings.

    Directory structure:
      known_faces/
        arjun.jpg
        priya.png

    Name is derived from filename stem.
    """

    known_faces_dir: str
    tolerance: float = 0.5
    _known_encodings: List = field(default_factory=list, init=False)
    _known_names: List[str] = field(default_factory=list, init=False)
    _available: bool = field(default=False, init=False)

    def __post_init__(self) -> None:
        try:
            import face_recognition  # type: ignore

            self._fr = face_recognition
            self._available = True
        except Exception:
            self._fr = None
            self._available = False
            return

        self.reload()

    def available(self) -> bool:
        return self._available and len(self._known_encodings) > 0

    def reload(self) -> None:
        if not self._available:
            return
        self._known_encodings = []
        self._known_names = []

        if not os.path.isdir(self.known_faces_dir):
            return

        exts = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}
        for fn in sorted(os.listdir(self.known_faces_dir)):
            path = os.path.join(self.known_faces_dir, fn)
            if not os.path.isfile(path):
                continue
            _, ext = os.path.splitext(fn.lower())
            if ext not in exts:
                continue

            name = os.path.splitext(fn)[0]
            try:
                img = self._fr.load_image_file(path)
                encs = self._fr.face_encodings(img)
                if not encs:
                    continue
                self._known_encodings.append(encs[0])
                self._known_names.append(name)
            except Exception:
                continue

    def match(self, rgb_frame, face_location: Tuple[int, int, int, int]) -> Optional[str]:
        """
        face_location: (top, right, bottom, left) in the given rgb_frame coordinates.
        """
        if not self.available():
            return None

        try:
            encs = self._fr.face_encodings(rgb_frame, known_face_locations=[face_location])
            if not encs:
                return None
            face_encoding = encs[0]
            matches = self._fr.compare_faces(self._known_encodings, face_encoding, tolerance=self.tolerance)
            if True not in matches:
                return None
            # Best match by distance
            dists = self._fr.face_distance(self._known_encodings, face_encoding)
            best_i = int(dists.argmin())  # numpy array
            if matches[best_i]:
                return self._known_names[best_i]
        except Exception:
            return None
        return None

