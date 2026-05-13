from __future__ import annotations

import argparse
import os
import time
from typing import List, Optional, Tuple

import cv2

from emotion_detector import EmotionDetector
from face_recognizer import FaceRecognizer
from feedback_engine import FeedbackEngine, normalize_emotion
from mood_logger import MoodLogger
from tts_speaker import TTSSpeaker


def emotion_color_bgr(emotion: str) -> Tuple[int, int, int]:
    emotion = normalize_emotion(emotion)
    return {
        "happy": (0, 255, 0),
        "sad": (255, 100, 0),
        "angry": (0, 0, 255),
        "fear": (0, 165, 255),
        "neutral": (180, 180, 180),
        "surprise": (0, 255, 255),
        "disgust": (180, 0, 180),
    }.get(emotion, (255, 255, 255))


def wrap_text(text: str, max_chars: int = 34) -> List[str]:
    words = (text or "").split()
    if not words:
        return [""]
    lines: List[str] = []
    cur: List[str] = []
    cur_len = 0
    for w in words:
        add = (len(w) + (1 if cur else 0))
        if cur_len + add > max_chars and cur:
            lines.append(" ".join(cur))
            cur = [w]
            cur_len = len(w)
        else:
            cur.append(w)
            cur_len += add
    if cur:
        lines.append(" ".join(cur))
    return lines[:3]


def detect_faces_locations(rgb_small, *, method: str, haar: Optional[cv2.CascadeClassifier]):
    if method == "face_recognition":
        try:
            import face_recognition  # type: ignore

            return face_recognition.face_locations(rgb_small, model="hog")
        except Exception:
            return []
    # haar fallback: returns (x,y,w,h) in BGR image; we pass RGB but same geometry
    if haar is None:
        return []
    gray = cv2.cvtColor(rgb_small, cv2.COLOR_RGB2GRAY)
    faces = haar.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(40, 40))
    # convert to (top,right,bottom,left)
    return [(y, x + w, y + h, x) for (x, y, w, h) in faces]


