const { analyzeDomain } = require('../services/domainAnalysis');
const { analyzePaymentDemands } = require('../services/paymentDetection');
const { analyzeSuspiciousLanguage } = require('../services/suspiciousLanguage');
const { calculateRiskScore } = require('../services/riskScoring');

async function testFraudEngine() {
  console.log('=== TESTING SCHOLARSHIP FRAUD DETECTION ENGINE ===\n');

  // Test Case 1: Blatant Upfront-Fee Scam
  const scamUrl = 'http://pm-scholarship-direct.xyz/apply-prize';
  const scamText = 'CONGRATULATIONS! Under PM special directive, every student is guaranteed Rs 75,000 directly deposited to bank account. 100% selection guaranteed! Limited 500 seats remaining. Apply immediately before portal closes. A one-time refundable registration fee of Rs 499 must be paid via UPI to generate scholarship approval code. Send screenshot and ATM card PIN.';

  const domainRes = analyzeDomain(scamUrl);
  const paymentRes = analyzePaymentDemands(scamText, 499);
  const langRes = analyzeSuspiciousLanguage(scamText);

  const orgRes = {
    status: 'SUSPICIOUS',
    score: 18,
    findings: ['Impersonating Government of India without matching .gov.in domain'],
    indicators: [{
      category: 'ORGANIZATION',
      indicatorName: 'Impersonation of Government Entity',
      severity: 'CRITICAL',
      weight: 18,
      matchedEvidence: 'PM Special Directive',
      explanation: 'Fake authority claims.'
    }]
  };

  const simRes = {
    score: 12,
    similarityPercent: 78,
    matchedReference: 'PM Student Relief Advance-Fee Template',
    findings: ['78% match with known advance fee scam template.'],
    indicators: [{
      category: 'SIMILARITY',
      indicatorName: 'Matched Scam Template',
      severity: 'HIGH',
      weight: 12,
      matchedEvidence: '78% match',
      explanation: 'Matches known scam scripts.'
    }]
  };

  const scamAssessment = calculateRiskScore({
    domainResult: domainRes,
    paymentResult: paymentRes,
    orgResult: orgRes,
    similarityResult: simRes,
    languageResult: langRes,
    rawText: scamText,
    hasUrl: true,
    hasOrgName: true,
  });

  console.log('--- TEST CASE 1: BLATANT UPFRONT-FEE SCAM ---');
  console.log('Total Risk Score:', scamAssessment.overallRiskScore, '/ 100');
  console.log('Risk Classification:', scamAssessment.riskLevel);
  console.log('Confidence Score:', scamAssessment.confidenceScore, '%');
  console.log('Category Scores:', JSON.stringify(scamAssessment.categoryScores, null, 2));
  console.log('Triggered Indicators Count:', scamAssessment.indicators.length);
  console.log('Explanation:', scamAssessment.explanation);
  console.log('\n--------------------------------------------\n');

  // Test Case 2: Legitimate Government Portal
  const legitUrl = 'https://scholarships.gov.in';
  const legitText = 'National Means-cum-Merit Scholarship Scheme for students studying in Class IX. Award of scholarship Rs 12000 per annum. No application fee is charged by the Ministry of Education. Selection is conducted via state-level examination.';

  const legitDomainRes = analyzeDomain(legitUrl);
  const legitPaymentRes = analyzePaymentDemands(legitText, 0);
  const legitLangRes = analyzeSuspiciousLanguage(legitText);
  const legitOrgRes = {
    status: 'VERIFIED',
    score: 0,
    findings: ['Verified official portal.'],
    indicators: []
  };
  const legitSimRes = {
    score: 0,
    similarityPercent: 10,
    findings: ['Original institutional content.'],
    indicators: []
  };

  const legitAssessment = calculateRiskScore({
    domainResult: legitDomainRes,
    paymentResult: legitPaymentRes,
    orgResult: legitOrgRes,
    similarityResult: legitSimRes,
    languageResult: legitLangRes,
    rawText: legitText,
    hasUrl: true,
    hasOrgName: true,
  });

  console.log('--- TEST CASE 2: LEGITIMATE GOVERNMENT SCHOLARSHIP ---');
  console.log('Total Risk Score:', legitAssessment.overallRiskScore, '/ 100');
  console.log('Risk Classification:', legitAssessment.riskLevel);
  console.log('Confidence Score:', legitAssessment.confidenceScore, '%');
  console.log('Explanation:', legitAssessment.explanation);
  console.log('\n=== ENGINE TEST FINISHED SUCCESSFULLY ===');
}

testFraudEngine().catch(console.error);
