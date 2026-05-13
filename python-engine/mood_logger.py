from __future__ import annotations

import csv
import os
from dataclasses import dataclass
from datetime import datetime, timedelta
from typing import Dict, List, Tuple


@dataclass
class MoodLogger:
    csv_path: str

    def __post_init__(self) -> None:
        os.makedirs(os.path.dirname(self.csv_path), exist_ok=True)
        if not os.path.exists(self.csv_path):
            with open(self.csv_path, "w", newline="", encoding="utf-8") as f:
                w = csv.writer(f)
                w.writerow(["timestamp_iso", "emotion", "name"])

    def log(self, emotion: str, *, name: str = "") -> None:
        ts = datetime.now().isoformat(timespec="seconds")
        with open(self.csv_path, "a", newline="", encoding="utf-8") as f:
            w = csv.writer(f)
            w.writerow([ts, emotion, name])

    def read_last_days(self, days: int = 7) -> List[Tuple[datetime, str, str]]:
        cutoff = datetime.now() - timedelta(days=days)
        rows: List[Tuple[datetime, str, str]] = []
        if not os.path.exists(self.csv_path):
            return rows

        with open(self.csv_path, "r", newline="", encoding="utf-8") as f:
            r = csv.DictReader(f)
            for row in r:
                try:
                    ts = datetime.fromisoformat(row["timestamp_iso"])
                except Exception:
                    continue
                if ts < cutoff:
                    continue
                emotion = (row.get("emotion") or "").strip().lower() or "neutral"
                name = (row.get("name") or "").strip()
                rows.append((ts, emotion, name))
        return rows

    def plot_weekly_trend(self, days: int = 7) -> None:
        import matplotlib.pyplot as plt  # optional dependency

        data = self.read_last_days(days=days)
        if not data:
            print("No mood data to plot yet.")
            return

        # bucket by day (date)
        by_day: Dict[str, Dict[str, int]] = {}
        emotions = set()
        for ts, emo, _name in data:
            day = ts.date().isoformat()
            emotions.add(emo)
            by_day.setdefault(day, {})
            by_day[day][emo] = by_day[day].get(emo, 0) + 1

        days_sorted = sorted(by_day.keys())
        emotions_sorted = sorted(emotions)

        # stacked bar chart
        bottoms = [0] * len(days_sorted)
        for emo in emotions_sorted:
            vals = [by_day[d].get(emo, 0) for d in days_sorted]
            plt.bar(days_sorted, vals, bottom=bottoms, label=emo)
            bottoms = [b + v for b, v in zip(bottoms, vals)]

        plt.title(f"Mood trend (last {days} days)")
        plt.xlabel("Day")
        plt.ylabel("Detections")
        plt.xticks(rotation=45, ha="right")
        plt.legend()
        plt.tight_layout()
        plt.show()