def main() -> int:
    ap = argparse.ArgumentParser(description="MoodLift — Real-Time Emotion Recognition + Uplifting Feedback")
    ap.add_argument("--camera", type=int, default=0, help="Webcam index (default: 0)")
    ap.add_argument("--scale", type=float, default=0.5, help="Downscale factor for processing (default: 0.5)")
    ap.add_argument("--backend", type=str, default="auto", choices=["auto", "deepface", "fer"], help="Emotion backend")
    ap.add_argument("--known-faces", type=str, default=os.path.join(os.path.dirname(__file__), "known_faces"))
    ap.add_argument("--no-face-recognition", action="store_true", help="Disable known-face matching")
    ap.add_argument("--log", action="store_true", help="Enable CSV mood logging")
    ap.add_argument("--log-path", type=str, default=os.path.join(os.path.dirname(__file__), "data", "mood_log.csv"))
    ap.add_argument("--tts", action="store_true", help="Enable text-to-speech feedback")
    ap.add_argument("--rotate-seconds", type=float, default=5.0, help="Rotate feedback every N seconds (default: 5)")
    ap.add_argument("--detector", type=str, default="auto", choices=["auto", "face_recognition", "haar"])
    args = ap.parse_args()

    # Emotion + feedback
    emotion_detector = EmotionDetector(backend=args.backend)
    feedback_engine = FeedbackEngine(rotate_every_s=args.rotate_seconds)
    speaker = TTSSpeaker(enabled=bool(args.tts))

    # Optional known-face recognition
    recognizer: Optional[FaceRecognizer] = None
    if not args.no_face_recognition:
        recognizer = FaceRecognizer(known_faces_dir=args.known_faces)

    # Mood logging
    logger: Optional[MoodLogger] = MoodLogger(args.log_path) if args.log else None

    # Face detection method selection
    haar = None
    detector_method = args.detector
    if detector_method == "auto":
        try:
            import face_recognition  # type: ignore

            detector_method = "face_recognition"
        except Exception:
            detector_method = "haar"

    if detector_method == "haar":
        haar_path = os.path.join(cv2.data.haarcascades, "haarcascade_frontalface_default.xml")
        haar = cv2.CascadeClassifier(haar_path)

    cap = cv2.VideoCapture(args.camera)
    if not cap.isOpened():
        raise RuntimeError(f"Could not open camera index {args.camera}")

    win = "MoodLift — press Q to quit | P to plot (if logging)"
    last_log_t_by_key = {}

    try:
        while True:
            ok, frame = cap.read()
            if not ok or frame is None:
                break

            scale = float(args.scale)
            if scale <= 0 or scale > 1:
                scale = 0.5

            small = cv2.resize(frame, (0, 0), fx=scale, fy=scale)
            rgb_small = cv2.cvtColor(small, cv2.COLOSR_BGR2RGB)

            face_locations = detect_faces_locations(rgb_small, method=detector_method, haar=haar)

            now = time.time()
            for i, (top, right, bottom, left) in enumerate(face_locations):
                # Map back to full frame coordinates
                top_f = int(top / scale)
                right_f = int(right / scale)
                bottom_f = int(bottom / scale)
                left_f = int(left / scale)

                # Clamp
                h, w = frame.shape[:2]
                top_f = max(0, min(h - 1, top_f))
                bottom_f = max(0, min(h, bottom_f))
                left_f = max(0, min(w - 1, left_f))
                right_f = max(0, min(w, right_f))

                face_bgr = frame[top_f:bottom_f, left_f:right_f]
                emotion = emotion_detector.get_emotion(face_bgr)
                emotion_n = normalize_emotion(emotion)

                name = None
                if recognizer is not None and recognizer.available() and detector_method == "face_recognition":
                    # Only do encoding if we're already using FR; Haar locations can be used too,
                    # but coordinate drift is common after scaling; keep this simple & stable.
                    try:
                        # Need full-res RGB for encoding
                        rgb_full = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                        name = recognizer.match(rgb_full, (top_f, right_f, bottom_f, left_f))
                    except Exception:
                        name = None

                key = name or f"face-{i}"
                feedback = feedback_engine.get_feedback(emotion_n, key=key, now=now)

                # Draw box
                color = emotion_color_bgr(emotion_n)
                cv2.rectangle(frame, (left_f, top_f), (right_f, bottom_f), color, 2)

                # Label line
                label = f"{name}: {emotion_n}" if name else emotion_n
                cv2.putText(
                    frame,
                    label,
                    (left_f, max(20, top_f - 10)),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.6,
                    color,
                    2,
                    cv2.LINE_AA,
                )

                # Feedback (wrapped)
                y0 = min(h - 10, bottom_f + 22)
                for li, line in enumerate(wrap_text(feedback, max_chars=38)):
                    y = y0 + li * 20
                    cv2.putText(
                        frame,
                        line,
                        (left_f, y),
                        cv2.FONT_HERSHEY_SIMPLEX,
                        0.55,
                        (255, 255, 255),
                        2,
                        cv2.LINE_AA,
                    )

                # Optional logging (throttle per key)
                if logger is not None:
                    last_t = last_log_t_by_key.get(key, 0.0)
                    if (now - last_t) >= 2.0:
                        logger.log(emotion_n, name=name or "")
                        last_log_t_by_key[key] = now

                # Optional TTS (throttled internally)
                if speaker.available():
                    greet = f"Hey {name}. " if name else ""
                    speaker.say(greet + feedback, now=now)

            cv2.imshow(win, frame)
            k = cv2.waitKey(1) & 0xFF
            if k in (ord("q"), ord("Q")):
                break
            if k in (ord("p"), ord("P")) and logger is not None:
                logger.plot_weekly_trend(days=7)

    finally:
        cap.release()
        cv2.destroyAllWindows()

    return 0


if __name__ == "__main__":
    raise SystemExit(main())

