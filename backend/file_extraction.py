"""Extract text from PDF, DOCX, and TXT files."""

import os
from typing import Tuple, Optional


def extract_text_from_file(file_path: str, content_type: str, filename: str) -> Tuple[str, Optional[str]]:
    """
    Extract plain text from a file.
    Returns (extracted_text, error_message).
    """
    ext = os.path.splitext(filename)[1].lower()

    # PDF
    if content_type == "application/pdf" or ext == ".pdf":
        try:
            from pypdf import PdfReader
            reader = PdfReader(file_path)
            parts = []
            for page in reader.pages:
                text = page.extract_text()
                if text:
                    parts.append(text)
            return ("\n".join(parts)).strip()[:50000], None
        except Exception as e:
            return "", str(e)

    # DOCX
    if (
        content_type == "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        or ext == ".docx"
    ):
        try:
            from docx import Document
            doc = Document(file_path)
            parts = [p.text for p in doc.paragraphs if p.text.strip()]
            return ("\n".join(parts)).strip()[:50000], None
        except Exception as e:
            return "", str(e)

    # DOC (legacy)
    if content_type == "application/msword" or ext == ".doc":
        return "", "Legacy .doc format not supported. Please use PDF or DOCX."

    # TXT
    if content_type == "text/plain" or ext == ".txt":
        try:
            with open(file_path, "r", encoding="utf-8", errors="replace") as f:
                return f.read().strip()[:50000], None
        except Exception as e:
            return "", str(e)

    return "", f"Unsupported format: {content_type or ext}"
