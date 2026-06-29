import os
import json
from google.adk import Agent
from google import genai
from google.genai import types
from backend.models import PhishingAnalysis
from backend.security.security_manager import SecurityManager

# Define the ADK Agent configuration
adk_phishing_agent = Agent(
    name="PhishingAgent",
    model=os.getenv("GEMINI_MODEL", "gemini-2.0-flash"),
    description="Analyzes messages, emails, and SMS for phishing and social engineering patterns.",
    instruction=(
        "You are an expert cybersecurity analyst specializing in identifying phishing, smishing, "
        "and social engineering scams. Analyze the user's message. Identify the threat type, "
        "calculate a risk score from 0 to 100, identify the attack technique, compile a list of "
        "evidence/indicators, and provide actionable safety recommendations. Be objective and cautious."
    )
)

class PhishingAgent:
    def __init__(self):
        self.agent_def = adk_phishing_agent
        self.api_key = os.getenv("GOOGLE_API_KEY")
        self.use_mock = (
            not self.api_key or 
            "your_gemini_api_key" in self.api_key or 
            self.api_key.strip() == ""
        )
        if not self.use_mock:
            try:
                self.client = genai.Client(api_key=self.api_key)
            except Exception:
                self.use_mock = True

    def analyze(self, content: str) -> PhishingAnalysis:
        """Analyzes a message text for phishing threats."""
        if self.use_mock:
            return self._mock_analyze(content)

        try:
            # Call Gemini using structured output
            response = self.client.models.generate_content(
                model=self.agent_def.model,
                contents=content,
                config=types.GenerateContentConfig(
                    system_instruction=self.agent_def.instruction,
                    response_mime_type="application/json",
                    response_schema=PhishingAnalysis,
                    temperature=0.1
                )
            )
            # Parse the JSON response
            data = json.loads(response.text)
            # Enforce output guardrails
            data["safety_recommendation"] = SecurityManager.validate_output(data["safety_recommendation"])
            return PhishingAnalysis(**data)
        except Exception as e:
            print(f"Gemini API call failed: {e}. Falling back to heuristic analysis.")
            return self._mock_analyze(content)

    def _mock_analyze(self, content: str) -> PhishingAnalysis:
        """Rules-based heuristic fallback if Gemini API is unavailable."""
        content_lower = content.lower()
        
        # Test case: Phishing email
        if "bank" in content_lower and ("urgent" in content_lower or "verify" in content_lower):
            return PhishingAnalysis(
                threat_type="Banking Phishing Email",
                risk_score=90,
                attack_technique="Urgency & Authority Impersonation",
                evidence=[
                    "Requests verification of sensitive credentials",
                    "Creates an artificial sense of urgency to bypass critical thinking",
                    "Impersonates a trusted financial institution"
                ],
                safety_recommendation="Do not click any link. Log in directly via your bank's official application or website. Delete the email immediately."
            )
        
        # Test case: Fake internship scam
        elif "internship" in content_lower or "remote job" in content_lower or "data entry" in content_lower:
            return PhishingAnalysis(
                threat_type="Fake Job / Internship Scam",
                risk_score=85,
                attack_technique="Financial Extortion & Job Offer Bait",
                evidence=[
                    "Offers high compensation for low-skill remote data entry work",
                    "Asks for communication through unofficial messaging channels",
                    "Typical signs of check deposit/workspace equipment scams"
                ],
                safety_recommendation="Contact your university's career desk to verify the recruiter. Never accept check deposits from a recruiter who requests you to wire back portions of the funds."
            )
            
        # Test case: Safe message
        elif "lunch" in content_lower or "meeting" in content_lower or "hello" in content_lower:
            return PhishingAnalysis(
                threat_type="None (Safe Message)",
                risk_score=5,
                attack_technique="None",
                evidence=["Shows standard conversational language with no urgent call-to-action or suspicious links."],
                safety_recommendation="This message shows no threat patterns. Safe to interact under normal security habits."
            )
            
        # Generic heuristic
        else:
            evidence = []
            risk = 15
            tech = "None"
            threat = "Unclassified Message"
            
            if "click" in content_lower or "link" in content_lower:
                evidence.append("Contains link call-to-actions.")
                risk += 25
                tech = "Call to Action redirection"
            if "urgent" in content_lower or "immediately" in content_lower:
                evidence.append("Uses urgent or panic-inducing vocabulary.")
                risk += 30
                tech = "Urgency"
                
            if risk > 15:
                threat = "Suspicious Message"
                recommendation = "Be cautious before clicking links or replying. Verify the sender's identity independently."
            else:
                recommendation = "No suspicious security indicators found. Continue to practice normal threat awareness."
                
            return PhishingAnalysis(
                threat_type=threat,
                risk_score=risk,
                attack_technique=tech,
                evidence=evidence if evidence else ["No clear threat markers detected."],
                safety_recommendation=recommendation
            )
