import prisma from '../lib/prisma';

// Comprehensive English Stop Words Set
const STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'aren',
  'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by',
  'can', 'cannot', 'could', 'did', 'do', 'does', 'doing', 'down', 'during', 'each', 'few', 'for',
  'from', 'further', 'had', 'has', 'have', 'having', 'he', 'her', 'here', 'hers', 'herself', 'him',
  'himself', 'his', 'how', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'itself', 'just', 'me', 'more',
  'most', 'my', 'myself', 'no', 'nor', 'not', 'now', 'of', 'off', 'on', 'once', 'only', 'or', 'other',
  'our', 'ours', 'ourselves', 'out', 'over', 'own', 'same', 'she', 'should', 'so', 'some', 'such',
  'than', 'that', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'these', 'they',
  'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very', 'was', 'we', 'were', 'what',
  'when', 'where', 'which', 'while', 'who', 'whom', 'why', 'with', 'would', 'you', 'your', 'yours'
]);

// Known recurring scam templates documented by cybercrime advisories
const REFERENCE_SCAM_TEMPLATES = [
  {
    title: 'PM Student Relief Advance-Fee Template',
    text: 'CONGRATULATIONS under special directive every student is guaranteed directly deposited to bank account. 100% selection guaranteed. Limited seats remaining. Apply immediately before portal closes. A one-time refundable registration fee must be paid via UPI to generate approval code. Send screenshot and ATM card copy.',
  },
  {
    title: 'Free Laptop WhatsApp Forward Chain',
    text: 'Government announced free laptops and cash awards for all college students. Share this message with 10 friends on WhatsApp. Click link below and enter your bank account number and OTP to receive gift card.',
  },
  {
    title: 'Global Educational Trust Lottery Grant',
    text: 'You have been selected as the lucky winner of the International Merit Award. No exam or test required. To claim your cash prize, deposit processing verification charges into designated clearing account within 24 hours.',
  },
];

/**
 * Tokenizes text and removes punctuation
 */
export function tokenize(text) {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 2);
}

/**
 * Removes stop words from token array
 */
export function removeStopwords(tokens) {
  return tokens.filter((token) => !STOP_WORDS.has(token));
}

/**
 * Computes term frequency dictionary for a document
 */
export function computeTf(tokens) {
  const tf = {};
  if (!tokens || tokens.length === 0) return tf;
  for (const token of tokens) {
    tf[token] = (tf[token] || 0) + 1;
  }
  const total = tokens.length;
  for (const token in tf) {
    tf[token] = tf[token] / total;
  }
  return tf;
}

/**
 * Computes Cosine Similarity between two term-frequency maps
 */
export function computeCosineSimilarity(tf1, tf2) {
  const terms = new Set([...Object.keys(tf1), ...Object.keys(tf2)]);
  let dotProduct = 0;
  let mag1 = 0;
  let mag2 = 0;

  for (const term of terms) {
    const val1 = tf1[term] || 0;
    const val2 = tf2[term] || 0;

    dotProduct += val1 * val2;
    mag1 += val1 * val1;
    mag2 += val2 * val2;
  }

  const denominator = Math.sqrt(mag1) * Math.sqrt(mag2);
  if (denominator === 0) return 0;

  return dotProduct / denominator;
}

/**
 * Analyzes content similarity against database scholarships and known scam templates.
 * Max Score: 15 points.
 */
