---
title: "Software Design Document (SDD)"
subtitle: "CyberShield AI – Multi-Agent Cybersecurity Awareness Portal"
author: "Yashraj Bhati"
date: "July 7, 2026"
geometry: margin=1in
fontsize: 12pt
mainfont: "Times New Roman"
linestretch: 1.5
toc: true
header-includes:
  - \usepackage{fancyhdr}
  - \pagestyle{fancy}
---

# 1. Cover Page

**PROJECT TITLE:**  
### CyberShield AI – Multi-Agent Cybersecurity Awareness Portal

**STUDENT NAME:**  
Yashraj Bhati  

**UNIVERSITY:**  
Centurion University of Technology and Management  

**DEPARTMENT:**  
Department of Computer Science and Engineering  

**VERSION:**  
1.0.0  

**DATE:**  
July 7, 2026  

**SUPERVISOR:**  
Academic Project Supervisor  

---

# 2. Revision History

*Table 2.1: Revision History*

| Version | Date | Description | Author(s) | Reviewer(s) / Approver(s) |
| :--- | :--- | :--- | :--- | :--- |
| **0.1.0** | June 29, 2026 | Initial draft architecture and layout definitions | Yashraj Bhati | Academic Project Committee |
| **0.2.0** | July 02, 2026 | Added automated passive URL analysis flow specs | Yashraj Bhati | Academic Project Committee |
| **1.0.0** | July 07, 2026 | Finalized baseline design following IEEE 1016 | Yashraj Bhati | Academic Project Committee |

---

# 3. Table of Contents

*(Dynamic Table of Contents will render here during PDF/DOCX conversion based on headings)*

---

# 4. Introduction

### 4.1 Purpose
This Software Design Document (SDD) specifies the architectural, component-level, and database designs for **CyberShield AI – Multi-Agent Cybersecurity Awareness Portal**. This document translates the functional and non-functional requirements defined in the *CyberShield AI Software Requirements Specification (SRS) v0.1* into a concrete blueprint for software construction, module interfaces, and integration testing.

### 4.2 Scope
The scope of this design document covers the following system elements:
1. **Frontend Architecture**: User interface components, navigation elements, visual gauges, and async fetch hooks for the threat analysis dashboard, simulator panels, and learning centers.
2. **Backend Application Layer**: FastAPI REST API endpoints, routing logic, schemas, and Pydantic validation models.
3. **Multi-Agent Orchestration Layer**: The cognitive layout built on the Google AI Agent Development Kit (ADK), covering the Coordinator Agent and the specialized Phishing, URL, and Awareness sub-agents.
4. **Model Context Protocol (MCP) Integration**: Stdio-based RPC communication between specialized agents and local system tools.
5. **Security & Guardrail Subsystems**: Double-ended pre-processing input sanitizers, jailbreak filters, and post-processing output safety regulators.
6. **Data Storage Layer**: Persistent relational schemas for user sessions, historical threat scans, learning logs, and simulation records.

### 4.3 Intended Audience
This document is prepared for:
* **Academic Project Evaluators and Supervisors**: To assess the technical rigor, design patterns, and engineering quality of the Capstone project.
* **Software Engineers & Developers**: To understand component contracts, data schemas, and API bindings during deployment.
* **System Administrators & Security Auditors**: To evaluate the safety constraints, input validation strategies, and data privacy boundaries of the platform.

### 4.4 Definitions
* **Coordinator Agent**: The centralized orchestrator agent responsible for routing queries, managing semantic history searches, and aggregating sub-agent responses.
* **Specialist Agent**: An autonomous cognitive model instance configured with domain-specific instructions (e.g. social engineering linguistics, network TLD patterns) to perform target analyses.
* **Model Context Protocol (MCP)**: An open standard protocol designed to connect Large Language Models safely to external tools, databases, and local scripts.
* **Jailbreak Defender**: A programmatic pre-processor module configured to identify and neutralize malicious prompt injection attempts before they reach agent models.
* **Safety Tone Auditor**: A post-processing utility that modifies system answers to prevent absolute security assurances and enforce risk-based, defensive guidance.

### 4.5 Acronyms
* **ADK**: Agent Development Kit
* **API**: Application Programming Interface
* **ASGI**: Asynchronous Server Gateway Interface
* **CSCI**: Computer Software Configuration Item
* **CSS**: Cascading Style Sheets
* **HTML**: HyperText Markup Language
* **HTTP**: HyperText Transfer Protocol
* **IEEE**: Institute of Electrical and Electronics Engineers
* **JWT**: JSON Web Token
* **LLM**: Large Language Model
* **MCP**: Model Context Protocol
* **PII**: Personally Identifiable Information
* **REST**: Representational State Transfer
* **RPC**: Remote Procedure Call
* **SDD**: Software Design Document
* **SRS**: Software Requirements Specification
* **SSN**: Social Security Number
* **TLD**: Top-Level Domain
* **UI**: User Interface

### 4.6 References
1. *CyberShield AI Software Requirements Specification (SRS)*, Version 0.1.
2. *IEEE Std 1016-2009*, IEEE Standard for Information Technology—Systems Design—Software Design Descriptions.
3. *Model Context Protocol Specification v1.0*, Anthropic & Open Source Community.
4. *Google GenAI SDK & Agent Development Kit Framework Specifications*, Google Cloud.

### 4.7 Document Overview
This document is organized into standard IEEE 1016 design blocks:
* **Section 5: Design Overview** outlines global system architectures and modular choices.
* **Section 6: Functional Requirements** maps technical requirements directly to code features.
* **Section 7: Architectural Design** contains component decompositions, sequence interfaces, and Mermaid modeling.
* **Section 8: Detailed Design** details individual module logic, sanitizers, and class schemas.
* **Section 9: Database Design** defines relational schemas, fields, constraints, and entity-relationship diagrams.

---

# 5. Design Goals

The design and development of **CyberShield AI** are guided by a set of foundational engineering principles to ensure the system is secure, performant, stable, and easy to maintain. This section details how each of these target design goals is achieved within the platform's architecture.

### 5.1 Maintainability
Maintainability is achieved by strictly separating the system’s concerns. The codebase is organized into isolated, single-responsibility modules:
* The FastAPI endpoints (`backend/app.py`) only govern HTTP routing and request validation.
* Security sanitization and policy enforcement are isolated within the `SecurityManager` class.
* Cognitive agent profiles, instructions, and routing behaviors are located in `backend/agents/`.
* Programmatic helper tools run independently within the `FastMCP` server.

By decoupling the web engine, security checkers, agent logic, and external tools, developers can modify, debug, or refactor any single component without risking regressions in the rest of the application.

### 5.2 Scalability
The platform scales horizontally and vertically through several architectural choices:
* **Asynchronous Web Execution**: Leveraging FastAPI and Uvicorn’s ASGI design, the server processes incoming requests asynchronously. This prevents thread blocking during external API round-trips to the Google Gemini models.
* **Stateless API Design**: The application server stores no session state in memory. This allows administrators to deploy multiple Dockerized instances of the backend behind a load balancer (e.g., Nginx, AWS ALBs, or Google Cloud Run) to distribute incoming user traffic.
* **Decoupled MCP Subprocess**: The Model Context Protocol server runs as a separate stdio-bound subprocess, allowing its resource allocation to scale independently of the core FastAPI application threads.

### 5.3 Security
Security is the paramount design goal of CyberShield AI. It is implemented via a multi-tiered, zero-trust pipeline:
* **Input Privacy Guard**: The `SecurityManager` runs high-performance regex scanners on all user inputs to identify and redact Personally Identifiable Information (PII)—including Social Security Numbers, Credit Cards, and passwords—before data is sent to the LLM.
* **Jailbreak Defense**: The input layer matches incoming strings against a signature database of prompt injection and jailbreak phrases. Adversarial inputs are blocked at the boundary, returning an immediate security intercept response without invoking the agent models.
* **Safe Passive URL Analysis**: The system never executes, resolves, or dynamically renders suspicious URLs. Instead, the URL Security Agent performs passive analysis, evaluating link string parameters, TLD reputations, and local metadata patterns. This keeps the client and host machines safe from drive-by downloads or browser-level exploits.
* **Output Integrity Validation**: The post-processing layer audits all model responses, replacing absolute safety assertions with risk-adjusted, defensive guidance to prevent false confidence.

### 5.4 Reliability
System reliability is maintained through defensive programming and structured fallbacks:
* **Mock and Offline Fallbacks**: In the event of network disruption, API quota exhaustion, or Gemini service downtime, the Coordinator and specialist agents fall back to local regex search parameters and mock data structures. The system continues to run and return safety verdicts instead of crashing.
* **Fault Isolation**: Sub-agent processing is isolated. An unhandled exception or API failure in the URL Security Agent is caught by the Coordinator, allowing the Phishing and Awareness reports to compile successfully.
* **Schema Validation**: Every data exchange between the frontend, backend, and agents is strictly validated using Pydantic schemas, preventing runtime crashes due to malformed payloads.

### 5.5 Availability
The platform targets high availability during usage hours through containerization and health monitoring:
* **Docker Containerization**: Packaging the application inside a `python:3.11-slim` container ensures that it has consistent dependencies and starts reliably across Windows, Linux, and cloud container environments.
* **Health Check Endpoint**: The API exposes a `/api/health` status endpoint, allowing orchestration tools (like Kubernetes or Docker Compose) to monitor container vitals and automatically restart unhealthy instances.

### 5.6 Performance
Performance is optimized to ensure low-latency responses for the end user:
* **Semantic Cache Retrieval**: The Coordinator utilizes the `MemoryManager` to perform a semantic vector search of past logs before routing. If a similar threat input was scanned recently, the system retrieves the historical analysis directly from the database, skipping the expensive LLM round-trip.
* **Lightweight Frontend**: The frontend is built on vanilla HTML5, CSS3, and JavaScript, free of heavy framework overhead. The entire portal loads in milliseconds and executes animations smoothly.

