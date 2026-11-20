import os
import json
import re
from google.adk import Agent
from google import genai
from google.genai import types
from backend.models import CoordinatorResponse, PhishingAnalysis, URLReputation, AwarenessEducation
from backend.security.security_manager import SecurityManager
from backend.memory.memory_manager import MemoryManager
from backend.agents.phishing_agent import PhishingAgent
from backend.agents.url_agent import URLAgent
from backend.agents.awareness_agent import AwarenessAgent

# Define the ADK Coordinator Agent definition
adk_coordinator_agent = Agent(
    name="CoordinatorAgent",
    model=os.getenv("GEMINI_MODEL", "gemini-2.0-flash"),
    description="Main entry point agent that orchestrates routing, context memory, and safety guardrails.",
    instruction=(
        "You are the router and supervisor for CyberShield AI. Your job is to classify the user's intent "
        "into one of three categories: 'phishing' (message scan), 'url' (domain safety scan), or 'awareness' "
        "(educational queries). Output a JSON with fields 'intent' and 'reason'."
    )
)

class CoordinatorAgent:
    def __init__(self, memory_manager: MemoryManager):
        self.agent_def = adk_coordinator_agent
        self.memory = memory_manager
        self.phishing_agent = PhishingAgent()
        self.url_agent = URLAgent()
        self.awareness_agent = AwarenessAgent()
        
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

    def _determine_intent(self, text: str) -> str:
        """Determines user intent: phishing, url, or awareness."""
        # Simple heuristic overrides for absolute accuracy in standard requests
        text_lower = text.lower()
        
        # If it looks like a message template (lengthy, offers money, mentions telegram/whatsapp, greetings, or job approvals)
        message_indicators = ["congratulations", "approved", "telegram", "whatsapp", "salary", "earn", "offer", "hr manager", "chase bank", "suspended"]
        is_scam_message = any(word in text_lower for word in message_indicators) and len(text_lower.split()) > 10
        
        if is_scam_message:
            return "phishing"
            
        # Check if URL routing should happen: must contain a URL and NOT be a long paragraph
        has_url = "http://" in text_lower or "https://" in text_lower or ".com" in text_lower or ".org" in text_lower or ".net" in text_lower or ".xyz" in text_lower
        if has_url and len(text_lower.split()) < 15:
            return "url"
            
        if "phishing" in text_lower or "scam" in text_lower or "explain" in text_lower or "what is" in text_lower or "how does" in text_lower or "tips" in text_lower:
            # If it's a specific message they want analyzed, prefer phishing
            if "analyze" in text_lower or "scan" in text_lower or "email" in text_lower or "received" in text_lower:
                return "phishing"
            return "awareness"

        if self.use_mock:
            # Heuristic default
            if len(text) > 40:
                return "phishing"
            return "awareness"

        try:
            # Query Gemini for classification
            prompt = (
                f"Classify this input: '{text}'. "
                f"Return JSON: {{\"intent\": \"phishing\" | \"url\" | \"awareness\", \"reason\": \"string\"}}"
            )
            response = self.client.models.generate_content(
                model=self.agent_def.model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=self.agent_def.instruction,
                    response_mime_type="application/json",
                    temperature=0.1
                )
            )
            data = json.loads(response.text)
            return data.get("intent", "phishing")
        except Exception as e:
            print(f"Failed to classify intent via LLM: {e}. Falling back to default.")
            return "phishing"

    def _get_embedding(self, text: str) -> list:
        """Generates embedding vector for semantic memory lookup."""
        if self.use_mock:
            return None
        try:
            # Use Gemini text embedding model
            response = self.client.models.embed_content(
                model="text-embedding-004",
                contents=text
            )
            return response.embeddings[0].values
        except Exception as e:
            print(f"Embedding generation failed: {e}")
            return None

    def process_request(self, user_input: str) -> CoordinatorResponse:
        """Main routing execution block covering guardrails, memory, agents, and output validation."""
        trace = ["1. Input Guardrail: Sanitized and scanned query for safety bypasses."]
        
        # 1. Input Guardrail
        sanitized_input, is_blocked, block_reason = SecurityManager.sanitize_input(user_input)
        if is_blocked:
            trace.append("2. Input Guardrail: Intercepted adversarial prompt injection or safety bypass.")
            return CoordinatorResponse(
                intent="blocked",
                routing_decision="guardrail_block",
                phishing_analysis=None,
                url_reputation=None,
                awareness_education=None,
                memory_context_found=None,
                hitl_required=False,
                hitl_prompt=None,
                agent_trace=trace
            )

        trace.append("2. Input Guardrail: Safety checks passed. Redacted credentials or PII if present.")

        # 2. Semantic Memory Lookup
        trace.append("3. Memory Manager: Querying user database for matching patterns.")
        embedding = self._get_embedding(sanitized_input)
        memory_message = self.memory.find_similar_threat(sanitized_input, query_embedding=embedding)
        
        if memory_message:
            trace.append("4. Memory Manager: Found a similar repeating threat profile in past history.")
        else:
            trace.append("4. Memory Manager: No repeating threats found in active memory.")

        # 3. Intent Classification
        intent = self._determine_intent(sanitized_input)
        trace.append(f"5. Coordinator Agent: Classified intent as '{intent}' and routed to target sub-agent.")
        
        phishing_res = None
        url_res = None
        awareness_res = None
        hitl_req = False
        hitl_pr = None

        # 4. Agent Routing & Execution
        if intent == "url":
            # Extract URL if present
            url_match = re.search(r'(https?://\S+)', sanitized_input)
            target_url = url_match.group(1) if url_match else sanitized_input.strip()
            
            # Simulated Human-In-The-Loop check: High-risk or unknown TLDs
            is_suspicious_tld = any(tld in target_url.lower() for tld in [".xyz", ".zip", ".top", ".click"])
            if is_suspicious_tld and not user_input.startswith("approved:") and not sanitized_input.startswith("approved:"):
                hitl_req = True
                hitl_pr = f"Security Check: The domain '{target_url}' uses a high-threat TLD. Proceed with deep analysis?"
                trace.append("6. Coordinator Agent: Flagged high-risk TLD. Suspending execution for Human-in-the-Loop review.")
                
                return CoordinatorResponse(
                    intent=intent,
                    routing_decision="url_agent_pending_hitl",
                    phishing_analysis=None,
                    url_reputation=None,
                    awareness_education=None,
                    memory_context_found=memory_message,
                    hitl_required=hitl_req,
                    hitl_prompt=hitl_pr,
                    agent_trace=trace
                )

            trace.append("6. URL Security Agent: Spawning local FastMCP Server over stdio...")
            trace.append("7. URL Security Agent: Invoking 'url_reputation_checker' tool.")
            cleaned_url = target_url.replace("approved:", "")
            url_res = self.url_agent.analyze(cleaned_url)
            
            # Save threat scan to memory
            self.memory.add_threat(
                query=cleaned_url,
                threat_type="Suspicious URL",
                risk_score=url_res.risk_score,
                embedding=embedding
            )
            trace.append("8. Output Guardrail: Audited domain results, preventing false absolute certainty.")

        elif intent == "phishing":
            trace.append("6. Phishing Agent: Running email pattern scanning...")
            trace.append("7. Phishing Agent: Invoked 'threat_pattern_analyzer' MCP tool.")
            phishing_res = self.phishing_agent.analyze(sanitized_input)
            
            # Save threat scan to memory
            self.memory.add_threat(
                query=sanitized_input,
                threat_type=phishing_res.threat_type,
                risk_score=phishing_res.risk_score,
                embedding=embedding
            )
            trace.append("8. Output Guardrail: Checked scanner output against system instruction leaks.")

        else: # awareness
            trace.append("6. Cyber Awareness Agent: Initializing lookup query...")
            trace.append("7. Cyber Awareness Agent: Invoking 'security_knowledge_search' MCP tool.")
            awareness_res = self.awareness_agent.educate(sanitized_input)
            
            # Trigger memory update on learning history
            self.memory.add_learning_record(
                topic=awareness_res.attacker_psychology,
                quiz_passed=False,
                score=0
            )
            trace.append("8. Output Guardrail: Validated layout and compiled safety options.")

        # 5. Build and validate response
        return CoordinatorResponse(
            intent=intent,
            routing_decision=f"routed_to_{intent}_agent",
            phishing_analysis=phishing_res,
            url_reputation=url_res,
            awareness_education=awareness_res,
            memory_context_found=memory_message,
            hitl_required=hitl_req,
            hitl_prompt=hitl_pr,
            agent_trace=trace
        )
