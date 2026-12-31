"""Extract searchable PDF-page text. Requires the pypdf Python package."""

import json
from pathlib import Path
from pypdf import PdfReader

root = Path(__file__).resolve().parent.parent
source = root / "docs" / "reference-books" / "Jyotih-Sara-Babu-Madhav-Prasad-Sharma.pdf"
destination = root / "src" / "lib" / "jyotish" / "jyotih-sara-pages.json"
reader = PdfReader(source)
pages = [{"page": i + 1, "text": page.extract_text().strip()} for i, page in enumerate(reader.pages)]
destination.write_text(json.dumps(pages, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"Extracted {len(pages)} PDF pages to {destination}")