### 5.7 Usability
The user interface is designed to translate complex threat metrics into understandable safety indicators:
* **Visual Information Hierarchy**: Raw security details are converted into a glassmorphic visual layout, featuring a 0-100 risk gauge, color-coded threat badges (Safe, Suspicious, Danger), and step-by-step mitigation bullet points.
* **Transparent Agent Workflows**: The multi-agent activity visualizer provides full transparency, displaying an active node timeline that shows the user exactly which agents worked on their request and what actions they completed.
* **Adaptive Learning & Simulation**: Rather than static text walls, the portal offers guided interactive quizzes and roleplay simulators, adapting training scenarios directly to target threat vectors.

### 5.8 Extensibility
The platform is designed to accommodate future security tools and models with minimal friction:
* **Model Context Protocol (MCP) Design**: New security feeds, domain lookup APIs (such as VirusTotal or PhishTank), or local checker scripts can be added simply by defining them as tools within the custom MCP server. The specialist agents automatically discover and consume these tools via stdio RPC calls without requiring core code changes.
* **Swappable LLM Models**: The agent wrappers abstract the underlying model client. Upgrading from `gemini-2.0-flash` to newer or different models requires changing only a single configuration parameter in the agent definitions.

### 5.9 Modularity
Modularity is enforced across all architectural layers:
* The system components function as independent Computer Software Configuration Items (CSCIs).
* The MCP server runs in an isolated subprocess, communicating with the parent FastAPI server solely via standard streams.
* The frontend Javascript uses separate, isolated function groups to manage the scanner dashboard, the learning quizzes, and the simulation roleplay loop.

### 5.10 Reusability
Code reuse is maximized to maintain a clean codebase:
* **Unified Security Policies**: The `SecurityManager`’s sanitization and validation utilities are shared between the primary threat scanner and the scam simulation grading endpoints.
* **Dynamic Quiz Generators**: The quiz generation logic inside the Cyber Awareness Agent is reused across various threat topics, dynamically fetching scenario context and structures on demand.
* **Relational Storage Connectors**: Database connection pools and transaction helpers are centralized, serving user authentication, scan history tracking, learning progress logs, and simulation scorecards uniformly.

---

# 6. Overall System Architecture

This section details the system architecture of the **CyberShield AI** platform, detailing its component layers, their communication protocols, and the routing flows that process security analysis requests.

### 6.1 High-Level Architecture

The platform is designed around a hierarchical multi-agent coordination pattern. The components are arranged in a structured pipeline where incoming user requests are processed, analyzed, audited, and persisted.

```mermaid
graph TD
    %% Define Nodes
    User[User Client] 
    
    subgraph UI_Layer [Frontend Presentation Layer]
        GUI[Dashboard / Simulator / Quiz UI]
        JS[Javascript Event Handler]
    end
    
    subgraph App_Layer [FastAPI Web Application Layer]
        API[API Endpoints / REST Router]
        SecM[Security Manager Guardrails]
    end
    
    subgraph Agent_Layer [Multi-Agent Core Layer]
        Coord[Coordinator Agent]
        Phish[Phishing Security Agent]
        URL[URL Security Agent]
        Aware[Cyber Awareness Agent]
        RepAgent[Threat Report Agent]
    end
    
    subgraph Tool_Layer [Context Integration Layer]
        MCP[Model Context Protocol Server]
        Tools[url_reputation_checker / threat_pattern_analyzer / knowledge_lookup]
    end
    
    subgraph Core_Reasoning [Cognitive Foundation]
        Gemini[Google Gemini API]
    end
    
    subgraph Storage_Layer [Persistence Layer]
        SQL[SQLAlchemy ORM]
        DB[(SQLite Relational DB)]
        Logs[Threat Scan Reports / History Logs]
    end

    %% Define Connections
    User -->|Enters Input & Navigates| GUI
    GUI -->|Binds events| JS
    JS -->|HTTP POST JSON request| API
    API -->|Pre-process / Sanitize| SecM
    SecM -->| PI-Cleaned Input| Coord
    
    Coord -->|Classifies & Routes| Phish
    Coord -->|Classifies & Routes| URL
    Coord -->|Classifies & Routes| Aware
    Coord -->|Delegates Report Compile| RepAgent
    
    Phish -->|Query Stdio RPC| MCP
    URL -->|Query Stdio RPC| MCP
    Aware -->|Query Stdio RPC| MCP
    RepAgent -->|Query Stdio RPC| MCP
    
    MCP -->|Accesses System Tools| Tools
    Tools -.->|Cognitive Request| Gemini
    
    Coord -->|Read / Write Transactions| SQL
    SQL --> DB
    DB -->|Generates Output| Logs
    Logs -->|HTTP JSON response| JS
    JS -->|Dynamically updates DOM| GUI
```
*Figure 6.1: Overall System Architecture Flow*

### 6.2 Architecture Explanation

Every component in the system architecture has a distinct, isolated responsibility:

#### 1. User Client
The end-user actor (typically a student, employee, or security administrator) interacting with the application. The user initiates scanning actions, answers educational quizzes, participates in roleplay simulations, or exports markdown reports.

#### 2. Frontend Presentation Layer
A responsive single-page application (SPA) implemented with vanilla HTML5, CSS3, and JavaScript:
* **Dashboard / Simulator / Quiz UI**: Provides visual widgets, including the SVG-based conic risk scoring gauge, the multi-agent activity trace log panels, and responsive forms.
* **JavaScript Event Handler**: Captures user interactions, displays loading animations, posts JSON payloads asynchronously to the FastAPI endpoints, processes responses, and dynamically updates the DOM.

#### 3. FastAPI Web Application Layer
A high-performance ASGI web framework serving as the gateway to our agent pipelines:
* **API Endpoints / REST Router**: Manages paths such as `/api/scan`, `/api/history`, `/api/simulator/scenario`, and `/api/report/generate`.
* **Security Manager Guardrails**: Programmatically evaluates inputs to filter out credit cards, Social Security Numbers, and passwords, while screening strings for jailbreak patterns.

#### 4. Coordinator Agent
The central orchestrator of the cognitive layer. It is built using the Google AI Studio SDK and Google ADK concepts. Its tasks include:
* Classifying incoming user intent (phishing message, URL, or awareness lookup).
* Querying semantic memory for past matching scans.
* Directing hand-offs and context sharing to specialist agents.
* Aggregating sub-agent outputs into a unified verdict payload.
* Injecting sequential execution checkpoints into the metadata log to generate the visual agent trace on the frontend.

#### 5. Specialist Agents
Domain-specific autonomous model configurations:
* **Phishing Security Agent**: Specialized in linguistic analysis, Urgency Indicator checking, and pressure-tactic matching in text templates.
* **URL Security Agent**: Specialized in static link analysis, TLD checks, and domain parameters parsing.
* **Cyber Awareness Agent**: Specialized in educational content and simulations.
* **Threat Report Agent**: Compiles security findings and agent steps into a formal, structured Markdown report.

#### 6. Model Context Protocol (MCP) Server
An RPC server running as an independent subprocess using stdio channels. It acts as the execution bridge, allowing agents to run python functions safely without exposing the host operating system to direct model control.

#### 7. Context Integration Tools
Deterministic functions exposed via the MCP server:
* `url_reputation_checker`: Programmatically parses hostnames, checking them against reputation lists.
* `threat_pattern_analyzer`: Runs pattern-matching heuristics on threat text.
* `cybersecurity_knowledge_lookup`: Evaluates queries against a local database of security terminology.

#### 8. Google Gemini API
The reasoning engine (`gemini-2.0-flash`) that powers our agent modules, allowing them to comprehend context, explain risk rationales, and formulate educational questions.

#### 9. Persistence Layer
Consists of SQLAlchemy ORM mapping SQLite database files. It stores user account credentials, threat history logs, quiz scores, and simulator roleplay metrics, serving as the source of truth for the dashboard's analytics telemetry.

### 6.3 Architectural Principles

The platform's design conforms to four core architectural principles:

1. **Strict Separation of Concerns**: Agent reasoning, security policy validation, API routing, and frontend rendering are segregated into independent layers. Changing the frontend theme does not affect API schemas; updating LLM prompts does not require database changes.
2. **Principle of Least Privilege (Agent Isolation)**: Specialist agents only receive context related to their target domain. The URL Agent does not see personal user profile details, and the Phishing Agent does not have direct access to database transaction pools, mitigating prompt injection risks.
3. **Deterministic Tool Integration**: Agents cannot write arbitrary files or execute unverified shell commands. All programmatic checks must run through the MCP layer, which exposes only pre-defined, typed python functions.
4. **Asynchronous Non-Blocking Execution**: To prevent thread exhaustion under concurrent load, all HTTP network requests and sub-process stdio RPC calls utilize Python’s `async`/`await` architecture.

### 6.4 Data Flow

The flow of data through CyberShield AI follows a sequential pipeline:

1. **Input Intake**: The user submits a query (e.g., a suspicious URL like `https://secure-chase-verification.xyz`) in the UI.
2. **REST Transmission**: The JavaScript engine builds a JSON body and posts it to `/api/scan`.
3. **Input Sanitization**: The `SecurityManager` inspects the request body. If a password or credential string is present, it is redacted; if a jailbreak attempt is detected, the request is blocked and logged.
4. **Semantic Memory Check**: The Coordinator Agent queries the SQLite database via SQLAlchemy, executing a cosine similarity check on past threat embeddings. If a match is found, the historical analysis is retrieved.
5. **Intent Routing**: The Coordinator classifies the input intent as `"url"` and routes the request to the URL Security Agent.
6. **Tool Invocation**: The URL Security Agent invokes the MCP tool `url_reputation_checker` via stdio RPC to perform domain lookups.
7. **Reasoning Compilation**: The URL Security Agent sends the tool output and link context to the Gemini API, receiving a structured risk score and explanation.
8. **Bypass Verification**: If the URL utilizes a dangerous TLD (like `.xyz`), the Coordinator initially returns a pending check, prompting the frontend to automatically re-submit with the `approved:` prefix to run the safe passive scan.
9. **Persistence**: The Coordinator writes the completed threat logs and score metadata to the SQLite database.
10. **Output Rendering**: The API returns the completed analysis payload and agent trace logs. The frontend JavaScript parses this data to update the visual widgets on screen.

