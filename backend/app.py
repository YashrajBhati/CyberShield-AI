import os
import uvicorn
import random
import re
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize managers and agents
from backend.memory.memory_manager import MemoryManager
from backend.security.auth_manager import AuthManager
from backend.agents.coordinator_agent import CoordinatorAgent
from backend.models import (
    UserRegisterRequest, UserLoginRequest, ForgotPasswordRequest, 
    ResetPasswordRequest, UpdateThemeRequest
)
from fastapi import Header
from typing import Optional

memory_manager = MemoryManager()
auth_manager = AuthManager()
coordinator = CoordinatorAgent(memory_manager=memory_manager)

app = FastAPI(
    title="CyberShield AI API",
    description="Autonomous Cybersecurity Awareness and Threat Analysis Agent System",
    version="1.0.0"
)

# CORS configuration for local testing
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------------------------------------------
# Authentication API Endpoints
# -------------------------------------------------------------
@app.post("/api/auth/register")
def register_user(req: UserRegisterRequest):
    """Registers a new user account."""
    success, message, data = auth_manager.register_user(
        name=req.name,
        email=req.email,
        username=req.username,
        password=req.password
    )
    if not success:
        raise HTTPException(status_code=400, detail=message)
    return {"status": "success", "message": message, "data": data}

@app.post("/api/auth/login")
def login_user(req: UserLoginRequest):
    """Authenticates user with username or email, enforcing lockout rules."""
    success, message, data = auth_manager.login_user(
        login_identifier=req.login_identifier,
        password=req.password
    )
    if not success:
        raise HTTPException(status_code=401, detail=message)
    return {"status": "success", "message": message, "data": data}

@app.post("/api/auth/forgot-password")
def forgot_password(req: ForgotPasswordRequest):
    """Generates password reset token."""
    success, message, token = auth_manager.request_password_reset(req.email)
    return {"status": "success", "message": message, "reset_token": token}

@app.post("/api/auth/reset-password")
def reset_password(req: ResetPasswordRequest):
    """Resets user password using reset token."""
    success, message = auth_manager.reset_password(
        email=req.email,
        token=req.token,
        new_password=req.new_password
    )
    if not success:
        raise HTTPException(status_code=400, detail=message)
    return {"status": "success", "message": message}

@app.post("/api/auth/logout")
def logout_user():
    """Logs out user."""
    return {"status": "success", "message": "Logged out successfully."}

@app.get("/api/auth/me")
def get_current_user(authorization: Optional[str] = Header(None)):
    """Retrieves active user profile using JWT authorization header."""
    if not authorization or not authorization.startswith("Bearer "):
        return {"authenticated": False, "user": None}
    
    token = authorization.split(" ")[1]
    payload = auth_manager.decode_access_token(token)
    if not payload or "sub" not in payload:
        return {"authenticated": False, "user": None}
        
    user = auth_manager.get_user_by_id(payload["sub"])
    if not user:
        return {"authenticated": False, "user": None}
        
    return {"authenticated": True, "user": user}

@app.post("/api/auth/theme")
def sync_theme_preference(req: UpdateThemeRequest, authorization: Optional[str] = Header(None)):
    """Syncs theme selection to user's database profile."""
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ")[1]
        payload = auth_manager.decode_access_token(token)
        if payload and "sub" in payload:
            auth_manager.update_theme_preference(payload["sub"], req.theme)
            return {"status": "success", "message": f"Updated user theme to {req.theme}"}
            
    memory_manager.update_preference("theme", req.theme)
    return {"status": "success", "message": f"Updated guest theme to {req.theme}"}

# Request Models
class ScanRequest(BaseModel):
    text: str

class PreferenceRequest(BaseModel):
    key: str
    value: str

class LearningRecordRequest(BaseModel):
    topic: str
    quiz_passed: bool
    score: int

@app.post("/api/scan")
def scan_threat(request: ScanRequest):
    """
    Accepts raw text or URL input, sanitizes it, runs security routing,
    records the outcome in memory, and returns a validated analysis result.
    """
    try:
        response = coordinator.process_request(request.text)
        return response
    except Exception as e:
        print(f"Error processing scan request: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/history")
def get_scan_history():
    """Retrieves the history of scans from memory."""
    try:
        return memory_manager.get_history()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/preference")
def update_preference(request: PreferenceRequest):
    """Updates user configurations (e.g. theme, alert threshold)."""
    try:
        memory_manager.update_preference(request.key, request.value)
        return {"status": "success", "message": f"Updated preference: {request.key}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/learning")
