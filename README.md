# CyberShield AI 🛡️

CyberShield AI is an autonomous, production-ready cybersecurity awareness and threat analysis system. Built specifically to help students and non-technical users navigate digital hazards, the application detects phishing campaigns, verifies URL safety, explains attacker psychology, and helps users learn safety rules through interactive quizzes.

This project showcases the implementation of a multi-agent orchestration architecture using the **Google Agent Development Kit (ADK)** and the **Model Context Protocol (MCP)** with **Gemini**.

---

## 📋 1. Problem Statement
Every day, students and everyday Internet users are targeted by increasingly sophisticated digital threats: phishing emails, sms (smishing) links, credential harvesting portals, and fake internship scams. Traditional security tools are often technical, silent, or geared towards enterprise admins. Non-technical users lack a friendly, educational, and accessible "security advisor" that can explain **why** a message is dangerous, **how** the attacker is manipulating them psychologically, and **what** safe actions they should take immediately.

---

## 💡 2. Solution Overview
CyberShield AI solves this by introducing an autonomous security dashboard powered by Gemini:
- **Hierarchical Agents**: A central Coordinator Agent handles input sanitization, consults user threat history, and delegates analysis to specialized sub-agents.
- **Explainable Cybersecurity**: Rather than simple "block/allow" outputs, the system compiles comprehensive safety scorecards detailing the attack technique, risk score, list of evidence, and engaging educational summaries.
- **Active Learning**: In addition to passive threat checking, the application converts threat scans into interactive security quizzes to build user defense reflexes.

---

## 🏗️ 3. Technical Architecture

```
                       ┌─────────────────────────┐
                       │    User (Dashboard)     │
                       └────────────┬────────────┘
                                    │
                                    ▼
                       ┌─────────────────────────┐
                       │ Input Safety Guardrail  │
                       └────────────┬────────────┘
                                    │
                                    ▼
                       ┌─────────────────────────┐
                       │    Coordinator Agent    │
                       └──────┬─────┬─────┬──────┘
                              │     │     │
            ┌─────────────────┘     │     └─────────────────┐
            ▼                       ▼                       ▼
 ┌─────────────────────┐ ┌─────────────────────┐ ┌─────────────────────┐
 │   Phishing Agent    │ │      URL Agent      │ │   Awareness Agent   │
 └──────────┬──────────┘ └──────────┬──────────┘ └──────────┬──────────┘
            │                       │                       │
            │                       └───────────┬───────────┘
            ▼                                   ▼
 ┌─────────────────────┐             ┌─────────────────────┐
 │   Semantic Memory   │             │   FastMCP Server    │
 │ (Gemini Embeddings) │             │ (Cybersecurity Tools│
 └─────────────────────┘             └─────────────────────┘
            │                                   │
            └─────────────────┬─────────────────┘
                              │
                              ▼
                       ┌────────────┐
                       │   Gemini   │
                       └──────┬─────┘
                              │
                              ▼
                       ┌────────────┐
                       │   Output   │
                       │ Guardrail  │
                       └──────┬─────┘
                              │
                              ▼
                       ┌────────────┐
                       │ User Alert │
                       └────────────┘
```

### Key Security & Agent Core Capabilities
1. **Multi-Agent Orchestration**: Powered by `google-adk`, a central Coordinator Agent classifies intent, routes queries, manages data handoffs, and triggers specialized agent logic.
2. **Model Context Protocol (MCP)**: Exposes a python stdio-based `FastMCP` server hosting custom tools:
   - `url_reputation_checker`: Runs offline heuristics and domain structure analysis.
   - `threat_pattern_analyzer`: Matches cognitive manipulation techniques in text.
   - `security_knowledge_search`: Resolves threat definitions and mitigation lists.
3. **Semantic Memory System**: Logs threat scans and matches future inputs using Gemini text embeddings (`text-embedding-004`) to flag repeating scams (e.g., *"This looks similar to a previous Internship Scam you checked last week"*).
4. **Dual Guardrail Protection**: An input layer detects jailbreaks/injection attempts and redacts PII; an output layer enforces cautious tone and filters prompt leaks.
5. **Human-in-the-Loop (HITL)**: Requires user authorization before conducting scans on high-threat top-level domains.

---

## 📂 4. File Structure

```
CyberShield-AI/
├── backend/
│   ├── agents/
│   │   ├── coordinator_agent.py   # Router, semantic memory linker, HITL coordinator
│   │   ├── phishing_agent.py      # Structured message analysis agent
│   │   ├── url_agent.py           # Domain reputation collector (runs MCP)
│   │   └── awareness_agent.py     # Psychological tip & educational quiz compiler
│   ├── mcp_server/
│   │   └── server.py              # FastMCP Server exposing cybersecurity tools
│   ├── memory/
│   │   └── memory_manager.py      # JSON persistence & Cosine Similarity embeddings matcher
│   ├── security/
│   │   └── security_manager.py    # Input injection filter, PII redact, output validator
│   ├── models.py                  # Shared Pydantic data schemas
│   └── app.py                     # FastAPI REST API & static file host
├── frontend/
│   ├── index.html                 # Glassmorphic dark dashboard UI
│   ├── style.css                  # Custom styling (Vanilla CSS)
│   └── app.js                     # HTTP fetching, gauge rendering, HITL dialog bindings
├── tests/
│   └── test_evaluation.py         # Test cases + LLM-as-a-Judge reporting
├── Dockerfile                     # Cloud Run compliant container config
├── requirements.txt               # Backend library requirements
├── .env.example                   # Environment configuration template
└── README.md                      # Documentation
```