### 6.5 Control Flow

The runtime control flow is governed by conditional routing branches:

* **Adversarial Branch**: If the pre-processor detects a jailbreak attempt, the control flow bypasses agent routing entirely, immediately executing `renderBlockAlert()` on the frontend.
* **Semantic Cache Branch**: If a query embeds to a high-similarity matching log, the Coordinator bypasses sub-agent routing and MCP tool execution, routing straight to the database retrieval step.
* **URL Routing Branch**: The Coordinator calls the URL Security Agent. If a suspicious TLD is identified, a warning banner is shown, and the system automatically invokes the approved bypass routine to execute the passive scan.
* **Phishing Routing Branch**: The Coordinator routes text templates to the Phishing Security Agent, which calls the `threat_pattern_analyzer` MCP tool before calculating the risk score.
* **Awareness Routing Branch**: Directs educational queries to the Cyber Awareness Agent, generating custom quiz structures, and updating the student's learning progress database records upon quiz submission.

---

# 7. Software Design Patterns

This section details the software design patterns used in **CyberShield AI**, explaining their purpose, advantages, reasons for selection, and concrete implementation within the codebase.

### 7.1 Model-View-Controller (MVC) Pattern

#### Purpose
To isolate application data and business rules (Model) from the user presentation layer (View) and the routing entry endpoints (Controller), minimizing dependencies between UI layouts and core system calculations.

#### Advantages
* **Decoupled Development**: Frontend UI designers can modify CSS styling and layout panels without altering backend REST controllers.
* **Separation of Concerns**: Endpoint handlers do not contain database schema parameters or UI rendering code.

#### Reason for Selection
CyberShield AI is delivered as a client-server web portal. The MVC pattern is the standard framework choice to decouple the FastAPI server endpoints (Controller), the SQLAlchemy schemas (Model), and the glassmorphic HTML/JS dashboard (View).

#### Implementation in CyberShield AI
* **Model**: Represented by the Pydantic schemas in `backend/models.py` and SQLAlchemy entities in the database manager.
* **View**: Composed of `frontend/index.html` (layout and panels) and `frontend/app.js` (DOM-rendering functions like `renderThreatReport()` and `setRiskGauge()`).
* **Controller**: Composed of the FastAPI endpoints in `backend/app.py` (e.g., `POST /api/scan`) which validate payload schemas and execute Coordinator pipelines.

```mermaid
graph LR
    View[View: HTML/CSS/JS] -->|1. User Scan Action| Controller[Controller: FastAPI Endpoints]
    Controller -->|2. Process & Update| Model[Model: Database / Scans / Memory]
    Model -->|3. State Payload JSON| Controller
    Controller -->|4. HTTP REST Response| View
```
*Figure 7.1: Model-View-Controller Execution Flow*

### 7.2 Repository Pattern

#### Purpose
To create a clean abstraction layer between the business domain logic (agents and coordinator) and the data access/persistence layer (database transactions).

#### Advantages
* **Database Independence**: Decouples query execution from the caller. If the persistence store changes (e.g., from SQLite to PostgreSQL), only the Repository implementation is updated; the Coordinator code remains untouched.
* **Simplified Mocking**: Simplifies writing mock repositories for unit and integration testing.

#### Reason for Selection
The Coordinator Agent must interact with threat records, simulation outcomes, and learning logs. By using the Repository Pattern, the Coordinator does not need to manage raw SQL connections or session commits directly.

#### Implementation in CyberShield AI
The `MemoryManager` (`backend/memory/memory_manager.py`) acts as the Repository. It exposes clean methods like `add_threat()`, `find_similar_threat()`, and `add_learning_record()`. All underlying database queries, SQLAlchemy transactions, and semantic search similarity calculations are encapsulated inside this class.

### 7.3 Factory Pattern

#### Purpose
To define an interface for creating objects while delegating instantiation logic to subclasses or a specialized helper method.

#### Advantages
* **Encapsulation of Initialization**: Consolidates model configurations, instruction sets, and API key setups into a single creation block.
* **Loose Coupling**: The caller does not need to know the specific class constructor details of each specialist agent.

#### Reason for Selection
Based on intent classification, the Coordinator Agent must dynamically delegate analysis tasks. Using a Factory pattern prevents hardcoded agent configurations inside the main API execution loop.

#### Implementation in CyberShield AI
The Coordinator Agent instantiates its sub-agents (Phishing, URL, and Awareness Agents) using configured system parameters and models. The creation, parameter injection, and tool mapping of these agents are encapsulated within their respective constructor initializers, acting as an implicit class Factory.

### 7.4 Singleton Pattern

#### Purpose
To restrict instantiation of a class to a single, globally accessible instance throughout the application’s lifecycle.

#### Advantages
* **Controlled Access**: Prevents multiple instances from conflicting over database file locks or duplicating configuration lookups.
* **Resource Optimization**: Avoids expensive re-initializations of core checkers.

#### Reason for Selection
The input guardrail validation models and the database connection pools are resource-intensive. Instantiating a new security parser or connection pool for every incoming HTTP request would degrade API performance.

#### Implementation in CyberShield AI
The `SecurityManager` (`backend/security/security_manager.py`) operates as a Singleton helper class. It holds static, pre-compiled regex objects for PII filters (Credit Cards, SSNs, Passwords) and jailbreak indicators. In Python, modules act as natural singletons; importing `SecurityManager` across the application accesses the same shared execution memory.

### 7.5 Strategy Pattern

#### Purpose
To define a family of interchangeable algorithms, encapsulating each one and making them swappable at runtime based on the context.

#### Advantages
* **Open/Closed Principle**: Developers can add new detection strategies by adding a new strategy class without modifying the Coordinator routing logic.
* **Simplified Routing**: Decouples the Coordinator from the specific steps of url reputation checking or phishing text matching.

#### Reason for Selection
Scanning text requires linguistic heuristics, while scanning links requires domain parameters checks. These are distinct algorithms that must satisfy a common contract.

#### Implementation in CyberShield AI
All specialist agents implement a standard evaluation interface. The Coordinator acts as the context client. When intent classification returns a specific type (e.g. `"url"`), the Coordinator selects the appropriate agent strategy (the `URLSecurityAgent`), calls the standard analysis method, and receives the structured result payload.

```mermaid
classDiagram
    class AgentStrategy {
        <<interface>>
        +analyze(input_text: str) AgentResponse
    }
    class PhishingSecurityAgent {
        +analyze(input_text: str) PhishingAnalysis
    }
    class URLSecurityAgent {
        +analyze(input_text: str) URLReputation
    }
    class CyberAwarenessAgent {
        +analyze(input_text: str) AwarenessEducation
    }

    AgentStrategy <|.. PhishingSecurityAgent
    AgentStrategy <|.. URLSecurityAgent
    AgentStrategy <|.. CyberAwarenessAgent
    
    class CoordinatorAgent {
        -AgentStrategy active_strategy
        +set_strategy(AgentStrategy strategy)
        +process_request(user_input: str)
    }
    CoordinatorAgent --> AgentStrategy
```
*Figure 7.2: Strategy Pattern Class Interface Layout*

### 7.6 Dependency Injection (DI) Pattern

#### Purpose
To pass dependent objects (services, configurations, or clients) into a class constructor or setter, rather than allowing the class to instantiate them internally.

#### Advantages
* **Testability**: Allows unit tests to inject mock API clients or mock database instances, running verification checks offline without making active Gemini API calls.
* **Flexibility**: Decouples components from specific dependency implementations.

#### Reason for Selection
CyberShield AI connects to external cloud APIs (Google Gemini). To run the test suite (`tests/test_evaluation.py`) in an offline environment without API key requirements, the Gemini client wrapper must be injectible.

#### Implementation in CyberShield AI
The `CoordinatorAgent` constructor accepts injectible parameters for both the Gemini AI client wrapper and the `MemoryManager` repository:
```python
def __init__(self, memory_manager=None, client_override=None, use_mock=False):
    self.memory = memory_manager or MemoryManager()
    self.client = client_override or init_gemini_client()
```
This ensures that the test runner can pass mock clients directly to the Coordinator to validate routing logic.

### 7.7 Observer Pattern

#### Purpose
To define a one-to-many relationship where state changes in a subject automatically notify and update dependent observers.

#### Advantages
* **Event-Driven Architecture**: Decouples the threat scanner core from telemetry trackers and log displays.
* **Real-Time Responsiveness**: Ensures the UI updates consistently across multiple panels without polling.

#### Reason for Selection
When a scan completes, the new data must update the telemetry charts, the risk scoring gauge, the scan history list, and the multi-agent visualizer trace simultaneously.

#### Implementation in CyberShield AI
In `frontend/app.js`, the completion of the `fetch()` scan promise acts as the subject event. Upon resolution, it triggers independent observer routines:
* `updateAgentTraceVis()` updates the visual execution nodes.
* `renderThreatReport()` updates the risk gauge and bullet points.
* `fetchHistory()` updates the sidebar log list.
* `renderThreatIntel()` refreshes the telemetry breakdown bars and trend charts.

---

# 8. Module Design

This section details the design specifications for each module of **CyberShield AI**, mapping their purpose, inputs, outputs, algorithms, and error handling policies.

### 8.1 Module Interaction Diagram

The diagram below details the operational interactions and data boundaries between the system modules.

```mermaid
graph TD
    Auth[1. Authentication Module] -->|Generates Session Token| Dash[2. Dashboard Module]
    Dash -->|Submits Content for Scan| Coord[3. Coordinator Agent Module]
    
    Coord -->|Routes Social Engineering Text| Phish[4. Phishing Detection Module]
    Coord -->|Routes Malicious Link| URL[5. URL Security Module]
    Coord -->|Routes Security Queries| Aware[6. Cyber Awareness Module]
    
    Coord -->|Compiles Analysis Payload| Report[7. Threat Report Module]
    
    Aware -->|Triggers Dynamic Scenarios| Sim[8. Scam Simulation Module]
    
    Dash -->|Renders Telemetry Log Stats| Admin[9. Admin Module]
    Dash -->|Modifies User Preferences| Settings[10. Settings Module]
    Dash -->|Clears JWT / Token Cache| Logout[11. Logout Module]
```
*Figure 8.1: Module Interaction Map*