def add_learning_record(request: LearningRecordRequest):
    """Saves quiz outcomes and topic progress in student memory."""
    try:
        memory_manager.add_learning_record(request.topic, request.quiz_passed, request.score)
        return {"status": "success", "message": "Saved educational record"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

from typing import List
from backend.models import SimulationScenario, SimulationGrade

class GradeRequest(BaseModel):
    scenario_id: str
    scenario_text: str
    user_response: str

class ReportRequest(BaseModel):
    query: str
    threat_type: str
    risk_score: int
    evidence: List[str]
    recommendation: str
    agent_trace: List[str]

# Predefined fallback scenarios for offline mode
MOCK_SCENARIOS = [
    SimulationScenario(
        id="scen_smish",
        category="Smishing (SMS Scam)",
        scenario_text="[USPS ALERT] Your package has been held at our regional sorting hub due to an incorrect ZIP code. Please update your address info within 24 hours at http://usps-delivery-status.info/tracking to avoid return-to-sender.",
        roleplay_prompt="How would you respond to this text message? Type your actions and reply."
    ),
    SimulationScenario(
        id="scen_job",
        category="Fake Internship / Remote Job Scam",
        scenario_text="Greetings! We reviewed your profile on LinkedIn and are pleased to approve you for our remote Data Entry Associate Internship position at $35/hour. To process your equipment stipend check, please send a message immediately to our HR Director on Telegram @GlobalCareersHR.",
        roleplay_prompt="How would you respond to this job approval email? Type your actions and reply."
    ),
    SimulationScenario(
        id="scen_harvest",
        category="Credential Harvesting Portal",
        scenario_text="[Netflix Security Notice] Your subscription billing payment has failed. Your service will be restricted starting tonight. To renew your membership, please sign in immediately and update your details at http://netflix-billing-portal.com/login.",
        roleplay_prompt="How would you respond to this email notification? Type your actions and reply."
    ),
    SimulationScenario(
        id="scen_bank",
        category="Urgent Banking Fraud Alert",
        scenario_text="CHASE FRAUD ALERT: We detected a suspicious charge of $840.12 at Walmart. If this was NOT you, reply NO or verify your debit card instantly at http://chase-security-restore.xyz/account to prevent card blocking.",
        roleplay_prompt="How would you respond to this SMS text warning? Type your actions and reply."
    )
]

# Set up Gemini Client for Simulator
api_key = os.getenv("GOOGLE_API_KEY")
use_mock = not api_key or "your_gemini_api_key" in api_key or api_key.strip() == ""
client = None
if not use_mock:
    try:
        from google import genai
        from google.genai import types
        client = genai.Client(api_key=api_key)
    except Exception:
        use_mock = True

@app.get("/api/simulator/scenario", response_model=SimulationScenario)
def get_simulation_scenario(category: str = None):
    """Generates or selects a roleplay cybersecurity threat scenario."""
    if use_mock:
        if category:
            matching = [s for s in MOCK_SCENARIOS if category.lower() in s.category.lower()]
            if matching:
                return matching[0]
        return random.choice(MOCK_SCENARIOS)
    
    # Online mode using Gemini
    try:
        from google.genai import types
        cat_str = category if category else random.choice(["Smishing", "Fake Job Scam", "Credential Harvesting", "Bank Alert"])
        prompt = (
            f"Generate a realistic cyber scam scenario (SMS, Email, or chat message) targeting a student, representing category '{cat_str}'. "
            "Return a JSON matching keys: id, category, scenario_text, roleplay_prompt. "
            "Example prompt: Tell the user how they should respond (e.g. 'How would you reply to this message?')."
        )
        response = client.models.generate_content(
            model=os.getenv("GEMINI_MODEL", "gemini-2.0-flash"),
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=SimulationScenario,
                temperature=0.7
            )
        )
        return SimulationScenario.model_validate_json(response.text)
    except Exception as e:
        print(f"Failed to generate scenario via LLM: {e}. Using mock scenario.")
        return random.choice(MOCK_SCENARIOS)

