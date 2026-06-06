from fastapi import FastAPI, HTTPException, Depends, File, Form, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import os
from datetime import datetime
from dotenv import load_dotenv
from groq import Groq
import re

# Import the vector database from your existing file
from vector_db import ResumeVectorDatabase
from db_mongo import get_db
from auth_security import hash_password, verify_password, create_access_token, decode_token
from file_extraction import extract_text_from_file
 
import uuid

try:
    from bson import ObjectId  # type: ignore
except Exception:  # pragma: no cover
    ObjectId = None


# Load environment variables from backend/.env explicitly.
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), ".env"))
api_key = os.getenv("GROQ_API_KEY")

print("\n" + "="*60)
print("DEBUG MODE - Checking Configuration")
print("="*60)
print(f"API Key loaded: {bool(api_key)}")
if api_key:
    print(f"API Key prefix: {api_key[:20]}...")
else:
    print("NO API KEY FOUND!")
print("="*60 + "\n")

# Initialize Groq client
try:
    client = Groq(api_key=api_key)
    print("Groq client initialized")
except Exception as e:
    print(f"Error initializing Groq client: {e}")
    client = None

# Initialize FastAPI app
app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Vector Database globally
vector_db = None

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

# File upload config
STORAGE_BASE = os.path.join(os.path.dirname(__file__), "storage")
ALLOWED_MIME = {
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/msword",
    "text/plain",
}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


def _serialize_user(user: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "id": str(user["_id"]),
        "email": user["email"],
        "name": user.get("name", ""),
        "createdAt": user.get("created_at"),
    }


def get_current_user(token: str = Depends(oauth2_scheme)) -> Dict[str, Any]:
    try:
        payload = decode_token(token)
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token payload")

    if ObjectId is None:
        raise HTTPException(status_code=500, detail="MongoDB driver not installed (missing bson/ObjectId)")

    db = get_db()
    user = db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

@app.on_event("startup")
async def startup_event():
    global vector_db
    print("\n" + "="*60)
    print("Initializing Vector Database...")
    print("="*60)
    try:
        vector_db = ResumeVectorDatabase()
        print("Vector Database initialized successfully!")
    except Exception as e:
        print(f"Error initializing Vector Database: {e}")
        import traceback
        traceback.print_exc()
        vector_db = None
    
    print("\n" + "="*60)
    print("FastAPI Application Started Successfully!")
    print("="*60)
    print("Server is ready to accept requests")
    print("="*60 + "\n")


# ============================================
# PYDANTIC MODELS
# ============================================
class EmailRequest(BaseModel):
    name: str
    company: str
    role: str
    purpose: str
    tone: str = "professional"

class LanguageRequest(BaseModel):
    language: str

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]

class ResumeMatchRequest(BaseModel):
    job_description: str
    resume: str


class AnalysisCreateRequest(BaseModel):
    resumeText: Optional[str] = None
    jobDescriptionText: Optional[str] = None
    resumeId: Optional[str] = None
    jobDescriptionId: Optional[str] = None
    resumeTitle: Optional[str] = None
    jobTitle: Optional[str] = None


class SignupRequest(BaseModel):
    email: str
    password: str
    name: str


class LoginRequest(BaseModel):
    email: str
    password: str


# ============================================
# API ENDPOINTS
# ============================================
@app.get("/")
async def root():
    print("Root endpoint called")
    return {
        "status": "running",
        "message": "Backend is running!",
        "api_key_loaded": bool(api_key),
        "groq_client": "initialized" if client else "failed",
        "vector_db": "initialized" if vector_db else "failed"
    }


@app.get("/health")
async def health_check():
    print("Health check endpoint called")
    
    if not vector_db:
        print("Vector Database not initialized")
        return {
            "status": "unhealthy",
            "error": "Vector Database failed to initialize",
            "vector_db": False
        }

    # Keep /health fast and non-blocking (no external API calls).
    return {
        "status": "healthy",
        "api_key_loaded": bool(api_key),
        "groq_client": "initialized" if client else "failed",
        "vector_db": "initialized",
        "vector_model": vector_db.model_name if vector_db else None,
    }


