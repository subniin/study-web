#!/usr/bin/env python3
"""Read-only extraction pipeline for D:\\학교 -> .cache/ and .cache/manifest.json.

Strictly read-only on the source directory. Never writes to src/ or public/.
Excludes the 5 D-grade subjects per DESIGN_SPEC.md User Decisions.
"""

from __future__ import annotations

import argparse
import json
import logging
import os
import re
import shutil
import subprocess
import sys
import unicodedata
import xml.etree.ElementTree as ET
import zipfile
from dataclasses import dataclass
from pathlib import Path
from typing import Any

logging.getLogger("pypdf").setLevel(logging.ERROR)

EXCLUDED_FOLDERS = {
    "공학윤리",
    "기창특",
    "소설창작입문",
    "어드벤처디자인",
    "자아와명상2",
}

SUBJECT_MAP: dict[str, tuple[str, str]] = {
    "데이터통신입문": ("data-comm", "dc"),
    "컴퓨터네트워크": ("computer-networks", "cn"),
    "운영체제": ("operating-systems", "os"),
    "컴퓨터구성": ("computer-organization", "co"),
    "시스템소프트웨어": ("system-software", "ss"),
    "알고리즘": ("algorithms", "algo"),
    "데이터베이스": ("databases", "db"),
    "자료구조": ("data-structures", "ds"),
    "심화프로그래밍": ("advanced-programming", "ap"),
    "프로그래밍언어론": ("programming-languages", "pl"),
    "딥러닝입문": ("deep-learning", "dl"),
    "머신러닝": ("machine-learning", "ml"),
    "컴퓨터그래픽스": ("computer-graphics", "cg"),
    "이산수학": ("discrete-math", "dm"),
    "공학선형대수학": ("linear-algebra", "la"),
    "확률및통계학입문": ("statistics", "stat"),
    "사람의 마음 알기": ("psychology", "psy"),
    "불교와인간": ("buddhism", "bud"),
    "자율사물입문": ("autonomous-things", "at"),
    "기타": ("extras", "ext"),
}

SKIP_DIRS = {
    ".git",
    "node_modules",
    "__pycache__",
    "build",
    "dist",
    ".ipynb_checkpoints",
    "bin",
    "obj",
    ".vs",
    ".idea",
    "_work",
    "_fig",
    "results",
    "data",
}

TEXT_EXTENSIONS = {
    ".pdf",
    ".docx",
    ".pptx",
    ".ipynb",
    ".md",
    ".txt",
    ".c",
    ".cpp",
    ".h",
    ".java",
    ".py",
    ".s",
}

NOISE_FILE_PATTERNS = [
    re.compile(r"^seq_\d+\.txt$", re.IGNORECASE),
    re.compile(r"^(br|km|rk)_output_\d+\.txt$", re.IGNORECASE),
    re.compile(r"^patterns_\d+\.txt$", re.IGNORECASE),
    re.compile(r"^(coverage_report|repeat_check_result|housing_data|sample)\.txt$", re.IGNORECASE),
    re.compile(r"^(intfile|srcfile|symtable)\.txt$", re.IGNORECASE),
]

LARGE_TEXTBOOK_PAGE_THRESHOLD = 150
LOW_DENSITY_THRESHOLD = 40.0
MALFORMED_RATIO_THRESHOLD = 0.03


def nfc(text: str) -> str:
    return unicodedata.normalize("NFC", text)


def find_pdftotext() -> str | None:
    found = shutil.which("pdftotext")
    if found:
        return found
    candidates = [
        r"C:\Program Files\Git\mingw64\bin\pdftotext.exe",
        r"C:\Program Files\Git\usr\bin\pdftotext.exe",
    ]
    for candidate in candidates:
        if os.path.isfile(candidate):
            return candidate
    return None


def natural_sort_key(text: str) -> list[Any]:
    parts = re.split(r"(\d+)", nfc(text).lower())
    return [int(p) if p.isdigit() else p for p in parts]


def detect_kind(rel_path: str, ext: str) -> str:
    norm = nfc(rel_path).replace("\\", "/")
    parts = norm.split("/")
    top = parts[0] if parts else ""
    if top == "교안":
        if "정리" in parts or "강의녹음" in parts or ext in {".md", ".txt"}:
            return "notes"
        if ext == ".ipynb":
            return "lab"
        return "slides"
    if top == "교재":
        return "textbook"
    if top == "족보":
        return "past-exam"
    if top == "과제":
        if ext in {".c", ".cpp", ".h", ".java", ".py", ".s", ".ipynb"}:
            return "code"
        return "assignment"
    return "reference"