@app.post("/api/simulator/grade", response_model=SimulationGrade)
def grade_simulation_response(request: GradeRequest):
    """Evaluates the safety response of the student and returns a scorecard grade."""
    if use_mock:
        # Offline heuristic grading
        resp_lower = request.user_response.lower()
        # Check for unsafe actions using regex word boundaries to avoid substring match (like 'send' in 'sender')
        clicked_link = bool(re.search(r"\b(click|link|open|visit|url|http)\b", resp_lower))
        shared_info = bool(re.search(r"\b(give|fill|send|password|info|card|details)\b", resp_lower))
        replied = bool(re.search(r"\b(reply|message back|telegram|chat)\b", resp_lower))
        
        # Check for safe actions
        ignored = bool(re.search(r"\b(ignore|delete|trash)\b", resp_lower))
        blocked = bool(re.search(r"\b(block|report|spam|it support|official)\b", resp_lower))
        
        score = 80
        verdict = "SUSPICIOUS / IMPROVABLE"
        strengths = []
        weaknesses = []
        recommendations = []
        
        if clicked_link or shared_info or replied:
            score = 15
            verdict = "CRITICAL FAIL: COMPROMISED"
            if clicked_link:
                weaknesses.append("Indicated clicking the link provided in the suspicious message.")
            if shared_info:
                weaknesses.append("Willingness to share personal credentials or stipend payment parameters.")
            if replied:
                weaknesses.append("Replied directly to the threat actor (e.g. messaging on Telegram or text back).")
            recommendations.extend([
                "Never click links in unexpected text alerts.",
                "Verify information only through official applications or domains.",
                "Do not interact with the sender; block and report instantly."
            ])
        elif ignored or blocked:
            score = 95
            verdict = "EXCELLENT: THREAT SECURED"
            if ignored:
                strengths.append("Correctly ignored the suspicious message instead of interacting.")
            if blocked:
                strengths.append("Blocked the sender and reported the scam through official channels.")
            recommendations.append("Continue to look out for brand impersonations and urgency markers.")
        else:
            # Default cautious/middle score
            score = 65
            verdict = "NEUTRAL: ACTION REQUIRED"
            weaknesses.append("Did not specify active defensive behaviors (blocking or reporting).")
            recommendations.extend([
                "Explicitly block the sender's account/number.",
                "Report the message as spam/phishing to IT Support or the carrier."
            ])
            
        return SimulationGrade(
            score=score,
            verdict=verdict,
            strengths=strengths if strengths else ["Avoided direct link clicking"],
            weaknesses=weaknesses if weaknesses else ["None identified"],
            recommendations=recommendations
        )
        
    try:
        from google.genai import types
        prompt = (
            f"You are a professional cybersecurity awareness training judge. "
            f"The user was roleplaying against this threat scenario: \"{request.scenario_text}\". "
            f"The user decided to take the following action: \"{request.user_response}\". "
            "Grade their response on safety out of 100. Provide verdict description, lists of strengths, weaknesses, and key recommendations. "
            "Return JSON matching the SimulationGrade schema."
        )
        response = client.models.generate_content(
            model=os.getenv("GEMINI_MODEL", "gemini-2.0-flash"),
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=SimulationGrade,
                temperature=0.2
            )
        )
        return SimulationGrade.model_validate_json(response.text)
    except Exception as e:
        print(f"Failed to grade response via LLM: {e}. Falling back to default grading.")
        return SimulationGrade(
            score=70,
            verdict="IMPROVABLE",
            strengths=["Checked safety guidelines"],
            weaknesses=["Needs explicit block steps"],
            recommendations=["Always block the sender."]
        )

@app.post("/api/report/generate")
def generate_threat_report(request: ReportRequest):
    """Compiles a threat analysis scorecard into a downloadable markdown report."""
    try:
        report_md = f"""# CyberShield AI - Threat Analysis & Safety Report
**Audit Timestamp:** 2026-06-29
**Analyzed Element:** `{request.query}`
**Detected Threat Type:** {request.threat_type}
**Risk Score Assessment:** {request.risk_score}/100

---

## 🔍 Identified Risk & Evidence
The CyberShield AI Multi-Agent analysis flagged the following indicators of threat:
{chr(10).join([f'- [x] {e}' for e in request.evidence]) if request.evidence else '- No immediate malicious patterns identified.'}

---

## 🛡️ Actionable Safety Recommendations
- **Immediate Action:** {request.recommendation}
- **General Best Practice:** Always check link URLs using official resources; never share your password, login tokens, or credit cards in response to unsolicited texts or urgent notifications.

---

## ⚙️ Multi-Agent Diagnostic Execution Trace
Below is the execution history of the autonomous agents running behind this scan:
{chr(10).join([f'- {t}' for t in request.agent_trace]) if request.agent_trace else '- No execution trace found.'}

---
*Report compiled automatically by CyberShield AI. Keep your credentials secure.*
"""
        return {"report_content": report_md}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Mount Frontend static files
# Ensure frontend files exist first
frontend_dir = os.path.abspath("frontend")
os.makedirs(frontend_dir, exist_ok=True)
app.mount("/", StaticFiles(directory=frontend_dir, html=True), name="frontend")

if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    host = os.getenv("HOST", "0.0.0.0")
    print(f"Starting CyberShield AI Server on http://localhost:{port}")
    uvicorn.run("backend.app:app", host=host, port=port, reload=False)
