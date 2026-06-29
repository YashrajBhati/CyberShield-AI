import json
import re
from urllib.parse import urlparse
from mcp.server.fastmcp import FastMCP

# Initialize FastMCP Server
mcp = FastMCP("CyberShield-Security-Tools")

@mcp.tool()
def url_reputation_checker(url: str) -> str:
    """
    Analyzes a URL to determine its security risk and reputation.
    Args:
        url: The full URL to inspect (e.g. 'http://secure-paypal-verify.xyz/login')
    Returns:
        JSON string containing the domain, risk score, suspicious patterns, and safety verdict.
    """
    if not url:
        return json.dumps({"error": "No URL provided", "risk_score": 0})

    # Clean URL and parse it
    url_to_parse = url if "://" in url else f"http://{url}"
    try:
        parsed = urlparse(url_to_parse)
        domain = parsed.netloc.lower()
        if not domain:
            domain = parsed.path.lower()
    except Exception:
        domain = url.lower()

    # Heuristics
    patterns_found = []
    risk_score = 10

    # 1. Suspicious TLDs
    suspicious_tlds = [".xyz", ".top", ".info", ".work", ".click", ".zip", ".gq", ".tk", ".cf", ".fit", ".icu", ".cam"]
    for tld in suspicious_tlds:
        if domain.endswith(tld):
            patterns_found.append(f"Suspicious top-level domain ({tld}) commonly used in scams.")
            risk_score += 35

    # 2. Typosquatting / Brand impersonation in domain
    brands = ["paypal", "google", "microsoft", "amazon", "netflix", "apple", "chase", "bankofamerica", "wellsfargo", "facebook", "instagram"]
    for brand in brands:
        # If domain contains the brand name but isn't the official domain
        if brand in domain and domain != f"{brand}.com" and not domain.endswith(f".{brand}.com"):
            patterns_found.append(f"Potential brand impersonation of '{brand}' in the domain name.")
            risk_score += 45

    # 3. Urgency / Alert words in domain
    alert_keywords = ["login", "secure", "verify", "update", "account", "signin", "support", "billing", "scam", "free", "gift"]
    for word in alert_keywords:
        if word in domain:
            patterns_found.append(f"Contains alert keyword '{word}' associated with credential harvesting.")
            risk_score += 15

    # 4. Too many subdomains (subdomain stacking)
    subdomain_count = domain.count(".")
    if subdomain_count > 3:
        patterns_found.append("Subdomain stacking detected (excessive subdomains are often used to hide the real domain).")
        risk_score += 20

    # 5. IP Address instead of domain
    ip_pattern = r"^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$"
    if re.match(ip_pattern, domain):
        patterns_found.append("Using direct numerical IP address instead of a registered domain name.")
        risk_score += 40

    # Cap risk score
    risk_score = min(risk_score, 100)

    # Output verdict
    if risk_score >= 70:
        verdict = "HIGH THREAT: Do not visit this URL. It is highly likely to be a phishing or scam site."
    elif risk_score >= 40:
        verdict = "SUSPICIOUS: Exercise caution. This URL exhibits multiple patterns commonly seen in malicious links."
    else:
        verdict = "LOW RISK: No major suspicious patterns detected in the domain structure."

    result = {
        "url": url,
        "domain": domain,
        "risk_score": risk_score,
        "patterns_found": patterns_found,
        "verdict": verdict
    }
    return json.dumps(result, indent=2)