def category_rank(rel_path: str, ext: str) -> int:
    norm = nfc(rel_path).replace("\\", "/")
    parts = norm.split("/")
    top = parts[0] if parts else ""
    if top == "교안":
        if ext == ".pdf":
            if "중간" in parts:
                return 10
            if "기말" in parts:
                return 11
            if "실습" in norm:
                return 15
            return 12
        if ext in {".md", ".txt"}:
            return 16
        return 18
    if top == "교재":
        return 20
    if top == "족보":
        return 30
    if top == "과제":
        if ext in {".pdf", ".docx", ".pptx", ".md"}:
            return 40
        return 45
    return 50


def is_fixed_ocr_target(subject_slug: str, rel_path: str) -> tuple[bool, str | None]:
    """Match DESIGN_SPEC.md Section 3.3 fixed OCR list without storing PII."""
    norm = nfc(rel_path).replace("\\", "/")
    lower = norm.lower()
    name = os.path.basename(norm)
    name_lower = name.lower()

    if not name_lower.endswith(".pdf"):
        return False, None

    if subject_slug == "operating-systems":
        if name_lower.startswith(("1-2.", "2-1.", "2-2.")):
            return True, "fixed:broken-glyph-mapping"

    if subject_slug == "linear-algebra" and "교재/" in norm:
        return True, "fixed:scanned-textbook"

    if subject_slug == "statistics" and "교재/" in norm:
        return True, "fixed:broken-embedded-ocr-textbook"

    if subject_slug == "extras" and "교재/" in norm:
        if "코딩 테스트" in name:
            return True, "fixed:scanned-textbook"
        if "토익" in name:
            return True, "fixed:scanned-textbook"

    if subject_slug == "discrete-math":
        return True, "fixed:image-based-slides-or-examples"

    if subject_slug == "computer-organization":
        co_targets = {
            "chap1-2.pdf",
            "chap1-3.pdf",
            "chap2-1.pdf",
            "chap5-1.pdf",
            "chap8.pdf",
            "chap9.pdf",
        }
        if name_lower in co_targets:
            return True, "fixed:image-based-slides"

    if subject_slug == "data-comm" and lower.endswith("족보/data.pdf"):
        return True, "fixed:image-past-exam"

    if subject_slug == "machine-learning" and "21년도_중간.pdf" in norm:
        return True, "fixed:image-past-exam"

    if subject_slug == "computer-graphics" and "그래픽스_기말.pdf" in norm:
        return True, "fixed:image-past-exam"

    if subject_slug == "algorithms" and norm.startswith("족보/") and "프로젝트" in name:
        return True, "fixed:image-past-exam"

    return False, None


def compute_malformed_ratio(text: str) -> float:
    """Measure ratio of malformed/garbled characters among non-whitespace chars."""
    non_ws = [ch for ch in text if not ch.isspace()]
    if not non_ws:
        return 0.0
    bad = 0
    for ch in non_ws:
        code = ord(ch)
        cat = unicodedata.category(ch)
        if ch == "\ufffd":
            bad += 1
        elif cat in {"Cc", "Cs", "Co", "Cn"}:
            bad += 1
        elif 0x0080 <= code <= 0x00FF and ch not in {"°", "±", "×", "÷", "µ", "·", "²", "³", "§"}:
            bad += 1
    return bad / len(non_ws)


def count_pdf_pages(pdf_path: Path, extracted_text: str) -> int:
    try:
        import pypdf

        reader = pypdf.PdfReader(str(pdf_path), strict=False)
        return len(reader.pages)
    except Exception:
        if extracted_text:
            return max(1, extracted_text.count("\x0c"))
        return 0


def extract_pdf(pdf_path: Path, pdftotext_bin: str | None) -> tuple[str, int, str | None]:
    text = ""
    err: str | None = None
    if pdftotext_bin:
        try:
            proc = subprocess.run(
                [pdftotext_bin, "-enc", "UTF-8", str(pdf_path), "-"],
                capture_output=True,
                timeout=120,
                check=False,
            )
            if proc.returncode == 0:
                text = proc.stdout.decode("utf-8", errors="replace")
            else:
                err = proc.stderr.decode("utf-8", errors="replace").strip()[:200]
        except Exception as exc:
            err = str(exc)

    if not text and not pdftotext_bin:
        try:
            import pypdf

            reader = pypdf.PdfReader(str(pdf_path), strict=False)
            chunks = [(page.extract_text() or "") for page in reader.pages]
            text = "\n\x0c\n".join(chunks)
        except Exception as exc:
            err = str(exc)

    pages = count_pdf_pages(pdf_path, text)
    return text, pages, err


