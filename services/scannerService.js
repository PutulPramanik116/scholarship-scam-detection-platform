import prisma from '../lib/prisma';
import { saveScanInMemory } from '../lib/sampleData';
import { safeFetchScholarshipPage } from '../lib/security/ssrfValidator';
import { analyzeDomain } from './domainAnalysis';
import { analyzePaymentDemands } from './paymentDetection';
import { verifyOrganization } from './organizationVerification';
import { analyzeContentSimilarity } from './similarityDetection';
import { analyzeSuspiciousLanguage } from './suspiciousLanguage';
import { calculateRiskScore } from './riskScoring';

/**
 * Executes a full scan on scholarship data (URL or direct text).
 * Persists results and atomic fraud indicators in the database.
 */
export async function runScholarshipScan({
  url = '',
  title = '',
  organizationName = '',
  description = '',
  feeDemanded = 0,
  paymentNotes = '',
  userId = null,
  ipAddress = '127.0.0.1',
  userAgent = 'Unknown',
}) {
  let scrapedData = { success: false, extractedText: '', title: '', domain: '' };
  let effectiveUrl = (url || '').trim();
  let effectiveTitle = (title || '').trim();
  let effectiveOrg = (organizationName || '').trim();
  let effectiveText = (description || '').trim();

  // 1. If URL was provided, attempt SSRF-safe page fetch
  if (effectiveUrl) {
    scrapedData = await safeFetchScholarshipPage(effectiveUrl);
    if (scrapedData.success) {
      if (!effectiveTitle && scrapedData.title) {
        effectiveTitle = scrapedData.title;
      }
      // Combine manual description and scraped text
      effectiveText = `${effectiveText} ${scrapedData.extractedText}`.trim();
    }
  }

  if (!effectiveTitle) {
    effectiveTitle = effectiveUrl ? new URL(effectiveUrl).hostname : 'Submitted Scholarship Opportunity';
  }

  // Extract domain for analysis
  let domainToAnalyze = '';
  if (effectiveUrl) {
    try {
      domainToAnalyze = new URL(effectiveUrl).hostname;
    } catch {}
  }

  // 2. Execute the 5 Detection Engines
  const domainResult = analyzeDomain(effectiveUrl);
  const paymentResult = analyzePaymentDemands(effectiveText, feeDemanded);
  const orgResult = await verifyOrganization(effectiveOrg, domainToAnalyze);
  const similarityResult = await analyzeContentSimilarity(effectiveText, domainToAnalyze);
  const languageResult = analyzeSuspiciousLanguage(effectiveText);

  // 3. Compute Risk Scoring & Explainability
  const assessment = calculateRiskScore({
    domainResult,
    paymentResult,
    orgResult,
    similarityResult,
    languageResult,
    rawText: effectiveText,
    hasUrl: Boolean(effectiveUrl),
    hasOrgName: Boolean(effectiveOrg),
  });

  // 4. Save to Database (with in-memory fallback for serverless environments)
  let scanRecord = null;

  if (prisma) {
    try {
      scanRecord = await prisma.scan.create({
        data: {
          userId: userId || null,
          submittedUrl: effectiveUrl || null,
          scholarshipTitle: effectiveTitle,
          organizationName: effectiveOrg || null,
          rawDescription: effectiveText.substring(0, 5000),
          feeDemanded: Number(feeDemanded) || 0,
          paymentNotes: paymentNotes || null,
          overallRiskScore: assessment.overallRiskScore,
          riskLevel: assessment.riskLevel,
          confidenceScore: assessment.confidenceScore,
          isInsufficientData: assessment.isInsufficientData,
          explanation: assessment.explanation,
          status: 'COMPLETED',
          ipAddress,
          userAgent,
          detectionResult: {
            create: {
              domainScore: assessment.categoryScores.domain.score,
              domainFindings: JSON.stringify(assessment.categoryScores.domain),
              paymentScore: assessment.categoryScores.payment.score,
              paymentFindings: JSON.stringify(assessment.categoryScores.payment),
              orgScore: assessment.categoryScores.organization.score,
              orgFindings: JSON.stringify(assessment.categoryScores.organization),
              similarityScore: assessment.categoryScores.similarity.score,
              similarityFindings: JSON.stringify(assessment.categoryScores.similarity),
              languageScore: assessment.categoryScores.language.score,
              languageFindings: JSON.stringify(assessment.categoryScores.language),
              summary: assessment.explanation,
              recommendedActions: JSON.stringify(assessment.recommendations),
            },
          },
          fraudIndicators: {
            create: assessment.indicators.map((ind) => ({
              category: ind.category,
              indicatorName: ind.indicatorName,
              severity: ind.severity,
              weight: ind.weight,
              matchedEvidence: String(ind.matchedEvidence || '').substring(0, 500),
              explanation: ind.explanation,
            })),
          },
        },
        include: {
          detectionResult: true,
          fraudIndicators: true,
        },
      });
    } catch (dbErr) {
      console.warn('Prisma scan persistence failed, falling back to memory store:', dbErr?.message);
    }
  }

  // Fallback scan record if database write failed or was unavailable
  if (!scanRecord) {
    const fallbackId = 'scan-' + Date.now();
    scanRecord = {
      id: fallbackId,
      userId: userId || null,
      submittedUrl: effectiveUrl || null,
      scholarshipTitle: effectiveTitle,
      organizationName: effectiveOrg || null,
      rawDescription: effectiveText.substring(0, 5000),
      feeDemanded: Number(feeDemanded) || 0,
      paymentNotes: paymentNotes || null,
      overallRiskScore: assessment.overallRiskScore,
      riskLevel: assessment.riskLevel,
      confidenceScore: assessment.confidenceScore,
      isInsufficientData: assessment.isInsufficientData,
      explanation: assessment.explanation,
      status: 'COMPLETED',
      ipAddress,
      userAgent,
      createdAt: new Date().toISOString(),
      detectionResult: {
        domainScore: assessment.categoryScores.domain.score,
        domainFindings: JSON.stringify(assessment.categoryScores.domain),
        paymentScore: assessment.categoryScores.payment.score,
        paymentFindings: JSON.stringify(assessment.categoryScores.payment),
        orgScore: assessment.categoryScores.organization.score,
        orgFindings: JSON.stringify(assessment.categoryScores.organization),
        similarityScore: assessment.categoryScores.similarity.score,
        similarityFindings: JSON.stringify(assessment.categoryScores.similarity),
        languageScore: assessment.categoryScores.language.score,
        languageFindings: JSON.stringify(assessment.categoryScores.language),
        summary: assessment.explanation,
        recommendedActions: JSON.stringify(assessment.recommendations),
      },
      fraudIndicators: assessment.indicators.map((ind, idx) => ({
        id: `ind-${idx + 1}`,
        category: ind.category,
        indicatorName: ind.indicatorName,
        severity: ind.severity,
        weight: ind.weight,
        matchedEvidence: String(ind.matchedEvidence || '').substring(0, 500),
        explanation: ind.explanation,
      })),
    };
  }

  // Cache in memory for subsequent retrieval
  saveScanInMemory(scanRecord);

  // 5. If High Risk and user is authenticated, create an in-app alert notification
  if (assessment.riskLevel === 'HIGH' && userId) {
    try {
      await prisma.notification.create({
        data: {
          userId,
          title: `High Risk Warning: ${effectiveTitle}`,
          message: `The scanned opportunity was assessed as HIGH RISK (Score: ${assessment.overallRiskScore}/100). Do not send advance payments.`,
          type: 'ALERT',
          link: `/scanner/results/${scanRecord.id}`,
        },
      });
    } catch {}
  }

  return {
    scan: scanRecord,
    assessment,
    scraped: {
      attempted: Boolean(effectiveUrl),
      success: scrapedData.success,
      error: scrapedData.error || null,
    },
  };
}
