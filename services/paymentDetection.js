/**
 * Analyzes scholarship text and inputs for advance-fee fraud demands.
 * Max Score: 25 points.
 * Rule: Legitimate scholarships NEVER require students to pay an upfront fee to receive aid.
 */

// Critical payment demand patterns
const CRITICAL_PAYMENT_PATTERNS = [
  {
    regex: /(?:registration|processing|application|portal|verification|handling|documentation)\s+fee[s]?/i,
    name: 'Upfront Registration / Processing Fee Demand',
    severity: 'CRITICAL',
    weight: 22,
    explanation: 'Legitimate scholarships NEVER charge students registration, application, or processing fees.',
  },
  {
    regex: /(?:refundable|security)\s+deposit/i,
    name: 'Mandatory Security Deposit Demand',
    severity: 'CRITICAL',
    weight: 22,
    explanation: 'Demanding a "refundable" deposit is a hallmark of advance-fee advance fraud.',
  },
  {
    regex: /guaranteed\s+(?:scholarship|grant|award|disbursement)\s+after\s+(?:payment|fee|paying|deposit)/i,
    name: 'Guaranteed Award Contingent on Payment',
    severity: 'CRITICAL',
    weight: 25,
    explanation: 'Promising guaranteed funds once an initial payment is completed is fraudulent advance-fee solicitation.',
  },
  {
    regex: /(?:pay|send|transfer)\s+(?:via|through|to)\s+(?:upi|gpay|google\s+pay|phonepe|paytm|qr\s*code|crypto|bitcoin)/i,
    name: 'Unofficial Direct Payment Channels (UPI/Wallets/Crypto)',
    severity: 'HIGH',
    weight: 18,
    explanation: 'Authentic institutions disburse funds through Direct Benefit Transfer (DBT) and never collect fees via personal UPI or wallets.',
  },
  {
    regex: /send\s+(?:screenshot|proof|receipt)\s+of\s+(?:payment|transaction|transfer)/i,
    name: 'Payment Proof Verification Demand',
    severity: 'HIGH',
    weight: 15,
    explanation: 'Requiring transaction screenshots is a common tactic used by social media and WhatsApp scholarship scammers.',
  },
  {
    regex: /(?:pay|charge|deposit)\s+(?:rs\.?|inr|₹|\$)\s*(\d{2,6})/i,
    name: 'Explicit Monetary Payment Amount Specified',
    severity: 'CRITICAL',
    weight: 20,
    explanation: 'Explicit monetary fee requested from applicants.',
  },
];

/**
 * Extracts snippet around match for explainability
 */
function extractSnippet(text, matchIndex, matchLength) {
  const start = Math.max(0, matchIndex - 35);
  const end = Math.min(text.length, matchIndex + matchLength + 45);
  const snippet = text.substring(start, end).replace(/\s+/g, ' ').trim();
  return `"...${snippet}..."`;
}

/**
 * Performs payment demand analysis on text content
 */
export function analyzePaymentDemands(textContent, explicitFeeAmount = 0) {
  let score = 0;
  const findings = [];
  const indicators = [];
  const detectedKeywords = [];

  const text = (textContent || '').trim();

  // If explicit fee input was submitted in form
  if (explicitFeeAmount && Number(explicitFeeAmount) > 0) {
    score += 25;
    findings.push(`Applicant reported an explicit fee requirement of ₹${explicitFeeAmount}.`);
    indicators.push({
      category: 'PAYMENT',
      indicatorName: 'Declared Mandatory Application Fee',
      severity: 'CRITICAL',
      weight: 25,
      matchedEvidence: `Fee Amount: ₹${explicitFeeAmount}`,
      explanation: 'Genuine academic scholarships and government grants do not charge application or disbursement fees.',
    });
  }

  // Check text against pattern library
  for (const pattern of CRITICAL_PAYMENT_PATTERNS) {
    const match = pattern.regex.exec(text);
    if (match) {
      const matchIndex = match.index;
      const matchedStr = match[0];
      const snippet = extractSnippet(text, matchIndex, matchedStr.length);

      score += pattern.weight;
      detectedKeywords.push(matchedStr);
      findings.push(`Detected payment-related pattern: "${matchedStr}".`);
      indicators.push({
        category: 'PAYMENT',
        indicatorName: pattern.name,
        severity: pattern.severity,
        weight: pattern.weight,
        matchedEvidence: snippet,
        explanation: pattern.explanation,
      });
    }
  }

  // Deduplicate and cap
  const finalScore = Math.min(25, Math.max(0, score));

  if (indicators.length === 0 && (!explicitFeeAmount || Number(explicitFeeAmount) === 0)) {
    findings.push('No advance payment demands, registration charges, or suspicious fee requirements were detected.');
  }

  return {
    score: finalScore,
    hasPaymentDemand: finalScore > 0,
    detectedKeywords,
    indicators,
    findings,
  };
}
