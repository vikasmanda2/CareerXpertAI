import sys
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Add the current directory to sys.path to import local modules
sys.path.append(os.getcwd())

# Mock/Initialize the vector_db in main
import main
from main import compute_match_payload
from vector_db import ResumeVectorDatabase
main.vector_db = ResumeVectorDatabase()

def test_full_pipeline():
    print("="*60)
    print("🧪 Testing Full Matching Pipeline (LLM + weights)")
    print("="*60)

    scenarios = [
        {
            "name": "Senior Developer - High Match",
            "job": "Senior Python Developer with 8 years of experience in Django, AWS, and PostgreSQL.",
            "resume": "Experienced Senior Lead with 9 years of professional development. Expertise in Python, Django, AWS S3/EC2, and PostgreSQL databases. Bachelor's in CS."
        },
        {
            "name": "Junior Developer - Experience Penalty",
            "job": "Senior Python Developer with 8 years of experience in Django and AWS.",
            "resume": "Junior Python Developer with 1 year experience. Familiar with Django basics and AWS. Bachelor's in Architecture."
        },
        {
            "name": "Total Mismatch - Semantic Threshold",
            "job": "Graphic Designer, Photoshop, Illustrator, UI/UX Design.",
            "resume": "Backend Engineer with 5 years experience in SQL, Node.js, and Docker."
        },
        {
            "name": "Partial Match - Skill Gap",
            "job": "React, TypeScript, Docker, Kubernetes, AWS.",
            "resume": "React Developer with 4 years experience. Skilled in TypeScript and JavaScript. No Cloud/DevOps exp."
        }
    ]

    for scenario in scenarios:
        print(f"\n--- Scenario: {scenario['name']} ---")
        try:
            payload = compute_match_payload(scenario['resume'], scenario['job'])
            
            print(f"   Final Overall Score: {payload['overallScore']}")
            print(f"   Hybrid Base Score: {payload['metadata']['hybrid_base_score']}")
            print(f"   Similarity Score: {payload['similarityScore']}")
            print(f"   Experience Score: {payload['experienceScore']} (Req: {payload['requiredExp']}, Can: {payload['candidateExp']})")
            print(f"   Education Score: {payload['educationScore']}")
            print(f"   Matched Skills: {', '.join(payload['matchedSkills'])[:100]}...")
            print(f"   Missing Skills: {', '.join(payload['missingTechnicalSkills'])[:100]}...")
            
            # Additional check for semantic threshold
            if payload['similarityScore'] < 0.55:
                print("   ℹ️ Note: Low semantic similarity penalty likely applied.")

        except Exception as e:
            print(f"   ❌ Error processing scenario: {e}")
            import traceback
            traceback.print_exc()

if __name__ == "__main__":
    test_full_pipeline()
