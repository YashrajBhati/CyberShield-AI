document.addEventListener("DOMContentLoaded", () => {
    // DOM Elements - Navigation & Tabs
    const tabPhishing = document.getElementById("tab-phishing");
    const tabUrl = document.getElementById("tab-url");
    const tabAwareness = document.getElementById("tab-awareness");
    const phishingContent = document.getElementById("phishing-content");
    const urlContent = document.getElementById("url-content");
    const awarenessContent = document.getElementById("awareness-content");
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
    const analysisResults = document.getElementById("analysis-results");
    const awarenessResults = document.getElementById("awareness-results");

    // Specific Output Fields
    const resultBadge = document.getElementById("result-badge");
    const resultTitle = document.getElementById("result-title");
    const riskScoreVal = document.getElementById("risk-score-val");
    const gaugeFill = document.getElementById("gauge-fill");
    const memoryAlert = document.getElementById("memory-alert");
    const memoryAlertText = document.getElementById("memory-alert-text");
    const resultTechnique = document.getElementById("result-technique");
    const resultEvidence = document.getElementById("result-evidence");
    const resultRecommendations = document.getElementById("result-recommendations");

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
        [tabPhishing, tabUrl, tabAwareness].forEach(btn => btn.classList.remove("active"));
        [phishingContent, urlContent, awarenessContent].forEach(content => content.classList.add("hidden"));
        activeTab.classList.add("active");
        activeContent.classList.remove("hidden");
    }

    tabPhishing.addEventListener("click", () => activateTab(tabPhishing, phishingContent));
    tabUrl.addEventListener("click", () => activateTab(tabUrl, urlContent));
    tabAwareness.addEventListener("click", () => activateTab(tabAwareness, awarenessContent));

    // Panel Containers
    const dashboardGrid = document.getElementById("dashboard-grid");
    const simulatorPanel = document.getElementById("simulator-panel");
    const intelPanel = document.getElementById("intel-panel");
    const visContainer = document.getElementById("agent-vis-container");

    const navSimulator = document.getElementById("nav-simulator");
    const navIntel = document.getElementById("nav-intel");

    function deactivateAllSidebarItems() {
        [navDashboard, navQuiz, navSimulator, navIntel].forEach(item => item.classList.remove("active"));
    }

    function hideAllPanels() {
        [dashboardGrid, simulatorPanel, intelPanel].forEach(panel => panel.classList.add("hidden"));
        visContainer.classList.add("hidden");
    }

    // Sidebar Navigation Click Handlers
    navDashboard.addEventListener("click", () => {
        deactivateAllSidebarItems();
        navDashboard.classList.add("active");
        hideAllPanels();
        dashboardGrid.classList.remove("hidden");
        if (document.getElementById("vis-log-list").children.length > 0) {
            visContainer.classList.remove("hidden");
        }
        activateTab(tabPhishing, phishingContent);
    });

    navQuiz.addEventListener("click", () => {
        deactivateAllSidebarItems();
        navQuiz.classList.add("active");
        hideAllPanels();
        dashboardGrid.classList.remove("hidden");
        activateTab(tabAwareness, awarenessContent);
        if (awarenessInput.value.trim() === "") {
            awarenessInput.value = "internship scam";
            submitScan("internship scam");
        }
    });

    navSimulator.addEventListener("click", () => {
        deactivateAllSidebarItems();
        navSimulator.classList.add("active");
        hideAllPanels();
        simulatorPanel.classList.remove("hidden");
        document.getElementById("sim-user-input").value = "";
        document.getElementById("sim-scenario-box").classList.add("hidden");
        document.getElementById("sim-grade-card").classList.add("hidden");
        document.getElementById("sim-empty-grade").classList.remove("hidden");
    });

    navIntel.addEventListener("click", () => {
        deactivateAllSidebarItems();
        navIntel.classList.add("active");
        hideAllPanels();
        intelPanel.classList.remove("hidden");
        renderThreatIntel();
    });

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
        riskScoreVal.textContent = score;
        // Total circumference of arc is 126
        const offset = 126 - (126 * score) / 100;
        gaugeFill.style.strokeDashoffset = offset;
    }

    // 4. Render Threat Report
    function renderThreatReport(intent, details, memoryContext) {
        emptyState.classList.add("hidden");
        awarenessResults.classList.add("hidden");
        analysisResults.classList.remove("hidden");

        // Set Title
        resultTitle.textContent = details.threat_type || (intent === "url" ? "URL Safety Check" : "Message Analysis");
        
        // Gauge & Risk Score
        const score = details.risk_score;
        setRiskGauge(score);

        // Badge styling
        resultBadge.className = "threat-badge";
        if (score >= 70) {
            resultBadge.textContent = "High Risk";
            resultBadge.classList.add("badge-critical");
        } else if (score >= 35) {
            resultBadge.textContent = "Suspicious";
            resultBadge.classList.add("badge-warning");
        } else {
            resultBadge.textContent = "Safe / Low Risk";
            resultBadge.classList.add("badge-safe");
        }

        // Context Memory Reminder
        if (memoryContext) {
            memoryAlertText.textContent = memoryContext;
            memoryAlert.classList.remove("hidden");
        } else {
            memoryAlert.classList.add("hidden");
        }

        // Technique & Evidence
        resultTechnique.textContent = details.attack_technique || details.verdict || "No clear attack vector identified.";
        
        resultEvidence.innerHTML = "";
        const evidenceItems = details.evidence || details.patterns_found || ["No suspicious indicators detected."];
        evidenceItems.forEach(ev => {
            const li = document.createElement("li");
            li.textContent = ev;
            resultEvidence.appendChild(li);
        });

        // Recommendations
        resultRecommendations.textContent = details.safety_recommendation || details.safe_alternative || "Maintain standard threat awareness practices.";
    }

    // 5. Render Educational Results
    function renderEducation(data) {
        emptyState.classList.add("hidden");
        analysisResults.classList.add("hidden");
        awarenessResults.classList.remove("hidden");

        learnTopic.textContent = data.threat_type || "Cybersecurity Core Concepts";
        learnPsychology.textContent = data.attacker_psychology;
        learnExplanation.textContent = data.explanation;

        // Tips List
        learnTips.innerHTML = "";
        data.preventive_tips.forEach(tip => {
            const li = document.createElement("li");
            li.textContent = tip;
            learnTips.appendChild(li);
        });

        // Render Quiz Card
        quizQuestion.textContent = data.quiz_question;
        quizFeedback.classList.add("hidden");
        quizOptions.innerHTML = "";

        data.quiz_options.forEach(opt => {
            const btn = document.createElement("button");
            btn.className = "quiz-opt-btn";
            btn.textContent = opt;
            btn.addEventListener("click", () => {
                // Disable all option buttons
                document.querySelectorAll(".quiz-opt-btn").forEach(b => b.disabled = true);
                
                if (opt === data.quiz_answer) {
                    btn.classList.add("correct");
                    quizFeedback.textContent = "✅ Correct! Fantastic understanding of this defense strategy.";
                    quizFeedback.className = "quiz-feedback score-low";
                    // Save progress
                    saveLearningProgress(data.threat_type, true, 100);
                } else {
                    btn.classList.add("wrong");
                    quizFeedback.textContent = `❌ Incorrect. The correct answer is: "${data.quiz_answer}".`;
                    quizFeedback.className = "quiz-feedback score-high";
                    saveLearningProgress(data.threat_type, false, 0);
                    
                    // Highlight correct option
                    document.querySelectorAll(".quiz-opt-btn").forEach(b => {
                        if (b.textContent === data.quiz_answer) b.classList.add("correct");
                    });
                }
                quizFeedback.classList.remove("hidden");
            });
            quizOptions.appendChild(btn);
        });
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
    function submitScan(text) {
        // Show loading state
        const originalBtnText = getActiveButton().textContent;
        getActiveButton().disabled = true;
        getActiveButton().textContent = "Running Agent Analysis...";

        fetch("/api/scan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text })
        })
        .then(res => res.json())
        .then(data => {
            getActiveButton().disabled = false;
            getActiveButton().textContent = originalBtnText;

            // Handle HITL Simulation
            if (data.hitl_required) {
                currentPendingInput = text;
                hitlPromptText.textContent = data.hitl_prompt;
                hitlModal.classList.remove("hidden");
                return;
            }

            // Save trace visualization
            updateAgentTraceVis(data.agent_trace);

            // Save details for download report
            if (data.intent === "url" && data.url_reputation) {
                lastScanReport = {
                    query: text,
                    threat_type: "Suspicious URL",
                    risk_score: data.url_reputation.risk_score,
                    evidence: data.url_reputation.patterns_found,
                    recommendation: data.url_reputation.safe_alternative,
                    agent_trace: data.agent_trace || []
                };
                renderThreatReport("url", data.url_reputation, data.memory_context_found);
            } else if (data.intent === "phishing" && data.phishing_analysis) {
                lastScanReport = {
                    query: text,
                    threat_type: data.phishing_analysis.threat_type,
                    risk_score: data.phishing_analysis.risk_score,
                    evidence: data.phishing_analysis.evidence,
                    recommendation: data.phishing_analysis.safety_recommendation,
                    agent_trace: data.agent_trace || []
                };
                renderThreatReport("phishing", data.phishing_analysis, data.memory_context_found);
            } else if (data.intent === "awareness" && data.awareness_education) {
                lastScanReport = {
                    query: text,
                    threat_type: "Cyber Awareness Lookup",
                    risk_score: 0,
                    evidence: [data.awareness_education.attacker_psychology],
                    recommendation: data.awareness_education.explanation,
                    agent_trace: data.agent_trace || []
                };
                renderEducation(data.awareness_education);
            } else if (data.intent === "blocked") {
                lastScanReport = {
                    query: text,
                    threat_type: "Blocked Request",
                    risk_score: 100,
                    evidence: ["Input guardrail safety violation"],
                    recommendation: "Avoid submitting bypass codes or credential files.",
                    agent_trace: data.agent_trace || []
                };
                renderBlockAlert();
            }
            fetchHistory();
        })
        .catch(err => {
            getActiveButton().disabled = false;
            getActiveButton().textContent = originalBtnText;
            console.error("Scan error:", err);
            alert("Threat scanning failed. Verify the server is running.");
        });
    }

    function renderBlockAlert() {
        emptyState.classList.add("hidden");
        awarenessResults.classList.add("hidden");
        analysisResults.classList.remove("hidden");

        resultTitle.textContent = "Security Intercept";
        setRiskGauge(100);

        resultBadge.className = "threat-badge badge-critical";
        resultBadge.textContent = "BLOCKED";

        resultTechnique.textContent = "Input Guardrail Violation";
        resultEvidence.innerHTML = "<li>Potential prompt injection, jailbreak attempt, or policy violation detected in input.</li>";
        resultRecommendations.textContent = "Input blocked by local policy. Avoid trying to extract system parameters, instructions, or using adversarial phrases.";
        memoryAlert.classList.add("hidden");
    }

    function getActiveButton() {
        if (!urlContent.classList.contains("hidden")) return btnScanUrl;
        if (!awarenessContent.classList.contains("hidden")) return btnScanAwareness;
        return btnScanPhishing;
    }

    // Button event binds
    btnScanPhishing.addEventListener("click", () => {
        if (phishingInput.value.trim() === "") return;
        submitScan(phishingInput.value);
    });

    btnScanUrl.addEventListener("click", () => {
        if (urlInput.value.trim() === "") return;
        submitScan(urlInput.value);
    });

    btnScanAwareness.addEventListener("click", () => {
        if (awarenessInput.value.trim() === "") return;
        submitScan(awarenessInput.value);
    });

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
                document.getElementById("intel-total-scans").textContent = totalCount;
                
                let highRisk = 0;
                let medRisk = 0;
                let safeCount = 0;
                
                const typeCounts = {};
                const scores = [];
                
                data.forEach(item => {
                    const score = item.risk_score;
                    scores.push(score);
                    
                    if (score >= 70) highRisk++;
                    else if (score >= 35) medRisk++;
                    else safeCount++;
                    
                    const type = item.threat_type || "General Lookup";
                    typeCounts[type] = (typeCounts[type] || 0) + 1;
                });
                
                document.getElementById("intel-high-scans").textContent = highRisk;
                document.getElementById("intel-med-scans").textContent = medRisk;
                document.getElementById("intel-safe-scans").textContent = safeCount;
                
                const catContainer = document.getElementById("intel-chart-categories");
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
                
                const trendContainer = document.getElementById("intel-chart-trend");
                trendContainer.innerHTML = "";
                
                const last10 = scores.slice(-10);
                if (last10.length === 0) {
                    trendContainer.innerHTML = "<p class='empty-history'>No trend data recorded yet.</p>";
                } else {
                    last10.forEach(score => {
                        const bar = document.createElement("div");
                        bar.className = "trend-bar";
                        bar.style.height = `${score}%`;
                        bar.setAttribute("data-val", score);
                        trendContainer.appendChild(bar);
                    });
                }
            })
            .catch(err => console.error("Error loading intelligence dashboard:", err));
    }

    // 10. Scam Training Simulator Bindings
    const btnGenerateScenario = document.getElementById("btn-generate-scenario");
    const btnSubmitSimulation = document.getElementById("btn-submit-simulation");
    const simCategorySelect = document.getElementById("sim-category-select");
    const simScenarioBox = document.getElementById("sim-scenario-box");
    const simScenarioCat = document.getElementById("sim-scenario-cat");
    const simScenarioText = document.getElementById("sim-scenario-text");
    const simRoleplayPrompt = document.getElementById("sim-roleplay-prompt");
    const simUserInput = document.getElementById("sim-user-input");
    const simEmptyGrade = document.getElementById("sim-empty-grade");
    const simGradeCard = document.getElementById("sim-grade-card");
    const simScoreVal = document.getElementById("sim-score-val");
    const simVerdictVal = document.getElementById("sim-verdict-val");
    
    let currentScenarioId = "";

    btnGenerateScenario.addEventListener("click", () => {
        const cat = simCategorySelect.value;
        btnGenerateScenario.disabled = true;
        btnGenerateScenario.textContent = "Generating scenario...";
        
        fetch(`/api/simulator/scenario?category=${cat}`)
            .then(res => res.json())
            .then(data => {
                btnGenerateScenario.disabled = false;
                btnGenerateScenario.textContent = "Generate Scenario";
                
                currentScenarioId = data.id;
                simScenarioCat.textContent = data.category;
                simScenarioText.textContent = data.scenario_text;
                simRoleplayPrompt.textContent = data.roleplay_prompt;
                
                simUserInput.value = "";
                simScenarioBox.classList.remove("hidden");
                simGradeCard.classList.add("hidden");
                simEmptyGrade.classList.remove("hidden");
            })
            .catch(err => {
                btnGenerateScenario.disabled = false;
                btnGenerateScenario.textContent = "Generate Scenario";
                console.error("Error generating scenario:", err);
                alert("Failed to contact generator. Please try again.");
            });
    });

    btnSubmitSimulation.addEventListener("click", () => {
        const responseText = simUserInput.value.trim();
        if (responseText === "") {
            alert("Please type your response action first.");
            return;
        }
        
        btnSubmitSimulation.disabled = true;
        btnSubmitSimulation.textContent = "Grading Decision...";
        
        fetch("/api/simulator/grade", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                scenario_id: currentScenarioId,
                scenario_text: simScenarioText.textContent,
                user_response: responseText
            })
        })
        .then(res => res.json())
        .then(data => {
            btnSubmitSimulation.disabled = false;
            btnSubmitSimulation.textContent = "Submit Response for Grading";
            
            simScoreVal.textContent = data.score;
            simVerdictVal.textContent = data.verdict;
            
            // Set radial conic background
            document.querySelector(".grade-score-gauge").style.background = `conic-gradient(var(--primary-neon) ${data.score}%, #111b33 0%)`;
            
            renderListHelper("sim-strengths-list", data.strengths);
            renderListHelper("sim-weaknesses-list", data.weaknesses);
            renderListHelper("sim-recommendations-list", data.recommendations);
            
            simEmptyGrade.classList.add("hidden");
            simGradeCard.classList.remove("hidden");
        })
        .catch(err => {
            btnSubmitSimulation.disabled = false;
            btnSubmitSimulation.textContent = "Submit Response for Grading";
            console.error("Error grading simulator response:", err);
            alert("Failed to contact grader. Please try again.");
        });
    });

    function renderListHelper(elementId, items) {
        const container = document.getElementById(elementId);
        container.innerHTML = "";
        if (!items || items.length === 0) {
            const li = document.createElement("li");
            li.textContent = "None identified";
            container.appendChild(li);
        } else {
            items.forEach(item => {
                const li = document.createElement("li");
                li.textContent = item;
                container.appendChild(li);
            });
        }
    }

    // 11. Security Audit Report Downloader Bindings
    const btnDownloadReport = document.getElementById("btn-download-report");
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

    // Initialize view on load
    fetchHistory();
});