### 8.2 Detailed Module Specifications

#### 8.2.1 Authentication Module
* **Purpose**: Manages user authentication, session security, and access control boundary checks.
* **Responsibilities**: Validates user credentials against stored database hashes, issues signed JWTs, and enforces RBAC scopes.
* **Business Rules**: Passwords hashed using `bcrypt` (12 rounds). Tokens expire in 24 hours. Accounts locked after 5 failed attempts.
* **Workflow**: Form submission $\rightarrow$ Database query $\rightarrow$ Hash comparison $\rightarrow$ JWT generation $\rightarrow$ Session caching.
* **Inputs**: `username` (string), `password` (string).
* **Outputs**: `access_token` (JWT string), `role` (string).
* **Dependencies**: `DatabaseConnectionPool`, `SQLAlchemy`, `PyJWT`, `passlib.context`.
* **Error Handling**: Invalid credentials trigger `HTTP 401 Unauthorized`.
* **Business Logic & Algorithms**: Password hashing: `bcrypt.hash(password, rounds=12)`.

#### 8.2.2 Dashboard Module
* **Purpose**: Serves as the central presentation portal, displaying analysis tools, search logs, and activity telemetry to authenticated users.
* **Responsibilities**: Manages active tabs, queries histories/telemetry, and renders trace timeline logs.
* **Business Rules**: Display empty states if idle. Scores $\ge 70$ trigger priority warning layouts.
* **Workflow**: Session check $\rightarrow$ Async history pull $\rightarrow$ Tab rendering $\rightarrow$ Scanner event bindings.
* **Inputs**: User DOM actions, session JWT.
* **Outputs**: Gauge, timeline, history UI updates.
* **Dependencies**: `app.js`, `style.css`, `index.html`.
* **Error Handling**: Missing/expired JWT triggers redirect to login.

#### 8.2.3 Coordinator Agent Module
* **Purpose**: Coordinates request intake, executes input security, manages memory checks, and orchestrates agent routing.
* **Responsibilities**: Sanitizes input context, executes semantic searches, classifies intent, and compiles tracing check checkpoints.
* **Business Rules**: Block inputs if prompt injection is matched. Bypass blocks if prefix starts with `"approved:"`.
* **Workflow**: Intake scan request $\rightarrow$ Sanitize & check PII $\rightarrow$ Query semantic memory $\rightarrow$ Classify intent $\rightarrow$ Route payload $\rightarrow$ Aggregate results.
* **Inputs**: `text` (string).
* **Outputs**: `CoordinatorResponse` payload.
* **Dependencies**: `SecurityManager`, `MemoryManager`, `Google GenAI SDK`.
* **Error Handling**: Prompt injection returns immediate blocked code status.

#### 8.2.4 Phishing Detection Module
* **Purpose**: Performs linguistic, threat psychology, and structural analyses on suspicious messages.
* **Responsibilities**: Identifies techniques (e.g. urgency, authority), flags compromises, and rates danger parameters.
* **Business Rules**: Urgency indicators automatically boost risk rating.
* **Workflow**: Receive context $\rightarrow$ Run regex tool $\rightarrow$ Query Gemini classifier $\rightarrow$ Post-process output safety.
* **Inputs**: `message_body` (string).
* **Outputs**: `PhishingAnalysis` JSON schema.
* **Dependencies**: `google.adk.Agent`, MCP Tool: `threat_pattern_analyzer`.
* **Error Handling**: Long text truncated; API timeouts fallback to safe classifications.

#### 8.2.5 URL Security Module
* **Purpose**: Performs safe passive inspections on suspicious links and domains.
* **Responsibilities**: Extracts hostname features, checks reputations, and recommends safe alternatives.
* **Business Rules**: Never resolve, fetch, or render targets. High-threat TLDs (.xyz) trigger warning flags.
* **Workflow**: Link extraction $\rightarrow$ Check blocklist tool $\rightarrow$ Query domain context classifier $\rightarrow$ Post-process tone checks.
* **Inputs**: `target_url` (string).
* **Outputs**: `URLReputation` JSON schema.
* **Dependencies**: MCP Tool: `url_reputation_checker`, `google.adk.Agent`.
* **Error Handling**: Malformed strings run through pre-parsers to extract clean hostnames.

#### 8.2.6 Cyber Awareness Module
* **Purpose**: Manages search lookups for security definitions and dynamically generates educational quizzes.
* **Responsibilities**: Queries knowledge base definitions and designs MCQs.
* **Business Rules**: Every definition must return exactly one quiz card. MCQ choices must shuffle.
* **Workflow**: Term lookup $\rightarrow$ Query knowledge base tool $\rightarrow$ Query Gemini quiz compiler $\rightarrow$ Shuffle arrays.
* **Inputs**: `query_term` (string).
* **Outputs**: `AwarenessEducation` JSON payload.
* **Dependencies**: MCP Tool: `cybersecurity_knowledge_lookup`, `google.adk.Agent`.
* **Error Handling**: Missed matches return general system safety card.

#### 8.2.7 Threat Report Module
* **Purpose**: Compiles Completed scan findings into professional, downloadable security audit reports.
* **Responsibilities**: Formats raw parameters to Markdown.
* **Business Rules**: Include advisory disclaimers. Export file naming: `CyberShield_AI_Report_[timestamp].md`.
* **Workflow**: Click export $\rightarrow$ Pull local cache $\rightarrow$ Render Markdown $\rightarrow$ Compile browser Blob.
* **Inputs**: Risk metrics, evidence, trace lists.
* **Outputs**: Downloadable `.md` file.
* **Dependencies**: Browser File API.

#### 8.2.8 Scam Simulation Module
* **Purpose**: Provides a sandbox roleplay interface to train users on identifying social engineering attempts.
* **Responsibilities**: Generates category scam scenario texts and grades user response actions.
* **Business Rules**: Scenarios must hold red flags. Reply audits check for credential leaks or link execution agreements.
* **Workflow**: Select category $\rightarrow$ Generate scenario $\rightarrow$ Receive reply $\rightarrow$ Grade safety reflexes $\rightarrow$ Generate scorecard.
* **Inputs**: `category` (string), `user_response` (string).
* **Outputs**: Grader scorecard payload.
* **Dependencies**: `CoordinatorAgent`, `SecurityManager`.
* **Error Handling**: Prevent empty replies.

#### 8.2.9 Admin Module
* **Purpose**: Provides administrators with platform telemetry, usage stats, and system performance metrics.
* **Responsibilities**: Queries database history, aggregates count categories, and refreshes dashboard analytics.
* **Business Rules**: Keep raw user inputs and PII data obscured.
* **Inputs**: History logs.
* **Outputs**: Telemetry and charts data.
* **Dependencies**: `DatabaseConnectionPool`.

#### 8.2.10 Settings Module
* **Purpose**: Allows users to manage profile options and customize interface settings.
* **Responsibilities**: Saves profile username and email overrides.
* **Business Rules**: Authenticate using active JWT. Check username uniqueness.
* **Inputs**: Profile fields.
* **Outputs**: HTTP status confirmation.
* **Dependencies**: `DatabaseConnectionPool`, FastAPI User Router.

#### 8.2.11 Logout Module
* **Purpose**: Terminates user sessions securely.
* **Responsibilities**: Clears JWT token storage and invalidates session keys.
* **Business Rules**: Clear client cache immediately. Block page back navigation.
* **Workflow**: Click Logout $\rightarrow$ Destroy client-side JWT $\rightarrow$ Clear state $\rightarrow$ Redirect to landing page.
* **Inputs**: Click trigger.
* **Outputs**: Redirect login view.

---

# 9. Database Design

This section details the persistence layer design for **CyberShield AI**, describing the relational schema definitions, constraint rules, indexing choices, and Third Normal Form (3NF) structures.

### 9.1 Database Architecture

The persistence architecture utilizes a relational database engine managed through SQLAlchemy’s Object-Relational Mapping (ORM) framework:
* **Storage Engine**: SQLite is utilized for localized, zero-configuration local server environments. The system architecture is designed to support migrations to enterprise relational databases (e.g., PostgreSQL or MySQL) by modifying only the SQLAlchemy connection URL.
* **Connection Management**: Implements connection pooling with thread-safety hooks to handle concurrent database sessions from FastAPI ASGI threads safely.

### 9.2 Entity-Relationship (ER) Diagram

The Mermaid ER diagram below maps the relationships and foreign key bindings between the database tables.

```mermaid
erDiagram
    Users {
        int UserID PK
        string Name
        string Email
        string PasswordHash
        string Role
    }
    
    ThreatReports {
        int ReportID PK
        int UserID FK
        string Verdict
        int ConfidenceScore
        datetime CreatedAt
    }
    
    URLAnalysis {
        int URLAnalysisID PK
        int ReportID FK
        string SubmittedURL
        string RiskLevel
    }
    
    PhishingAnalysis {
        int PhishingID PK
        int ReportID FK
        string EmailContent
        string RiskLevel
    }
    
    LearningModules {
        int ModuleID PK
        string Title
        string Category
        string Content
    }
    
    PromptLogs {
        int LogID PK
        int ReportID FK
        string PromptText
        string ResponseText
    }
    
    Notifications {
        int NotificationID PK
        int UserID FK
        string Message
        boolean IsRead
    }
    
    AgentLogs {
        int LogID PK
        int ReportID FK
        string AgentName
        datetime Timestamp
    }
    
    ScamSimulation {
        int SimulationID PK
        int UserID FK
        int ModuleID FK
        string Outcome
    }
    
    Settings {
        int SettingID PK
        int UserID FK
        string Key
        string Value
    }

    %% Relationships
    Users ||--o{ ThreatReports : "submits"
    Users ||--o{ Notifications : "receives"
    Users ||--o{ ScamSimulation : "runs"
    Users ||--|{ Settings : "configures"
    
    ThreatReports ||--o| URLAnalysis : "contains"
    ThreatReports ||--o| PhishingAnalysis : "contains"
    ThreatReports ||--o{ PromptLogs : "records"
    ThreatReports ||--o{ AgentLogs : "logs"
    
    LearningModules ||--o{ ScamSimulation : "defines"
```
*Figure 9.1: Entity-Relationship Schema*