@mcp.tool()
def threat_pattern_analyzer(message: str) -> str:
    """
    Analyzes message content (email, SMS, social media text) for social engineering and phishing patterns.
    Args:
        message: The message body to analyze.
    Returns:
        JSON string containing detected techniques, matching indicators, threat level, and a score.
    """
    if not message:
        return json.dumps({"error": "Empty message", "risk_score": 0})

    patterns_detected = []
    risk_score = 0

    # 1. Urgency / Threat of loss
    urgency_words = ["urgent", "act now", "immediate action required", "within 24 hours", "suspended", "frozen", "blocked", "final warning", "must verify"]
    matches_urgency = [word for word in urgency_words if word in message.lower()]
    if matches_urgency:
        patterns_detected.append({
            "technique": "Urgency & Coercion",
            "explanation": f"Creates a sense of fear or panic by threatening account suspension or loss. Detected: {', '.join(matches_urgency)}."
        })
        risk_score += 30

    # 2. Credential Harvesting / Action Link
    harvesting_phrases = ["verify your password", "click here to login", "update your details", "reset your security details", "verify account status"]
    matches_harvesting = [phrase for phrase in harvesting_phrases if phrase in message.lower()]
    if matches_harvesting or ("click" in message.lower() and "link" in message.lower() and "account" in message.lower()):
        patterns_detected.append({
            "technique": "Credential Harvesting",
            "explanation": "Instructs the user to click a link to input credentials or sensitive details."
        })
        risk_score += 35

    # 3. Financial Scams / Gift Cards
    financial_phrases = ["gift cards", "google play card", "itunes card", "transfer money", "wire transfer", "cashier check", "remote job payment", "bitcoin wallet"]
    matches_financial = [phrase for phrase in financial_phrases if phrase in message.lower()]
    if matches_financial:
        patterns_detected.append({
            "technique": "Financial Extortion / Scam",
            "explanation": f"Asks for untraceable financial transactions like gift cards, wire transfers, or crypto. Detected: {', '.join(matches_financial)}."
        })
        risk_score += 40

    # 4. Impersonation of Authority / Trusted Brands
    authority_keywords = ["paypal support", "it support", "system administrator", "hr department", "ceo", "irs agent", "security desk", "official notification"]
    matches_authority = [word for word in authority_keywords if word in message.lower()]
    if matches_authority:
        patterns_detected.append({
            "technique": "Authority Impersonation",
            "explanation": f"Impersonates a trusted brand, company administrator, or tax authority. Detected: {', '.join(matches_authority)}."
        })
        risk_score += 25

    # Cap risk score
    risk_score = min(risk_score, 100)

    # Evaluate threat level
    if risk_score >= 65:
        threat_level = "CRITICAL: Highly likely to be a phishing or social engineering message."
    elif risk_score >= 30:
        threat_level = "SUSPICIOUS: Shows indicators of manipulative writing and call-to-actions."
    else:
        threat_level = "SAFE: No standard social engineering threat patterns detected."

    result = {
        "risk_score": risk_score,
        "threat_level": threat_level,
        "techniques_identified": patterns_detected
    }
    return json.dumps(result, indent=2)

@mcp.tool()
def security_knowledge_search(threat_type: str) -> str:
    """
    Retrieves educational explanations and safety guides for common cybersecurity threats.
    Args:
        threat_type: The name of the threat type (e.g. 'internship scam', 'smishing', 'credential harvesting')
    Returns:
        Security explanation and actionable defense recommendations.
    """
    threat_db = {
        "internship scam": {
            "explanation": "Scammers target students by offering fake remote internships (e.g. 'data entry specialist'). They conduct interviews over text-only chat apps, send fake checks to buy 'workspace equipment', and then ask the student to wire back the leftover funds. When the bank flags the check as fraudulent, the student loses their own money.",
            "defense_tips": [
                "Verify internship offers through the university's official career center (like Handshake).",
                "Never deposit a check sent by a company and wire or send back funds immediately. Genuine employers do not operate this way.",
                "Be suspicious of employers who only communicate via text messages (e.g. Telegram, Signal, WhatsApp) and refuse voice/video calls."
            ]
        },
        "phishing": {
            "explanation": "Phishing is a method where attackers impersonate trustworthy entities (banks, Netflix, Google, university admin) via email to trick you into entering passwords or credit card details on a clone login website.",
            "defense_tips": [
                "Check the sender's actual email address, not just the display name.",
                "Hover over links to see the real destination URL before clicking.",
                "Enable Multi-Factor Authentication (MFA) on all your accounts."
            ]
        },
        "smishing": {
            "explanation": "Smishing is SMS Phishing. Scammers send text messages pretending to be delivery services (USPS, FedEx) claiming a package is blocked, or banks claiming your card is deactivated. They require clicking a link to resolve the issue.",
            "defense_tips": [
                "Do not reply to or click links in text messages from unknown numbers.",
                "If a message claims to be from USPS, go to the official USPS website directly and check your tracking number.",
                "Report smishing messages by forwarding them to 7726 (SPAM)."
            ]
        },
        "social engineering": {
            "explanation": "Social engineering is the psychological manipulation of people into performing actions or divulging confidential information. Attackers rely on human elements like urgency, trust, fear, and curiosity.",
            "defense_tips": [
                "Be skeptical when someone rushes you to make a decision.",
                "Independently verify identities by calling the official phone number of the institution claiming to contact you.",
                "Understand that a legitimate bank or government agency will never ask you for passwords or PINs."
            ]
        }
    }

    # Match query roughly
    matched = None
    query_clean = threat_type.lower().strip()
    for key, data in threat_db.items():
        if key in query_clean or query_clean in key:
            matched = (key, data)
            break

    if not matched:
        # Default fallback explanation
        return json.dumps({
            "threat_type": threat_type,
            "explanation": f"Information regarding '{threat_type}' is not specifically indexed in our database, but general security rules apply.",
            "defense_tips": [
                "Never share passwords, multi-factor codes, or financial credentials.",
                "Avoid clicking on external links from unsolicited emails or texts.",
                "Verify any request that involves urgency or money transfers through a separate known channel."
            ]
        }, indent=2)

    result = {
        "threat_type": matched[0].title(),
        "explanation": matched[1]["explanation"],
        "defense_tips": matched[1]["defense_tips"]
    }
    return json.dumps(result, indent=2)

if __name__ == "__main__":
    mcp.run(transport="stdio")
