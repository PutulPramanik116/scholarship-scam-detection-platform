/**
 * Explainable Multi-Factor Risk Scoring Engine
 * Combines 5 detection dimensions into a unified, explainable 0 - 100 risk assessment.
 *
 * Weight Distribution:
 * - Domain Analysis: Max 25 pts
 * - Payment Demands: Max 25 pts
 * - Organization Verification: Max 20 pts
 * - Copied Content / Similarity: Max 15 pts
 * - Suspicious Language / NLP: Max 15 pts
 * Total: 100 pts
 */

export const RISK_DISCLAIMER =
  'This automated assessment identifies suspicious indicators and does not constitute an official legal or institutional verification. A low-risk result does not guarantee that a scholarship is legitimate.';

/**
 * Calculates overall risk score, risk level, confidence, and actionable recommendations.
 */
export function calculateRiskScore({
  domainResult,
  paymentResult,
  orgResult,
  similarityResult,
  languageResult,
  rawText = '',
  hasUrl = false,
  hasOrgName = false,
}) {
  const domainScore = Math.min(25, Math.max(0, domainResult?.score || 0));
  const paymentScore = Math.min(25, Math.max(0, paymentResult?.score || 0));
  const orgScore = Math.min(20, Math.max(0, orgResult?.score || 0));
  const similarityScore = Math.min(15, Math.max(0, similarityResult?.score || 0));
  const languageScore = Math.min(15, Math.max(0, languageResult?.score || 0));

  // Overall Score sum (capped at 100)
  const totalScore = Math.min(100, domainScore + paymentScore + orgScore + similarityScore + languageScore);

  // Risk Classification
  let riskLevel = 'LOW';
  if (totalScore >= 60) {
    riskLevel = 'HIGH';
  } else if (totalScore >= 30) {
    riskLevel = 'MEDIUM';
  } else {
    riskLevel = 'LOW';
  }

  // Assess Available Evidence Quality for Confidence Score
  const textLength = (rawText || '').trim().length;
  let confidencePoints = 40; // baseline

  if (hasUrl) confidencePoints += 25;
  if (textLength >= 150) confidencePoints += 20;
  else if (textLength >= 60) confidencePoints += 10;
  if (hasOrgName) confidencePoints += 15;

  const confidenceScore = Math.min(100, Math.max(20, confidencePoints));
  const isInsufficientData = textLength < 50 && !hasUrl;

  // Aggregate all atomic indicators
  const allIndicators = [
    ...(domainResult?.indicators || []),
    ...(paymentResult?.indicators || []),
    ...(orgResult?.indicators || []),
    ...(similarityResult?.indicators || []),
    ...(languageResult?.indicators || []),
  ];

  // Synthesize Clear Reasons & Explanation
  const reasonLines = [];
  if (paymentScore >= 18) {
    reasonLines.push('Critical payment demands or upfront fee conditions detected.');
  }
  if (domainScore >= 15) {
    reasonLines.push('High-risk domain traits: unencrypted host, direct IP, or government portal impersonation.');
  }
  if (orgScore >= 15) {
    reasonLines.push('Organization identity mismatch or unverified entity claiming official authority.');
  }
  if (languageScore >= 10) {
    reasonLines.push('Aggressive social engineering language (unrealistic guarantees, manufactured urgency).');
  }
  if (similarityScore >= 10) {
    reasonLines.push('Significant similarity to known scam templates or scraped third-party notices.');
  }

  let explanation = '';
  if (riskLevel === 'HIGH') {
    explanation = `High Risk Opportunity (Score: ${totalScore}/100): ${reasonLines.join(' ')} Students are strongly advised to exercise extreme caution and avoid submitting payments or sensitive credentials.`;
  } else if (riskLevel === 'MEDIUM') {
    explanation = `Medium Risk Opportunity (Score: ${totalScore}/100): Identified certain ambiguous signals (${reasonLines.length > 0 ? reasonLines.join(' ') : 'Unverified organization or non-standard application channel'}). Independent verification is recommended before applying.`;
  } else {
    explanation = `Low Risk Opportunity (Score: ${totalScore}/100): Analyzed indicators align with standard academic grant practices with no upfront fees, valid security protocols, and verifiable organizational identity.`;
  }

  if (isInsufficientData) {
    explanation = 'Insufficient Data: The provided scholarship information is too brief for a reliable risk analysis. Submit the official website URL or full notice for complete evaluation.';
  }

  // Generate Contextual Actionable Recommendations
  const recommendations = [];
  if (paymentScore > 0) {
    recommendations.push('DO NOT transfer money via UPI, NetBanking, or QR code. Genuine educational grants NEVER charge application or registration fees.');
  }
  if (languageScore > 5 || rawText.toLowerCase().includes('bank') || rawText.toLowerCase().includes('atm')) {
    recommendations.push('NEVER share OTPs, ATM PINs, bank passwords, or debit/credit card CVVs on scholarship application pages.');
  }
  if (domainResult?.metadata?.hostname && !domainResult?.metadata?.hostname.endsWith('.gov.in')) {
    recommendations.push(`Cross-verify government-funded schemes directly on the National Scholarship Portal (scholarships.gov.in) rather than third-party sites.`);
  }
  if (orgResult?.status === 'UNVERIFIED') {
    recommendations.push('Confirm with your college scholarship or financial aid office before submitting personal documents.');
  }
  if (riskLevel === 'HIGH') {
    recommendations.push('File a community scam report on this platform and report suspicious links to cybercrime.gov.in.');
  } else {
    recommendations.push('Always apply through the official institutional portal and check the formal notification guidelines.');
  }

  return {
    overallRiskScore: totalScore,
    riskLevel,
    confidenceScore,
    isInsufficientData,
    explanation,
    disclaimer: RISK_DISCLAIMER,
    categoryScores: {
      domain: { score: domainScore, max: 25, findings: domainResult?.findings || [] },
      payment: { score: paymentScore, max: 25, findings: paymentResult?.findings || [] },
      organization: { score: orgScore, max: 20, findings: orgResult?.findings || [], status: orgResult?.status || 'UNVERIFIED' },
      similarity: { score: similarityScore, max: 15, findings: similarityResult?.findings || [], percent: similarityResult?.similarityPercent || 0 },
      language: { score: languageScore, max: 15, findings: languageResult?.findings || [] },
    },
    indicators: allIndicators,
    recommendations,
  };
}
