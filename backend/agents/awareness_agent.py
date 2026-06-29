import os
import sys
import json
import asyncio
from google.adk import Agent
from google import genai
from google.genai import types
from backend.models import AwarenessEducation

# We will implement the MCP client connection
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

# Define the ADK Agent
adk_awareness_agent = Agent(
    name="CyberAwarenessAgent",
    model=os.getenv("GEMINI_MODEL", "gemini-2.0-flash"),
    description="Educates users on attacker psychology, safety tips, and security concepts in simple language.",
    instruction=(
        "You are an engaging cyber awareness educator. Your goal is to convert technical security concepts "
        "into plain English that students and normal users can understand. Explain the psychological triggers "
        "used by scammers (like urgency, fear, authority, greed). Provide actionable tips, and construct "
        "a multiple-choice quiz question to test their understanding."
    )
)

class AwarenessAgent:
    def __init__(self):
        self.agent_def = adk_awareness_agent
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

    async def _call_mcp_tool(self, threat_type: str) -> str:
        """Launches the MCP server and calls the security_knowledge_search tool via stdio."""
        server_path = os.path.abspath("backend/mcp_server/server.py")
        server_params = StdioServerParameters(
            command=sys.executable,
            args=[server_path],
            env=os.environ.copy()
        )
        try:
            async with stdio_client(server_params) as (read, write):
                async with ClientSession(read, write) as session:
                    await session.initialize()
                    result = await session.call_tool("security_knowledge_search", arguments={"threat_type": threat_type})
                    if result.content and len(result.content) > 0:
                        return result.content[0].text
                    raise Exception("Empty tool response")
        except Exception as e:
            print(f"MCP Stdio client call failed: {e}. Falling back to direct tool execution.")
            from backend.mcp_server.server import security_knowledge_search
            return security_knowledge_search(threat_type)

    def educate(self, threat_type: str) -> AwarenessEducation:
        """Generates educational guides and quizzes on a threat type."""
        # 1. Fetch threat information from MCP
        try:
            mcp_output_str = asyncio.run(self._call_mcp_tool(threat_type))
            mcp_data = json.loads(mcp_output_str)
        except Exception as e:
            print(f"Failed to fetch security knowledge from MCP: {e}")
            mcp_data = {
                "threat_type": threat_type,
                "explanation": "General digital security threat involving deception and manipulation.",
                "defense_tips": ["Be suspicious of unsolicited links", "Never share security verification codes"]
            }

        # If mock mode, synthesize directly from MCP data
        if self.use_mock:
            return self._mock_educate(threat_type, mcp_data)

        # 2. Refine details using Gemini
        try:
            prompt = (
                f"Explain this threat data in simple words: {json.dumps(mcp_data)}\n"
                f"Make sure to specify: 1. The psychological hooks used. 2. A layperson summary. "
                f"3. 3-4 bullet-point prevention tips. 4. A multiple choice question (with 4 options) "
                f"to check comprehension."
            )
            response = self.client.models.generate_content(
                model=self.agent_def.model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=self.agent_def.instruction,
                    response_mime_type="application/json",
                    response_schema=AwarenessEducation,
                    temperature=0.3
                )
            )
            data = json.loads(response.text)
            return AwarenessEducation(**data)
        except Exception as e:
            print(f"Gemini AwarenessAgent generation failed: {e}. Returning mock fallback.")
            return self._mock_educate(threat_type, mcp_data)

    def _mock_educate(self, threat_type: str, mcp_data: dict) -> AwarenessEducation:
        """Local mock response generator for educational concepts."""
        tt = threat_type.lower()
        if "internship" in tt or "job" in tt:
            return AwarenessEducation(
                attacker_psychology="Scammers exploit greed (high salaries) and desperation (students seeking internships to build resumes) combined with trust (impersonating real companies).",
                explanation="Attackers trick you into depositing a fake check, buying equipment, and returning money before the check bounces.",
                preventive_tips=[
                    "Never accept money transfers or deposit checks from unknown parties.",
                    "Verify recruiter emails end with the official corporate domain, not @gmail.com or @outlook.com.",
                    "Genuine internships do not conduct interviews exclusively via WhatsApp or Telegram texts."
                ],
                quiz_question="A company accepts you for a remote data entry job without a video call and sends you a $2000 check to buy a laptop, telling you to transfer back $500. What is this?",
                quiz_options=[
                    "A generous employer startup bonus",
                    "A classic check-bouncing remote job scam",
                    "A standard corporate training allowance",
                    "A normal supply chain reimbursement process"
                ],
                quiz_answer="A classic check-bouncing remote job scam"
            )
        elif "phishing" in tt:
            return AwarenessEducation(
                attacker_psychology="Attackers manipulate authority (impersonating IT desk or bank) and urgency (threatening to suspend account within hours if you do not click).",
                explanation="Phishing is when an attacker sends an email designed to look like it is from a trusted company, containing a link to a fake login site designed to steal your credentials.",
                preventive_tips=[
                    "Check the sender's actual address, not just the display name.",
                    "Hover over links to see if the address matches the real website.",
                    "Enable Multi-Factor Authentication (MFA) on all accounts."
                ],
                quiz_question="What is the most effective way to confirm if a security warning email about your bank account is real?",
                quiz_options=[
                    "Reply to the email asking for confirmation",
                    "Click the link inside the email and check the SSL lock icon",
                    "Log in directly via the bank's official app or call the number on your bank card",
                    "Ignore it entirely because banks never send emails"
                ],
                quiz_answer="Log in directly via the bank's official app or call the number on your bank card"
            )
        else:
            return AwarenessEducation(
                attacker_psychology="Attackers rely on curiosity, panic, or fear to make users click before thinking.",
                explanation=mcp_data.get("explanation", "A cyber threat that uses deception to compromise your data or accounts."),
                preventive_tips=mcp_data.get("defense_tips", ["Keep your software updated", "Use strong, unique passwords"]),
                quiz_question=f"Which behavior is recommended when dealing with potential threats related to {threat_type}?",
                quiz_options=[
                    "Click the link immediately to see if it is dangerous",
                    "Forward the credentials to verify security",
                    "Pause, investigate the sender, and verify through official channels",
                    "Assume it is safe if the site has a lock icon"
                ],
                quiz_answer="Pause, investigate the sender, and verify through official channels"
            )