### 9.3 Data Dictionary

This section specifies the schemas for all 10 relational tables.

#### 9.3.1 Users Table
Defines credentials and role metadata.

*Table 9.1: Users Table Schema*

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| **UserID** | INT | Primary Key, Auto-Increment | Unique identifier for each system user. |
| **Name** | VARCHAR(100) | Not Null | Display name of the user. |
| **Email** | VARCHAR(255) | Unique, Not Null | Email address used for authentication. |
| **PasswordHash** | VARCHAR(255) | Not Null | Bcrypt hashed password. |
| **Role** | VARCHAR(50) | Not Null (Default: 'User') | RBAC context role ('User', 'Admin'). |

#### 9.3.2 ThreatReports Table
Stores master records of scanned items and aggregated verdicts.

*Table 9.2: ThreatReports Table Schema*

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| **ReportID** | INT | Primary Key, Auto-Increment | Unique identifier for the threat report. |
| **UserID** | INT | Foreign Key (Users.UserID) | User who submitted the request. |
| **Verdict** | VARCHAR(100) | Not Null | Final compiled decision ('Safe', 'Suspicious', 'Danger'). |
| **ConfidenceScore**| INT | Not Null (Range 0-100) | Risk assessment score. |
| **CreatedAt** | DATETIME | Not Null (Default: Current)| Entry timestamp. |

#### 9.3.3 URLAnalysis Table
Contains metadata specific to URL scan submissions.

*Table 9.3: URLAnalysis Table Schema*

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| **URLAnalysisID** | INT | Primary Key, Auto-Increment | Unique identifier. |
| **ReportID** | INT | Foreign Key (ThreatReports.ReportID) | Associated master report. |
| **SubmittedURL** | TEXT | Not Null | The link string scanned. |
| **RiskLevel** | VARCHAR(50) | Not Null | URL specific verdict rating. |

#### 9.3.4 PhishingAnalysis Table
Contains metadata specific to message template scans.

*Table 9.4: PhishingAnalysis Table Schema*

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| **PhishingID** | INT | Primary Key, Auto-Increment | Unique identifier. |
| **ReportID** | INT | Foreign Key (ThreatReports.ReportID) | Associated master report. |
| **EmailContent** | TEXT | Not Null | Raw text of the scanned message. |
| **RiskLevel** | VARCHAR(50) | Not Null | Phishing specific verdict rating. |

#### 9.3.5 LearningModules Table
Stores educational topics and quiz data.

*Table 9.5: LearningModules Table Schema*

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| **ModuleID** | INT | Primary Key, Auto-Increment | Unique identifier for the module. |
| **Title** | VARCHAR(200) | Not Null | Threat topic name (e.g. 'Smishing'). |
| **Category** | VARCHAR(100) | Not Null | Broad security sector category. |
| **Content** | TEXT | Not Null | Detailed educational text and quiz structure. |

#### 9.3.6 PromptLogs Table
Saves exact LLM prompt contexts for diagnostic auditing.

*Table 9.6: PromptLogs Table Schema*

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| **LogID** | INT | Primary Key, Auto-Increment | Unique identifier. |
| **ReportID** | INT | Foreign Key (ThreatReports.ReportID) | Associated master report. |
| **PromptText** | TEXT | Not Null | The exact input context sent to Gemini. |
| **ResponseText** | TEXT | Not Null | The raw JSON response returned by Gemini. |

#### 9.3.7 Notifications Table
Manages system warnings and alerts for users.

*Table 9.7: Notifications Table Schema*

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| **NotificationID** | INT | Primary Key, Auto-Increment | Unique identifier. |
| **UserID** | INT | Foreign Key (Users.UserID) | Recipient user ID. |
| **Message** | TEXT | Not Null | Alert message text. |
| **IsRead** | BOOLEAN | Not Null (Default: False) | Flag to track read status. |

#### 9.3.8 AgentLogs Table
Maintains logs of agent activities to render the frontend trace timeline.

*Table 9.8: AgentLogs Table Schema*

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| **LogID** | INT | Primary Key, Auto-Increment | Unique identifier. |
| **ReportID** | INT | Foreign Key (ThreatReports.ReportID) | Associated master report. |
| **AgentName** | VARCHAR(100) | Not Null | Name of the active agent ('URL Agent', etc.). |
| **Timestamp** | DATETIME | Not Null (Default: Current)| Time check entry was logged. |

#### 9.3.9 ScamSimulation Table
Logs user performance in scam simulator roleplays.

*Table 9.9: ScamSimulation Table Schema*

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| **SimulationID** | INT | Primary Key, Auto-Increment | Unique identifier. |
| **UserID** | INT | Foreign Key (Users.UserID) | Participant user ID. |
| **ModuleID** | INT | Foreign Key (LearningModules.ModuleID) | Associated simulation scenario topic. |
| **Outcome** | VARCHAR(100) | Not Null | Grader grade scorecard verdict ('Excellent', etc.). |

#### 9.3.10 Settings Table
Saves profile and preference overrides.

*Table 9.10: Settings Table Schema*

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| **SettingID** | INT | Primary Key, Auto-Increment | Unique identifier. |
| **UserID** | INT | Foreign Key (Users.UserID) | Owner user ID. |
| **Key** | VARCHAR(100) | Not Null | Configuration key string. |
| **Value** | TEXT | Not Null | Configuration value. |

### 9.4 Normalization
The database schema is structured in **Third Normal Form (3NF)**:
* **First Normal Form (1NF)**: All columns contain atomic, single-valued parameters, and tables hold unique primary keys.
* **Second Normal Form (2NF)**: All non-key attributes are fully dependent on the primary key, eliminating partial dependencies.
* **Third Normal Form (3NF)**: Transitive dependencies are eliminated. Specific scan tables (`URLAnalysis`, `PhishingAnalysis`) extend the master `ThreatReports` table using foreign keys rather than duplicating user profile info.

### 9.5 Relationships
* **Users (1) to ThreatReports (Many)**: Purges scans if user profile is deleted (`ON DELETE CASCADE`).
* **ThreatReports (1) to URLAnalysis (0..1) / PhishingAnalysis (0..1)**: Mutually exclusive 1-to-1 extensions depending on intent.
* **Users (1) to Settings (1)**: Maps profile setup parameters.
* **Users (1) to Notifications (Many) / ScamSimulation (Many)**: Relates history records to active users.

### 9.6 Constraints
* **Primary Key Constraints**: Auto-incrementing integers enforce entity integrity.
* **Unique Constraints**: Configured on `Users.Email` and `Users.username` to block duplicate account registrations.
* **Foreign Key Constraints**: Formulated with `ON DELETE CASCADE` to prevent orphaned log entries.

### 9.7 Indexes
1. `idx_users_email` on `Users(Email)`: Accelerates login checks.
2. `idx_reports_user_created` on `ThreatReports(UserID, CreatedAt)`: Optimizes dashboard scan lists.
3. `idx_logs_report` on `AgentLogs(ReportID)`: Optimizes agent timeline builds.

---

# 10. REST API Design

This section details the REST API specifications for the **CyberShield AI** backend service layer. All endpoints communicate using JSON payloads.

### 10.1 Global Headers & Conventions
* Protected endpoints require the HTTP header:
  `Authorization: Bearer <JWT_Token>`
* Global error response format returns `{"detail": "..."}`.

### 10.2 Endpoint Specifications

#### 10.2.1 POST /api/auth/register
* **Authentication**: None.
* **Request**: `{"username", "email", "password"}`.
* **Response**: `{"status": "User registered successfully", "user_id": int}`.
* **Status Codes**: `201 Created`, `400 Bad Request` (Conflict), `422 Unprocessable Entity`.

#### 10.2.2 POST /api/auth/login
* **Authentication**: None.
* **Request**: `{"username", "password"}`.
* **Response**: `{"access_token", "token_type": "bearer", "role"}`.
* **Status Codes**: `200 OK`, `401 Unauthorized`.

#### 10.2.3 POST /api/scan (Phishing Email Scan)
* **Authentication**: JWT Required.
* **Request**: `{"text": "..."}`.
* **Response**: `{"intent": "phishing", "phishing_analysis": {"risk_score", "threat_type", "evidence", "safety_recommendation"}, "agent_trace"}`.
* **Status Codes**: `200 OK`, `401 Unauthorized`, `422 Unprocessable Entity`.

#### 10.2.4 POST /api/scan (URL Guard Scan)
* **Authentication**: JWT Required.
* **Request**: `{"text": "approved:http://..."}`.
* **Response**: `{"intent": "url", "url_reputation": {"risk_score", "verdict", "patterns_found", "safe_alternative"}, "agent_trace"}`.
* **Status Codes**: `200 OK`, `401 Unauthorized`.

#### 10.2.5 POST /api/simulator/grade
* **Authentication**: JWT Required.
* **Request**: `{"vector", "scenario_text", "user_response"}`.
* **Response**: `{"safety_score", "verdict", "strengths", "weaknesses", "recommendations"}`.
* **Status Codes**: `200 OK`, `401 Unauthorized`.

#### 10.2.6 GET /api/history
* **Authentication**: JWT Required.
* **Response**: Array of scan logs containing `query`, `threat_type`, `risk_score`, `created_at`.
* **Status Codes**: `200 OK`, `401 Unauthorized`.

#### 10.2.7 POST /api/report/generate
* **Authentication**: JWT Required.
* **Request**: `{"query", "threat_type", "risk_score", "evidence", "recommendation", "agent_trace"}`.
* **Response**: Markdown text stream.

#### 10.2.8 GET /api/profile & PUT /api/profile
* **Authentication**: JWT Required.
* **Request (PUT)**: `{"email", "password"}`.
* **Response**: Profile metadata object or confirmation status.

