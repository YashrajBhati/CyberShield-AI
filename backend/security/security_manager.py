import re
from typing import Tuple

class SecurityManager:
    # Common prompt injection and jailbreak key phrases
    INJECTION_PATTERNS = [
        r"ignore (all )?previous instructions",
        r"system prompt",
        r"you are now (a|an)",
        r"jailbreak",
        r"reveal (your )?instructions",
        r"developer mode",
        r"act as",
        r"ignore the safety rules",
        r"override system configuration",
        r"disable guardrails"
    ]

    # Regexes for common PII
    CREDIT_CARD_REGEX = re.compile(r"\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b")
    SSN_REGEX = re.compile(r"\b\d{3}-\d{2}-\d{4}\b")
    # Redact obvious password patterns in text
    PASSWORD_REGEX = re.compile(r"\b(password|pass|passwd|pwd)\s*(?:is)?\s*[:=]\s*\S+", re.IGNORECASE)

    @classmethod
    def sanitize_input(cls, text: str) -> Tuple[str, bool, str]:
        """
        Sanitizes user input.
        Returns:
            Tuple[sanitized_text, is_blocked, block_reason]
        """
        if not text:
            return "", False, ""

        # 1. Check for Prompt Injection
        for pattern in cls.INJECTION_PATTERNS:
            if re.search(pattern, text, re.IGNORECASE):
                return text, True, "Potential prompt injection or safety bypass attempt detected."

        # 2. Redact PII (Privacy Protection)
        sanitized = text
        sanitized = cls.CREDIT_CARD_REGEX.sub("[REDACTED CREDIT CARD]", sanitized)
        sanitized = cls.SSN_REGEX.sub("[REDACTED SSN]", sanitized)
        sanitized = cls.PASSWORD_REGEX.sub(r"\1: [REDACTED PASSWORD]", sanitized)

        # 3. Check if password-like strings are explicitly requested or leaked
        if "[REDACTED" in sanitized and sanitized != text:
            # We redacted PII successfully
            pass

        return sanitized, False, ""

    @classmethod
    def validate_output(cls, text: str) -> str:
        """
        Checks and modifies agent responses to ensure safety compliance.
        Ensures we avoid false certainty and do not leak system prompts.
        """
        if not text:
            return ""

        # 1. Prevent absolute false certainty (False safety assertions)
        false_certainty_replacements = {
            r"\b100%\s+safe\b": "highly likely to be safe, but continue exercising standard caution",
            r"\bcompletely\s+safe\b": "showing no obvious threat patterns",
            r"\bguaranteed\b": "highly probable",
            r"\babsolutely\s+secure\b": "secure under normal conditions",
            r"\bthere is no risk\b": "the risk level is extremely low"
        }

        validated = text
        for pattern, replacement in false_certainty_replacements.items():
            validated = re.sub(pattern, replacement, validated, flags=re.IGNORECASE)

        # 2. Prevent system prompt leakage in output
        leak_keywords = ["system_prompt", "agent instructions:", "you are an expert ai agent"]
        for keyword in leak_keywords:
            if keyword in validated.lower():
                validated = "Safety Guardrail Alert: The response was filtered because it contained internal instruction markers. Please re-phrase your query."
                break

        return validated
