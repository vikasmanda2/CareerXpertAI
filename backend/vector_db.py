"""
Vector DB using FAISS + FastEmbed (Python 3.12 Safe)
Hybrid Skill Extraction (LLM + Regex) – FIXED VERSION
"""

import numpy as np
import faiss
from fastembed import TextEmbedding
from typing import List, Dict, Tuple
import os
from groq import Groq
import re


class ResumeVectorDatabase:

    def __init__(self, model_name="BAAI/bge-small-en-v1.5", dimension=384, api_key=None):
        print("Initializing Vector DB with FastEmbed")

        self.model_name = model_name
        self.dimension = dimension

        # Load embedding model
        self.model = TextEmbedding(model_name)

        # FAISS index
        self.index = faiss.IndexFlatIP(dimension)

        self.metadata = []
        self.id_counter = 0

        # Groq for LLM extraction
        self.api_key = api_key or os.getenv("GROQ_API_KEY")
        self.groq_client = Groq(api_key=self.api_key) if self.api_key else None

        if self.groq_client:
            print("Groq client initialized (LLM skill extraction enabled)")
        else:
            print("No API key → Using regex-only extraction")

        print("Model + FAISS ready\n")

    # ========================================
    # EMBEDDING
    # ========================================
    def generate_embedding(self, text: str) -> np.ndarray:
        embedding = list(self.model.embed([text]))[0]
        embedding = np.array(embedding).astype("float32")

        norm = np.linalg.norm(embedding)
        if norm > 0:
            embedding = embedding / norm

        return embedding

    # ========================================
    # ADD DOCUMENT
    # ========================================
    def add_document(self, text: str, doc_type: str):
        embedding = self.generate_embedding(text)
        self.index.add(np.array([embedding]))

        doc_id = self.id_counter
        self.metadata.append({
            "id": doc_id,
            "type": doc_type,
            "text": text[:500]
        })

        self.id_counter += 1
        return doc_id

    # ========================================
    # SIMILARITY
    # ========================================
    def calculate_similarity(self, text1: str, text2: str) -> float:
        emb1 = self.generate_embedding(text1)
        emb2 = self.generate_embedding(text2)
        return float(np.dot(emb1, emb2))

    # ========================================
    # MATCH FUNCTION
    # ========================================
    def match_resume_to_job(self, resume: str, job_description: str):

        job_id = self.add_document(job_description, "job")
        resume_id = self.add_document(resume, "resume")

        similarity = self.calculate_similarity(job_description, resume)

        matched, missing = self.extract_technical_skills(job_description, resume)

        keyword_overlap = len(matched) / max(len(matched) + len(missing), 1)

        final_score = int((similarity * 0.6 + keyword_overlap * 0.4) * 100)
        final_score = max(0, min(100, final_score))

        return {
            "final_score": final_score,
            "similarity_score": similarity,
            "matched_keywords": matched,
            "missing_keywords": missing,
            "job_id": job_id,
            "resume_id": resume_id,
            "model_used": self.model_name,
        }

    # ========================================
    # 🔥 HYBRID SKILL EXTRACTION (FIXED)
    # ========================================
    def extract_technical_skills(self, job_text: str, resume_text: str) -> Tuple[List[str], List[str]]:

        job_skills_llm = []
        resume_skills_llm = []

        # 1️⃣ LLM extraction (if available)
        if self.groq_client:
            try:
                job_skills_llm = self._extract_skills_with_llm(job_text)
                resume_skills_llm = self._extract_skills_with_llm(resume_text)
            except Exception as e:
                print(f"LLM extraction failed: {e}")

        # 2️⃣ Regex extraction (always run)
        job_skills_regex = self._extract_skills_regex(job_text)
        resume_skills_regex = self._extract_skills_regex(resume_text)

        # 3️⃣ Merge both
        job_skills = set(job_skills_llm) | set(job_skills_regex)
        resume_skills = set(resume_skills_llm) | set(resume_skills_regex)

        # 4️⃣ Normalize
        job_skills = {self._normalize_skill(s) for s in job_skills}
        resume_skills = {self._normalize_skill(s) for s in resume_skills}

        # 5️⃣ FINAL MATCH (FIXED)
        matched = sorted(job_skills & resume_skills)
        missing = sorted(job_skills - resume_skills)

        # Debug logs (remove in production)
        print("\n--- SKILL DEBUG ---")
        print("Job Skills:", job_skills)
        print("Resume Skills:", resume_skills)
        print("Matched:", matched)
        print("Missing:", missing)

        return matched, missing

    # ========================================
    # NORMALIZATION
    # ========================================
    def _normalize_skill(self, skill: str) -> str:
        skill = skill.lower().strip()

        aliases = {
            "node": "node.js",
            "nodejs": "node.js",
            "js": "javascript",
            "reactjs": "react",
            "nextjs": "next.js",
            "postgres": "postgresql",
            "k8s": "kubernetes",
            "amazon web services": "aws"
        }

        return aliases.get(skill, skill)

    # ========================================
    # LLM SKILL EXTRACTION
    # ========================================
    def _extract_skills_with_llm(self, text: str) -> List[str]:

        prompt = f"""
        Extract ONLY technical skills (programming languages, frameworks, tools, databases, cloud).
        Return comma-separated lowercase list.
        Text: {text[:3000]}
        """

        response = self.groq_client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.1,
            max_tokens=200,
        )

        skills = response.choices[0].message.content.strip()

        return [s.strip().lower() for s in skills.split(",") if s.strip()]

    # ========================================
    # REGEX SKILL EXTRACTION
    # ========================================
    def _extract_skills_regex(self, text: str) -> List[str]:

        SKILLS = [
            "python", "java", "sql", "excel", "power bi", "tableau",
            "numpy", "pandas", "machine learning", "deep learning",
            "react", "node.js", "express", "mongodb", "postgresql",
            "aws", "docker", "kubernetes", "javascript", "typescript",
            "html", "css", "flask", "django"
        ]

        text = text.lower()

        found = set()
        for skill in SKILLS:
            if skill in text:
                found.add(skill)

        return list(found)


# ========================================
# TEST
# ========================================
if __name__ == "__main__":
    db = ResumeVectorDatabase()

    job = "Looking for Python, SQL, AWS, Docker developer"
    resume = "Experienced in Python, SQL"

    result = db.match_resume_to_job(resume, job)

    print("\nRESULT")
    print(result)