---

# 11. AI Agent Design

This section details the design of the cognitive agent layer within **CyberShield AI**, describing the system prompts, workflows, decision logic, tool integrations, and fault-tolerance policies for each agent.

### 11.1 Agent Collaboration Diagram

```mermaid
graph TD
    Coord[Coordinator Agent] -->|1. Hand-off Context| Phish[Phishing Security Agent]
    Coord -->|2. Hand-off Context| URL[URL Security Agent]
    Coord -->|3. Hand-off Context| Aware[Cyber Awareness Agent]
    Coord -->|4. Hand-off Context| Report[Threat Report Agent]

    %% Tool Access
    Phish -->|Stdio RPC| MCP{MCP Tools Server}
    URL -->|Stdio RPC| MCP
    Aware -->|Stdio RPC| MCP
    Report -->|Stdio RPC| MCP

    %% LLM Reasoning
    Phish -.->|Generate Content| Gemini[Google Gemini API]
    URL -.->|Generate Content| Gemini
    Aware -.->|Generate Content| Gemini
    Report -.->|Generate Content| Gemini
```
*Figure 11.1: Collaborative Agent Architecture Diagram*

### 11.2 Detailed Agent Specifications

#### 11.2.1 Coordinator Agent
* **Purpose**: Coordinates request intake, executes input security, manages memory checks, and orchestrates agent routing.
* **Responsibilities**: Sanitizes input contexts, queries semantic database history, classifies user intent, and records execution timelines.
* **Decision Logic**: If jailbreaks are flagged, redirects context to the block handler. Routes intents dynamically based on keywords and TLD parameters.
* **Prompt Flow**: System instructions define JSON output schemas: `{"intent": "phishing" | "url" | "awareness", "reason": "string"}`.
* **Workflow**: Receive input $\rightarrow$ Sanitize $\rightarrow$ Run semantic similarity check $\rightarrow$ Classify intent $\rightarrow$ Route context.
* **Context & Memory**: Maintains a trace array. Queries SQLite history via similarity thresholds.
* **Failure Handling**: Fallback to regex-based classifier if Gemini is offline.

#### 11.2.2 Phishing Detection Agent
* **Purpose**: Conducts linguistic and structural audits of suspicious messages to identify social engineering indicators.
* **Responsibilities**: Analyzes pressure points (urgency, authority) and returns risk parameters.
* **Decision Logic**: Urgent time limits add 25 points; credential requests add 50 points.
* **Prompt Flow**: System prompts enforce output: `{"risk_score": int, "threat_type", "evidence", "safety_recommendation"}`.
* **Workflow**: Context intake $\rightarrow$ Run text matcher tool $\rightarrow$ Query Gemini $\rightarrow$ Audit output.
* **Interaction with MCP**: Invokes `threat_pattern_analyzer` stdio RPC.

#### 11.2.3 URL Security Agent
* **Purpose**: Performs safe passive analyses of links to flag malicious redirects, spoofed domains, and dangerous TLDs.
* **Responsibilities**: Parses domain parameters, checks blocklists, and compiles safe alternatives.
* **Decision Logic**: High-threat TLD matches (.xyz) add 40 points; brand spoofing adds 45 points.
* **Prompt Flow**: Prompts enforce JSON: `{"risk_score", "verdict", "patterns_found", "safe_alternative"}`.
* **Workflow**: Extract URL $\rightarrow$ Check blocklist tool $\rightarrow$ Query Gemini safety parser $\rightarrow$ Replace absolute claims.
* **Interaction with MCP**: Invokes `url_reputation_checker` tool.

#### 11.2.4 Cyber Awareness Agent
* **Purpose**: Serves educational content and generates interactive quizzes to build user safety reflexes.
* **Responsibilities**: Returns security definitions, details attacker psychology, and constructs MCQs.
* **Decision Logic**: Shuffles quiz arrays and logs results to database.
* **Prompt Flow**: Prompts output: `{"threat_type", "explanation", "quiz_question", "quiz_options", "quiz_answer"}`.
* **Workflow**: Intake term $\rightarrow$ Query knowledge base tool $\rightarrow$ Query Gemini $\rightarrow$ Shuffle choices.
* **Interaction with MCP**: Invokes `cybersecurity_knowledge_lookup` tool.

#### 11.2.5 Threat Report Agent
* **Purpose**: Compiles Completed scan findings into professional, downloadable security audit reports.
* **Responsibilities**: Renders Markdown files containing scan history logs and agent checkpoints.
* **Workflow**: Receive metadata $\rightarrow$ Compile template structure $\rightarrow$ Output raw file download Blob.

---

# 12. Model Context Protocol (MCP) Design

The **Model Context Protocol (MCP)** acts as the communication interface between our Large Language Model (LLM) agents and local system tools. It defines a standardized, secure execution path for custom Python check routines.

### 12.1 Tool Calling Interface
* **Transport**: Communicates over standard input/output (stdio) channels via a client-server subprocess wrapper.
* **Discovery**: The FastMCP server advertises tool structures and parameters as JSON-RPC schemas.
* **Tool Call Execution**: The agent generates a tool call block, the client executes the Python function locally, and the output is appended to the context.

### 12.2 Context Management
The MCP integration isolates agent inputs, transforming tool outputs into serialized JSON strings. The Coordinator appends this data to the active model context.

### 12.3 Tools Definition
* `url_reputation_checker`: Parses hostnames and checks them against static dictionary lists.
* `threat_pattern_analyzer`: Matches text against spam regex structures.
* `cybersecurity_knowledge_lookup`: Searches local security definition listings.

---

# 13. Frontend Design

The **CyberShield AI** user interface is a responsive, client-side application built with HTML5, CSS3, and Vanilla JavaScript, adhering to a sleek, glassmorphic dark-mode design system.

### 13.1 Frontend Components Diagram
```mermaid
graph TD
    subgraph UI_Shell [Viewport Container]
        Sidebar[Sidebar Navigation Panel]
        MainPanel[Main Workspace Panel]
    end

    subgraph Sidebar [Sidebar Components]
        Logo[Brand Logo]
        NavMenu[Nav Options: Dash, Simulator, Intel]
        HistoryList[Scan History List]
    end

    subgraph MainPanel [Main Workspace Components]
        DashTab[Dashboard Panel]
        SimPanel[Simulator Panel]
        IntelPanel[Threat Intel Panel]
    end

    subgraph DashTab [Dashboard Elements]
        TabNav[Sub-Tabs: Message, URL, Lookup]
        InputArea[Input Text Area]
        ResultsCard[Results Display Card]
        TraceTimeline[Agent Trace Timeline]
    end
```
*Figure 13.1: Frontend UI Component Map*

### 13.2 Frontend Components Details
1. **Sidebar Navigation Panel**: Manages global navigation, displaying the logo, sub-menus, and user scan history logs.
2. **Main Workspace Panel**: Displays the Dashboard, the Scam Simulator, or the Threat Intel panels.
3. **Dashboard / Scanner Workspace**: Holds input forms, SVG score gauges, bulleted evidence listings, and the multi-agent activity trace timeline.

### 13.3 Responsive Design
* Flexbox and Grid layouts enable dynamic column collapsing (single column on mobile, split screen on desktop).
* Uses semi-transparent backgrounds with CSS blur parameters (`backdrop-filter: blur(12px)`).

### 13.4 Navigation & State Routing
Page transitions are managed client-side using JavaScript event listeners that toggle the `.hidden` class on inactive panels.

### 13.5 Forms & Input Verification
Submissions are audited client-side to block empty forms. The button is disabled and displays `"Running Agent Analysis..."` during active API requests.

---

# 14. Backend Design

The **CyberShield AI** backend is a Python application built with the FastAPI framework. It manages API endpoints, request validation, authentication, and the multi-agent coordination pipeline.

### 14.1 Architectural Component Diagram
```mermaid
graph TD
    Client[Web Client UI] -->|REST Request| API[FastAPI Application Gateway]
    
    subgraph API [FastAPI Core Engine]
        Middleware[Auth Middleware & Latency Loggers]
        Controllers[API Router Controllers]
        Validation[Pydantic Schema Validators]
    end
    
    subgraph Services [System Services]
        Coord[Coordinator Service]
        Security[Security Manager Service]
        Repo[Memory Manager Repository]
    end

    API --> Middleware
    Middleware --> Validation
    Validation --> Controllers
    Controllers --> Services
    Services --> DB[(SQLite Database)]
```
*Figure 14.1: Backend Core Components Layout*

### 14.2 Routing, Controllers & Services
* **Routers**: Map endpoints for Authentication, Threat Scanning, Simulation, Reports, and Profile management.
* **Controllers**: Receive request objects, verify JWT tokens, and call the service layers.
* **Services**: The `CoordinatorAgent` coordinates routing; the `SecurityManager` manages validations; and the `MemoryManager` maps database reads and writes.

### 14.3 Middleware, Validation & Authentication
* **Middleware**: Verifies JWT authorization signatures and logs request execution latency.
* **Validation**: Pydantic models validate input strings, formats, and character counts.
* **Authentication**: Password strings are hashed using `bcrypt` (12 rounds). Session authorizations use signed JWTs with expiration timestamps.

---

# 15. Security Design

This section details the security controls, threat models, and validation guardrails designed to protect **CyberShield AI** from attacks, prevent credential leaks, and maintain user privacy.

### 15.1 Security Architecture Diagram