def extract_docx(path: Path) -> str:
    """Extract paragraphs and tables from .docx via python-docx or XML fallback."""
    try:
        import docx

        doc = docx.Document(str(path))
        lines: list[str] = []
        for p in doc.paragraphs:
            if p.text.strip():
                lines.append(p.text.strip())
        for table in doc.tables:
            for row in table.rows:
                cells = [c.text.strip().replace("\n", " ") for c in row.cells]
                if any(cells):
                    lines.append(" | ".join(cells))
        return "\n".join(lines)
    except Exception:
        with zipfile.ZipFile(path) as zf:
            xml_bytes = zf.read("word/document.xml")
        root = ET.fromstring(xml_bytes)
        texts = [el.text for el in root.iter() if el.tag.endswith("}t") and el.text]
        return " ".join(texts)


def extract_pptx(path: Path) -> str:
    """Extract slide texts in slide order from .pptx."""
    with zipfile.ZipFile(path) as zf:
        slide_names = [
            name
            for name in zf.namelist()
            if re.match(r"^ppt/slides/slide\d+\.xml$", name)
        ]
        slide_names.sort(key=natural_sort_key)
        out: list[str] = []
        for idx, sname in enumerate(slide_names, start=1):
            root = ET.fromstring(zf.read(sname))
            texts = [el.text.strip() for el in root.iter() if el.tag.endswith("}t") and el.text and el.text.strip()]
            if texts:
                out.append(f"--- Slide {idx} ---\n" + "\n".join(texts))
        return "\n\n".join(out)


def extract_ipynb(path: Path) -> str:
    data = json.loads(path.read_text(encoding="utf-8", errors="replace"))
    cells = data.get("cells", [])
    out: list[str] = []
    for idx, cell in enumerate(cells, start=1):
        ctype = cell.get("cell_type", "unknown")
        src = "".join(cell.get("source", [])) if isinstance(cell.get("source"), list) else str(cell.get("source", ""))
        src = src.strip()
        if not src:
            continue
        out.append(f"--- Cell {idx} ({ctype}) ---\n{src}")
    return "\n\n".join(out)


def extract_plain_text(path: Path, max_bytes: int = 512 * 1024) -> str:
    raw = path.read_bytes()
    truncated = len(raw) > max_bytes
    if truncated:
        raw = raw[:max_bytes]
    for enc in ("utf-8-sig", "utf-8", "cp949", "euc-kr", "latin-1"):
        try:
            text = raw.decode(enc)
            if truncated:
                text += "\n\n[TRUNCATED: original file exceeded 512KB]"
            return text
        except UnicodeDecodeError:
            continue
    return raw.decode("utf-8", errors="replace")


@dataclass
class SourceFile:
    subject_folder: str
    subject_slug: str
    prefix: str
    abs_path: Path
    rel_path: str
    ext: str


def discover_files(source_root: Path) -> list[SourceFile]:
    discovered: list[SourceFile] = []
    for folder_name in sorted(os.listdir(source_root)):
        norm_folder = nfc(folder_name)
        if norm_folder in EXCLUDED_FOLDERS:
            continue
        if norm_folder not in SUBJECT_MAP:
            continue
        folder_path = source_root / folder_name
        if not folder_path.is_dir():
            continue
        slug, prefix = SUBJECT_MAP[norm_folder]

        subject_files: list[SourceFile] = []
        for dirpath, dirnames, filenames in os.walk(folder_path):
            dirnames[:] = sorted(d for d in dirnames if d not in SKIP_DIRS)
            for fname in sorted(filenames):
                ext = os.path.splitext(fname)[1].lower()
                if ext not in TEXT_EXTENSIONS:
                    continue
                if any(pat.match(nfc(fname)) for pat in NOISE_FILE_PATTERNS):
                    continue
                abs_path = Path(dirpath) / fname
                rel_path = os.path.relpath(abs_path, folder_path)
                subject_files.append(
                    SourceFile(
                        subject_folder=norm_folder,
                        subject_slug=slug,
                        prefix=prefix,
                        abs_path=abs_path,
                        rel_path=rel_path,
                        ext=ext,
                    )
                )

        subject_files.sort(key=lambda sf: (category_rank(sf.rel_path, sf.ext), natural_sort_key(sf.rel_path)))
        discovered.extend(subject_files)
    return discovered


