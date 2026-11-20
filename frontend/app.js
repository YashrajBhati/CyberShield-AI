document.addEventListener("DOMContentLoaded", () => {
    // DOM Elements - Navigation & Tabs
    const tabPhishing = document.getElementById("tab-phishing");
    const tabUrl = document.getElementById("tab-url");
    const tabAwareness = document.getElementById("tab-awareness");
    const phishingContent = document.getElementById("content-phishing") || document.getElementById("phishing-content");
    const urlContent = document.getElementById("content-url") || document.getElementById("url-content");
    const awarenessContent = document.getElementById("content-awareness") || document.getElementById("awareness-content");
    const navDashboard = document.getElementById("nav-dashboard");
    const navQuiz = document.getElementById("nav-quiz");

    // Inputs & Buttons
    const phishingInput = document.getElementById("phishing-input");
    const urlInput = document.getElementById("url-input");
    const awarenessInput = document.getElementById("awareness-input");
    const btnScanPhishing = document.getElementById("btn-scan-phishing");
    const btnScanUrl = document.getElementById("btn-scan-url");
    const btnScanAwareness = document.getElementById("btn-scan-awareness");

    // Output Panels
    const emptyState = document.getElementById("empty-state");
    const analysisResults = document.getElementById("result-display") || document.getElementById("analysis-results");
    const awarenessResults = document.getElementById("awareness-results");

    // Specific Output Fields
    const resultBadge = document.getElementById("risk-badge") || document.getElementById("result-badge");
    const resultTitle = document.getElementById("threat-type") || document.getElementById("result-title");
    const riskScoreVal = document.getElementById("score-val") || document.getElementById("risk-score-val");
    const gaugeFill = document.getElementById("gauge-fill");
    const memoryAlert = document.getElementById("memory-alert");
    const memoryAlertText = document.getElementById("memory-alert-text");
    const resultTechnique = document.getElementById("threat-summary") || document.getElementById("result-technique");
    const resultEvidence = document.getElementById("evidence-list") || document.getElementById("result-evidence");
    const resultRecommendations = document.getElementById("recs-list") || document.getElementById("result-recommendations");

    // Awareness Fields
    const learnTopic = document.getElementById("learn-topic");
    const learnPsychology = document.getElementById("learn-psychology");
    const learnExplanation = document.getElementById("learn-explanation");
    const learnTips = document.getElementById("learn-tips");
    const quizQuestion = document.getElementById("quiz-question");
    const quizOptions = document.getElementById("quiz-options");
    const quizFeedback = document.getElementById("quiz-feedback");

    // History & Sidebar
    const historyList = document.getElementById("history-list");

    // HITL Modal
    const hitlModal = document.getElementById("hitl-modal");
    const hitlPromptText = document.getElementById("hitl-prompt-text");
    const btnHitlConfirm = document.getElementById("btn-hitl-confirm");
    const btnHitlCancel = document.getElementById("btn-hitl-cancel");

    let currentPendingInput = "";
    let currentPendingType = "";

    // 1. Tab Switching Logic
    function activateTab(activeTab, activeContent) {
        [tabPhishing, tabUrl, tabAwareness].forEach(btn => btn && btn.classList.remove("active"));
        [phishingContent, urlContent, awarenessContent].forEach(content => content && content.classList.add("hidden"));
        if (activeTab) activeTab.classList.add("active");
        if (activeContent) activeContent.classList.remove("hidden");
    }

    if (tabPhishing) tabPhishing.addEventListener("click", () => activateTab(tabPhishing, phishingContent));
    if (tabUrl) tabUrl.addEventListener("click", () => activateTab(tabUrl, urlContent));
    if (tabAwareness) tabAwareness.addEventListener("click", () => activateTab(tabAwareness, awarenessContent));

    // Preset Buttons Click Handler (Populates input without immediate submit)
    document.querySelectorAll(".preset-btn[data-preset]").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            const presetText = btn.getAttribute("data-preset");
            const dataType = btn.getAttribute("data-type");

            if (dataType === "phishing") {
                activateTab(tabPhishing, phishingContent);
                if (phishingInput && presetText) phishingInput.value = presetText;
            } else if (dataType === "url") {
                activateTab(tabUrl, urlContent);
                if (urlInput && presetText) urlInput.value = presetText;
            } else if (dataType === "awareness") {
                activateTab(tabAwareness, awarenessContent);
                if (awarenessInput && presetText) awarenessInput.value = presetText;
            }
        });
    });

    // Panel Containers
    const dashboardGrid = document.getElementById("dashboard-grid");
    const learningPanel = document.getElementById("learning-section") || document.getElementById("learning-panel");
    const simulatorPanel = document.getElementById("sim-section") || document.getElementById("simulator-panel");
    const intelPanel = document.getElementById("intel-section") || document.getElementById("intel-panel");
    const settingsPanel = document.getElementById("settings-section") || document.getElementById("settings-panel");
    const visContainer = document.getElementById("agent-vis-container");

    const navSimulator = document.getElementById("nav-simulator");
    const navIntel = document.getElementById("nav-intel");
    const navSettings = document.getElementById("nav-settings");
    const navAuth = document.getElementById("nav-auth");

    function deactivateAllSidebarItems() {
        [navDashboard, navQuiz, navSimulator, navIntel, navSettings, navAuth].forEach(item => item && item.classList.remove("active"));
    }

    function hideAllPanels() {
        [dashboardGrid, learningPanel, simulatorPanel, intelPanel, settingsPanel].forEach(panel => panel && panel.classList.add("hidden"));
        if (visContainer) visContainer.classList.add("hidden");
    }

    // Sidebar Navigation Click Handlers
    navDashboard.addEventListener("click", () => {
        deactivateAllSidebarItems();
        navDashboard.classList.add("active");
        hideAllPanels();
        if (dashboardGrid) dashboardGrid.classList.remove("hidden");
        if (document.getElementById("vis-log-list") && document.getElementById("vis-log-list").children.length > 0) {
            visContainer.classList.remove("hidden");
        }
    });

    navQuiz.addEventListener("click", () => {
        deactivateAllSidebarItems();
        navQuiz.classList.add("active");
        hideAllPanels();
        if (learningPanel) learningPanel.classList.remove("hidden");
    });

    navSimulator.addEventListener("click", () => {
        deactivateAllSidebarItems();
        navSimulator.classList.add("active");
        hideAllPanels();
        if (simulatorPanel) simulatorPanel.classList.remove("hidden");
        const simInput = document.getElementById("sim-user-input");
        if (simInput) simInput.value = "";
        const simGradeCard = document.getElementById("sim-grade-card");
        const simEmptyGrade = document.getElementById("sim-empty-grade");
        if (simGradeCard) simGradeCard.classList.add("hidden");
        if (simEmptyGrade) simEmptyGrade.classList.remove("hidden");
        
        // Auto-fetch active scenario on navigation
        const activeCatBtn = document.querySelector(".cat-btn.active");
        const cat = activeCatBtn ? activeCatBtn.getAttribute("data-cat") : "smishing";
        fetchScenario(cat);
    });

    navIntel.addEventListener("click", () => {
        deactivateAllSidebarItems();
        navIntel.classList.add("active");
        hideAllPanels();
        intelPanel.classList.remove("hidden");
        renderThreatIntel();
    });

    navSettings.addEventListener("click", () => {
        deactivateAllSidebarItems();
        navSettings.classList.add("active");
        hideAllPanels();
        if (settingsPanel) settingsPanel.classList.remove("hidden");
    });

    if (navAuth) {
        navAuth.addEventListener("click", () => {
            openAuthModal("login");
        });
    }

    // Theme Customization & LocalStorage Persistence System
    function applyTheme(themeId) {
        document.documentElement.setAttribute("data-theme", themeId);
        document.body.setAttribute("data-theme", themeId);
        localStorage.setItem("cybershield_theme", themeId);

        document.querySelectorAll(".theme-card").forEach(card => {
            const cardTheme = card.getAttribute("data-theme-id");
            if (cardTheme === themeId) {
                card.classList.add("active");
            } else {
                card.classList.remove("active");
            }
        });
    }

    document.querySelectorAll(".theme-card").forEach(card => {
        card.addEventListener("click", () => {
            const themeId = card.getAttribute("data-theme-id");
            if (themeId) applyTheme(themeId);
        });
    });

    // Restore saved theme on application startup
    const savedTheme = localStorage.getItem("cybershield_theme") || "navy";
    applyTheme(savedTheme);

    // 2. Fetch & Render History
    function fetchHistory() {
        fetch("/api/history")
            .then(res => res.json())
            .then(data => {
                historyList.innerHTML = "";
                if (data.length === 0) {
                    historyList.innerHTML = '<p class="empty-history">No threat scans yet</p>';
                    return;
                }
                data.forEach(item => {
                    const el = document.createElement("div");
                    el.className = "history-item";
                    
                    let badgeClass = "score-low";
                    if (item.risk_score >= 70) badgeClass = "score-high";
                    else if (item.risk_score >= 35) badgeClass = "score-medium";

                    el.innerHTML = `
                        <div class="hist-header">
                            <span class="hist-type">${item.threat_type}</span>
                            <span class="hist-score ${badgeClass}">${item.risk_score}</span>
                        </div>
                        <div class="hist-query">${item.query}</div>
                    `;
                    el.addEventListener("click", () => {
                        // Populate results based on history type
                        if (item.threat_type.toLowerCase().includes("url") || item.query.startsWith("http")) {
                            activateTab(tabUrl, urlContent);
                            urlInput.value = item.query;
                            btnScanUrl.click();
                        } else {
                            activateTab(tabPhishing, phishingContent);
                            phishingInput.value = item.query;
                            btnScanPhishing.click();
                        }
                    });
                    historyList.appendChild(el);
                });
            })
            .catch(err => console.error("Error loading scan history:", err));
    }

    // 3. Risk Gauge Visualizer
    function setRiskGauge(score) {
        const scoreValEl = document.getElementById("score-val") || document.getElementById("risk-score-val");
        if (scoreValEl) scoreValEl.textContent = score;
        const gaugeFillEl = document.getElementById("gauge-fill");
        if (gaugeFillEl) {
            // Circumference of r=50 arc is ~314
            const offset = 314 - (314 * score) / 100;
            gaugeFillEl.style.strokeDashoffset = offset;
        }
    }

    // 4. Render Threat Report
    function renderThreatReport(intent, details, memoryContext) {
        if (emptyState) emptyState.classList.add("hidden");
        if (awarenessResults) awarenessResults.classList.add("hidden");
        if (analysisResults) analysisResults.classList.remove("hidden");

        // Set Title
        const titleEl = document.getElementById("threat-type") || document.getElementById("result-title");
        if (titleEl) titleEl.textContent = details.threat_type || (intent === "url" ? "URL Safety Check" : "Message Analysis");

        // Gauge & Risk Score
        const score = details.risk_score || 0;
        setRiskGauge(score);

        // Badge styling
        const badgeEl = document.getElementById("risk-badge") || document.getElementById("result-badge");
        if (badgeEl) {
            badgeEl.className = "badge threat-badge";
            if (score >= 70) {
                badgeEl.textContent = "High Risk";
                badgeEl.classList.add("badge-critical", "badge-danger");
            } else if (score >= 35) {
                badgeEl.textContent = "Suspicious";
                badgeEl.classList.add("badge-warning");
            } else {
                badgeEl.textContent = "Safe / Low Risk";
                badgeEl.classList.add("badge-safe", "badge-success");
            }
        }

        // Context Memory Reminder
        if (memoryContext && memoryAlertText && memoryAlert) {
            memoryAlertText.textContent = memoryContext;
            memoryAlert.classList.remove("hidden");
        } else if (memoryAlert) {
            memoryAlert.classList.add("hidden");
        }

        // Summary / Technique
        const summaryEl = document.getElementById("threat-summary") || document.getElementById("result-technique");
        if (summaryEl) summaryEl.textContent = details.attack_technique || details.verdict || "No clear attack vector identified.";

        // Evidence List
        const evidenceEl = document.getElementById("evidence-list") || document.getElementById("result-evidence");
        if (evidenceEl) {
            evidenceEl.innerHTML = "";
            const evidenceItems = details.evidence || details.patterns_found || ["No suspicious indicators detected."];
            evidenceItems.forEach(ev => {
                const li = document.createElement("li");
                li.textContent = ev;
                evidenceEl.appendChild(li);
            });
        }

        // Recommendations List
        const recsEl = document.getElementById("recs-list") || document.getElementById("result-recommendations");
        if (recsEl) {
            recsEl.innerHTML = "";
            const recText = details.safety_recommendation || details.safe_alternative || "Maintain standard threat awareness practices.";
            if (Array.isArray(recText)) {
                recText.forEach(rec => {
                    const li = document.createElement("li");
                    li.textContent = rec;
                    recsEl.appendChild(li);
                });
            } else {
                const li = document.createElement("li");
                li.textContent = recText;
                recsEl.appendChild(li);
            }
        }
    }

    // 5. Render Educational Results
    function renderEducation(data) {
        const emptyState = document.getElementById("empty-state");
        const analysisResults = document.getElementById("result-display") || document.getElementById("analysis-results");
        const awarenessResults = document.getElementById("awareness-module") || document.getElementById("awareness-results");

        if (emptyState) emptyState.classList.add("hidden");
        if (analysisResults) analysisResults.classList.remove("hidden");
        if (awarenessResults) awarenessResults.classList.remove("hidden");

        const titleEl = document.getElementById("threat-type") || document.getElementById("learn-topic");
        if (titleEl) titleEl.textContent = data.threat_type || "Cybersecurity Core Concepts";

        const psychBox = document.getElementById("psychology-box") || document.getElementById("learn-psychology");
        if (psychBox) psychBox.textContent = data.attacker_psychology || "";

        const summaryEl = document.getElementById("threat-summary") || document.getElementById("learn-explanation");
        if (summaryEl) summaryEl.textContent = data.explanation || "";

        // Set educational gauge
        setRiskGauge(15);
        const badgeEl = document.getElementById("risk-badge") || document.getElementById("result-badge");
        if (badgeEl) {
            badgeEl.className = "badge threat-badge badge-safe";
            badgeEl.textContent = "EDUCATIONAL";
        }

        // Tips List
        const recsEl = document.getElementById("recs-list") || document.getElementById("learn-tips");
        if (recsEl && data.preventive_tips) {
            recsEl.innerHTML = "";
            data.preventive_tips.forEach(tip => {
                const li = document.createElement("li");
                li.textContent = tip;
                recsEl.appendChild(li);
            });
        }

        // Quiz Question & Options
        const quizQuestion = document.getElementById("quiz-question");
        const quizOptions = document.getElementById("quiz-options");
        const quizFeedback = document.getElementById("quiz-feedback");

        if (quizQuestion && data.quiz_question) quizQuestion.textContent = data.quiz_question;
        if (quizFeedback) quizFeedback.classList.add("hidden");
        if (quizOptions && data.quiz_options) {
            quizOptions.innerHTML = "";
            data.quiz_options.forEach(opt => {
                const btn = document.createElement("button");
                btn.className = "quiz-opt-btn";
                btn.textContent = opt;
                btn.addEventListener("click", () => {
                    document.querySelectorAll(".quiz-opt-btn").forEach(b => b.disabled = true);
                    
                    if (opt === data.quiz_answer) {
                        btn.classList.add("correct");
                        if (quizFeedback) {
                            quizFeedback.textContent = "✅ Correct! Fantastic understanding of this defense strategy.";
                            quizFeedback.className = "quiz-feedback score-low";
                            quizFeedback.classList.remove("hidden");
                        }
                        saveLearningProgress(data.threat_type, true, 100);
                    } else {
                        btn.classList.add("wrong");
                        if (quizFeedback) {
                            quizFeedback.textContent = `❌ Incorrect. The correct answer is: "${data.quiz_answer}".`;
                            quizFeedback.className = "quiz-feedback score-high";
                            quizFeedback.classList.remove("hidden");
                        }
                        saveLearningProgress(data.threat_type, false, 0);
                        
                        document.querySelectorAll(".quiz-opt-btn").forEach(b => {
                            if (b.textContent === data.quiz_answer) b.classList.add("correct");
                        });
                    }
                });
                quizOptions.appendChild(btn);
            });
        }
    }

    function saveLearningProgress(topic, passed, score) {
        fetch("/api/learning", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ topic, quiz_passed: passed, score })
        }).catch(err => console.error("Error saving learning progress:", err));
    }

    let lastScanReport = null;

    // 6. Scan Submission Core
    // 6. Scan Submission Core for Message Scanner & URL Security Guard Modules
    function updateModuleOutput(moduleType, status, data = null, errorText = "") {
        const prefix = moduleType === "url" ? "url" : "msg";

        const emptyBox = document.getElementById(`${prefix}-empty-state`);
        const scanningBox = document.getElementById(`${prefix}-scanning-state`);
        const resultBox = document.getElementById(`${prefix}-result-display`);
        const errorBox = document.getElementById(`${prefix}-error-display`);
        const errorMsgEl = document.getElementById(`${prefix}-error-text`);

        if (status === "empty") {
            if (emptyBox) emptyBox.classList.remove("hidden");
            if (scanningBox) scanningBox.classList.add("hidden");
            if (resultBox) resultBox.classList.add("hidden");
            if (errorBox) errorBox.classList.add("hidden");
        } else if (status === "scanning") {
            if (emptyBox) emptyBox.classList.add("hidden");
            if (scanningBox) scanningBox.classList.remove("hidden");
            if (resultBox) resultBox.classList.add("hidden");
            if (errorBox) errorBox.classList.add("hidden");
        } else if (status === "error") {
            if (emptyBox) emptyBox.classList.add("hidden");
            if (scanningBox) scanningBox.classList.add("hidden");
            if (resultBox) resultBox.classList.add("hidden");
            if (errorBox) {
                errorBox.classList.remove("hidden");
                if (errorMsgEl) errorMsgEl.textContent = errorText || "An error occurred during evaluation.";
            }
        } else if (status === "result" && data) {
            if (emptyBox) emptyBox.classList.add("hidden");
            if (scanningBox) scanningBox.classList.add("hidden");
            if (errorBox) errorBox.classList.add("hidden");
            if (resultBox) resultBox.classList.remove("hidden");

            const score = typeof data.risk_score === "number" ? data.risk_score : 0;
            const scoreEl = document.getElementById(`${prefix}-score-val`);
            const badgeEl = document.getElementById(`${prefix}-risk-badge`);
            const titleEl = document.getElementById(`${prefix}-threat-type`);
            const summaryEl = document.getElementById(`${prefix}-threat-summary`);
            const evidenceEl = document.getElementById(`${prefix}-evidence-list`);
            const recsEl = document.getElementById(`${prefix}-recs-list`);

            if (scoreEl) scoreEl.textContent = score;

            if (badgeEl) {
                badgeEl.className = "badge threat-badge";
                const displayRisk = data.risk_level || (score >= 70 ? "HIGH RISK" : (score >= 40 ? "SUSPICIOUS" : (score >= 20 ? "LOW RISK" : "SAFE")));
                badgeEl.textContent = displayRisk;

                if (score >= 70 || displayRisk === "HIGH RISK" || displayRisk === "CRITICAL RISK") {
                    badgeEl.classList.add("badge-critical", "badge-danger");
                } else if (score >= 40 || displayRisk === "SUSPICIOUS") {
                    badgeEl.classList.add("badge-warning");
                } else if (score >= 20 || displayRisk === "LOW RISK") {
                    badgeEl.classList.add("badge-warning");
                } else {
                    badgeEl.classList.add("badge-safe", "badge-success");
                }
            }

            if (titleEl) titleEl.textContent = data.threat_type || (moduleType === "url" ? "URL Reputation Check" : "Phishing Analysis");
            if (summaryEl) summaryEl.textContent = data.attack_technique || data.verdict || "Analysis completed.";

            if (evidenceEl) {
                evidenceEl.innerHTML = "";
                const items = data.evidence || data.patterns_found || ["No malicious indicators found."];
                items.forEach(ev => {
                    const li = document.createElement("li");
                    li.textContent = ev;
                    evidenceEl.appendChild(li);
                });
            }

            if (recsEl) {
                recsEl.innerHTML = "";
                const recText = data.safety_recommendation || data.safe_alternative || "Maintain standard threat awareness practices.";
                if (Array.isArray(recText)) {
                    recText.forEach(r => {
                        const li = document.createElement("li");
                        li.textContent = r;
                        recsEl.appendChild(li);
                    });
                } else {
                    const li = document.createElement("li");
                    li.textContent = recText;
                    recsEl.appendChild(li);
                }
            }
        }
    }

    function isValidUrlInput(str) {
        if (!str || typeof str !== "string") return false;
        const trimmed = str.trim();
        if (trimmed.includes(" ")) return false;
        if (/^https?:\/\//i.test(trimmed)) return true;
        if (/^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/.*)?$/i.test(trimmed)) return true;
        if (/^(?:[0-9]{1,3}\.){3}[0-9]{1,3}(:\d+)?(\/.*)?$/i.test(trimmed)) return true;
        return false;
    }

    // Deterministic Local URL Reputation Analyzer for URL Security Guard
    function analyzeUrlRuleBased(rawUrl) {
        let input = rawUrl.trim();
        let score = 0;
        const indicators = [];

        let parsedUrl;
        let hasScheme = /^https?:\/\//i.test(input);
        let urlToParse = hasScheme ? input : `http://${input}`;

        try {
            parsedUrl = new URL(urlToParse);
        } catch (e) {
            parsedUrl = { hostname: input, pathname: "", search: "", href: input };
        }

        const hostname = parsedUrl.hostname ? parsedUrl.hostname.toLowerCase() : input.toLowerCase();
        const fullHref = input.toLowerCase();
        const protocol = parsedUrl.protocol || (hasScheme ? (input.startsWith("https") ? "https:" : "http:") : "http:");

        // 1. Protocol Inspection (HTTP vs HTTPS)
        if (protocol === "http:") {
            score += 20;
            indicators.push("Unencrypted Connection (HTTP): Data transmitted in plaintext without SSL/TLS encryption.");
        }

        // 2. IP Address Host Check
        const ipRegex = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/;
        if (ipRegex.test(hostname)) {
            score += 45;
            indicators.push(`Direct IP Address Host Detected ("${hostname}"): Legitimate services rarely use raw IP addresses for user logins.`);
        }

        // 3. Suspicious TLDs
        const suspiciousTlds = [".xyz", ".top", ".tk", ".online", ".site", ".vip", ".info", ".verify-login", ".service-check", ".club", ".work", ".cc", ".icu"];
        const matchedTld = suspiciousTlds.find(tld => hostname.endsWith(tld));
        if (matchedTld) {
            score += 35;
            indicators.push(`High-Risk Top-Level Domain Detected ("${matchedTld}"): Frequently associated with disposable phishing campaigns.`);
        }

        // 4. URL Shorteners
        const shorteners = ["bit.ly", "tinyurl.com", "t.co", "is.gd", "cutt.ly", "rb.gy", "shorturl.at"];
        if (shorteners.some(s => hostname.includes(s))) {
            score += 25;
            indicators.push("URL Shortener Detected: Hides the true final destination server from domain reputation inspection.");
        }

        // 5. Excessive Subdomains
        const domainParts = hostname.split(".");
        if (domainParts.length > 3 && !ipRegex.test(hostname)) {
            score += 30;
            indicators.push(`Excessive Subdomain Stacking (${domainParts.length} levels): Commonly used to disguise malicious hosts as trusted brands.`);
        }

        // 6. Suspicious Phishing Keywords in Path/Query
        const phishingKeywords = ["login", "verify", "account", "update", "banking", "secure-confirm", "auth", "signin", "credential", "wallet", "token", "passcode"];
        const matchedKeywords = phishingKeywords.filter(kw => fullHref.includes(kw));
        if (matchedKeywords.length > 0) {
            score += Math.min(matchedKeywords.length * 15, 30);
            indicators.push(`Phishing Keyword Triggers Detected: ("${matchedKeywords.slice(0, 3).join('", "')}")`);
        }

        // 7. Unusual Characters & Obfuscation
        if (input.includes("@")) {
            score += 40;
            indicators.push("URL User-Info '@' Obfuscation: Text before '@' is ignored by browser, redirecting to true host after '@'.");
        }
        if (input.includes("---") || (hostname.match(/-/g) || []).length >= 3) {
            score += 20;
            indicators.push("Excessive Hyphenation in Hostname: Look-alike domain spoofing tactic.");
        }

        // 8. Excessive Length
        if (input.length > 75) {
            score += 15;
            indicators.push(`Suspicious URL Length (${input.length} characters): Overly long URLs often hide malicious payload parameters.`);
        }

        // Standard Safe Domain Whitelist Check
        const trustedDomains = ["google.com", "www.google.com", "github.com", "microsoft.com", "apple.com", "amazon.com", "wikipedia.org"];
        if (trustedDomains.includes(hostname) && protocol === "https:") {
            score = 5;
            indicators.length = 0;
            indicators.push("Official Verified Domain: Verified SSL certificate and high global reputation score.");
        }

        // Normalize Score (0 - 100)
        score = Math.min(Math.max(score, 5), 98);

        let riskLevel = "SAFE";
        let threatType = "Clean / Low Risk Link";
        let verdict = `URL inspection completed for "${input}". No suspicious domain or redirection anomalies identified.`;
        let recommendation = [
            "Link appears safe to navigate.",
            "Verify SSL lock icon in browser address bar before entering credentials."
        ];

        if (score >= 70) {
            riskLevel = "HIGH RISK";
            threatType = "Malicious / Phishing URL Target";
            verdict = `CRITICAL WARNING: The URL "${input}" exhibits multiple high-confidence malicious domain patterns!`;
            recommendation = [
                "Do NOT visit or enter credentials on this URL.",
                "Block and report the domain in your corporate firewall / email filter.",
                "If clicked, close browser tab immediately and clear active session cookies."
            ];
        } else if (score >= 40) {
            riskLevel = "SUSPICIOUS";
            threatType = "Suspicious Link / Potential Impersonation";
            verdict = `CAUTION: URL "${input}" contains unencrypted protocols or suspicious domain structures.`;
            recommendation = [
                "Avoid entering login passwords or sensitive financial data.",
                "Navigate directly to official domain homepages instead of following shared links."
            ];
        } else if (score >= 20) {
            riskLevel = "LOW RISK";
            threatType = "Unencrypted / Minor Risk Link";
            verdict = `URL "${input}" has minor risk indicators (e.g. unencrypted HTTP).`;
            recommendation = [
                "Ensure connection is upgraded to HTTPS before sharing sensitive information."
            ];
        }

        return {
            risk_score: score,
            risk_level: riskLevel,
            threat_type: threatType,
            attack_technique: verdict,
            verdict: verdict,
            evidence: indicators,
            patterns_found: indicators,
            safety_recommendation: recommendation,
            safe_alternative: recommendation
        };
    }

    // Reliable Local Rule-Based Cybersecurity Analysis Engine for Message Scanner
    function analyzeMessageRuleBased(text) {
        const lower = text.toLowerCase();
        const indicators = [];
        let score = 0;

        // 1. Urgency & Fear Tactics
        const urgencyKeywords = [
            "urgent", "immediately", "blocked", "suspended", "locked", "24 hours",
            "15 mins", "action required", "terminated", "expired", "security alert",
            "account limitation", "unauthorized access", "final notice"
        ];
        const matchedUrgency = urgencyKeywords.filter(k => lower.includes(k));
        if (matchedUrgency.length > 0) {
            score += Math.min(matchedUrgency.length * 25, 40);
            indicators.push(`High Urgency & Pressure Tactics: detected phrases ("${matchedUrgency.slice(0, 3).join('", "')}")`);
        }

        // 2. Suspicious Links & Domain Spoofing
        const linkRegex = /(https?:\/\/[^\s]+|www\.[^\s]+|[a-zA-Z0-9-]+\.(xyz|top|tk|online|site|vip|info|verify-login|service-check)[^\s]*)/gi;
        const matchedLinks = text.match(linkRegex);
        if (matchedLinks) {
            score += 35;
            indicators.push(`Suspicious Link / URL Domain Detected: ("${matchedLinks[0]}")`);
        }

        // 3. Credential & Sensitive Data Requests
        const credentialKeywords = [
            "password", "pin", "otp", "login", "ssn", "social security", "verify account",
            "confirm credentials", "credit card", "security code", "cvv", "access code"
        ];
        const matchedCreds = credentialKeywords.filter(k => lower.includes(k));
        if (matchedCreds.length > 0) {
            score += Math.min(matchedCreds.length * 20, 35);
            indicators.push(`Credential / Sensitive Information Request: detected terms ("${matchedCreds.slice(0, 3).join('", "')}")`);
        }

        // 4. Financial & Payment Keywords
        const financialKeywords = [
            "bank", "payment", "account", "refund", "wire transfer", "crypto",
            "bitcoin", "fine", "tax audit", "payroll", "invoice", "salary", "balance"
        ];
        const matchedFinancial = financialKeywords.filter(k => lower.includes(k));
        if (matchedFinancial.length > 0) {
            score += Math.min(matchedFinancial.length * 15, 25);
            indicators.push(`Financial / Account Target: detected terms ("${matchedFinancial.slice(0, 3).join('", "')}")`);
        }

        // 5. Impersonation Markers
        const brandKeywords = [
            "paypal", "microsoft", "apple", "amazon", "bank of america", "chase",
            "wells fargo", "irs", "hr department", "it support", "ups", "fedex", "dhl", "usps"
        ];
        const matchedBrands = brandKeywords.filter(k => lower.includes(k));
        if (matchedBrands.length > 0) {
            score += 20;
            indicators.push(`Brand / Organization Impersonation: pretending to be ("${matchedBrands[0].toUpperCase()}")`);
        }

        // Normalize Risk Score capped at 98 max or min 5 if clean
        score = Math.min(Math.max(score, 5), 98);

        // Cap clean message
        if (indicators.length === 0) {
            score = 10;
            indicators.push("No explicit phishing or urgency patterns detected in message body.");
        }

        let riskLevel = "SAFE";
        let threatType = "Verified Low Risk Message";
        let verdict = "The submitted message displays standard conversational characteristics without explicit phishing markers.";
        let recommendation = [
            "Verify any embedded links before clicking.",
            "Maintain standard security hygiene and do not share passwords over chat or SMS."
        ];

        if (score >= 70) {
            riskLevel = "CRITICAL RISK";
            threatType = matchedBrands.length > 0 ? `${matchedBrands[0].toUpperCase()} Impersonation Phishing` : "Urgent Credential Harvesting Phishing";
            verdict = "High-confidence phishing threat detected! This message utilizes high urgency, artificial pressure, and credential prompts.";
            recommendation = [
                "Do NOT click any links embedded in this message.",
                "Do NOT enter your password, PIN, or verification code.",
                "Report and block the sender immediately."
            ];
        } else if (score >= 35) {
            riskLevel = "SUSPICIOUS";
            threatType = "Suspicious Message / Potential Fraud";
            verdict = "Message contains suspicious urgency or financial prompts requiring caution.";
            recommendation = [
                "Cross-check account alerts directly through official bank apps or official websites.",
                "Do not reply directly to unknown senders requesting sensitive verification."
            ];
        }

        return {
            risk_score: score,
            risk_level: riskLevel,
            threat_type: threatType,
            attack_technique: verdict,
            verdict: verdict,
            evidence: indicators,
            patterns_found: indicators,
            safety_recommendation: recommendation,
            safe_alternative: recommendation
        };
    }

    function submitModuleScan(moduleType, inputText = "") {
        const isUrl = moduleType === "url";
        const inputEl = isUrl ? document.getElementById("url-input") : document.getElementById("phishing-input");
        const scanBtn = isUrl ? document.getElementById("btn-scan-url") : document.getElementById("btn-scan-phishing");
        const loaderEl = isUrl ? document.getElementById("loader-url") : document.getElementById("loader-phishing");

        const text = inputText || (inputEl ? inputEl.value.trim() : "");

        if (isUrl) {
            if (!text) {
                updateModuleOutput("url", "error", null, "Enter a URL to audit.");
                if (inputEl) inputEl.focus();
                return;
            }
            if (!isValidUrlInput(text)) {
                updateModuleOutput("url", "error", null, "Please enter a valid URL.");
                if (inputEl) inputEl.focus();
                return;
            }
        } else {
            if (!text) {
                updateModuleOutput("msg", "error", null, "Enter a message to analyze.");
                if (inputEl) inputEl.focus();
                return;
            }
        }

        const btnTextEl = scanBtn ? scanBtn.querySelector(".btn-text") : null;
        const originalBtnText = btnTextEl ? btnTextEl.textContent : (scanBtn ? scanBtn.textContent : "");

        // Show scanning state
        updateModuleOutput(moduleType, "scanning");
        if (scanBtn) {
            scanBtn.disabled = true;
            if (btnTextEl) btnTextEl.textContent = isUrl ? "Auditing..." : "Analyzing...";
        }
        if (loaderEl) loaderEl.classList.remove("hidden");

        fetch("/api/scan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text })
        })
        .then(res => {
            if (!res.ok) throw new Error("Server communication failure.");
            return res.json();
        })
        .then(data => {
            if (scanBtn) {
                scanBtn.disabled = false;
                if (btnTextEl) btnTextEl.textContent = originalBtnText;
            }
            if (loaderEl) loaderEl.classList.add("hidden");

            updateAgentTraceVis(data.agent_trace);

            if (isUrl) {
                const urlResult = (data && data.url_reputation) ? data.url_reputation : analyzeUrlRuleBased(text);
                lastScanReport = {
                    query: text,
                    threat_type: urlResult.threat_type || "Suspicious URL",
                    risk_score: urlResult.risk_score,
                    evidence: urlResult.evidence || urlResult.patterns_found,
                    recommendation: urlResult.safety_recommendation || urlResult.safe_alternative,
                    agent_trace: data.agent_trace || []
                };
                updateModuleOutput("url", "result", urlResult);
            } else if (!isUrl && (data.phishing_analysis || data.intent === "phishing")) {
                const analysisResult = data.phishing_analysis || analyzeMessageRuleBased(text);
                lastScanReport = {
                    query: text,
                    threat_type: analysisResult.threat_type,
                    risk_score: analysisResult.risk_score,
                    evidence: analysisResult.evidence || analysisResult.patterns_found,
                    recommendation: analysisResult.safety_recommendation || analysisResult.safe_alternative,
                    agent_trace: data.agent_trace || []
                };
                updateModuleOutput("msg", "result", analysisResult);
            } else if (data.intent === "blocked") {
                updateModuleOutput(moduleType, "error", null, "Input guardrail safety violation. Request blocked.");
            } else {
                const fallbackResult = isUrl ? analyzeUrlRuleBased(text) : analyzeMessageRuleBased(text);
                updateModuleOutput(moduleType, "result", fallbackResult);
            }
            fetchHistory();
        })
        .catch(err => {
            if (scanBtn) {
                scanBtn.disabled = false;
                if (btnTextEl) btnTextEl.textContent = originalBtnText;
            }
            if (loaderEl) loaderEl.classList.add("hidden");

            // Local rule-based fallback ensuring 100% reliable functionality
            if (isUrl) {
                const urlResult = analyzeUrlRuleBased(text);
                updateModuleOutput("url", "result", urlResult);
            } else {
                const analysisResult = analyzeMessageRuleBased(text);
                updateModuleOutput("msg", "result", analysisResult);
            }
        });
    }

    if (btnScanPhishing) {
        btnScanPhishing.addEventListener("click", (e) => {
            e.preventDefault();
            submitModuleScan("msg");
        });
    }

    if (phishingInput) {
        phishingInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey || !e.shiftKey)) {
                e.preventDefault();
                submitModuleScan("msg");
            }
        });
    }

    if (btnScanUrl) {
        btnScanUrl.addEventListener("click", (e) => {
            e.preventDefault();
            submitModuleScan("url");
        });
    }

    const urlInputEl = document.getElementById("url-input");
    if (urlInputEl) {
        urlInputEl.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                submitModuleScan("url");
            }
        });
    }

    if (btnScanAwareness) {
        btnScanAwareness.addEventListener("click", () => {
            if (awarenessInput && awarenessInput.value.trim()) {
                submitModuleScan("msg", awarenessInput.value.trim());
            }
        });
    }

    // 7. HITL Confirmation Events
    btnHitlConfirm.addEventListener("click", () => {
        hitlModal.classList.add("hidden");
        // Re-submit with 'approved:' prefix to bypass HITL triggers in CoordinatorAgent
        submitScan("approved:" + currentPendingInput);
    });

    btnHitlCancel.addEventListener("click", () => {
        hitlModal.classList.add("hidden");
        alert("Scan cancelled by user.");
    });

    // 8. Multi-Agent Activity Trace Highlighter
    function updateAgentTraceVis(trace) {
        if (!trace || trace.length === 0) {
            visContainer.classList.add("hidden");
            return;
        }
        visContainer.classList.remove("hidden");
        const visLogList = document.getElementById("vis-log-list");
        visLogList.innerHTML = "";
        
        document.querySelectorAll(".vis-node, .vis-connector").forEach(el => el.classList.remove("active"));
        document.getElementById("node-coordinator").classList.add("active");
        let activeAgentName = "Coordinator Agent";
        
        trace.forEach(step => {
            const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            const logEl = document.createElement("div");
            logEl.className = "vis-log-item";
            logEl.innerHTML = `<span class="time-tag">[${timeStr}]</span> <span>${step}</span>`;
            visLogList.appendChild(logEl);
            
            const stepLower = step.toLowerCase();
            if (stepLower.includes("phishing agent")) {
                document.getElementById("node-phishing").classList.add("active");
                document.getElementById("conn-phishing").classList.add("active");
                activeAgentName = "Phishing Agent";
            }
            if (stepLower.includes("url security agent")) {
                document.getElementById("node-url").classList.add("active");
                document.getElementById("conn-url").classList.add("active");
                activeAgentName = "URL Agent";
            }
            if (stepLower.includes("cyber awareness agent")) {
                document.getElementById("node-awareness").classList.add("active");
                document.getElementById("conn-awareness").classList.add("active");
                activeAgentName = "Awareness Agent";
            }
        });
        
        document.getElementById("active-agent-name").textContent = `${activeAgentName} Active`;
        visLogList.scrollTop = visLogList.scrollHeight;
    }

    // 9. Threat Intelligence Telemetry Dashboard Renderer
    function renderThreatIntel() {
        fetch("/api/history")
            .then(res => res.json())
            .then(data => {
                const totalCount = data.length;
                const totalEl = document.getElementById("tel-total-scans") || document.getElementById("intel-total-scans");
                if (totalEl) totalEl.textContent = totalCount;
                
                let highRisk = 0;
                let medRisk = 0;
                let safeCount = 0;
                
                const typeCounts = {};
                const scores = [];
                
                data.forEach(item => {
                    const score = item.risk_score || 0;
                    scores.push(score);
                    
                    if (score >= 70) highRisk++;
                    else if (score >= 35) medRisk++;
                    else safeCount++;
                    
                    const type = item.threat_type || "General Lookup";
                    typeCounts[type] = (typeCounts[type] || 0) + 1;
                });
                
                const highEl = document.getElementById("tel-high-scans") || document.getElementById("intel-high-scans");
                const medEl = document.getElementById("tel-med-scans") || document.getElementById("intel-med-scans");
                const safeEl = document.getElementById("tel-safe-scans") || document.getElementById("intel-safe-scans");
                
                if (highEl) highEl.textContent = highRisk;
                if (medEl) medEl.textContent = medRisk;
                if (safeEl) safeEl.textContent = safeCount;
                
                const catContainer = document.getElementById("category-bars-container") || document.getElementById("intel-chart-categories");
                if (catContainer) {
                    catContainer.innerHTML = "";
                    if (totalCount === 0) {
                        catContainer.innerHTML = "<p class='empty-history'>No threat category telemetry logged yet.</p>";
                    } else {
                        Object.entries(typeCounts).forEach(([type, count]) => {
                            const pct = Math.round((count / totalCount) * 100);
                            const row = document.createElement("div");
                            row.className = "chart-bar-row";
                            row.innerHTML = `
                                <span style="width: 130px; font-weight: 500; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">${type}</span>
                                <div class="bar-fill-container" style="margin: 0 10px;">
                                    <div class="bar-fill" style="width: ${pct}%;"></div>
                                </div>
                                <span style="font-weight: 700; width: 35px; text-align: right;">${pct}%</span>
                            `;
                            catContainer.appendChild(row);
                        });
                    }
                }
                
                const trendContainer = document.getElementById("trend-chart-container") || document.getElementById("intel-chart-trend");
                if (trendContainer) {
                    trendContainer.innerHTML = "";
                    const last10 = scores.slice(-10);
                    if (last10.length === 0) {
                        trendContainer.innerHTML = "<p class='empty-history'>No trend data recorded yet.</p>";
                    } else {
                        last10.forEach(score => {
                            const bar = document.createElement("div");
                            bar.className = "trend-bar";
                            bar.style.height = `${Math.max(score, 8)}%`;
                            bar.setAttribute("data-val", score);
                            trendContainer.appendChild(bar);
                        });
                    }
                }
            })
            .catch(err => console.error("Error fetching threat intel history:", err));
    }

    // -------------------------------------------------------------
    // Scam Training Simulator Controller (defined in dedicated section below)
    // -------------------------------------------------------------

    // 11. Security Audit Report Downloader Bindings
    const btnDownloadReport = document.getElementById("btn-download-report");
    if (btnDownloadReport) {
        btnDownloadReport.addEventListener("click", () => {
            if (!lastScanReport) {
                alert("No scan data available to export. Run a scan first.");
                return;
            }
            
            btnDownloadReport.disabled = true;
            btnDownloadReport.textContent = "Exporting Report...";
            
            fetch("/api/report/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(lastScanReport)
            })
            .then(res => res.json())
            .then(data => {
                btnDownloadReport.disabled = false;
                btnDownloadReport.textContent = "Get Audit Report";
                
                const blob = new Blob([data.report_content], { type: "text/markdown" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `cybershield_${lastScanReport.threat_type.toLowerCase().replace(/[^a-z0-9]/g, "_")}_report.md`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            })
            .catch(err => {
                btnDownloadReport.disabled = false;
                btnDownloadReport.textContent = "Get Audit Report";
                console.error("Error exporting report:", err);
                alert("Failed to compile report. Please retry.");
            });
        });
    }

    // -------------------------------------------------------------
    // Centralized Theme Customization Controller (Navy, Crimson, Emerald)
    // -------------------------------------------------------------
    const THEME_STORAGE_KEY = "cybershield_active_theme";
    const VALID_THEMES = ["navy", "crimson", "emerald"];
    let activeTheme = "navy";

    function setApplicationTheme(themeId) {
        let validTheme = (themeId || "").toLowerCase().trim();
        if (!VALID_THEMES.includes(validTheme)) {
            validTheme = "navy";
        }

        activeTheme = validTheme;

        // Apply dataset.theme and attribute on root document element
        document.documentElement.dataset.theme = activeTheme;
        document.documentElement.setAttribute("data-theme", activeTheme);
        if (document.body) {
            document.body.setAttribute("data-theme", activeTheme);
        }

        // Update active UI state on Settings theme cards
        document.querySelectorAll("[data-theme-id], .theme-card").forEach(card => {
            const cardTheme = card.getAttribute("data-theme-id");
            if (cardTheme === activeTheme) {
                card.classList.add("active");
                card.setAttribute("aria-selected", "true");
            } else {
                card.classList.remove("active");
                card.setAttribute("aria-selected", "false");
            }
        });

        // Persist active theme preference in localStorage
        try {
            localStorage.setItem(THEME_STORAGE_KEY, activeTheme);
        } catch (err) {
            console.warn("Unable to save active theme preference to localStorage:", err);
        }
    }

    // Attach click and keyboard handlers to Settings theme selector cards
    document.querySelectorAll("[data-theme-id], .theme-card").forEach(card => {
        card.addEventListener("click", (e) => {
            e.preventDefault();
            const themeId = card.getAttribute("data-theme-id");
            setApplicationTheme(themeId);
        });

        card.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                const themeId = card.getAttribute("data-theme-id");
                setApplicationTheme(themeId);
            }
        });
    });

    // Initialize Theme on startup
    const initialThemePref = localStorage.getItem(THEME_STORAGE_KEY);
    setApplicationTheme(initialThemePref || "navy");

    // Header nav links smooth section activation
    document.querySelectorAll(".saas-nav-link").forEach(link => {
        link.addEventListener("click", (e) => {
            const href = link.getAttribute("href");
            if (href === "#app-workspace") {
                deactivateAllSidebarItems();
                if (navDashboard) navDashboard.classList.add("active");
                hideAllPanels();
                dashboardGrid.classList.remove("hidden");
            } else if (href === "#sim-section") {
                deactivateAllSidebarItems();
                if (navSimulator) navSimulator.classList.add("active");
                hideAllPanels();
                simulatorPanel.classList.remove("hidden");
            } else if (href === "#intel-section") {
                deactivateAllSidebarItems();
                if (navIntel) navIntel.classList.add("active");
                hideAllPanels();
                intelPanel.classList.remove("hidden");
                renderThreatIntel();
            } else if (href === "#settings-section") {
                deactivateAllSidebarItems();
                if (navSettings) navSettings.classList.add("active");
                hideAllPanels();
                settingsPanel.classList.remove("hidden");
            }
        });
    });

    // Automatically restore saved theme preference on application startup
    const initialTheme = localStorage.getItem(THEME_STORAGE_KEY) || "navy";
    applyTheme(initialTheme);

    // -------------------------------------------------------------
    // 10. Complete Authentication System Client Controller
    // -------------------------------------------------------------
    const AUTH_TOKEN_KEY = "cybershield_jwt_token";
    let currentUser = null;

    // Toast Engine
    function showToast(message, type = "success") {
        const container = document.getElementById("toast-container");
        if (!container) return;
        const toast = document.createElement("div");
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `<span>${type === "error" ? "⚠️" : "✓"}</span> <span>${message}</span>`;
        container.appendChild(toast);
        setTimeout(() => {
            toast.classList.add("toast-out");
            setTimeout(() => toast.remove(), 300);
        }, 3800);
    }

    // Modal View Switcher
    const authModal = document.getElementById("auth-modal");
    const btnAuthClose = document.getElementById("btn-auth-close");

    function openAuthModal(viewName = "login") {
        const views = [
            "login", "register", "forgot", "reset", "success-created", "success-verify"
        ];
        views.forEach(v => {
            const el = document.getElementById(`auth-view-${v}`);
            if (el) el.classList.add("hidden");
        });

        const targetEl = document.getElementById(`auth-view-${viewName}`);
        if (targetEl) targetEl.classList.remove("hidden");

        authModal.classList.remove("hidden");
    }

    function closeAuthModal() {
        authModal.classList.add("hidden");
    }

    if (btnAuthClose) btnAuthClose.addEventListener("click", closeAuthModal);
    authModal.addEventListener("click", (e) => {
        if (e.target === authModal) closeAuthModal();
    });

    // Topbar Auth Buttons
    const btnTopbarSignin = document.getElementById("btn-topbar-signin");
    const btnTopbarSignup = document.getElementById("btn-topbar-signup");
    const btnTopbarLogout = document.getElementById("btn-topbar-logout");
    const userNameDisplay = document.getElementById("user-name-display");
    const userRoleDisplay = document.getElementById("user-role-display");

    if (btnTopbarSignin) btnTopbarSignin.addEventListener("click", () => openAuthModal("login"));
    if (btnTopbarSignup) btnTopbarSignup.addEventListener("click", () => openAuthModal("register"));

    // Nav links inside modal
    document.getElementById("link-goto-register")?.addEventListener("click", (e) => {
        e.preventDefault(); openAuthModal("register");
    });
    document.getElementById("link-goto-login")?.addEventListener("click", (e) => {
        e.preventDefault(); openAuthModal("login");
    });
    document.getElementById("link-goto-forgot")?.addEventListener("click", (e) => {
        e.preventDefault(); openAuthModal("forgot");
    });
    document.getElementById("link-forgot-back-login")?.addEventListener("click", (e) => {
        e.preventDefault(); openAuthModal("login");
    });
    document.getElementById("link-reset-back-login")?.addEventListener("click", (e) => {
        e.preventDefault(); openAuthModal("login");
    });
    document.getElementById("btn-login-guest")?.addEventListener("click", () => {
        sessionStorage.setItem("cybershield_guest_dismissed", "true");
        closeAuthModal();
        showToast("Continuing in Guest Mode.");
    });
    document.getElementById("btn-success-goto-dash")?.addEventListener("click", () => {
        closeAuthModal();
    });
    document.getElementById("btn-verify-goto-login")?.addEventListener("click", () => {
        openAuthModal("login");
    });

    // Password Visibility Toggles
    function setupPasswordToggle(btnId, inputId) {
        const btn = document.getElementById(btnId);
        const input = document.getElementById(inputId);
        if (btn && input) {
            btn.addEventListener("click", () => {
                const isPwd = input.type === "password";
                input.type = isPwd ? "text" : "password";
                btn.textContent = isPwd ? "🙈" : "👁️";
            });
        }
    }
    setupPasswordToggle("btn-toggle-login-pwd", "login-password");
    setupPasswordToggle("btn-toggle-reg-pwd", "reg-password");

    // Real-Time Password Strength & Rules Checker
    const regPasswordInput = document.getElementById("reg-password");
    const regPwdBar = document.getElementById("reg-pwd-bar");
    const regPwdLabel = document.getElementById("reg-pwd-label");

    if (regPasswordInput) {
        regPasswordInput.addEventListener("input", () => {
            const val = regPasswordInput.value;
            
            const hasLen = val.length >= 8;
            const hasUpper = /[A-Z]/.test(val);
            const hasLower = /[a-z]/.test(val);
            const hasNum = /[0-9]/.test(val);
            const hasSpec = /[@$!%*?&#^()_\-+=\[\]{}|;:,.<>/]/.test(val);

            function setRule(id, valid) {
                const el = document.getElementById(id);
                if (el) {
                    if (valid) el.classList.add("valid");
                    else el.classList.remove("valid");
                }
            }

            setRule("rule-len", hasLen);
            setRule("rule-upper", hasUpper);
            setRule("rule-lower", hasLower);
            setRule("rule-num", hasNum);
            setRule("rule-spec", hasSpec);

            const score = [hasLen, hasUpper, hasLower, hasNum, hasSpec].filter(Boolean).length;
            
            if (regPwdBar && regPwdLabel) {
                if (val.length === 0) {
                    regPwdBar.className = "pwd-strength-bar";
                    regPwdLabel.textContent = "Password Strength";
                } else if (score <= 2) {
                    regPwdBar.className = "pwd-strength-bar weak";
                    regPwdLabel.textContent = "Weak Password";
                } else if (score <= 4) {
                    regPwdBar.className = "pwd-strength-bar medium";
                    regPwdLabel.textContent = "Medium Password";
                } else {
                    regPwdBar.className = "pwd-strength-bar strong";
                    regPwdLabel.textContent = "Strong Password";
                }
            }
        });
    }

    // UI Auth State Update Helper
    function updateUIAuthState(user) {
        currentUser = user;
        const unauthGroup = document.getElementById("unauth-group");
        const authUserGroup = document.getElementById("auth-user-group");
        const userAvatarCircle = document.getElementById("user-avatar-circle");

        if (user) {
            if (userNameDisplay) userNameDisplay.textContent = user.name;
            if (userRoleDisplay) userRoleDisplay.textContent = user.role || "Student Account";
            if (userAvatarCircle) userAvatarCircle.textContent = (user.name || "U").charAt(0).toUpperCase();

            if (unauthGroup) unauthGroup.classList.add("hidden");
            if (authUserGroup) authUserGroup.classList.remove("hidden");
            if (btnTopbarSignin) btnTopbarSignin.classList.add("hidden");
            if (btnTopbarSignup) btnTopbarSignup.classList.add("hidden");
            if (btnTopbarLogout) btnTopbarLogout.classList.remove("hidden");

            // Restore user's theme preference if available
            if (user.theme_preference) {
                applyTheme(user.theme_preference);
            }
        } else {
            if (userNameDisplay) userNameDisplay.textContent = "Guest Mode";
            if (userRoleDisplay) userRoleDisplay.textContent = "Student Account";
            if (userAvatarCircle) userAvatarCircle.textContent = "G";

            if (unauthGroup) unauthGroup.classList.remove("hidden");
            if (authUserGroup) authUserGroup.classList.add("hidden");
            if (btnTopbarSignin) btnTopbarSignin.classList.remove("hidden");
            if (btnTopbarSignup) btnTopbarSignup.classList.remove("hidden");
            if (btnTopbarLogout) btnTopbarLogout.classList.add("hidden");
        }
    }

    // Login Form Submit with Comprehensive Validation & Dashboard Redirect
    const formLogin = document.getElementById("form-login");
    const loginErrorMsg = document.getElementById("login-error-msg");
    const btnLoginSubmit = document.getElementById("btn-login-submit");

    if (formLogin) {
        formLogin.addEventListener("submit", (e) => {
            e.preventDefault();
            const identifier = document.getElementById("login-email").value.trim();
            const password = document.getElementById("login-password").value;

            if (!identifier) {
                if (loginErrorMsg) {
                    loginErrorMsg.textContent = "Please enter your email address or username.";
                    loginErrorMsg.classList.remove("hidden");
                }
                return;
            }

            if (!password) {
                if (loginErrorMsg) {
                    loginErrorMsg.textContent = "Please enter your password.";
                    loginErrorMsg.classList.remove("hidden");
                }
                return;
            }

            // Email Format Check if identifier contains '@'
            if (identifier.includes("@")) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(identifier)) {
                    if (loginErrorMsg) {
                        loginErrorMsg.textContent = "Please enter a valid email address.";
                        loginErrorMsg.classList.remove("hidden");
                    }
                    return;
                }
            }

            if (loginErrorMsg) loginErrorMsg.classList.add("hidden");
            if (btnLoginSubmit) btnLoginSubmit.disabled = true;

            fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ login_identifier: identifier, password: password })
            })
            .then(res => res.json().then(data => ({ status: res.status, body: data })))
            .then(res => {
                if (btnLoginSubmit) btnLoginSubmit.disabled = false;
                if (res.status === 200 && res.body.data) {
                    const token = res.body.data.token;
                    const user = res.body.data.user;
                    localStorage.setItem(AUTH_TOKEN_KEY, token);
                    updateUIAuthState(user);
                    closeAuthModal();
                    showToast(`Welcome back, ${user.name}!`);

                    // Redirect to /dashboard workspace
                    navigateToWorkspace("phishing");
                } else {
                    const errorDetail = res.body.detail || "Invalid credentials or account locked. Please try again.";
                    if (loginErrorMsg) {
                        loginErrorMsg.textContent = errorDetail;
                        loginErrorMsg.classList.remove("hidden");
                    }
                    showToast(errorDetail, "error");
                }
            })
            .catch(err => {
                if (btnLoginSubmit) btnLoginSubmit.disabled = false;
                console.error("Login fetch error:", err);
                const netErr = "Server connection failure. Please check your network.";
                if (loginErrorMsg) {
                    loginErrorMsg.textContent = netErr;
                    loginErrorMsg.classList.remove("hidden");
                }
                showToast(netErr, "error");
            });
        });
    }

    // Registration Form Submit with Comprehensive Validation & Login Redirect
    const formRegister = document.getElementById("form-register");
    const regErrorMsg = document.getElementById("reg-error-msg");
    const btnRegSubmit = document.getElementById("btn-reg-submit");

    if (formRegister) {
        formRegister.addEventListener("submit", (e) => {
            e.preventDefault();
            const name = document.getElementById("reg-name").value.trim();
            const email = document.getElementById("reg-email").value.trim();
            const username = document.getElementById("reg-username").value.trim();
            const password = document.getElementById("reg-password").value;
            const confirmPassword = document.getElementById("reg-confirm-password").value;
            const termsChecked = document.getElementById("reg-terms").checked;

            if (!name || !email || !password || !confirmPassword) {
                if (regErrorMsg) {
                    regErrorMsg.textContent = "Please fill out all required fields.";
                    regErrorMsg.classList.remove("hidden");
                }
                return;
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                if (regErrorMsg) {
                    regErrorMsg.textContent = "Please enter a valid email address.";
                    regErrorMsg.classList.remove("hidden");
                }
                return;
            }

            if (password.length < 8) {
                if (regErrorMsg) {
                    regErrorMsg.textContent = "Password must be at least 8 characters long.";
                    regErrorMsg.classList.remove("hidden");
                }
                return;
            }

            if (password !== confirmPassword) {
                if (regErrorMsg) {
                    regErrorMsg.textContent = "Passwords do not match.";
                    regErrorMsg.classList.remove("hidden");
                }
                return;
            }

            if (!termsChecked) {
                if (regErrorMsg) {
                    regErrorMsg.textContent = "You must accept the Terms & Privacy Policy.";
                    regErrorMsg.classList.remove("hidden");
                }
                return;
            }

            if (regErrorMsg) regErrorMsg.classList.add("hidden");
            if (btnRegSubmit) btnRegSubmit.disabled = true;

            fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: name,
                    email: email,
                    username: username || null,
                    password: password
                })
            })
            .then(res => res.json().then(data => ({ status: res.status, body: data })))
            .then(res => {
                if (btnRegSubmit) btnRegSubmit.disabled = false;
                if (res.status === 200 && res.body.data) {
                    showToast("Account created successfully! Please sign in with your credentials.");
                    openAuthModal("login");
                    const loginEmailInput = document.getElementById("login-email");
                    if (loginEmailInput) loginEmailInput.value = email;
                } else {
                    const errorDetail = res.body.detail || "Registration failed. Account may already exist.";
                    if (regErrorMsg) {
                        regErrorMsg.textContent = errorDetail;
                        regErrorMsg.classList.remove("hidden");
                    }
                    showToast(errorDetail, "error");
                }
            })
            .catch(err => {
                if (btnRegSubmit) btnRegSubmit.disabled = false;
                console.error("Register fetch error:", err);
                const netErr = "Server connection failure. Please try again.";
                if (regErrorMsg) {
                    regErrorMsg.textContent = netErr;
                    regErrorMsg.classList.remove("hidden");
                }
                showToast(netErr, "error");
            });
        });
    }

    // Forgot Password Form Submit
    const formForgot = document.getElementById("form-forgot");
    const forgotSuccessMsg = document.getElementById("forgot-success-msg");
    const forgotErrorMsg = document.getElementById("forgot-error-msg");

    if (formForgot) {
        formForgot.addEventListener("submit", (e) => {
            e.preventDefault();
            const email = document.getElementById("forgot-email").value.trim();
            fetch("/api/auth/forgot-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email })
            })
            .then(res => res.json())
            .then(data => {
                if (forgotSuccessMsg) {
                    forgotSuccessMsg.innerHTML = `<strong>Instructions Sent:</strong> ${data.message}<br><small>Mock Reset Token: <code>${data.reset_token || 'N/A'}</code></small>`;
                    forgotSuccessMsg.classList.remove("hidden");
                }
                if (forgotErrorMsg) forgotErrorMsg.classList.add("hidden");
                showToast("Reset instructions sent to your email.");
            })
            .catch(err => {
                showToast("Failed to request password reset.", "error");
            });
        });
    }

    // Reset Password Form Submit
    const formReset = document.getElementById("form-reset");
    const resetErrorMsg = document.getElementById("reset-error-msg");

    if (formReset) {
        formReset.addEventListener("submit", (e) => {
            e.preventDefault();
            const email = document.getElementById("reset-email").value.trim();
            const token = document.getElementById("reset-code").value.trim();
            const newPassword = document.getElementById("reset-new-password").value;

            fetch("/api/auth/reset-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email, token: token, new_password: newPassword })
            })
            .then(res => res.json().then(data => ({ status: res.status, body: data })))
            .then(res => {
                if (res.status === 200) {
                    showToast("Password reset successfully! Log in with your new password.");
                    openAuthModal("login");
                } else {
                    if (resetErrorMsg) {
                        resetErrorMsg.textContent = res.body.detail || "Password reset failed.";
                        resetErrorMsg.classList.remove("hidden");
                    }
                }
            })
            .catch(err => {
                showToast("Error resetting password.", "error");
            });
        });
    }

    // Logout Click Handler
    if (btnTopbarLogout) {
        btnTopbarLogout.addEventListener("click", () => {
            localStorage.removeItem(AUTH_TOKEN_KEY);
            fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
            updateUIAuthState(null);
            showToast("Logged out successfully.");
        });
    }

    // Verify Active Token on Startup
    function checkAuthStatus() {
        const token = localStorage.getItem(AUTH_TOKEN_KEY);
        if (!token) {
            updateUIAuthState(null);
            if (sessionStorage.getItem("cybershield_guest_dismissed") !== "true") {
                openAuthModal("login");
            }
            return;
        }

        fetch("/api/auth/me", {
            headers: { "Authorization": `Bearer ${token}` }
        })
        .then(res => res.json())
        .then(data => {
            if (data.authenticated && data.user) {
                updateUIAuthState(data.user);
            } else {
                localStorage.removeItem(AUTH_TOKEN_KEY);
                updateUIAuthState(null);
                if (sessionStorage.getItem("cybershield_guest_dismissed") !== "true") {
                    openAuthModal("login");
                }
            }
        })
        .catch(err => {
            console.warn("Auth check failed:", err);
            updateUIAuthState(null);
        });
    }

    // Scroll Listener for Navbar Transparency Transition
    const saasHeader = document.getElementById("saas-header");
    window.addEventListener("scroll", () => {
        if (window.scrollY > 20) {
            saasHeader?.classList.add("scrolled");
        } else {
            saasHeader?.classList.remove("scrolled");
        }
    });

    // Solutions Dropdown Interaction
    const solutionsToggle = document.getElementById("solutions-toggle");
    const solutionsMenu = document.getElementById("solutions-menu");

    if (solutionsToggle && solutionsMenu) {
        solutionsToggle.addEventListener("click", (e) => {
            e.stopPropagation();
            const isOpen = solutionsMenu.classList.contains("show");
            solutionsMenu.classList.toggle("show");
            solutionsToggle.setAttribute("aria-expanded", !isOpen);
        });

        document.addEventListener("click", (e) => {
            if (!solutionsToggle.contains(e.target) && !solutionsMenu.contains(e.target)) {
                solutionsMenu.classList.remove("show");
                solutionsToggle.setAttribute("aria-expanded", "false");
            }
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                solutionsMenu.classList.remove("show");
                solutionsToggle.setAttribute("aria-expanded", "false");
            }
        });

        // Dropdown Items Click Handlers
        solutionsMenu.querySelectorAll(".dropdown-item").forEach(item => {
            item.addEventListener("click", () => {
                solutionsMenu.classList.remove("show");
                solutionsToggle.setAttribute("aria-expanded", "false");
                const tabTarget = item.getAttribute("data-tab-target");
                if (tabTarget === "phishing") {
                    activateTab(tabPhishing, phishingContent);
                } else if (tabTarget === "url") {
                    activateTab(tabUrl, urlContent);
                } else if (tabTarget === "awareness") {
                    activateTab(tabAwareness, awarenessContent);
                }
            });
        });
    }

    // Mobile Hamburger Menu Toggle
    const mobileHamburger = document.getElementById("mobile-hamburger");
    const saasNavMenu = document.getElementById("saas-nav-menu");

    if (mobileHamburger && saasNavMenu) {
        mobileHamburger.addEventListener("click", () => {
            const isOpen = mobileHamburger.classList.contains("open");
            mobileHamburger.classList.toggle("open", !isOpen);
            saasNavMenu.classList.toggle("open", !isOpen);
            saasNavMenu.classList.toggle("mobile-open", !isOpen);
            mobileHamburger.setAttribute("aria-expanded", !isOpen ? "true" : "false");
        });

        saasNavMenu.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                mobileHamburger.classList.remove("open");
                saasNavMenu.classList.remove("open");
                saasNavMenu.classList.remove("mobile-open");
                mobileHamburger.setAttribute("aria-expanded", "false");
            });
        });
    }

    // IntersectionObserver for Scroll Reveal Animations
    const revealElements = document.querySelectorAll(".reveal-on-scroll");
    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("revealed");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        revealElements.forEach(el => revealObserver.observe(el));
    } else {
        revealElements.forEach(el => el.classList.add("revealed"));
    }

    // Feature Link Click Handlers
    document.querySelectorAll(".feature-link").forEach(link => {
        link.addEventListener("click", () => {
            const tabTarget = link.getAttribute("data-tab-target");
            if (tabTarget === "phishing") {
                deactivateAllSidebarItems();
                if (navDashboard) navDashboard.classList.add("active");
                hideAllPanels();
                dashboardGrid.classList.remove("hidden");
                activateTab(tabPhishing, phishingContent);
            } else if (tabTarget === "url") {
                deactivateAllSidebarItems();
                if (navDashboard) navDashboard.classList.add("active");
                hideAllPanels();
                dashboardGrid.classList.remove("hidden");
                activateTab(tabUrl, urlContent);
            } else if (tabTarget === "awareness") {
                deactivateAllSidebarItems();
                if (navDashboard) navDashboard.classList.add("active");
                hideAllPanels();
                dashboardGrid.classList.remove("hidden");
                activateTab(tabAwareness, awarenessContent);
            }
        });
    });

    // Staggered Scroll Reveal Observer for Platform Cards
    const staggerElements = document.querySelectorAll(".stagger-reveal");
    if ("IntersectionObserver" in window) {
        const staggerObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const delay = parseInt(entry.target.getAttribute("data-scroll-delay") || "0");
                    setTimeout(() => {
                        entry.target.classList.add("revealed");
                    }, delay);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        staggerElements.forEach(el => staggerObserver.observe(el));
    } else {
        staggerElements.forEach(el => el.classList.add("revealed"));
    }

    // Platform Card Click Handlers (routing to real feature targets)
    document.querySelectorAll(".platform-card, .platform-agent-card, .platform-editorial-card").forEach(card => {
        card.addEventListener("click", (e) => {
            const tabTarget = card.getAttribute("data-tab-target");
            const action = card.getAttribute("data-action");
            const target = card.getAttribute("data-target");

            if (tabTarget === "phishing") {
                deactivateAllSidebarItems();
                if (navDashboard) navDashboard.classList.add("active");
                hideAllPanels();
                dashboardGrid.classList.remove("hidden");
                activateTab(tabPhishing, phishingContent);
            } else if (tabTarget === "url") {
                deactivateAllSidebarItems();
                if (navDashboard) navDashboard.classList.add("active");
                hideAllPanels();
                dashboardGrid.classList.remove("hidden");
                activateTab(tabUrl, urlContent);
            } else if (tabTarget === "awareness") {
                deactivateAllSidebarItems();
                if (navDashboard) navDashboard.classList.add("active");
                hideAllPanels();
                dashboardGrid.classList.remove("hidden");
                activateTab(tabAwareness, awarenessContent);
            } else if (action === "toggle-vis") {
                const visContainer = document.getElementById("agent-vis-container");
                if (visContainer) {
                    visContainer.classList.remove("hidden");
                    visContainer.scrollIntoView({ behavior: "smooth" });
                }
            } else if (action === "export") {
                const btnExport = document.getElementById("btn-export-report");
                if (btnExport) btnExport.click();
            } else if (target === "sim") {
                const simSection = document.getElementById("sim-section");
                if (simSection) simSection.scrollIntoView({ behavior: "smooth" });
            }
        });
    });

    // Agent Architecture Node Hover Information Map
    const AGENT_HOVER_DATA = {
        user: {
            name: "User Input Node",
            role: "Client Trigger",
            purpose: "Submits raw text message, suspicious email snippet, or URL payload to CyberShield AI.",
            input: "Raw prompt, email text, SMS message, or link",
            output: "Sanitized request payload"
        },
        platform: {
            name: "CyberShield AI Platform",
            role: "Zero-Trust Boundary",
            purpose: "Applies local PII redaction, checks active JWT session, and sandboxes request execution.",
            input: "Client request payload",
            output: "Authenticated & sanitized task context"
        },
        coordinator: {
            name: "Coordinator Agent",
            role: "Central Orchestrator",
            purpose: "Parses input prompt, detects threat category, and synchronously dispatches specialized sub-agents.",
            input: "Sanitized user request payload",
            output: "Targeted agent routing directives & consensus payload"
        },
        phishing: {
            name: "Phishing Detection Agent",
            role: "Linguistic Guard",
            purpose: "Scans text for urgency triggers, fear tactics, credential harvesting, authority impersonation, and grammar anomalies.",
            input: "Email body / SMS text string",
            output: "Phishing likelihood score (0-100) & red flags"
        },
        url: {
            name: "URL Security Agent",
            role: "Domain Inspector",
            purpose: "Evaluates domain age, typosquatting variants, HTTPS SSL certificates, and TLD reputation without executing links.",
            input: "Extracted domain or URL link",
            output: "Domain reputation classification & SSL status"
        },
        awareness: {
            name: "Cyber Awareness Agent",
            role: "Human Reflex Guide",
            purpose: "Translates technical indicators into simple defensive takeaways and dynamic multiple-choice reflex quizzes.",
            input: "Sub-agent threat findings",
            output: "Actionable tips & reflex quiz questions"
        },
        report: {
            name: "Threat Report Agent",
            role: "Audit Synthesizer",
            purpose: "Aggregates sub-agent findings, computes final risk score, and formats downloadable Markdown security audit reports.",
            input: "Consolidated sub-agent payloads",
            output: "Markdown audit report & risk score (0-100)"
        },
        insights: {
            name: "Security Insights",
            role: "Executive Verdict",
            purpose: "Delivers final actionable verdict, risk level badge, and step-by-step mitigation instructions.",
            input: "Threat report audit payload",
            output: "Live UI scorecard & verdict badge"
        }
    };

    const detailName = document.getElementById("detail-agent-name");
    const detailRole = document.getElementById("detail-agent-role");
    const detailPurpose = document.getElementById("detail-agent-purpose");
    const detailInput = document.getElementById("detail-agent-input");
    const detailOutput = document.getElementById("detail-agent-output");

    document.querySelectorAll(".arch-node").forEach(node => {
        node.addEventListener("mouseenter", () => {
            const agentKey = node.getAttribute("data-agent");
            const data = AGENT_HOVER_DATA[agentKey];
            if (data) {
                if (detailName) detailName.textContent = data.name;
                if (detailRole) detailRole.textContent = data.role;
                if (detailPurpose) detailPurpose.textContent = data.purpose;
                if (detailInput) detailInput.textContent = data.input;
                if (detailOutput) detailOutput.textContent = data.output;
            }
        });
    });

    // Count-Up Animation for Verifiable Metrics Grid
    const glanceSection = document.getElementById("metrics-glance");
    if (glanceSection && "IntersectionObserver" in window) {
        let animated = false;
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !animated) {
                    animated = true;
                    document.querySelectorAll(".glance-counter").forEach(counter => {
                        const target = parseInt(counter.getAttribute("data-target") || "0");
                        const duration = 1200;
                        const stepTime = 30;
                        const steps = duration / stepTime;
                        const increment = target / steps;
                        let current = 0;

                        const timer = setInterval(() => {
                            current += increment;
                            if (current >= target) {
                                counter.textContent = target;
                                clearInterval(timer);
                            } else {
                                counter.textContent = Math.floor(current);
                            }
                        }, stepTime);
                    });
                }
            });
        }, { threshold: 0.2 });

        observer.observe(glanceSection);
    }

    // Global Scroll Reveal Observer (Enterprise Motion Engine)
    if ("IntersectionObserver" in window) {
        const revealElements = document.querySelectorAll(".reveal-on-scroll, .stagger-reveal");
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("revealed");
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

        revealElements.forEach(el => revealObserver.observe(el));
    } else {
        document.querySelectorAll(".reveal-on-scroll, .stagger-reveal").forEach(el => el.classList.add("revealed"));
    }

    // Get Started Contact Form Handler
    const formContact = document.getElementById("form-contact");
    const contactErrorMsg = document.getElementById("contact-error-msg");
    const contactSuccessBox = document.getElementById("contact-success-box");
    const btnContactSubmit = document.getElementById("btn-contact-submit");
    const loaderContact = document.getElementById("loader-contact");
    const btnResetContact = document.getElementById("btn-reset-contact");

    if (formContact) {
        formContact.addEventListener("submit", (e) => {
            e.preventDefault();
            if (contactErrorMsg) contactErrorMsg.classList.add("hidden");

            const firstName = document.getElementById("contact-first-name")?.value.trim();
            const lastName = document.getElementById("contact-last-name")?.value.trim();
            const email = document.getElementById("contact-email")?.value.trim();
            const subject = document.getElementById("contact-subject")?.value;
            const message = document.getElementById("contact-message")?.value.trim();

            if (!firstName || !lastName || !email || !subject || !message) {
                if (contactErrorMsg) {
                    contactErrorMsg.textContent = "Please fill out all required fields before submitting.";
                    contactErrorMsg.classList.remove("hidden");
                }
                return;
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                if (contactErrorMsg) {
                    contactErrorMsg.textContent = "Please enter a valid email address.";
                    contactErrorMsg.classList.remove("hidden");
                }
                return;
            }

            // Enter Loading State
            if (loaderContact) loaderContact.classList.remove("hidden");
            if (btnContactSubmit) btnContactSubmit.disabled = true;

            setTimeout(() => {
                if (loaderContact) loaderContact.classList.add("hidden");
                if (btnContactSubmit) btnContactSubmit.disabled = false;

                formContact.classList.add("hidden");
                if (contactSuccessBox) contactSuccessBox.classList.remove("hidden");
            }, 800);
        });

        if (btnResetContact) {
            btnResetContact.addEventListener("click", () => {
                formContact.reset();
                if (contactSuccessBox) contactSuccessBox.classList.add("hidden");
                formContact.classList.remove("hidden");
            });
        }
    }

    // -------------------------------------------------------------
    // Comprehensive Event Listener Bindings for CTAs & Navigation
    // -------------------------------------------------------------

    // Helper: Scroll & activate tab/panel
    function navigateToWorkspace(tabTarget = "phishing") {
        deactivateAllSidebarItems();
        if (navDashboard) navDashboard.classList.add("active");
        hideAllPanels();
        dashboardGrid.classList.remove("hidden");

        if (tabTarget === "phishing") activateTab(tabPhishing, phishingContent);
        else if (tabTarget === "url") activateTab(tabUrl, urlContent);
        else if (tabTarget === "awareness") activateTab(tabAwareness, awarenessContent);

        const appWorkspace = document.getElementById("app-workspace");
        if (appWorkspace) appWorkspace.scrollIntoView({ behavior: "smooth" });
    }

    // Hero CTAs
    const btnHeroStartScan = document.getElementById("btn-hero-start-scan");
    if (btnHeroStartScan) {
        btnHeroStartScan.addEventListener("click", () => navigateToWorkspace("phishing"));
    }

    const btnHeroExplore = document.getElementById("btn-hero-explore");
    if (btnHeroExplore) {
        btnHeroExplore.addEventListener("click", () => {
            const platformSec = document.getElementById("platform-sec") || document.getElementById("hero-features");
            if (platformSec) platformSec.scrollIntoView({ behavior: "smooth" });
        });
    }

    // Preview Showcase CTA ("OPEN THREAT ANALYSIS")
    const btnPreviewOpenDash = document.getElementById("btn-preview-open-dash");
    if (btnPreviewOpenDash) {
        btnPreviewOpenDash.addEventListener("click", () => navigateToWorkspace("phishing"));
    }

    // CTA Section Buttons ("START SECURITY ANALYSIS" & "CREATE ACCOUNT")
    const btnCtaStartScan = document.getElementById("btn-cta-start-scan");
    if (btnCtaStartScan) {
        btnCtaStartScan.addEventListener("click", () => navigateToWorkspace("phishing"));
    }

    const btnCtaCreateAccount = document.getElementById("btn-cta-create-account");
    if (btnCtaCreateAccount) {
        btnCtaCreateAccount.addEventListener("click", () => openAuthModal("register"));
    }

    // Header Unauthenticated Buttons ("Sign Up", "Get Started")
    const saasNavSignup = document.getElementById("saas-nav-signup");
    if (saasNavSignup) {
        saasNavSignup.addEventListener("click", (e) => {
            e.preventDefault();
            openAuthModal("register");
        });
    }

    const saasNavGetstarted = document.getElementById("saas-nav-getstarted");
    if (saasNavGetstarted) {
        saasNavGetstarted.addEventListener("click", (e) => {
            e.preventDefault();
            navigateToWorkspace("phishing");
        });
    }

    // Header Authenticated Buttons
    const saasNavDash = document.getElementById("saas-nav-dash");
    if (saasNavDash) {
        saasNavDash.addEventListener("click", (e) => {
            e.preventDefault();
            navigateToWorkspace("phishing");
        });
    }

    // Global Event Delegation for all elements with data-tab-target
    document.querySelectorAll("[data-tab-target]").forEach(el => {
        el.addEventListener("click", (e) => {
            const target = el.getAttribute("data-tab-target");
            if (target === "phishing" || target === "url" || target === "awareness") {
                navigateToWorkspace(target);
            } else if (target === "simulator") {
                deactivateAllSidebarItems();
                if (navSimulator) navSimulator.classList.add("active");
                hideAllPanels();
                simulatorPanel.classList.remove("hidden");
                const appWorkspace = document.getElementById("app-workspace");
                if (appWorkspace) appWorkspace.scrollIntoView({ behavior: "smooth" });
            } else if (target === "intel") {
                deactivateAllSidebarItems();
                if (navIntel) navIntel.classList.add("active");
                hideAllPanels();
                intelPanel.classList.remove("hidden");
                renderThreatIntel();
                const appWorkspace = document.getElementById("app-workspace");
                if (appWorkspace) appWorkspace.scrollIntoView({ behavior: "smooth" });
            }
        });
    });

    // Auto-close mobile drawer when any link is clicked
    document.querySelectorAll(".saas-nav-link, .dropdown-item").forEach(link => {
        link.addEventListener("click", () => {
            const mobileHamburger = document.getElementById("mobile-hamburger");
            const saasNavMenu = document.getElementById("saas-nav-menu");
            if (mobileHamburger && saasNavMenu && saasNavMenu.classList.contains("mobile-open")) {
                mobileHamburger.classList.remove("open");
                saasNavMenu.classList.remove("mobile-open");
                mobileHamburger.setAttribute("aria-expanded", "false");
            }
        });
    });

    // =============================================================
    // Learning Center: Threat Lookup Controller
    // =============================================================
    const threatLookupInput = document.getElementById("threat-lookup-input");
    const btnThreatLookup = document.getElementById("btn-threat-lookup");
    const loaderThreatLookup = document.getElementById("loader-threat-lookup");

    const lookupEmptyState = document.getElementById("lookup-empty-state");
    const lookupLoadingState = document.getElementById("lookup-loading-state");
    const lookupResultDisplay = document.getElementById("lookup-result-display");
    const lookupNotFoundState = document.getElementById("lookup-not-found-state");
    const lookupErrorState = document.getElementById("lookup-error-state");
    const lookupErrorText = document.getElementById("lookup-error-text");

    const lookupResultName = document.getElementById("lookup-result-name");
    const lookupResultType = document.getElementById("lookup-result-type");
    const lookupResultRisk = document.getElementById("lookup-result-risk");
    const lookupResultDesc = document.getElementById("lookup-result-desc");
    const lookupResultIndicators = document.getElementById("lookup-result-indicators");
    const lookupResultHowItWorks = document.getElementById("lookup-result-how-it-works");
    const lookupResultSafety = document.getElementById("lookup-result-safety");
    const lookupMissingQuery = document.getElementById("lookup-missing-query");

    let searchQuery = "";

    const THREAT_DB = {
        "phishing": {
            name: "Phishing Attack",
            type: "SOCIAL ENGINEERING / EMAIL PHISHING",
            risk: "HIGH",
            desc: "Phishing uses deceptive emails or messages pretending to be trusted organizations to trick victims into revealing sensitive credentials, PINs, or financial details.",
            indicators: [
                "Urgent warnings demanding immediate action to avoid account suspension.",
                "Generic greetings like 'Dear Customer' instead of your name.",
                "Links pointing to misspelled or unfamiliar look-alike domain URLs."
            ],
            how_it_works: "Attackers broadcast fraudulent emails with spoofed headers. Clicking embedded links directs victims to fake login portals that capture entered passwords.",
            safety: [
                "Always verify sender email addresses and inspect link URLs before clicking.",
                "Never share passwords, PIN numbers, or OTP codes over email or messaging apps.",
                "Enable Multi-Factor Authentication (MFA) on all critical accounts."
            ]
        },
        "malware": {
            name: "Malware Infection",
            type: "MALICIOUS SOFTWARE",
            risk: "CRITICAL",
            desc: "Malware encompasses intrusive software such as Trojans, spyware, keyloggers, and botnets designed to compromise, spy on, or disrupt devices and networks.",
            indicators: [
                "Sudden unexplained system slowdowns or unexpected pop-up advertisements.",
                "Disabled antivirus software or modified security settings.",
                "Unusual background network traffic to unrecognized external IP addresses."
            ],
            how_it_works: "Malware infects hosts through malicious email attachments, compromised software downloads, or unpatched operating system vulnerabilities.",
            safety: [
                "Keep operating systems and installed applications updated with security patches.",
                "Only download software from verified official vendor sources.",
                "Run real-time endpoint detection and response (EDR) or antivirus protection."
            ]
        },
        "ransomware": {
            name: "Ransomware Attack",
            type: "MALWARE EXTORTION",
            risk: "CRITICAL",
            desc: "Ransomware is malicious code that encrypts critical files and infrastructure, demanding cryptocurrency payments for decryption keys.",
            indicators: [
                "File extensions changing unexpectedly to unrecognized extensions (.locked, .crypto).",
                "Ransom payment instructions appearing in desktop background or text files.",
                "Disabled system recovery tools and antivirus software."
            ],
            how_it_works: "Infection spreads via phishing email attachments, exposed RDP ports, or software vulnerabilities. Ransomware encrypts local drives and network shares.",
            safety: [
                "Maintain immutable, offline backups following the 3-2-1 backup strategy.",
                "Keep operating systems, servers, and software updated with security patches.",
                "Restrict administrative execution privileges on endpoint devices."
            ]
        },
        "social engineering": {
            name: "Social Engineering",
            type: "PSYCHOLOGICAL MANIPULATION",
            risk: "CRITICAL",
            desc: "Social engineering manipulates human psychology to trick individuals into handing over confidential access credentials, money, or sensitive corporate data.",
            indicators: [
                "High-pressure requests demanding immediate compliance while bypassing standard protocols.",
                "Appeals to authority, fear, urgency, or artificial secrecy.",
                "Unsolicited contacts offering unexpected rewards or urgent emergency help."
            ],
            how_it_works: "Attackers build trust or exploit emotional triggers (fear, greed, urgency) to bypass technical security barriers via human interactions.",
            safety: [
                "Independently verify unexpected requests through trusted out-of-band communication channels.",
                "Establish strict verification procedures for sensitive data requests.",
                "Never share credentials or authorize financial transfers based solely on high-pressure demands."
            ]
        },
        "smishing": {
            name: "Smishing (SMS Phishing)",
            type: "MOBILE THREAT / SMS SCAM",
            risk: "HIGH",
            desc: "Smishing uses deceptive SMS text messages claiming account suspension or delivery failures to trick victims into tapping malicious links or revealing OTP credentials.",
            indicators: [
                "Urgent text alerts claiming bank account suspension or immediate card block.",
                "Unfamiliar shortened or misspelled URL links (e.g., post-track-verify.xyz).",
                "Requests to confirm passwords, PIN numbers, or 2FA login codes over text."
            ],
            how_it_works: "Scammers deploy bulk SMS gateways to broadcast urgent text messages. Links direct victims to fake mobile web forms designed to capture banking logins.",
            safety: [
                "Never click URL links embedded in unexpected text messages.",
                "Log into your bank or carrier account via their official mobile app directly.",
                "Report and block suspicious sender phone numbers immediately."
            ]
        },
        "ceo fraud": {
            name: "CEO Fraud (Business Email Compromise)",
            type: "EXECUTIVE IMPERSONATION",
            risk: "CRITICAL",
            desc: "CEO Fraud occurs when attackers impersonate C-level executives via spoofed email addresses to direct finance teams to initiate urgent wire transfers.",
            indicators: [
                "High-urgency payment requests bypassing regular vendor verification channels.",
                "Sender demands complete confidentiality due to an 'urgent acquisition' or 'audit'.",
                "Slight look-alike domain misspellings in executive sender email addresses."
            ],
            how_it_works: "Cybercriminals research corporate org charts on LinkedIn, spoof executive emails, and send high-pressure payment instructions to finance staff.",
            safety: [
                "Enforce strict dual-authorization approvals for all outgoing wire transfers.",
                "Verify out-of-band wire transfer requests via direct phone calls with executives.",
                "Check detailed email headers for spoofed domain names."
            ]
        },
        "sim swap": {
            name: "SIM Swap Fraud",
            type: "TELECOM ACCOUNT TAKEOVER",
            risk: "CRITICAL",
            desc: "SIM Swap attacks hijack a victim's mobile phone number by tricking cellular carrier staff into porting the number onto a hacker-controlled SIM card.",
            indicators: [
                "Sudden loss of cellular network reception and emergency calls only status.",
                "Unexpected SMS notifications confirming carrier account changes.",
                "Inability to receive SMS multi-factor authentication (2FA) verification codes."
            ],
            how_it_works: "Attackers collect personal data (DOB, SSN) from data breaches, deceive telecom agents into transferring the victim's phone number, and intercept SMS 2FA codes.",
            safety: [
                "Set a mandatory verbal passcode/PIN with your mobile carrier customer support.",
                "Switch 2FA authentication from SMS to authenticator apps (TOTP) or security keys.",
                "Contact your mobile carrier immediately if mobile network access drops unexpectedly."
            ]
        },
        "voice ai": {
            name: "Voice AI / Voice Cloning Fraud",
            type: "DEEPFAKE AUDIO SCAM",
            risk: "CRITICAL",
            desc: "Voice AI fraud utilizes artificial intelligence speech synthesis to clone the voices of family members or executives to stage fake emergency extortion calls.",
            indicators: [
                "Panicked phone calls from loved ones claiming legal arrest or medical emergency.",
                "Urgent demands for non-traceable payments (wire transfer, crypto, gift cards).",
                "Unusual background audio artifacts or unnatural speech cadences."
            ],
            how_it_works: "Scammers harvest short audio samples from social media videos, train an AI voice clone model, and make high-stress phone calls demanding immediate funds.",
            safety: [
                "Establish a secret family emergency passphrase to verify caller identity.",
                "Hang up and call the family member back directly on their trusted phone number.",
                "Never transfer money based solely on an incoming phone call."
            ]
        },
        "credential harvesting": {
            name: "Credential Harvesting",
            type: "IDENTITY THEFT",
            risk: "HIGH",
            desc: "Credential harvesting involves deploying look-alike fake login pages to capture employee and user credentials, session cookies, and 2FA tokens.",
            indicators: [
                "Mismatched domain URL in browser address bar (e.g., login.microsoft-verify.top).",
                "Generic greetings like 'Dear Account Holder'.",
                "Prompts requesting passwords and 2FA codes on the same page."
            ],
            how_it_works: "Victims are directed to phishing portals via email links or search ads. Submissions are captured instantly by automated credential harvester scripts.",
            safety: [
                "Always verify the exact domain name in the browser address bar before logging in.",
                "Use a password manager, which will refuse to auto-fill credentials on fake domains.",
                "Deploy hardware FIDO2 security keys for phishing-resistant MFA."
            ]
        },
        "sql injection": {
            name: "SQL Injection (SQLi)",
            type: "WEB APPLICATION VULNERABILITY",
            risk: "CRITICAL",
            desc: "SQL Injection occurs when untrusted user input is directly concatenated into database queries, allowing attackers to read, modify, or delete internal database records.",
            indicators: [
                "Single quotes, semicolons, or 'OR 1=1' strings in input forms and URLs.",
                "Database error tracebacks revealed in browser HTTP responses.",
                "Bypassing authentication login forms without entering valid passwords."
            ],
            how_it_works: "Attackers inject SQL control commands into form inputs. The web server executes the manipulated SQL query against backend databases.",
            safety: [
                "Use parameterized queries and Prepared Statements for all database calls.",
                "Implement strict input validation and ORM frameworks.",
                "Apply the principle of least privilege to database service accounts."
            ]
        },
        "credential theft": {
            name: "Credential Theft & Harvesting",
            type: "IDENTITY THEFT",
            risk: "HIGH",
            desc: "Credential theft involves stealing user passwords, session tokens, or MFA passcodes using phishing portals, keyloggers, or credential stuffing.",
            indicators: [
                "Unexpected password reset requests or login notifications.",
                "Fake login pages hosted on look-alike domains.",
                "Unrecognized active logins on secondary devices."
            ],
            how_it_works: "Attackers deploy fake authentication pages or malware to capture credentials and bypass 2FA protections.",
            safety: [
                "Use a password manager to avoid entering credentials on malicious domains.",
                "Enable phishing-resistant multi-factor authentication (FIDO2 / WebAuthn).",
                "Audit active login sessions regularly."
            ]
        },
        "zero-day": {
            name: "Zero-Day Exploit",
            type: "VULNERABILITY EXPLOITATION",
            risk: "CRITICAL",
            desc: "A Zero-Day vulnerability is an unpatched security flaw in software or hardware that is actively exploited by attackers before the vendor releases a fix.",
            indicators: [
                "Unusual remote code execution without user interaction.",
                "Unexplained system crashes or unexpected privilege escalation.",
                "Vendor emergency security advisories."
            ],
            how_it_works: "Attackers discover undisclosed software bugs and craft malicious payloads to gain unauthorized access before patches exist.",
            safety: [
                "Apply vendor hotfixes and emergency security patches immediately.",
                "Deploy Endpoint Detection & Response (EDR) to detect anomalous behavior.",
                "Enforce network segmentation and least-privilege access."
            ]
        },
        "ddos": {
            name: "Distributed Denial of Service (DDoS)",
            type: "NETWORK / INFRASTRUCTURE ATTACK",
            risk: "HIGH",
            desc: "A DDoS attack overwhelms online services or network servers with a massive flood of malicious traffic from distributed botnets, causing service outages.",
            indicators: [
                "Unusually slow network performance or server unresponsiveness.",
                "Sudden surge in HTTP request volume from diverse IP subnets.",
                "High CPU and memory usage on public-facing gateways."
            ],
            how_it_works: "Attackers command compromised IoT devices or botnets to flood target web servers with SYN floods, HTTP GET requests, or DNS amplification traffic.",
            safety: [
                "Deploy cloud-based DDoS mitigation and Web Application Firewalls (WAF).",
                "Implement rate limiting and SYN cookies on load balancers.",
                "Use redundant multi-cloud architecture for high availability."
            ]
        }
    };

    function setLookupState(state, query = "") {
        [lookupEmptyState, lookupLoadingState, lookupResultDisplay, lookupNotFoundState, lookupErrorState].forEach(el => el && el.classList.add("hidden"));

        if (state === "empty" && lookupEmptyState) lookupEmptyState.classList.remove("hidden");
        if (state === "loading" && lookupLoadingState) lookupLoadingState.classList.remove("hidden");
        if (state === "result" && lookupResultDisplay) lookupResultDisplay.classList.remove("hidden");
        if (state === "not-found" && lookupNotFoundState) {
            lookupNotFoundState.classList.remove("hidden");
            if (lookupMissingQuery) lookupMissingQuery.textContent = query;
        }
        if (state === "error" && lookupErrorState) lookupErrorState.classList.remove("hidden");
    }

    const btnThreatClear = document.getElementById("btn-threat-clear") || document.getElementById("btn-clear-threat");

    function setThreatSearchQuery(newQuery, autoLookup = false) {
        searchQuery = (newQuery || "").trim();

        if (threatLookupInput) {
            threatLookupInput.value = searchQuery;
        }

        if (btnThreatClear) {
            if (searchQuery.length > 0) {
                btnThreatClear.classList.remove("hidden");
            } else {
                btnThreatClear.classList.add("hidden");
            }
        }

        document.querySelectorAll("[data-lookup]").forEach(btn => {
            const topic = (btn.getAttribute("data-lookup") || "").toLowerCase().trim();
            const qLower = searchQuery.toLowerCase().trim();
            if (topic && (qLower === topic || qLower.includes(topic) || topic.includes(qLower))) {
                btn.classList.add("active");
                btn.setAttribute("aria-selected", "true");
            } else {
                btn.classList.remove("active");
                btn.removeAttribute("aria-selected");
            }
        });

        if (autoLookup && searchQuery) {
            executeThreatLookup(searchQuery);
        }
    }

    function executeThreatLookup(rawQuery) {
        const query = (rawQuery || searchQuery || (threatLookupInput ? threatLookupInput.value : "")).trim();

        if (!query) {
            if (lookupErrorText) lookupErrorText.textContent = "Enter a threat, attack pattern, or security topic to search.";
            setLookupState("error");
            if (threatLookupInput) threatLookupInput.focus();
            return;
        }

        const btnTextSpan = btnThreatLookup ? btnThreatLookup.querySelector(".btn-text") : null;
        if (btnThreatLookup) btnThreatLookup.disabled = true;
        if (btnTextSpan) btnTextSpan.textContent = "Analyzing...";
        if (loaderThreatLookup) loaderThreatLookup.classList.remove("hidden");
        setLookupState("loading");

        setTimeout(() => {
            if (btnThreatLookup) btnThreatLookup.disabled = false;
            if (btnTextSpan) btnTextSpan.textContent = "Lookup Threat";
            if (loaderThreatLookup) loaderThreatLookup.classList.add("hidden");

            const qLower = query.toLowerCase();

            // Match in local THREAT_DB
            let matchKey = Object.keys(THREAT_DB).find(k => qLower.includes(k) || k.includes(qLower));

            if (matchKey) {
                const data = THREAT_DB[matchKey];
                if (lookupResultName) lookupResultName.textContent = data.name;
                if (lookupResultType) lookupResultType.textContent = data.type;
                if (lookupResultRisk) lookupResultRisk.textContent = data.risk;
                if (lookupResultDesc) lookupResultDesc.textContent = data.desc;
                if (lookupResultHowItWorks) lookupResultHowItWorks.textContent = data.how_it_works;

                if (lookupResultIndicators) {
                    lookupResultIndicators.innerHTML = "";
                    data.indicators.forEach(item => {
                        const li = document.createElement("li");
                        li.textContent = item;
                        lookupResultIndicators.appendChild(li);
                    });
                }

                if (lookupResultSafety) {
                    lookupResultSafety.innerHTML = "";
                    data.safety.forEach(item => {
                        const li = document.createElement("li");
                        li.textContent = item;
                        lookupResultSafety.appendChild(li);
                    });
                }

                setLookupState("result");
            } else {
                // Perform dynamic fetch scan
                fetch("/api/scan", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ text: query })
                })
                .then(res => res.json())
                .then(data => {
                    if (data.awareness_education) {
                        const edu = data.awareness_education;
                        if (lookupResultName) lookupResultName.textContent = edu.threat_type || query;
                        if (lookupResultType) lookupResultType.textContent = "CYBERSECURITY THREAT";
                        if (lookupResultRisk) lookupResultRisk.textContent = "HIGH";
                        if (lookupResultDesc) lookupResultDesc.textContent = edu.explanation || "Cybersecurity threat vector breakdown.";
                        if (lookupResultHowItWorks) lookupResultHowItWorks.textContent = edu.attacker_psychology || "Attacker leverages social engineering and psychological pressure.";

                        if (lookupResultIndicators) {
                            lookupResultIndicators.innerHTML = "<li>Urgent calls to action or suspicious communications.</li><li>Unverified links, unexpected file attachments, or pressure tactics.</li>";
                        }

                        if (lookupResultSafety && edu.preventive_tips) {
                            lookupResultSafety.innerHTML = "";
                            edu.preventive_tips.forEach(tip => {
                                const li = document.createElement("li");
                                li.textContent = tip;
                                lookupResultSafety.appendChild(li);
                            });
                        }
                        setLookupState("result");
                    } else {
                        setLookupState("not-found", query);
                    }
                })
                .catch(err => {
                    console.error("Threat lookup error:", err);
                    setLookupState("not-found", query);
                });
            }
        }, 400);
    }

    if (btnThreatLookup) {
        btnThreatLookup.addEventListener("click", () => executeThreatLookup());
    }

    if (threatLookupInput) {
        threatLookupInput.addEventListener("input", (e) => {
            setThreatSearchQuery(e.target.value, false);
        });

        threatLookupInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                executeThreatLookup(searchQuery);
            }
        });
    }

    if (btnThreatClear) {
        btnThreatClear.addEventListener("click", () => {
            setThreatSearchQuery("", false);
            if (threatLookupInput) threatLookupInput.focus();
            setLookupState("empty");
        });
    }

    document.querySelectorAll("[data-lookup]").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            const topic = btn.getAttribute("data-lookup");
            if (topic) {
                setThreatSearchQuery(topic, true);
                if (threatLookupInput) {
                    threatLookupInput.focus();
                    threatLookupInput.scrollIntoView({ behavior: "smooth", block: "nearest" });
                }
            }
        });
    });

    // -------------------------------------------------------------
    // Scam Training Simulator Controller
    // -------------------------------------------------------------
    const SCENARIOS = {
        "smishing": [
            {
                badge: "SMISHING SMS",
                text: "SMS from +1 (833) 492-0192: '[ALERT] Your Chase debit card has been restricted due to 3 failed PIN attempts. To avoid account termination, verify your credentials immediately at: https://chase-security-verify.top/login'"
            },
            {
                badge: "SMISHING SMS",
                text: "SMS from +1 (800) 555-0144: 'FedEx: Package #84920 delivery failed due to unpaid $2.15 customs fee. Update your address and payment card within 24 hours at: https://fedex-parcel-track.xyz/pay'"
            }
        ],
        "job_scam": [
            {
                badge: "JOB OFFER SCAM",
                text: "Email from recruitment@techcorp-global-careers.net: 'Congratulations! You have been selected for a Remote Data Entry Specialist role ($45/hr). To receive your equipment kit, purchase a $500 Apple Gift Card and send the claim code to confirm software setup.'"
            },
            {
                badge: "JOB OFFER SCAM",
                text: "Telegram message from HR Recruiter: 'We reviewed your resume online. Earn $300/day rating products online for 1 hour. Deposit $100 crypto to activate your employer task account.'"
            }
        ],
        "credential_harvesting": [
            {
                badge: "ACCOUNT VERIFICATION",
                text: "Email from IT-Helpdesk@company-security-portal.com: 'Urgent: Your Microsoft 365 password expires in 2 hours. Click here to confirm your current password and 2FA token to retain corporate email access.'"
            },
            {
                badge: "ACCOUNT VERIFICATION",
                text: "Notification: 'Google Security Alert: Unfamiliar login detected from Russia. Verify your identity immediately by re-entering your master password on: https://accounts-google-verify.top/auth'"
            }
        ],
        "bank_fraud": [
            {
                badge: "URGENT BANK ALERT",
                text: "Phone call from +1 (800) 935-9935 (Spoofed Bank Support): 'This is Fraud Protection. An unauthorized $1,450 wire transfer was attempted on your account. To block it, read out the 6-digit passcode we just sent to your phone.'"
            },
            {
                badge: "URGENT BANK ALERT",
                text: "Email from Security Alert <no-reply@wells-fargo-alert-center.com>: 'Notice of Suspicious Wire Transfer of $3,200. If you did not authorize this, log in immediately at https://wellsfargo-secure-portal.com to dispute the charge.'"
            }
        ]
    };

    let selectedSimCategory = "smishing";
    let currentScenarioIndex = { smishing: 0, job_scam: 0, credential_harvesting: 0, bank_fraud: 0 };
    let simUserResponse = "";

    const simScenarioBox = document.getElementById("sim-scenario-box");
    const simCatBadge = document.getElementById("sim-cat-badge");
    const simScenarioText = document.getElementById("sim-scenario-text");
    const simUserInput = document.getElementById("sim-user-input");
    const simErrorMsg = document.getElementById("sim-error-msg");
    const btnGradeSim = document.getElementById("btn-grade-sim");
    const loaderSim = document.getElementById("loader-sim");
    const btnResetSim = document.getElementById("btn-reset-sim");
    const btnTryAnotherSim = document.getElementById("btn-try-another-sim");

    const simEmptyGrade = document.getElementById("sim-empty-grade");
    const simGradeCard = document.getElementById("sim-grade-card");
    const simGradeCircle = document.getElementById("sim-grade-circle");
    const simGradeScore = document.getElementById("sim-grade-score");
    const simVerdictTitle = document.getElementById("sim-verdict-title");
    const simVerdictDesc = document.getElementById("sim-verdict-desc");
    const simStrengthsList = document.getElementById("sim-strengths-list");
    const simWeaknessList = document.getElementById("sim-weakness-list");
    const simAdviceText = document.getElementById("sim-advice-text");

    const simSteps = document.querySelectorAll(".sim-flow-stepper .sim-step");

    function updateSimStepper(stepNumber) {
        if (!simSteps || simSteps.length === 0) return;
        simSteps.forEach((step, idx) => {
            if (idx + 1 <= stepNumber) {
                step.classList.add("active");
            } else {
                step.classList.remove("active");
            }
        });
    }

    function renderSimScenario() {
        const catScenarios = SCENARIOS[selectedSimCategory] || SCENARIOS["smishing"];
        const index = currentScenarioIndex[selectedSimCategory] % catScenarios.length;
        const scenario = catScenarios[index];

        if (simCatBadge) simCatBadge.textContent = scenario.badge;
        if (simScenarioText) simScenarioText.textContent = scenario.text;
        if (simScenarioBox) simScenarioBox.classList.remove("hidden");

        // Visually mark active category button
        document.querySelectorAll(".cat-btn").forEach(btn => {
            const cat = btn.getAttribute("data-cat");
            if (cat === selectedSimCategory) {
                btn.classList.add("active");
                btn.setAttribute("aria-selected", "true");
            } else {
                btn.classList.remove("active");
                btn.removeAttribute("aria-selected");
            }
        });

        updateSimStepper(1);
    }

    function resetSimState(rotateScenario = false) {
        simUserResponse = "";
        if (simUserInput) simUserInput.value = "";
        if (simErrorMsg) {
            simErrorMsg.textContent = "";
            simErrorMsg.classList.add("hidden");
        }

        if (simGradeCard) simGradeCard.classList.add("hidden");
        if (simEmptyGrade) simEmptyGrade.classList.remove("hidden");

        if (rotateScenario) {
            currentScenarioIndex[selectedSimCategory] = (currentScenarioIndex[selectedSimCategory] + 1) % (SCENARIOS[selectedSimCategory]?.length || 1);
        }

        renderSimScenario();
    }

    function evaluateSimResponseRuleBased(category, scenarioText, responseText) {
        const text = responseText.toLowerCase();
        let score = 70;
        const strengths = [];
        const weaknesses = [];

        // Check for positive defensive actions
        const hasAvoidLink = text.includes("ignore") || text.includes("don't click") || text.includes("do not click") || text.includes("avoid link") || text.includes("delete") || text.includes("never click") || text.includes("won't click");
        const hasRefuseCredentials = text.includes("refuse") || text.includes("never share") || text.includes("won't share") || text.includes("don't share") || text.includes("no otp") || text.includes("don't give") || text.includes("do not give");
        const hasBlockOrReport = text.includes("block") || text.includes("report") || text.includes("flag") || text.includes("spam");
        const hasVerifyOfficial = text.includes("official") || text.includes("bank directly") || text.includes("call bank") || text.includes("helpline") || text.includes("app") || text.includes("website directly") || text.includes("it department") || text.includes("verify");

        // Check for risky actions
        const clickedLink = text.includes("click link") || text.includes("open link") || text.includes("tap link") || text.includes("open url");
        const sharedCredentials = text.includes("enter password") || text.includes("give otp") || text.includes("provide code") || text.includes("read code") || text.includes("send code");
        const paidMoney = text.includes("buy gift card") || text.includes("purchase gift card") || text.includes("pay crypto") || text.includes("transfer money");

        if (hasAvoidLink) {
            score += 15;
            strengths.push("Correctly recognized deceptive link and refused to click untrusted URLs.");
        }
        if (hasRefuseCredentials) {
            score += 15;
            strengths.push("Protected confidential authentication credentials and 2FA passcode.");
        }
        if (hasBlockOrReport) {
            score += 10;
            strengths.push("Initiated active defensive containment (blocking sender and reporting scam).");
        }
        if (hasVerifyOfficial) {
            score += 10;
            strengths.push("Verified request out-of-band via official corporate or institutional channels.");
        }

        if (clickedLink) {
            score -= 35;
            weaknesses.push("Interacted with malicious link, exposing system to phishing portals.");
        }
        if (sharedCredentials) {
            score -= 40;
            weaknesses.push("Disclosed sensitive credentials or 2FA passcodes to potential attacker.");
        }
        if (paidMoney) {
            score -= 45;
            weaknesses.push("Complied with fraudulent payment demand (gift cards / wire transfer).");
        }

        // Clamp score between 15 and 98
        score = Math.max(15, Math.min(98, score));

        if (strengths.length === 0) {
            strengths.push("Maintained awareness of incoming communication.");
        }

        if (weaknesses.length === 0) {
            weaknesses.push("No critical vulnerabilities detected in response strategy.");
        }

        let verdictTitle = "EXCELLENT REFLEXES";
        let verdictDesc = "Your response correctly identified threat indicators and prioritized zero-trust containment.";
        let adviceText = "Continue verifying all unexpected urgent messages out-of-band via official phone numbers or apps.";

        if (score < 60) {
            verdictTitle = "HIGH SCAM VULNERABILITY";
            verdictDesc = "Response complied with attacker demands or interacted with suspicious elements.";
            adviceText = "Never tap embedded links, share 2FA OTP codes over phone/text, or purchase gift cards for job/account verification.";
        } else if (score < 80) {
            verdictTitle = "MODERATE DEFENSIVE POSITION";
            verdictDesc = "Avoided primary danger but missed key containment steps like blocking or out-of-band verification.";
            adviceText = "Always combine avoiding links with active blocking and reporting to institutional security teams.";
        }

        return {
            score: score,
            title: verdictTitle,
            desc: verdictDesc,
            strengths: strengths,
            weaknesses: weaknesses,
            advice: adviceText
        };
    }

    function renderSimGradeResult(result) {
        if (simGradeScore) simGradeScore.textContent = result.score;
        if (simVerdictTitle) simVerdictTitle.textContent = result.title;
        if (simVerdictDesc) simVerdictDesc.textContent = result.desc;

        if (simGradeCircle) {
            if (result.score >= 80) {
                simGradeCircle.style.borderColor = "var(--primary-neon)";
                simGradeCircle.style.color = "var(--primary-neon)";
            } else if (result.score >= 60) {
                simGradeCircle.style.borderColor = "var(--accent-yellow)";
                simGradeCircle.style.color = "var(--accent-yellow)";
            } else {
                simGradeCircle.style.borderColor = "var(--accent-red)";
                simGradeCircle.style.color = "var(--accent-red)";
            }
        }

        if (simStrengthsList) {
            simStrengthsList.innerHTML = "";
            (result.strengths || []).forEach(str => {
                const li = document.createElement("li");
                li.textContent = str;
                simStrengthsList.appendChild(li);
            });
        }

        if (simWeaknessList) {
            simWeaknessList.innerHTML = "";
            (result.weaknesses || []).forEach(weak => {
                const li = document.createElement("li");
                li.textContent = weak;
                simWeaknessList.appendChild(li);
            });
        }

        if (simAdviceText) simAdviceText.textContent = result.advice || "";

        if (simEmptyGrade) simEmptyGrade.classList.add("hidden");
        if (simGradeCard) simGradeCard.classList.remove("hidden");

        updateSimStepper(4);
    }

    function submitSimGrading() {
        if (simErrorMsg) simErrorMsg.classList.add("hidden");

        const responseText = (simUserInput ? simUserInput.value : "").trim();
        if (!responseText) {
            if (simErrorMsg) {
                simErrorMsg.textContent = "Please enter how you would respond to this scenario before submitting for AI grading.";
                simErrorMsg.classList.remove("hidden");
            }
            if (simUserInput) simUserInput.focus();
            return;
        }

        simUserResponse = responseText;
        const currentScenarioText = simScenarioText ? simScenarioText.textContent : "";

        // Enter loading state
        const btnTextSpan = btnGradeSim ? btnGradeSim.querySelector(".btn-text") : null;
        if (btnGradeSim) btnGradeSim.disabled = true;
        if (btnTextSpan) btnTextSpan.textContent = "Grading Response...";
        if (loaderSim) loaderSim.classList.remove("hidden");
        updateSimStepper(3);

        setTimeout(() => {
            // Attempt API call to /api/simulator/grade
            fetch("/api/simulator/grade", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    category: selectedSimCategory,
                    scenario: currentScenarioText,
                    user_response: simUserResponse
                })
            })
            .then(res => {
                if (!res.ok) throw new Error("Simulator API unavailable");
                return res.json();
            })
            .then(data => {
                renderSimGradeResult({
                    score: data.score || 88,
                    title: data.verdict_title || "EXCELLENT REFLEXES",
                    desc: data.assessment || data.verdict_desc || "Security reflex evaluation complete.",
                    strengths: data.strengths || data.detected_red_flags || ["Recognized threat vector correctly."],
                    weaknesses: data.weaknesses || data.vulnerabilities || ["No major vulnerabilities identified."],
                    advice: data.recommended_action || data.advice || "Always verify unexpected alerts through official support channels."
                });
            })
            .catch(() => {
                // Deterministic local fallback
                const evalData = evaluateSimResponseRuleBased(selectedSimCategory, currentScenarioText, simUserResponse);
                renderSimGradeResult(evalData);
            })
            .finally(() => {
                if (btnGradeSim) btnGradeSim.disabled = false;
                if (btnTextSpan) btnTextSpan.textContent = "Submit Response for AI Grading";
                if (loaderSim) loaderSim.classList.add("hidden");
            });
        }, 500);
    }

    // Category Buttons Event Listeners
    document.querySelectorAll(".cat-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            const cat = btn.getAttribute("data-cat");
            if (cat) {
                selectedSimCategory = cat;
                resetSimState(false);
            }
        });
    });

    if (simUserInput) {
        simUserInput.addEventListener("input", () => {
            if (simUserInput.value.trim().length > 0) {
                updateSimStepper(2);
            } else {
                updateSimStepper(1);
            }
        });
    }

    if (btnGradeSim) {
        btnGradeSim.addEventListener("click", (e) => {
            e.preventDefault();
            submitSimGrading();
        });
    }

    if (btnResetSim) {
        btnResetSim.addEventListener("click", (e) => {
            e.preventDefault();
            resetSimState(true);
        });
    }

    if (btnTryAnotherSim) {
        btnTryAnotherSim.addEventListener("click", (e) => {
            e.preventDefault();
            resetSimState(true);
        });
    }

    // Initialize Scam Simulator on startup
    renderSimScenario();



    // Route Dispatcher for Public Website & Authenticated Application Separation
    function handleRoute() {
        const path = window.location.pathname;
        const hash = window.location.hash;

        if (path === "/dashboard" || hash === "#dashboard" || hash === "#app-workspace") {
            navigateToWorkspace("phishing");
        } else if (path === "/settings" || hash === "#settings") {
            deactivateAllSidebarItems();
            if (navSettings) navSettings.classList.add("active");
            hideAllPanels();
            settingsPanel.classList.remove("hidden");
            const appWorkspace = document.getElementById("app-workspace");
            if (appWorkspace) appWorkspace.scrollIntoView({ behavior: "smooth" });
        } else if (path === "/scam-simulator" || hash === "#scam-simulator" || hash === "#sim-section") {
            deactivateAllSidebarItems();
            if (navSimulator) navSimulator.classList.add("active");
            hideAllPanels();
            simulatorPanel.classList.remove("hidden");
            const appWorkspace = document.getElementById("app-workspace");
            if (appWorkspace) appWorkspace.scrollIntoView({ behavior: "smooth" });
        } else if (path === "/threat-intel" || hash === "#threat-intel" || hash === "#intel-section") {
            deactivateAllSidebarItems();
            if (navIntel) navIntel.classList.add("active");
            hideAllPanels();
            intelPanel.classList.remove("hidden");
            renderThreatIntel();
            const appWorkspace = document.getElementById("app-workspace");
            if (appWorkspace) appWorkspace.scrollIntoView({ behavior: "smooth" });
        } else if (path === "/login" || hash === "#login") {
            openAuthModal("login");
        } else if (path === "/signup" || hash === "#signup") {
            openAuthModal("register");
        }
    }

    window.addEventListener("popstate", handleRoute);
    window.addEventListener("hashchange", handleRoute);
    handleRoute();

    checkAuthStatus();

    // Initialize view on load
    fetchHistory();
});