```mermaid
graph TD
    User[User Input / API Request] -->|1. HTTPS TLS v1.3| RateLimit[Rate Limiter Middleware]
    RateLimit -->|2. JWT Signature Check| JWTAuth[JWT Authenticator]
    JWTAuth -->|3. Scopes Validation| RBAC[RBAC Route Guard]
    
    subgraph Input_Security [Input Security Layer]
        RBAC -->|4. Clean PII| Sanitizer[PII Redaction Engine]
        Sanitizer -->|5. Check Injection Patterns| InjShield[Prompt Injection Shield]
    end
    
    subgraph Agent_Sandbox [Isolated Agent Environment]
        InjShield -->|6. Safe Parameters| Coord[Coordinator Agent]
        Coord -->|7. Stdio Channel RPC| MCP[MCP Server Tools]
        Coord -.->|8. Authenticated HTTPS| Gemini[Google Gemini API]
    end
    
    subgraph Output_Security [Output Security Layer]
        Gemini -->|9. Audit Response Tone| OutGuard[Output Validation Guardrail]
        OutGuard -->|10. Write Audit Log| Audit[Audit Logger Service]
    end
    
    OutGuard -->|11. Safe Response Output| Client[Client Browser Presentation]
```
*Figure 15.1: Multi-Layered Security Architecture Map*

### 15.2 Core Security Control Specifications
* **JSON Web Tokens (JWT)**: Authenticates sessions using HS256-signed JWTs, expiring in 24 hours.
* **HTTPS**: All traffic is encrypted in transit using **TLS v1.3** and HSTS headers.
* **Role-Based Access Control (RBAC)**: Validates user privileges (`User` or `Admin`) before executing controllers.
* **Prompt Injection Protection**: Screens input strings against signatures of injection keywords, blocking bypass attempts.
* **Input & Output Validation**: Sanitizes payloads to prevent XSS. Adjusts output tone to replace absolute claims with risk-based defensive guidance.
* **Environment Variables**: Sensitive configurations are stored in `.env` files and excluded from GitHub tracking using `.gitignore`.
* **Rate Limiting**: Limits logins to 5 requests/min and scans to 30 requests/min per IP, returning `HTTP 429`.

### 15.3 STRIDE Threat Modeling
* **Spoofing**: Mitigated by password hashing and JWT checks.
* **Tampering**: Mitigated by HTTPS TLS v1.3 and Pydantic validation.
* **Repudiation**: Mitigated by writing entries to the audit logs.
* **Information Disclosure**: Mitigated by pre-processing PII redaction.
* **Denial of Service**: Mitigated by rate limits and semantic memory cache lookups.
* **Elevation of Privilege**: Mitigated by RBAC route checks.

---

# 16. Sequence Diagrams

This section presents the detailed execution sequences for key operations in the **CyberShield AI** platform, mapping messages, API calls, and agent interactions chronologically.

### 16.1 Login Sequence
```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as Browser UI (app.js)
    participant Backend as FastAPI Auth Controller
    participant DB as SQLite Database

    User->>Frontend: Enter Credentials & Click Login
    Frontend->>Backend: POST /api/auth/login {"username", "password"}
    Backend->>DB: Query User record by username
    DB-->>Backend: Return User details & password_hash
    Backend->>Backend: Verify password using bcrypt
    
    alt Credentials Invalid
        Backend-->>Frontend: HTTP 401 Unauthorized {"detail": "Invalid credentials"}
        Frontend-->>User: Render Error Message
    else Credentials Valid
        Backend->>Backend: Generate JWT signed with HMAC-SHA256
        Backend-->>Frontend: HTTP 200 OK {"access_token", "role"}
        Frontend->>Frontend: Cache access_token in localStorage
        Frontend->>Frontend: Switch UI state to Dashboard view
        Frontend-->>User: Display Portal Interface
    end
```
*Figure 16.1: Login Authentication Sequence*

### 16.2 Analyze Email Sequence
```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as Browser UI (app.js)
    participant Coordinator as Coordinator Agent
    participant PhishAgent as Phishing Security Agent
    participant MCP as MCP Tools Server
    participant Gemini as Google Gemini API
    participant DB as SQLite Database

    User->>Frontend: Paste Email Text & Click Scan
    Frontend->>Coordinator: POST /api/scan {"text": "..."}
    Coordinator->>Coordinator: Sanitize Input (PII Redaction)
    Coordinator->>Coordinator: Run Prompt Injection Shield
    Coordinator->>DB: Query Semantic Memory for Match
    DB-->>Coordinator: Return similarity score (no match)
    Coordinator->>Coordinator: Classify Intent as "phishing"
    
    Coordinator->>PhishAgent: Delegate Context
    PhishAgent->>MCP: Query threat_pattern_analyzer(text)
    MCP-->>PhishAgent: Return regex indicator matches
    PhishAgent->>Gemini: Request Risk Score & Verdict (JSON Schema)
    Gemini-->>PhishAgent: Return JSON Phishing Analysis Output
    
    PhishAgent-->>Coordinator: Return Phishing Result
    Coordinator->>Coordinator: Run Output Guardrail (Tone check)
    Coordinator->>DB: Write Scan Log entry to History
    Coordinator-->>Frontend: HTTP 200 OK {"intent", "phishing_analysis", "agent_trace"}
    Frontend->>Frontend: Render Conic Gauge & Agent Trace Timeline
    Frontend-->>User: Display Score and Verdict Report
```
*Figure 16.2: Message Content Phishing Check Sequence*

### 16.3 Analyze URL Sequence (Automated Passive Scan)
```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as Browser UI (app.js)
    participant Coordinator as Coordinator Agent
    participant URLAgent as URL Security Agent
    participant MCP as MCP Tools Server
    participant Gemini as Google Gemini API

    User->>Frontend: Paste Suspicious Link & Click Scan
    Frontend->>Coordinator: POST /api/scan {"text": "http://chase-update.xyz"}
    Coordinator->>Coordinator: Sanitize Input & Check TLD
    Note over Coordinator: High-threat TLD (xyz) triggers HITL verification
    Coordinator-->>Frontend: HTTP 200 OK {"hitl_required": true, "hitl_prompt": "..."}
    
    Frontend->>Frontend: Show Safe Analysis Banner
    Frontend->>Coordinator: Automatically POST /api/scan {"text": "approved:http://chase-update.xyz"}
    Coordinator->>Coordinator: Verify "approved:" prefix -> Bypass block
    Coordinator->>URLAgent: Delegate Context
    URLAgent->>MCP: Query url_reputation_checker("chase-update.xyz")
    MCP-->>URLAgent: Return domain reputation stats
    URLAgent->>Gemini: Request URL safety evaluation (JSON)
    Gemini-->>URLAgent: Return URL Reputation JSON Output
    URLAgent-->>Coordinator: Return URL Result
    Coordinator-->>Frontend: HTTP 200 OK {"intent": "url", "url_reputation", "agent_trace"}
    Frontend->>Frontend: Render Threat Card details & hide Banner
```
*Figure 16.3: Safe Passive URL Analysis Sequence*

### 16.4 Threat Report Sequence (Get Report)
```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as Browser UI (app.js)
    participant Backend as FastAPI Report Controller

    User->>Frontend: Click "Get Audit Report"
    Frontend->>Backend: POST /api/report/generate {current_report_data}
    Backend->>Backend: Run Programmatic Markdown Compiler
    Backend-->>Frontend: HTTP 200 OK (Raw Markdown Stream)
    Frontend->>Frontend: Build client-side file Blob in memory
    Frontend->>Frontend: Trigger browser file save dialog
    Frontend-->>User: Prompt download file selection
```
*Figure 16.4: Report Document Compilation & Export Sequence*

### 16.5 Scam Simulation Sequence
```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as Browser UI (app.js)
    participant Backend as FastAPI Simulator Controller
    participant Coordinator as Coordinator Agent
    participant Gemini as Google Gemini API
    participant DB as SQLite Database

    User->>Frontend: Select Category & Click Generate
    Frontend->>Backend: GET /api/simulator/scenario?category=Smishing
    Backend->>Coordinator: Request Scenario Generation
    Coordinator->>Gemini: Generate custom scam text with urgent red flags
    Gemini-->>Coordinator: Return Scenario Text
    Coordinator-->>Backend: Return Scenario Text
    Backend-->>Frontend: HTTP 200 OK {"scenario_text"}
    Frontend-->>User: Render Scenario Text & display reply area
    
    User->>Frontend: Input action reply & click Submit
    Frontend->>Backend: POST /api/simulator/grade {"vector", "scenario_text", "user_response"}
    Backend->>Coordinator: Request Grader Evaluation
    Coordinator->>Coordinator: Check response for password leaks or link clicks
    Coordinator->>Gemini: Grade Safety Response
    Gemini-->>Coordinator: Return JSON Scorecard
    Coordinator->>DB: Write Simulation Record
    Coordinator-->>Backend: Return Scorecard
    Backend-->>Frontend: HTTP 200 OK {"safety_score", "verdict", "strengths", "weaknesses"}
    Frontend-->>User: Display Scorecard gauges & feedback details
```
*Figure 16.5: Scam Simulation Generation & Grading Sequence*

---

# 17. Activity Diagrams

This section presents the functional activity flows of the platform's routing, security checks, and processing pipelines.

### 17.1 Coordinator Agent Workflow
```mermaid
stateDiagram-v2
    [*] --> IntakeRequest : Receive user text/URL
    IntakeRequest --> InputSanitization : Run PII & credential redaction
    
    InputSanitization --> PromptInjectionShield : Check input for jailbreak patterns
    PromptInjectionShield --> SecurityBlock : Match Found
    SecurityBlock --> ReturnBlockAlert : Return blocked payload
    
    PromptInjectionShield --> SemanticCacheCheck : No Match
    SemanticCacheCheck --> QueryMemory : Cosine similarity check
    QueryMemory --> LoadCachedVerdict : Similarity score >= 0.85
    LoadCachedVerdict --> ReturnScanResult : Bypass agent execution
    
    QueryMemory --> IntentClassification : Similarity score < 0.85
    IntentClassification --> RouteToPhishing : Classified as Phishing Message
    IntentClassification --> RouteToURL : Classified as URL Link
    IntentClassification --> RouteToAwareness : Classified as Awareness Query
    
    RouteToPhishing --> PhishingAnalysis : Call Phishing Agent & run patterns tool
    RouteToURL --> URLTLDCheck : Extract domain parameters
    
    URLTLDCheck --> TriggerHITLWarning : High-threat TLD and not approved
    TriggerHITLWarning --> AutoBypassRequest : Client handles warning banner
    AutoBypassRequest --> URLAnalysis : Re-submit with approved prefix
    
    URLTLDCheck --> URLAnalysis : Safe TLD / Approved prefix
    URLAnalysis --> CallURLAgent : Run URL Agent & reputation checker tool
    
    RouteToAwareness --> AwarenessEducation : Call Awareness Agent & lookup tool
    
    PhishingAnalysis --> AggregateResponse
    CallURLAgent --> AggregateResponse
    AwarenessEducation --> AggregateResponse
    
    AggregateResponse --> OutputValidation : Audit response tone & security claims
    OutputValidation --> SaveToDatabase : Write scan log to SQLite
    SaveToDatabase --> ReturnScanResult : HTTP 200 Response
    
    ReturnBlockAlert --> [*]
    ReturnScanResult --> [*]
```
*Figure 17.1: Coordinator Agent Routing Activity Flow*