def assign_ids(files: list[SourceFile]) -> list[tuple[str, SourceFile]]:
    """Assign compact deterministic IDs per subject, keeping L00/Lec0 at -00 so L01 is -01."""
    by_subject: dict[str, list[SourceFile]] = {}
    for sf in files:
        by_subject.setdefault(sf.subject_slug, []).append(sf)

    assigned: list[tuple[str, SourceFile]] = []
    for slug, sfiles in by_subject.items():
        used: set[str] = set()
        next_num = 1
        for sf in sfiles:
            name_nfc = nfc(sf.abs_path.name)
            # Keep L00_overview / Lec0_강의소개 as <prefix>-00 so L01/Lec1 aligns with -01 (e.g., dl-01)
            if (
                sf.ext == ".pdf"
                and nfc(sf.rel_path).replace("\\", "/").startswith("교안/")
                and re.search(r"(?:^|[_\s])(?:L00|Lec0)(?:[_\s.]|$)", name_nfc)
                and f"{sf.prefix}-00" not in used
            ):
                sid = f"{sf.prefix}-00"
            else:
                while f"{sf.prefix}-{next_num:02d}" in used:
                    next_num += 1
                sid = f"{sf.prefix}-{next_num:02d}"
                next_num += 1
            used.add(sid)
            assigned.append((sid, sf))
    return assigned


def run_extraction(source_root: Path, cache_dir: Path, force: bool = False) -> dict[str, Any]:
    cache_dir.mkdir(parents=True, exist_ok=True)
    pdftotext_bin = find_pdftotext()
    if not pdftotext_bin:
        print("WARN: pdftotext not found; falling back to pypdf", file=sys.stderr)

    existing_manifest: dict[str, Any] = {}
    manifest_path = cache_dir / "manifest.json"
    if manifest_path.is_file():
        try:
            existing_manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        except Exception:
            existing_manifest = {}
    existing_items: dict[str, Any] = existing_manifest.get("items", {})

    files = discover_files(source_root)
    assigned = assign_ids(files)

    manifest_items: dict[str, Any] = {}
    ocr_candidates: list[str] = []

    for sid, sf in assigned:
        out_txt = cache_dir / f"{sid}.txt"
        kind = detect_kind(sf.rel_path, sf.ext)
        pages: int | None = None
        err: str | None = None
        text = ""

        prev = existing_items.get(sid)
        can_reuse = (
            not force
            and prev
            and prev.get("source_path") == str(sf.abs_path)
            and out_txt.is_file()
            and prev.get("size_bytes") == sf.abs_path.stat().st_size
        )

        if can_reuse:
            text = out_txt.read_text(encoding="utf-8", errors="replace")
            pages = prev.get("pages")
        else:
            try:
                if sf.ext == ".pdf":
                    text, pages, err = extract_pdf(sf.abs_path, pdftotext_bin)
                elif sf.ext == ".docx":
                    text = extract_docx(sf.abs_path)
                elif sf.ext == ".pptx":
                    text = extract_pptx(sf.abs_path)
                elif sf.ext == ".ipynb":
                    text = extract_ipynb(sf.abs_path)
                else:
                    text = extract_plain_text(sf.abs_path)
            except Exception as exc:
                err = str(exc)
                text = ""

            out_txt.write_text(text, encoding="utf-8")

        char_count = len(text)
        non_ws_chars = sum(1 for ch in text if not ch.isspace())
        chars_per_page: float | None = None
        malformed_ratio = round(compute_malformed_ratio(text), 4)

        ocr_reasons: list[str] = []
        if sf.ext == ".pdf":
            if pages and pages > 0:
                chars_per_page = round(non_ws_chars / pages, 2)
            else:
                chars_per_page = 0.0

            fixed_match, fixed_reason = is_fixed_ocr_target(sf.subject_slug, sf.rel_path)
            if fixed_match and fixed_reason:
                ocr_reasons.append(fixed_reason)
            if chars_per_page < LOW_DENSITY_THRESHOLD:
                ocr_reasons.append(f"auto:low-density({chars_per_page}<{LOW_DENSITY_THRESHOLD})")
            if malformed_ratio > MALFORMED_RATIO_THRESHOLD:
                ocr_reasons.append(f"auto:malformed({malformed_ratio:.3f}>{MALFORMED_RATIO_THRESHOLD})")

        ocr_needed = len(ocr_reasons) > 0
        ocr_scope = "none"
        if ocr_needed:
            ocr_candidates.append(sid)
            if pages and pages >= LARGE_TEXTBOOK_PAGE_THRESHOLD:
                ocr_scope = "toc_only"
            else:
                ocr_scope = "full"

        # Preserve prior OCR completion status if already run
        prev_ocr_status = prev.get("ocr_status") if prev else None
        ocr_txt_path = cache_dir / "ocr" / f"{sid}.txt"
        if not ocr_needed:
            ocr_status = "not_needed"
        elif prev_ocr_status in {"done", "toc_only_done"} and ocr_txt_path.is_file():
            ocr_status = prev_ocr_status
        else:
            ocr_status = "pending"

        manifest_items[sid] = {
            "id": sid,
            "subject": sf.subject_slug,
            "subject_folder": sf.subject_folder,
            "kind": kind,
            "ext": sf.ext,
            "source_path": str(sf.abs_path),
            "rel_path": nfc(sf.rel_path).replace("\\", "/"),
            "cache_txt": f".cache/{sid}.txt",
            "size_bytes": sf.abs_path.stat().st_size,
            "pages": pages,
            "char_count": char_count,
            "non_ws_chars": non_ws_chars,
            "chars_per_page": chars_per_page,
            "malformed_ratio": malformed_ratio,
            "ocr_needed": ocr_needed,
            "ocr_reasons": ocr_reasons,
            "ocr_scope": ocr_scope,
            "ocr_status": ocr_status,
            "ocr_txt": f".cache/ocr/{sid}.txt" if ocr_needed else None,
            "ocr_pages_done": prev.get("ocr_pages_done", []) if prev else [],
            "extract_error": err,
        }

    manifest = {
        "version": 1,
        "source_root": str(source_root),
        "excluded_folders": sorted(EXCLUDED_FOLDERS),
        "subject_count": len(SUBJECT_MAP),
        "total_extracted": len(manifest_items),
        "ocr_candidate_count": len(ocr_candidates),
        "ocr_candidates": ocr_candidates,
        "items": manifest_items,
    }
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    return manifest