export async function analyzeContentSimilarity(submittedText, submittedDomain = '') {
  let score = 0;
  const findings = [];
  const indicators = [];

  const text = (submittedText || '').trim();
  if (text.length < 30) {
    return {
      score: 0,
      similarityPercent: 0,
      matchedReference: null,
      findings: ['Insufficient text length to execute TF-IDF similarity vectorization.'],
      indicators: [],
    };
  }

  const queryTokens = removeStopwords(tokenize(text));
  const queryTf = computeTf(queryTokens);

  let highestScamSimilarity = 0;
  let matchedScamTemplate = null;

  // 1. Compare against known scam boilerplate templates
  for (const template of REFERENCE_SCAM_TEMPLATES) {
    const templateTokens = removeStopwords(tokenize(template.text));
    const templateTf = computeTf(templateTokens);
    const sim = computeCosineSimilarity(queryTf, templateTf);

    if (sim > highestScamSimilarity) {
      highestScamSimilarity = sim;
      matchedScamTemplate = template.title;
    }
  }

  const scamSimilarityPct = Math.round(highestScamSimilarity * 100);

  if (scamSimilarityPct >= 50) {
    const calculatedWeight = Math.min(15, Math.round((scamSimilarityPct / 100) * 15));
    score = calculatedWeight;
    findings.push(`High content similarity (${scamSimilarityPct}%) with known scam pattern: "${matchedScamTemplate}".`);
    indicators.push({
      category: 'SIMILARITY',
      indicatorName: 'Matched Known Scam Content Template',
      severity: scamSimilarityPct >= 70 ? 'CRITICAL' : 'HIGH',
      weight: calculatedWeight,
      matchedEvidence: `Similarity: ${scamSimilarityPct}% with "${matchedScamTemplate}"`,
      explanation: 'The submitted description closely matches text patterns previously recorded in documented scholarship scam campaigns.',
    });
  }

  // 2. Compare against legitimate database scholarships
  let highestLegitSimilarity = 0;
  let matchedLegitScholarship = null;

  try {
    const dbScholarships = await prisma.scholarship.findMany({
      where: { verificationStatus: 'VERIFIED' },
      select: { id: true, title: true, description: true, officialWebsiteUrl: true },
      take: 20,
    });

    for (const item of dbScholarships) {
      const dbTokens = removeStopwords(tokenize(item.description));
      const dbTf = computeTf(dbTokens);
      const sim = computeCosineSimilarity(queryTf, dbTf);

      if (sim > highestLegitSimilarity) {
        highestLegitSimilarity = sim;
        matchedLegitScholarship = item;
      }
    }
  } catch (err) {
    // Database query fallback
  }

  const legitSimilarityPct = Math.round(highestLegitSimilarity * 100);

  // If description was copied from a real scholarship but hosted on an unofficial third-party domain
  if (legitSimilarityPct >= 70 && matchedLegitScholarship) {
    let domainMismatch = false;
    if (submittedDomain && matchedLegitScholarship.officialWebsiteUrl) {
      try {
        const legitHost = new URL(matchedLegitScholarship.officialWebsiteUrl).hostname.toLowerCase();
        domainMismatch = submittedDomain.toLowerCase() !== legitHost;
      } catch {}
    }

    if (domainMismatch) {
      const weight = 12;
      score = Math.max(score, weight);
      findings.push(`Submitted description is ${legitSimilarityPct}% identical to verified program "${matchedLegitScholarship.title}", but hosted on an external unrelated domain.`);
      indicators.push({
        category: 'SIMILARITY',
        indicatorName: 'Scraped Legitimate Scholarship Content',
        severity: 'HIGH',
        weight: 12,
        matchedEvidence: `Matches "${matchedLegitScholarship.title}" (${legitSimilarityPct}% similarity)`,
        explanation: 'Scammers frequently duplicate genuine government scholarship descriptions onto fake portals to appear legitimate.',
      });
    } else {
      findings.push(`Content matches official program "${matchedLegitScholarship.title}" (${legitSimilarityPct}% similarity).`);
    }
  }

  if (indicators.length === 0) {
    findings.push('Content similarity analysis found original, non-duplicated text.');
  }

  const finalScore = Math.min(15, Math.max(0, score));

  return {
    score: finalScore,
    similarityPercent: Math.max(scamSimilarityPct, legitSimilarityPct),
    matchedReference: highestScamSimilarity > highestLegitSimilarity ? matchedScamTemplate : (matchedLegitScholarship?.title || null),
    findings,
    indicators,
  };
}