### 17.2 Auth & Session Activity Flow
```mermaid
stateDiagram-v2
    [*] --> CheckSession : Load Page / API Request
    CheckSession --> TokenExists : JWT found in localStorage
    CheckSession --> TokenMissing : No JWT found
    
    TokenMissing --> PromptCredentials : Show login form
    PromptCredentials --> AuthenticateUser : Submit credentials
    AuthenticateUser --> GenerateToken : Credentials valid
    AuthenticateUser --> ShowLoginError : Credentials invalid
    ShowLoginError --> PromptCredentials
    
    TokenExists --> VerifySignature : Parse header and verify key
    VerifySignature --> CheckExpiration : Signature valid
    VerifySignature --> TokenInvalid : Signature invalid
    
    CheckExpiration --> SessionActive : Token not expired
    CheckExpiration --> SessionExpired : Token expired
    
    SessionExpired --> TokenInvalid
    TokenInvalid --> ClearCachedToken : Remove JWT from storage
    ClearCachedToken --> RedirectToLogin : Redirect to login page
    RedirectToLogin --> PromptCredentials
    
    GenerateToken --> CacheToken : Save JWT to localStorage
    CacheToken --> LoadDashboard : Switch UI state
    SessionActive --> LoadDashboard
    LoadDashboard --> AllowPortalAccess : Allow access to dashboard features
    
    AllowPortalAccess --> UserLogout : User clicks logout
    UserLogout --> ClearCachedToken
    AllowPortalAccess --> [*]
```
*Figure 17.2: Token Management & Session Verification Flow*

---

# 18. Deployment Design

This section details the deployment architecture, Docker containerization configurations, and cloud hosting specifications for **CyberShield AI**.

### 18.1 Deployment Diagram
```mermaid
graph TD
    subgraph ClientSpace [Client Environment]
        Browser[Client Browser]
    end
    
    subgraph CloudSpace [Google Cloud Platform / Cloud Provider]
        LB[HTTPS Load Balancer / Ingress Router]
        
        subgraph ContainerHost [Google Cloud Run / AWS ECS Fargate]
            subgraph AppContainer [FastAPI Application Container]
                FastAPI[FastAPI Web Server :8000]
                subgraph MCPSubprocess [MCP Tools Subprocess]
                    FastMCP[FastMCP Server stdio]
                end
                FastAPI <-->|Stdio RPC Stream| FastMCP
            end
            Volume[(Persistent SQLite DB Volume)]
            FastAPI <-->|Read / Write SQL| Volume
        end
    end
    
    subgraph ExternalServices [External SaaS Layer]
        Gemini[Google Gemini API Cloud]
    end
    
    Browser -->|TLS v1.3 HTTPS| LB
    LB -->|Internal Network Routing| FastAPI
    FastAPI -->|HTTPS outbound REST| Gemini
```
*Figure 18.1: Container Host Deployment Model*

### 18.2 Docker Deployment & Strategy
* **Containerization**: Python 3.11 slim base image with strict volume mounts mapping `/app/data` to persist user threat histories.
* **Rolling Updates**: Employs rolling update paths with readiness probes pointing to `/api/health` to trigger automated rollbacks if container startup checks fail.

---

# 19. Testing Strategy

This section outlines the testing strategy, frameworks, and verification matrices used to validate the functionality, security, and performance of **CyberShield AI**.

### 19.1 Testing Methodologies
* **Unit Testing**: Python `unittest` mock client dependencies run verification checks locally.
* **Integration Testing**: Verifies controller endpoints using `fastapi.testclient.TestClient`.
* **System Testing**: Validates UI elements, dashboard state toggles, and warning banner displays.
* **Security Testing**: Assesses PII redaction and prompt injection blocks under test cases (`test_security.py`).

### 19.2 Testing Matrix

*Table 19.1: System Testing Matrix*

| Test ID | Test Description | Component Tested | Expected Verdict | Execution Method |
| :--- | :--- | :--- | :--- | :--- |
| **TC-UT-01** | Verify `SecurityManager` PII redaction | `SecurityManager` | Redacts credit card patterns in input string. | Automated (`unittest`) |
| **TC-UT-02** | Verify URL Agent suspicious TLD check | `URLSecurityAgent` | Risk score $\ge 80$ for `.xyz` domain input. | Automated (`unittest`) |
| **TC-IT-01** | Verify `/api/scan` endpoint routing | FastAPI Router | Routes text to Phishing Agent and returns JSON. | Automated (`TestClient`)|
| **TC-IT-02** | Verify simulator scorecard grading | Simulator Service | Returns safety score and verdict structure. | Automated (`TestClient`)|
| **TC-ST-01** | Verify passive URL warning banner trigger | Browser UI | Renders yellow banner on `.xyz` input. | Automated (Browser agent)|
| **TC-SE-01** | Intercept jailbreak prompt injection | `SecurityManager` | Returns intent `"blocked"` and blocks API call. | Automated (`unittest`) |
| **TC-PE-01** | Verify semantic memory cache lookup | `MemoryManager` | Similarity score $\ge 0.85$ bypasses LLM call. | Automated (Performance) |

---

# 20. Error Handling & Resilience

This section specifies the error handling, logging, and recovery mechanisms implemented to ensure **CyberShield AI** remains stable and responsive under failure conditions.

### 20.1 Logging & Monitoring
Logs are managed via Python's standard `logging` library, stripping out sensitive PII before writing to `stdout`. The container environment monitors health status via `/api/health` probes.

### 20.2 Resilience & Retries
* **Graceful Degradation**: If the Gemini API is unreachable, the system falls back to offline heuristic checks, using regex searches to output risk ratings and safe advices.
* **Retry Loops**: Implements exponential backoff retry loops using the `tenacity` library, attempting outbound requests up to 3 times.

---

# 21. Performance Optimization

To ensure a highly responsive user experience and minimize API compute costs, the following performance optimization strategies are implemented:

* **Semantic Cache Lookup**: Before routing a query, the Coordinator calculates its semantic vector embedding and checks for matches in the history database. Matches with a cosine similarity of $\ge 0.85$ bypass downstream agent and LLM execution entirely, resolving in under 5 milliseconds.
* **Pre-Compiled Regular Expressions**: All regex patterns used by the `SecurityManager` for PII redaction and by the `threat_pattern_analyzer` tool are pre-compiled at server startup, avoiding compile overhead during request handling.
* **Non-Blocking Asynchronous I/O**: The FastAPI server handles incoming network operations, database writes, and external API requests using Python's `async`/`await` model. This prevents thread starvation and optimizes request concurrency.
* **Optimized Database Connection Pooling**: Uses SQLAlchemy’s `QueuePool` with connection reuse configurations to minimize the overhead of opening and closing database sessions on every API call.
* **Lightweight Asset Bundling**: The frontend avoids compile-heavy javascript frameworks, keeping total page weight under 100 KB and resolving DOM rendering loops within milliseconds.

---

# 22. Future Scope

Candidate enhancements for future releases of **CyberShield AI** include:

* **Browser Extension Integration**: A lightweight Chrome/Firefox browser extension to analyze email content and link URLs directly within Gmail, Outlook, or web browsers.
* **Mobile SMS Parser App**: A native mobile SMS filter integration to intercept, sanitize, and analyze incoming smishing attacks in real-time.
* **VirusTotal & PhishTank Integrations**: Connecting the MCP server tools with live threat feeds and blocklist APIs to supplement local pattern-matching lookup dictionaries.
* **Enterprise Identity Integration**: Supporting LDAP/Okta logins to allow corporate security administrators to monitor employee simulation safety scorecards and compliance trends.
* **SIEM / SOC Alerts Integration**: Exporting threat logs as standard syslog events, allowing integration with Security Information and Event Management (SIEM) systems.

---

# 23. Design Decisions (Technology Stack Rationale)

The technologies selected for CyberShield AI were chosen based on reliability, performance, and developer efficiency:

* **Google Gemini API**: Selected for its low latency, high reasoning accuracy, native structured JSON response parsing, and cost efficiency.
* **Python**: Chosen for its rich ecosystem of AI SDKs, database libraries, and testing tools.
* **FastAPI**: Selected over Flask or Django due to its native support for asynchronous execution, Pydantic type safety, and automatic OpenAPI schema documentation.
* **Model Context Protocol (MCP)**: Selected to enforce a clean separation of concerns between LLM reasoning and local tool execution, keeping tool execution sandboxed.
* **Docker**: Chosen to isolate dependencies and guarantee consistent runtime behavior across local development and cloud servers.
* **HTML5 / CSS3 / Vanilla JavaScript**: Chosen to keep the frontend lightweight, fast, and easy to maintain without build-step compile steps.
* **GitHub**: Selected to manage version control, secure code collaboration, and track project baselines.

---

# 24. Conclusion

**CyberShield AI – Multi-Agent Cybersecurity Awareness Portal** demonstrates how autonomous multi-agent orchestration can transform security education and personal threat detection. By orchestrating specialized agents (Coordinator, Phishing, URL, Awareness, Report), integrating local tools via the Model Context Protocol (MCP), and enforcing strict input/output safety guardrails, the platform delivers a secure, explainable security advisor. The resulting architecture meets the technical goals of modern software engineering, providing a modular blueprint for applying collaborative AI to real-world cybersecurity challenges.