SUBJECT_DISPLAY_NAME: dict[str, str] = {slug: folder for folder, (slug, _) in SUBJECT_MAP.items()}

NON_NAME_WORDS = {
    "문제", "분반", "원리", "이름", "풀이", "학부", "홍길동", "중간", "기말", "과제",
    "실습", "보고서", "레포트", "족보", "컴구", "교안", "정리", "요약문", "프로젝트",
    "학년도", "컴퓨터", "과제물", "중간고", "기말고", "실습보", "심화프", "프로그",
    "시스템", "알고리", "운영체", "네트워", "데이터", "딥러닝", "머신러", "이산수",
    "컴퓨터구", "그래픽", "불교와", "자율사", "공선대", "확률및", "자료구", "제출용",
    "팀플", "발표", "대본", "초안", "양식", "수업", "코드", "참고", "해설", "답안",
}

KIND_LABEL_KO: dict[str, str] = {
    "slides": "교안",
    "notes": "정리",
    "lab": "실습 노트북",
    "textbook": "교재",
    "past-exam": "기출/족보",
    "assignment": "과제",
    "code": "실습 코드",
    "reference": "참고 자료",
}

STUDENT_ID_RE = re.compile(r"(?<!\d)(?:19|20)\d{8}(?!\d)")
NAME_NEAR_SID_RE = re.compile(
    r"(?:(?:19|20)\d{8}[_\s-]*([가-힣]{2,4})|([가-힣]{2,4})[_\s-]*(?:19|20)\d{8})"
)
EMAIL_RE = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
PERSONAL_EMAIL_DOMAINS = (
    "dgu.ac.kr",
    "dongguk.edu",
    "naver.com",
    "daum.net",
    "hanmail.net",
    "kakao.com",
    "gmail.com",
)
PHONE_RE = re.compile(r"(?:\+82-|0)1[016789]-[1-9]\d{2,3}-\d{4}\b")