@app.post("/auth/signup")
async def signup(data: SignupRequest):
    db = get_db()
    email = data.email.strip().lower()
    if not email or not data.password:
        raise HTTPException(status_code=400, detail="Email and password are required")

    existing = db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=409, detail="Email already registered")

    user_doc = {
        "email": email,
        "password_hash": hash_password(data.password),
        "name": data.name.strip(),
        "created_at": datetime.utcnow(),
    }
    result = db.users.insert_one(user_doc)
    user_doc["_id"] = result.inserted_id

    token = create_access_token({"sub": str(result.inserted_id), "email": email}, expires_minutes=int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440")))
    return {"accessToken": token, "user": _serialize_user(user_doc)}


@app.post("/auth/login")
async def login(data: LoginRequest):
    db = get_db()
    email = data.email.strip().lower()
    user = db.users.find_one({"email": email})
    if not user or not verify_password(data.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    db.users.update_one({"_id": user["_id"]}, {"$set": {"last_login_at": datetime.utcnow()}})
    token = create_access_token({"sub": str(user["_id"]), "email": user["email"]}, expires_minutes=int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440")))
    return {"accessToken": token, "user": _serialize_user(user)}


@app.get("/auth/me")
async def me(current_user: Dict[str, Any] = Depends(get_current_user)):
    return {"user": _serialize_user(current_user)}


@app.post("/files/upload")
async def upload_file(
    file: UploadFile = File(...),
    type: str = Form(...),  # "resume" | "job_description"
    title: Optional[str] = Form(None),
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    if ObjectId is None:
        raise HTTPException(status_code=500, detail="MongoDB driver not installed")
    if type not in ("resume", "job_description"):
        raise HTTPException(status_code=400, detail="type must be 'resume' or 'job_description'")

    content_type = file.content_type or ""
    if content_type not in ALLOWED_MIME:
        ext = os.path.splitext(file.filename or "")[1].lower()
        if ext not in (".pdf", ".docx", ".doc", ".txt"):
            raise HTTPException(
                status_code=400,
                detail="Only PDF, DOCX, DOC, or TXT files allowed",
            )

    data = await file.read()
    if len(data) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File must be under 10MB")

    user_dir = os.path.join(STORAGE_BASE, "users", str(current_user["_id"]))
    subdir = "resumes" if type == "resume" else "job_descriptions"
    os.makedirs(os.path.join(user_dir, subdir), exist_ok=True)
    ext = os.path.splitext(file.filename or "file.txt")[1] or ".txt"
    safe_name = f"{uuid.uuid4().hex}{ext}"
    storage_path = os.path.join(user_dir, subdir, safe_name)

    with open(storage_path, "wb") as f:
        f.write(data)

    text_extracted, extract_err = extract_text_from_file(
        storage_path, content_type, file.filename or "file"
    )
    if extract_err and not text_extracted:
        os.remove(storage_path)
        raise HTTPException(status_code=400, detail=f"Could not extract text: {extract_err}")

    db = get_db()
    collection = db.resumes if type == "resume" else db.job_descriptions
    doc = {
        "user_id": current_user["_id"],
        "title": (title or file.filename or "Untitled").strip()[:200],
        "storage_path": storage_path,
        "original_filename": file.filename or "file",
        "content_type": content_type,
        "text_extracted": text_extracted[:50000],
        "created_at": datetime.utcnow(),
    }
    inserted = collection.insert_one(doc)
    return {
        "id": str(inserted.inserted_id),
        "title": doc["title"],
        "type": type,
        "createdAt": doc["created_at"],
        "text": text_extracted,
    }


@app.get("/files/resumes")
async def list_resumes(current_user: Dict[str, Any] = Depends(get_current_user)):
    if ObjectId is None:
        raise HTTPException(status_code=500, detail="MongoDB driver not installed")
    db = get_db()
    cursor = db.resumes.find({"user_id": current_user["_id"]}).sort("created_at", -1).limit(50)
    return {
        "items": [
            {
                "id": str(r["_id"]),
                "title": r.get("title"),
                "createdAt": r.get("created_at"),
            }
            for r in cursor
        ]
    }


@app.get("/files/job-descriptions")
async def list_job_descriptions(current_user: Dict[str, Any] = Depends(get_current_user)):
    if ObjectId is None:
        raise HTTPException(status_code=500, detail="MongoDB driver not installed")
    db = get_db()
    cursor = db.job_descriptions.find({"user_id": current_user["_id"]}).sort("created_at", -1).limit(50)
    return {
        "items": [
            {
                "id": str(j["_id"]),
                "title": j.get("title"),
                "createdAt": j.get("created_at"),
            }
            for j in cursor
        ]
    }


@app.get("/files/resumes/{file_id}")
async def get_resume_content(
    file_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    if ObjectId is None:
        raise HTTPException(status_code=500, detail="MongoDB driver not installed")
    try:
        oid = ObjectId(file_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid id")
    db = get_db()
    doc = db.resumes.find_one({"_id": oid, "user_id": current_user["_id"]})
    if not doc:
        raise HTTPException(status_code=404, detail="Resume not found")
    return {"id": str(doc["_id"]), "title": doc.get("title"), "text": doc.get("text_extracted", "")}


@app.get("/files/job-descriptions/{file_id}")
async def get_job_description_content(
    file_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    if ObjectId is None:
        raise HTTPException(status_code=500, detail="MongoDB driver not installed")
    try:
        oid = ObjectId(file_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid id")
    db = get_db()
    doc = db.job_descriptions.find_one({"_id": oid, "user_id": current_user["_id"]})
    if not doc:
        raise HTTPException(status_code=404, detail="Job description not found")
    return {"id": str(doc["_id"]), "title": doc.get("title"), "text": doc.get("text_extracted", "")}


def compute_match_payload(resume_text: str, job_text: str) -> Dict[str, Any]:
    if not vector_db:
        raise HTTPException(
            status_code=503,
            detail="Vector Database not initialized. Please check server logs.",
        )

    result = vector_db.match_resume_to_job(resume_text, job_text)

    job_lower = job_text.lower()
    resume_lower = resume_text.lower()

    # ============================
    #  SKILL EXTRACTION
    # ============================
    SKILLS_DB = [
"python", "java", "sql", "excel", "power bi", "tableau",
        "numpy", "pandas", "machine learning", "deep learning",
        "react", "node.js", "docker", "kubernetes", "aws",
        "javascript", "typescript", "mongodb"
]

    job_skills = [s for s in SKILLS_DB if s in job_lower]
    resume_skills = [s for s in SKILLS_DB if s in resume_lower]

    matched_keywords = list(set(job_skills) & set(resume_skills))
    missing_keywords = list(set(job_skills) - set(resume_skills))

    #  FALLBACK: if vector_db gives better results, merge
    if result.get("matched_keywords"):
        matched_keywords = list(set(matched_keywords + result["matched_keywords"]))

    if result.get("missing_keywords"):
        missing_keywords = list(set(missing_keywords + result["missing_keywords"]))

    # ============================
    # EXPERIENCE 
    # ============================
    job_exp_match = re.search(r"(\d+)(?:\s*[-to]+\s*\d+)?\s*(?:years?|yrs?)", job_lower)
    resume_exp_match = re.search(r"(\d+)\+?\s*(?:years?|yrs?)", resume_lower)

    required_exp = int(job_exp_match.group(1)) if job_exp_match else 0
    candidate_exp = int(resume_exp_match.group(1)) if resume_exp_match else 0

    # ============================
    #  EDUCATION FI
    # ============================
    education_keywords = ["bachelor", "b.tech", "bsc", "msc", "phd", "engineering"]
    has_education = any(k in resume_lower for k in education_keywords)
    has_certifications = "certified" in resume_lower or "certification" in resume_lower

    # ============================
    # SCORES
    # ============================
    matched_count = len(matched_keywords)
    missing_count = len(missing_keywords)
    total_skills = matched_count + missing_count

    skills_score = int((matched_count / total_skills * 100)) if total_skills > 0 else 0

    experience_score = 100 if required_exp == 0 else (
        100 if candidate_exp >= required_exp else
        85 if candidate_exp >= required_exp * 0.75 else
        max(0, min(100, int((candidate_exp / required_exp) * 70)))
    )

    education_score = 100 if has_education else 60

    refined_overall_score = int(
        (result["final_score"] * 0.8) +
        (experience_score * 0.15) +
        (education_score * 0.05)
    )

    # ============================
    #  SUGGESTIONS
    # ============================
    suggestions = []

    for skill in missing_keywords[:8]:
        suggestions.append({
            "id": skill,
            "title": f"Add {skill} to skills ",
            "impact": 8,
            "category": "skills",
        })

    if candidate_exp < required_exp:
        suggestions.append({
            "id": "experience",
            "title": f"Required {required_exp} yrs, you have {candidate_exp}",
            "impact": 10,
            "category": "experience",
        })

    if not has_certifications and skills_score < 80:
        suggestions.append({
            "id": "certifications",
            "title": "Add relevant certifications",
            "impact": 5,
            "category": "education",
        })
    
        
    00000000000
    # ============================
    # ============================
    print("Job Skills:", job_skills)
    print("Resume Skills:", resume_skills)
    print("Matched:", matched_keywords)
    print("Missing:", missing_keywords)

    max_improvement = sum(s["impact"] for s in suggestions)

    return {
        "success": True,
        "overallScore": refined_overall_score,
        "similarityPercent": refined_overall_score,
        "similarityScore": result["similarity_score"],
        "skillsScore": skills_score,
        "experienceScore": experience_score,
        "educationScore": education_score,
        "matchedSkills": matched_keywords,
        "missingTechnicalSkills": missing_keywords,
        "missingSkillsCount": missing_count,   # ✅ FIX ADDED
        "matchedSkillsCount": matched_count,   # ✅ EXTRA
        "skillsToAdd": suggestions,
        "suggestions": suggestions,
        "requiredExp": required_exp,
        "candidateExp": candidate_exp,
        "maxPossibleScore": min(100, refined_overall_score + max_improvement),
    }


@app.post("/api/match-resume")
async def match_resume(request: ResumeMatchRequest):
    """
    Match resume with job description using Vector Database
    Workflow: Text Input → Embedding Generation → Vector Database → Cosine Similarity
    """
    print("Resume matching endpoint called")
    print(f"   Job Description length: {len(request.job_description)}")
    print(f"   Resume length: {len(request.resume)}")
    
    if not vector_db:
        raise HTTPException(
            status_code=503, 
            detail="Vector Database not initialized. Please check server logs."
        )
    
    if not request.job_description.strip():
        raise HTTPException(status_code=400, detail="Job description cannot be empty")
    
    if not request.resume.strip():
        raise HTTPException(status_code=400, detail="Resume cannot be empty")
    
    try:
        payload = compute_match_payload(request.resume, request.job_description)

        # Backward-compatible keys for current frontend
        payload["missingSkills"] = payload["missingTechnicalSkills"]
        payload["improvements"] = [
            {
                "id": s["id"],
                "type": s.get("category", "general"),
                "title": s["title"],
                "description": s["title"],
                "impact": s["impact"],
            }
            for s in payload["suggestions"]
        ]
        return payload
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error during matching: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error processing resume match: {str(e)}")


@app.post("/analysis/create")
async def create_analysis(
    data: AnalysisCreateRequest,
    current_user: Dict[str, Any] = Depends(get_current_user),
):
    if ObjectId is None:
        raise HTTPException(status_code=500, detail="MongoDB driver not installed (missing bson/ObjectId)")

    resume_text = (data.resumeText or "").strip()
    job_text = (data.jobDescriptionText or "").strip()

    resume_title = data.resumeTitle
    job_title = data.jobTitle

    # Resolve from stored files if IDs provided
    if data.resumeId:
        try:
            oid = ObjectId(data.resumeId)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid resumeId")
        doc = get_db().resumes.find_one({"_id": oid, "user_id": current_user["_id"]})
        if not doc:
            raise HTTPException(status_code=404, detail="Resume not found")
        resume_text = (doc.get("text_extracted") or "").strip()
        resume_title = resume_title or doc.get("title")
    if data.jobDescriptionId:
        try:
            oid = ObjectId(data.jobDescriptionId)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid jobDescriptionId")
        doc = get_db().job_descriptions.find_one({"_id": oid, "user_id": current_user["_id"]})
        if not doc:
            raise HTTPException(status_code=404, detail="Job description not found")
        job_text = (doc.get("text_extracted") or "").strip()
        job_title = job_title or doc.get("title")

    if not resume_text or not job_text:
        raise HTTPException(
            status_code=400,
            detail="Provide resumeText+jobDescriptionText, or resumeId+jobDescriptionId",
        )

    analysis_payload = compute_match_payload(resume_text, job_text)

    db = get_db()
    doc = {
        "user_id": current_user["_id"],
        "resume_title": resume_title,
        "job_title": job_title,
        "resume_text": resume_text[:20000],
        "job_text": job_text[:20000],
        "result": analysis_payload,
        "created_at": datetime.utcnow(),
    }
    inserted = db.analyses.insert_one(doc)
    return {"id": str(inserted.inserted_id), **analysis_payload}


@app.get("/analysis")
async def list_analyses(current_user: Dict[str, Any] = Depends(get_current_user)):
    if ObjectId is None:
        raise HTTPException(status_code=500, detail="MongoDB driver not installed (missing bson/ObjectId)")
    db = get_db()
    cursor = db.analyses.find({"user_id": current_user["_id"]}).sort("created_at", -1).limit(50)
    items = []
    for a in cursor:
        items.append({
            "id": str(a["_id"]),
            "createdAt": a.get("created_at"),
            "resumeTitle": a.get("resume_title"),
            "jobTitle": a.get("job_title"),
            "overallScore": (a.get("result") or {}).get("overallScore"),
        })
    return {"items": items}


@app.get("/analysis/{analysis_id}")
async def get_analysis(analysis_id: str, current_user: Dict[str, Any] = Depends(get_current_user)):
    if ObjectId is None:
        raise HTTPException(status_code=500, detail="MongoDB driver not installed (missing bson/ObjectId)")
    db = get_db()
    try:
        oid = ObjectId(analysis_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid analysis id")
    a = db.analyses.find_one({"_id": oid, "user_id": current_user["_id"]})
    if not a:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return {"id": str(a["_id"]), "createdAt": a.get("created_at"), **(a.get("result") or {})}


@app.post("/generate-email")
async def generate_email(data: EmailRequest):
    print("Generate email endpoint called")
    print(f"   Name: {data.name}")
    print(f"   Company: {data.company}")
    print(f"   Purpose: {data.purpose}")
    
    if not client:
        raise HTTPException(status_code=503, detail="Groq client not initialized")
    
    prompt = f"""Write a {data.tone} cold email for outreach.

Recipient: {data.name}
Company: {data.company}
Role: {data.role}
Purpose: {data.purpose}

Make it concise and professional with a subject line."""

    try:
        print("Calling Groq API to generate email...")
        
        completion = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {
                    "role": "system",
                    "content": "You are an expert at writing professional cold emails."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.7,
            max_tokens=1024,
        )
        
        email = completion.choices[0].message.content
        print("Email generated successfully!")
        print(f"   Length: {len(email)} characters")
        
        return {"email": email}
    
    except Exception as e:
        print(f"Error generating email: {str(e)}")
        import traceback
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Failed to generate email: {str(e)}")

    
@app.post("/get-language-info")
async def get_language_info(data: LanguageRequest):
    print("Get language info endpoint called")
    print(f"   Language: {data.language}")

    if not client:
        return {"error": "Groq client not initialized"}

    # Improved prompt for better, diverse resources
    prompt = f"""
You are an expert programming educator.

Create a learning guide for *{data.language}*.

### Overview
Write 4-5 paragraphs about {data.language} - what it is, main uses, and key features.

### Best Learning Resources
Provide 7 diverse learning resources. Include different types:
- Interactive platforms (FreeCodeCamp, Codecademy, Exercism)
- Video courses (YouTube channels, Udemy, Coursera)
- Practice platforms (HackerRank, LeetCode, Codewars)
- Books and written tutorials
- Project-based learning sites

Format each as:
1. *Resource Name* - (URL)
   Description: one sentence why it's useful.

IMPORTANT: 
- DO NOT include W3Schools, GeeksforGeeks, or TutorialsPoint
- Use real URLs only
- Prioritize free, high-quality resources
- Include at least one interactive coding platform
- Include at least one video resource
- Include the official documentation
"""

    try:
        print("Calling Groq API...")
        completion = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {
                    "role": "system",
                    "content": "You are a helpful programming educator. Never recommend W3Schools, GeeksforGeeks, or TutorialsPoint. Focus on interactive, modern learning platforms."
                },
                {"role": "user", "content": prompt}
            ],
            temperature=0.5,  # Slightly higher for more variety
            max_tokens=2048,
        )

        response_text = completion.choices[0].message.content.strip()
        print("Response received!")

        # Split Overview and Resources
        parts = re.split(r'#+\s*Best Learning Resources', response_text, flags=re.IGNORECASE)
        documentation = parts[0].replace("### Overview", "").strip()
        resources_text = parts[1] if len(parts) > 1 else ""

        # Extract resources
        pattern = re.compile(
            r'\d+\.\s*\\(.?)\\\s-\s*\((https?://[^\s)]+)\).?Description:\s(.+)',
            re.IGNORECASE | re.DOTALL
        )

        matches = pattern.findall(resources_text)
        sources = []
        
        # Excluded domains filter
        excluded_domains = ['w3schools.com', 'geeksforgeeks.org', 'tutorialspoint.com']

        for name, url, desc in matches:
            # Skip if URL contains excluded domains
            if any(domain in url.lower() for domain in excluded_domains):
                print(f"Skipping excluded domain: {url}")
                continue
                
            sources.append({
                "name": name.strip(),
                "link": url.strip(),
                "description": desc.strip()
            })

        # If we got filtered down to nothing or very few, use curated fallbacks
        if len(sources) < 3:
            print("Not enough quality resources found. Adding curated list.")
            
            # Curated high-quality resources based on language
            lang_lower = data.language.lower()
            
            curated = {
                "python": [
                    {"name": "Python Official Tutorial", "link": "https://docs.python.org/3/tutorial/", "description": "Official Python tutorial from the source"},
                    {"name": "Real Python", "link": "https://realpython.com/", "description": "In-depth Python tutorials and articles"},
                    {"name": "Python on Exercism", "link": "https://exercism.org/tracks/python", "description": "Practice Python with coding exercises"},
                    {"name": "Corey Schafer Python Tutorials", "link": "https://www.youtube.com/c/Coreyms", "description": "Excellent YouTube Python tutorials"},
                    {"name": "Python on freeCodeCamp", "link": "https://www.freecodecamp.org/learn/scientific-computing-with-python/", "description": "Free interactive Python course"},
                ],
                "javascript": [
                    {"name": "MDN Web Docs", "link": "https://developer.mozilla.org/en-US/docs/Web/JavaScript", "description": "The definitive JavaScript reference"},
                    {"name": "JavaScript.info", "link": "https://javascript.info/", "description": "Modern JavaScript tutorial from basics to advanced"},
                    {"name": "freeCodeCamp JavaScript", "link": "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/", "description": "Interactive JavaScript certification"},
                    {"name": "JavaScript30", "link": "https://javascript30.com/", "description": "30 day vanilla JS coding challenge"},
                    {"name": "Eloquent JavaScript", "link": "https://eloquentjavascript.net/", "description": "Free book about JavaScript programming"},
                ],
                "java": [
                    {"name": "Oracle Java Tutorials", "link": "https://docs.oracle.com/javase/tutorial/", "description": "Official Java tutorials from Oracle"},
                    {"name": "Java Programming MOOC", "link": "https://java-programming.mooc.fi/", "description": "Free university-level Java course"},
                    {"name": "Hyperskill Java Track", "link": "https://hyperskill.org/tracks/17", "description": "Project-based Java learning"},
                    {"name": "Codecademy Java", "link": "https://www.codecademy.com/learn/learn-java", "description": "Interactive Java course"},
                ],
                "c++": [
                    {"name": "LearnCpp.com", "link": "https://www.learncpp.com/", "description": "Comprehensive free C++ tutorial"},
                    {"name": "cppreference", "link": "https://en.cppreference.com/", "description": "Detailed C++ reference documentation"},
                    {"name": "The Cherno C++ Series", "link": "https://www.youtube.com/playlist?list=PLlrATfBNZ98dudnM48yfGUldqGD0S4FFb", "description": "Excellent YouTube C++ series"},
                    {"name": "Exercism C++ Track", "link": "https://exercism.org/tracks/cpp", "description": "Practice C++ with mentored exercises"},
                ],
                "go": [
                    {"name": "Tour of Go", "link": "https://go.dev/tour/", "description": "Interactive introduction to Go"},
                    {"name": "Go by Example", "link": "https://gobyexample.com/", "description": "Hands-on Go examples"},
                    {"name": "Effective Go", "link": "https://go.dev/doc/effective_go", "description": "Official guide to writing clear Go code"},
                    {"name": "Gophercises", "link": "https://gophercises.com/", "description": "Free coding exercises for Go"},
                ],
                "rust": [
                    {"name": "The Rust Book", "link": "https://doc.rust-lang.org/book/", "description": "The official Rust programming book"},
                    {"name": "Rustlings", "link": "https://github.com/rust-lang/rustlings", "description": "Small exercises to learn Rust"},
                    {"name": "Rust by Example", "link": "https://doc.rust-lang.org/rust-by-example/", "description": "Learn Rust with examples"},
                    {"name": "Exercism Rust Track", "link": "https://exercism.org/tracks/rust", "description": "Practice Rust with mentorship"},
                ],
            }
            
            # Get curated resources for the language or use generic ones
            sources = curated.get(lang_lower, [
                {"name": f"{data.language} Official Documentation", "link": f"https://www.google.com/search?q={data.language}+official+documentation", "description": "Official documentation and guides"},
                {"name": f"freeCodeCamp {data.language}", "link": f"https://www.freecodecamp.org/news/search/?query={data.language}", "description": "Free tutorials and articles"},
                {"name": f"Exercism {data.language}", "link": f"https://exercism.org/tracks/{lang_lower}", "description": "Practice with coding exercises"},
                {"name": f"YouTube {data.language} Tutorials", "link": f"https://www.youtube.com/results?search_query={data.language}+tutorial", "description": "Video tutorials from various creators"},
                {"name": f"Coursera {data.language} Courses", "link": f"https://www.coursera.org/search?query={data.language}", "description": "University-level courses"},
            ])

        # Limit to 7 resources
        sources = sources[:7]
        
        print(f"Returning {len(sources)} unique resources")

        return {
            "documentation": documentation,
            "sources": sources
        }

    except Exception as e:
        print(f"Error: {e}")
        import traceback
        print(traceback.format_exc())
        return {"error": f"Failed to generate language info: {str(e)}"}  

SYSTEM_PROMPT = """You are a helpful assistant that can help with a wide range of topics including:
- Resume and job application assistance
- Document processing and analysis
- Email drafting and professional communication
- General knowledge questions
- Programming and technical topics

Be concise, helpful, and accurate in your responses."""

@app.post("/api/chat")
async def chat_endpoint(chat_request: ChatRequest):
    try:
        messages = [{"role": "system", "content": SYSTEM_PROMPT}]
        
        for msg in chat_request.messages:
            messages.append({"role": msg.role, "content": msg.content})
        
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=messages,
            temperature=0.7,
            max_tokens=1024,
            top_p=1,
            stream=False
        )
        
        assistant_message = response.choices[0].message
        return {"role": assistant_message.role, "content": assistant_message.content}
        
    except Exception as e:
        print(f"Error in chat endpoint: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    print("\n" + "="*60)
    print("Starting FastAPI Backend Server with Vector DB")
    print("="*60)
    print("Server will run on: http://127.0.0.1:8000")
    print("Test health: http://127.0.0.1:8000/health")
    print("Match endpoint: http://127.0.0.1:8000/api/match-resume")
    print("Press CTRL+C to stop the server")
    print("="*60 + "\n")
    
    try:
        uvicorn.run(app, host="127.0.0.1", port=8000, log_level="info")
    except Exception as e:
        print(f"\nServer failed to start: {e}")
        import traceback
        traceback.print_exc()
