"""Generate a read-only PDF/web comparison for G1 episodes 3-5."""
from pathlib import Path
from pypdf import PdfReader
import json
import re

ROOT = Path(__file__).resolve().parents[1]
SEASON = ROOT.parent / "output/Transformers_G1_English_Scripts/Season_1"
OUT = ROOT / "work/pdf-review"
OUT.mkdir(parents=True, exist_ok=True)

def clean(text):
    return re.sub(r"\s+", " ", text).strip()

for number in (3, 4, 5):
    source = next(SEASON.glob(f"{number:02}*Dialogue script.pdf"))
    episode = json.loads((ROOT / f"dist/data/episodes/s1e{number:02}.json").read_text(encoding="utf-8"))
    translations = json.loads((ROOT / f"dist/data/translations/s1e{number:02}.json").read_text(encoding="utf-8"))
    reader = PdfReader(source)
    parts = [f"EPISODE {number:02} | {source.name} | {len(reader.pages)} pages | {len(episode['dialogue'])} web turns"]
    for page_number, page in enumerate(reader.pages, 1):
        text = page.extract_text() or ""
        turns = [line for line in episode["dialogue"] if line.get("page") == page_number]
        parts.extend([
            f"\n===== PDF PAGE {page_number} | extracted source =====",
            text,
            "===== WEB RECORDS ON THIS PAGE =====",
        ])
        for turn in turns:
            translation = translations.get("lines", {}).get(turn["id"], "[MISSING TRANSLATION]")
            parts.append(f"{turn['id']} [{turn['speaker']}] {turn['en']} || {translation}")
    (OUT / f"{number:02}-comparison.txt").write_text("\n".join(parts) + "\n", encoding="utf-8")
    print(f"Episode {number}: {len(reader.pages)} pages, {len(episode['dialogue'])} turns, wrote {OUT / f'{number:02}-comparison.txt'}")