def collect_pii_terms(manifest: dict[str, Any], cache_dir: Path) -> list[str]:
    """Discover personal identifiers from paths and extracted text for local .pii-denylist."""
    terms: set[str] = set()
    items = manifest.get("items", {})

    for item in items.values():
        rel_path = nfc(item.get("rel_path", ""))
        for sid_match in STUDENT_ID_RE.findall(rel_path):
            terms.add(sid_match)
        for g1, g2 in NAME_NEAR_SID_RE.findall(rel_path):
            cand = g1 or g2
            if cand and cand not in NON_NAME_WORDS and len(cand) >= 2:
                terms.add(cand)

        # Past-exam filenames that embed a 3-char Korean name: e.g. "<이름> 프로젝트 족보" or "*_컴구_<이름>.txt"
        stem = os.path.splitext(os.path.basename(rel_path))[0]
        if item.get("kind") == "past-exam":
            m_prefix = re.match(r"^([가-힣]{2,3})\s+프로젝트\s*족보", stem)
            if m_prefix and m_prefix.group(1) not in NON_NAME_WORDS:
                terms.add(m_prefix.group(1))
            m_suffix = re.search(r"_([가-힣]{3})$", stem)
            if m_suffix and m_suffix.group(1) not in NON_NAME_WORDS:
                terms.add(m_suffix.group(1))

        # Scan extracted text and OCR text for personal student IDs, names near IDs, emails, phones
        for txt_key in ("cache_txt", "ocr_txt"):
            rel_txt = item.get(txt_key)
            if not rel_txt:
                continue
            txt_path = Path(rel_txt)
            if not txt_path.is_file():
                txt_path = cache_dir.parent / rel_txt
            if not txt_path.is_file():
                continue
            text = txt_path.read_text(encoding="utf-8", errors="replace")

            for sid_match in STUDENT_ID_RE.findall(text):
                # Skip textbook placeholder IDs like 2000123456 or 1947247326 (timestamps)
                if sid_match.startswith(("201", "202")) and not sid_match.endswith("123456"):
                    terms.add(sid_match)
            for g1, g2 in NAME_NEAR_SID_RE.findall(text):
                cand = g1 or g2
                if cand and cand not in NON_NAME_WORDS and len(cand) == 3:
                    terms.add(cand)
            for email in EMAIL_RE.findall(text):
                domain = email.split("@", 1)[1].lower()
                if any(domain == d or domain.endswith("." + d) for d in PERSONAL_EMAIL_DOMAINS):
                    terms.add(email)
            for phone in PHONE_RE.findall(text):
                if not re.fullmatch(r"[01\s.-]+", phone):
                    terms.add(phone)

    return sorted(terms)


def sanitize_label(item: dict[str, Any], denylist_terms: list[str]) -> str:
    """Build a concise, human-readable, PII-free source label."""
    subj_name = SUBJECT_DISPLAY_NAME.get(item["subject"], item["subject"])
    rel = nfc(item["rel_path"]).replace("\\", "/")
    kind = item["kind"]
    stem = os.path.splitext(os.path.basename(rel))[0]

    # Strip student IDs, attached names, emails, phones, and any denylist terms
    cleaned = STUDENT_ID_RE.sub("", stem)
    for term in sorted(denylist_terms, key=len, reverse=True):
        if len(term) >= 2:
            cleaned = re.sub(re.escape(term), "", cleaned, flags=re.IGNORECASE)
    cleaned = EMAIL_RE.sub("", cleaned)
    cleaned = PHONE_RE.sub("", cleaned)

    # Remove semester/course brackets like [2026-2] CSC4023_DL_ or [SB-본강의]
    cleaned = re.sub(r"\[[^\]]*\]", " ", cleaned)
    cleaned = re.sub(r"(?:CSC|CSE)\d{4}[_\s-]*(?:DL|DC|CN)?[_\s-]*", " ", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"[_\s]+\d{6}[_\s]\d{6}\b", " ", cleaned)  # timestamp suffixes like _261105_113845
    cleaned = re.sub(r"[\u2013\u2014]", "-", cleaned)  # strip forbidden dashes
    cleaned = re.sub(r"[_]+", " ", cleaned)
    cleaned = re.sub(r"\s*-\s*$", "", cleaned)
    cleaned = re.sub(r"^\s*-\s*", "", cleaned)
    cleaned = re.sub(r"\(\s*\)", "", cleaned)
    cleaned = re.sub(r"\s{2,}", " ", cleaned).strip(" -_.")

    # Add parent folder context when filename alone is generic (e.g. "1", "Report", "Untitled")
    parent = os.path.basename(os.path.dirname(rel))
    parent_clean = STUDENT_ID_RE.sub("", parent)
    for term in sorted(denylist_terms, key=len, reverse=True):
        if len(term) >= 2:
            parent_clean = re.sub(re.escape(term), "", parent_clean, flags=re.IGNORECASE)
    parent_clean = re.sub(r"[_]+", " ", parent_clean).strip(" -_.")

    if not cleaned or cleaned.lower() in {"1", "2", "3", "4", "report", "untitled", "data", "code", "c"}:
        if parent_clean and parent_clean not in {"교안", "과제", "족보", "교재", "중간", "기말"}:
            cleaned = f"{parent_clean} {cleaned}".strip()
        elif cleaned.lower() == "data":
            cleaned = "기출 문제"
        elif cleaned.isdigit():
            cleaned = f"{cleaned}강"
        else:
            cleaned = KIND_LABEL_KO.get(kind, "자료")

    # Avoid repeating subject name if already starts with it
    if cleaned.startswith(subj_name):
        cleaned = cleaned[len(subj_name) :].strip(" -_.")

    kind_ko = KIND_LABEL_KO.get(kind, "자료")
    if kind_ko in cleaned:
        label = f"{subj_name} {cleaned}".strip()
    else:
        label = f"{subj_name} {cleaned} {kind_ko}".strip()

    # Final safety pass: ensure no forbidden dashes or duplicate spaces
    label = re.sub(r"[\u2013\u2014]", "-", label)
    label = re.sub(r"\s{2,}", " ", label).strip()
    return label


