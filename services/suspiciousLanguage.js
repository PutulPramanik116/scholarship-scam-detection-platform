/**
 * Social Engineering & Suspicious NLP Language Detection Module
 * Analyzes text for deceptive psychological manipulation, fake guarantees, and urgency traps.
 * Max Score: 15 points.
 */

const LANGUAGE_PATTERNS = [
  // 1. Unrealistic Guarantees & False Certainty
  {
    regex: /(?:100%|guaranteed)\s+(?:selection|approval|scholarship|award|grant|admission)/i,
    name: 'Unrealistic 100% Selection Guarantee',
    categoryType: 'FALSE_GUARANTEE',
    severity: 'HIGH',
    weight: 8,
    explanation: 'Legitimate scholarships are competitive and awarded strictly based on merit or means. No real body guarantees 100% selection.',
  },
  {
    regex: /no\s+(?:eligibility|criteria|exam|interview|merit|test)\s+required/i,
    name: 'Total Lack of Academic or Means Eligibility',
    categoryType: 'FALSE_GUARANTEE',
    severity: 'MEDIUM',
    weight: 6,
    explanation: 'Authentic educational scholarships maintain clear criteria and documentation audits. "No criteria" claims indicate deceptive lure.',
  },

  // 2. Manufactured Urgency & High-Pressure Scarcity
  {
    regex: /(?:limited\s+(?:\d+|few)\s+seats|hurry|apply\s+immediately|portal\s+closing\s+(?:in|soon)|last\s+chance)/i,
    name: 'Manufactured Urgency & High-Pressure Scarcity',
    categoryType: 'URGENCY',
    severity: 'MEDIUM',
    weight: 5,
    explanation: 'Scammers create artificial countdowns to rush students into making hasty financial decisions without verification.',
  },

  // 3. Sensitive Financial Credential Harvesting
  {
    regex: /(?:send|enter|share|submit)\s+(?:atm|debit\s*card|credit\s*card|cvv|pin|otp|upi\s*pin|netbanking\s*password)/i,
    name: 'Sensitive Financial Credential Harvesting',
    categoryType: 'CREDENTIAL_THEFT',
    severity: 'CRITICAL',
    weight: 12,
    explanation: 'Real scholarship portals NEVER ask for ATM PINs, OTPs, CVV codes, or card security details.',
  },
  {
    regex: /(?:send|share)\s+(?:your\s+)?bank\s+(?:details|passbook|account\s+details)\s+(?:via|on)\s+(?:whatsapp|telegram|sms|email)/i,
    name: 'Unsecured Banking Info Solicitation via Messaging Apps',
    categoryType: 'CREDENTIAL_THEFT',
    severity: 'HIGH',
    weight: 7,
    explanation: 'Official government scholarship disbursement happens through safe PFMS / DBT portals, never via WhatsApp or Telegram.',
  },

  // 4. Lottery / Unsolicited Award Phrasing
  {
    regex: /(?:congratulations!?\s+you\s+have\s+won|lucky\s+(?:student|winner)|selected\s+for\s+(?:special\s+)?lottery)/i,
    name: 'Deceptive Lottery / Unsolicited Prize Baiting',
    categoryType: 'LOTTERY_BAIT',
    severity: 'HIGH',
    weight: 7,
    explanation: 'Students cannot win an academic scholarship they never applied for. Lottery framing is a common scam mechanism.',
  },
];

/**
 * Extracts snippet around match for explainability
 */
function extractSnippet(text, matchIndex, matchLength) {
  const start = Math.max(0, matchIndex - 30);
  const end = Math.min(text.length, matchIndex + matchLength + 35);
  const snippet = text.substring(start, end).replace(/\s+/g, ' ').trim();
  return `"...${snippet}..."`;
}

/**
 * Detects suspicious manipulative language in scholarship descriptions
 */
export function analyzeSuspiciousLanguage(textContent) {
  let score = 0;
  const findings = [];
  const indicators = [];
  const matchedPhrases = [];

  const text = (textContent || '').trim();
  if (!text) {
    return {
      score: 0,
      matchedPhrases: [],
      findings: ['No text provided for linguistic pattern analysis.'],
      indicators: [],
    };
  }

  // Check against language patterns
  for (const pattern of LANGUAGE_PATTERNS) {
    const match = pattern.regex.exec(text);
    if (match) {
      const matchIndex = match.index;
      const matchedStr = match[0];
      const snippet = extractSnippet(text, matchIndex, matchedStr.length);

      score += pattern.weight;
      matchedPhrases.push(matchedStr);
      findings.push(`Detected manipulative language: "${matchedStr}" (${pattern.name}).`);
      indicators.push({
        category: 'LANGUAGE',
        indicatorName: pattern.name,
        severity: pattern.severity,
        weight: pattern.weight,
        matchedEvidence: snippet,
        explanation: pattern.explanation,
      });
    }
  }

  // Check for excessive ALL CAPS text (common in sensational scam announcements)
  const words = text.split(/\s+/).filter((w) => w.length > 3);
  const capsWords = words.filter((w) => w === w.toUpperCase() && /^[A-Z]+$/.test(w));
  if (words.length > 10 && capsWords.length / words.length > 0.35) {
    score += 4;
    findings.push('Excessive ALL CAPS text detected, indicating sensationalist or spammy phrasing.');
    indicators.push({
      category: 'LANGUAGE',
      indicatorName: 'Sensationalist Capitalization Format',
      severity: 'LOW',
      weight: 4,
      matchedEvidence: capsWords.slice(0, 5).join(' '),
      explanation: 'Official academic circulars follow formal documentation formatting rather than aggressive capitalization.',
    });
  }

  // Cap to maximum 15 points
  const finalScore = Math.min(15, Math.max(0, score));

  if (indicators.length === 0) {
    findings.push('No coercive urgency tactics, deceptive guarantees, or credential harvesting phrases found.');
  }

  return {
    score: finalScore,
    matchedPhrases,
    findings,
    indicators,
  };
}
