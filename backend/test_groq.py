import os
from dotenv import load_dotenv
from groq import Groq

# Load environment
load_dotenv()
api_key = os.getenv("GROQ_API_KEY")

print("="*60)
print("🔍 Testing Groq API Connection")
print("="*60)

if not api_key:
    print("❌ ERROR: GROQ_API_KEY not found!")
    print("Please create a .env file with: GROQ_API_KEY=your_key_here")
    exit(1)

print(f"✅ API Key found: {api_key[:20]}...")

# Initialize client
client = Groq(api_key=api_key)

# Test 1: List available models
print("\n📋 Fetching available models...")
try:
    models = client.models.list()
    print(f"✅ Found {len(models.data)} models:")
    for model in models.data:
        print(f"   - {model.id}")
except Exception as e:
    print(f"❌ Error fetching models: {e}")

# Test 2: Try different models
test_models = [
    "llama-3.1-8b-instant",
    "llama-3.3-70b-versatile",
    "llama-3.1-70b-versatile",
    "mixtral-8x7b-32768",
    "gemma2-9b-it"
]

print("\n🧪 Testing models...")
for model_name in test_models:
    try:
        print(f"\nTesting: {model_name}")
        completion = client.chat.completions.create(
            model=model_name,
            messages=[{"role": "user", "content": "Say 'OK'"}],
            max_tokens=5,
        )
        response = completion.choices[0].message.content
        print(f"   ✅ Success! Response: {response}")
        print(f"   👉 USE THIS MODEL: {model_name}")
        break  # Found a working model
    except Exception as e:
        error_msg = str(e)
        if "does not exist" in error_msg or "model_not_found" in error_msg:
            print(f"   ❌ Model not available")
        else:
            print(f"   ❌ Error: {error_msg}")

print("\n" + "="*60)
print("✅ Test Complete!")
print("="*60)