def write_sources_json(manifest: dict[str, Any], out_path: Path, denylist_terms: list[str]) -> int:
    sources: dict[str, Any] = {}
    for sid, item in manifest.get("items", {}).items():
        entry: dict[str, Any] = {
            "id": sid,
            "subject": item["subject"],
            "label": sanitize_label(item, denylist_terms),
            "kind": item["kind"],
        }
        if isinstance(item.get("pages"), int) and item["pages"] > 0:
            entry["pages"] = item["pages"]
        sources[sid] = entry

    payload = {
        "version": 1,
        "description": "원본 자료 ID와 개인정보를 제거한 표시 이름 목록 (20개 활성 과목).",
        "sources": sources,
    }
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return len(sources)


def write_denylist_file(denylist_terms: list[str], out_path: Path) -> int:
    header = [
        "# Local PII denylist (gitignored - NEVER commit)",
        "# Generated from D:\\학교 active subjects by scripts/extract.py",
    ]
    content = "\n".join(header + denylist_terms) + "\n"
    out_path.write_text(content, encoding="utf-8")
    return len(denylist_terms)


def main() -> int:
    parser = argparse.ArgumentParser(description="Extract study materials from D:\\학교 to .cache/")
    parser.add_argument("--source", default=r"D:\학교", help="Read-only source root directory")
    parser.add_argument("--out", default=".cache", help="Output cache directory (gitignored)")
    parser.add_argument("--force", action="store_true", help="Re-extract all files even if cached")
    parser.add_argument("--write-sources", default="", help="Write PII-free sources.json to this path")
    parser.add_argument("--write-denylist", default="", help="Write local gitignored .pii-denylist to this path")
    args = parser.parse_args()

    source_root = Path(args.source)
    if not source_root.is_dir():
        print(f"ERROR: source directory not found: {source_root}", file=sys.stderr)
        return 1

    cache_dir = Path(args.out)
    manifest = run_extraction(source_root, cache_dir, force=args.force)
    print(
        f"Extraction complete: {manifest['total_extracted']} files across {manifest['subject_count']} subjects; "
        f"{manifest['ocr_candidate_count']} OCR candidate PDFs identified."
    )

    if args.write_sources or args.write_denylist:
        denylist_terms = collect_pii_terms(manifest, cache_dir)
        if args.write_denylist:
            count = write_denylist_file(denylist_terms, Path(args.write_denylist))
            print(f"Wrote {count} local PII denylist term(s) to {args.write_denylist}")
        if args.write_sources:
            count = write_sources_json(manifest, Path(args.write_sources), denylist_terms)
            print(f"Wrote {count} PII-free source entries to {args.write_sources}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
