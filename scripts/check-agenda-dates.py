"""List sources that need editorial review within a week, in Lombok time."""
from collections import defaultdict
from datetime import datetime, date, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo
import json
now = datetime.now(ZoneInfo("Asia/Makassar")).date()
data = json.loads((Path(__file__).resolve().parents[1] / "data/agenda.json").read_text())
due = defaultdict(list)
for row in data["weekly"]:
    if row.get("validFrom") == row.get("validUntil"):
        continue  # intentionally single-date entries
    if row.get("validUntil"):
        due[row["link"]].append(date.fromisoformat(row["validUntil"]))
for link, ends in due.items():
    last = max(ends)
    status = "expired" if last < now else "review" if last <= now + timedelta(days=7) else "scheduled"
    print(f"{status:10} {last}  {link}")
slots = [row for row in data["weekly"] if row.get("validUntil","9999-12-31") >= (now+timedelta(days=7)).isoformat()]
if not slots:
    print("Review studio sources. No copied classes are valid a week from now.")
    raise SystemExit(1)