---

## 🚀 5. Installation & Environment Setup

### Prerequisites
- Python 3.10+ (Python 3.11 recommended)
- A Gemini API Key from [Google AI Studio](https://aistudio.google.com/)

### Setup Steps
1. **Clone the repository** and navigate to the project directory:
   ```bash
   git clone https://github.com/your-username/CyberShield-AI.git
   cd CyberShield-AI
   ```
2. **Create a virtual environment** and activate it:
   ```bash
   python -m venv .venv
   # Windows (PowerShell)
   .venv\Scripts\Activate.ps1
   # macOS/Linux
   source .venv/bin/activate
   ```
3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```
4. **Configure environment variables**:
   Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```
   Edit the `.env` file and replace `your_gemini_api_key_here` with your active Gemini API key.

5. **Start the FastAPI Server**:
   ```bash
   python backend/app.py
   ```
   Open `http://localhost:8000` in your web browser.

---

## 🧪 6. Running Evaluations

We have implemented an offline-first automated test suite incorporating traditional assertions alongside an **LLM-as-a-Judge** scoring engine:
```bash
# Add the project root to your Python path
$env:PYTHONPATH="."  # PowerShell
export PYTHONPATH="." # Bash

# Run the test suite and output the evaluation scorecard
python tests/test_evaluation.py --report
```
This generates a detailed scorecard report under `tests/evaluation_report.md` measuring accuracy, safety tone, and compliance across mock scenarios.

---

## ☁️ 7. Deployment to Google Cloud Run

Google Cloud Run is the recommended platform for hosting the container.

1. **Build and push the Docker image** to Google Artifact Registry:
   ```bash
   gcloud builds submit --tag gcr.io/your-project-id/cybershield-ai
   ```
2. **Deploy to Cloud Run**:
   ```bash
   gcloud run deploy cybershield-ai \
     --image gcr.io/your-project-id/cybershield-ai \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated \
     --set-env-vars GOOGLE_API_KEY=your_actual_gemini_api_key
   ```
   *(Ensure you supply your GOOGLE_API_KEY as a runtime environment variable so the agents can connect to Gemini).*

---

## 📸 8. Screenshots Section
The visual walkthrough of our local verification is documented under [walkthrough.md](file:///C:/Users/Lenovo/.gemini/antigravity-ide/brain/3c3c9bb1-27b7-44c3-b866-f3cf42772570/walkthrough.md), containing screenshots of the:
- Animated risk dial gauge and brand impersonation alerts.
- Input guardrail blocking prompt injection payloads.
- Interactive multiple-choice knowledge quizzes.

---

## 🔮 9. Future Improvements
For future extensions beyond the capstone timeline, we plan to implement:
1. **Vector Database Integration**: Replace our local JSON embedding search with a lightweight vector database (e.g. ChromaDB or PgVector) for scaling context memory searches to thousands of records.
2. **Adversarial URL Sandboxing**: Extend the URL reputation Checker tool with a headless browser API to render suspicious links and scan screenshots for visual similarity to banking login portals (Visual Typosquatting).
3. **MFA Session Token Guard**: Implement active session security audits to detect token-hijacking links.

---

## 🎨 10. Theme Customization System

CyberShield AI features a dynamic, persistent appearance customization engine allowing users to personalize the portal interface from the **Settings** menu:

- **Predefined Palettes**:
  - **Navy Blue (Default)**: Deep cybersecurity dark theme with electric cyan (`#00ffcc`) and cobalt highlights.
  - **Crimson Red**: High-alert obsidian dark theme featuring bold neon crimson (`#ff3366`) and coral accents.
  - **Emerald Green**: Matrix cyber-defense theme with bright mint green (`#10b981`) and emerald accents.
- **Architecture**: Powered by CSS Variables (`--bg-color`, `--primary-neon`, `--secondary-neon`, `--panel-bg`, `--btn-gradient`, etc.) applied via `data-theme` root attributes on `document.documentElement`.
- **Instant & Smooth UI Updates**: Theme switching updates all cards, navigation menus, buttons, forms, and highlights instantly without requiring a page reload, smoothly transitioning over 0.4 seconds.
- **Local Storage Persistence**: The user's active theme selection is saved in `localStorage` (`cybershield_active_theme`) and automatically restored when the application is reopened.

---

## 🔐 11. Authentication & User Security System

CyberShield AI includes a production-grade authentication and user security framework:

- **Security & Hashing**: Password hashing via PBKDF2-HMAC-SHA256 (100,000 iterations + random salt).
- **Session Tokens**: JWT access tokens (HMAC-SHA256, 24-hour expiration) stored in `localStorage`.
- **Account Protection**: Rate limiting and account lockout (account locks for 15 minutes after 5 consecutive failed login attempts).
- **Password Strength Rules**: Interactive live feedback verifying length (8+ chars), uppercase, lowercase, numbers, and special characters.
- **REST Endpoints**:
  - `POST /api/auth/register` - Account creation
  - `POST /api/auth/login` - User authentication & token issuance
  - `POST /api/auth/forgot-password` - Password reset token request
  - `POST /api/auth/reset-password` - Token-verified password update
  - `POST /api/auth/logout` - Session invalidation
  - `GET /api/auth/me` - Profile lookup & JWT verification
- **Guest Mode Fallback**: Users can choose "Continue as Guest" to test all scanning features without mandatory login.
