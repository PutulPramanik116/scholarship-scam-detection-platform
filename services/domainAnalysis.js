import net from 'net';

// High risk TLDs frequently utilized in temporary phishing and advance-fee scam campaigns
const HIGH_RISK_TLDS = [
  '.xyz', '.top', '.click', '.buzz', '.club', '.work',
  '.tk', '.ml', '.ga', '.cf', '.gq', '.link', '.stream',
  '.bid', '.download', '.site', '.monster', '.rest', '.online',
];

// Official trusted educational & government TLDs
const HIGH_TRUST_TLDS = ['.gov.in', '.nic.in', '.ac.in', '.edu', '.gov', '.mil'];

// Official government scholarship domains to detect impersonation
const KNOWN_GOV_DOMAINS = [
  'scholarships.gov.in',
  'aicte-india.org',
  'ugc.ac.in',
  'education.gov.in',
  'dbtindia.gov.in',
  'dst.gov.in',
  'mhrd.gov.in',
];

// Suspicious URL path patterns
const SUSPICIOUS_PATH_PATTERNS = [
  /pay-fee/i,
  /fee-payment/i,
  /registration-charge/i,
  /instant-approval/i,
  /claim-prize/i,
  /lottery/i,
  /upi-payment/i,
  /direct-credit/i,
];

/**
 * Evaluates the domain and URL of a scholarship opportunity.
 * Max Score: 25 points.
 * Returns score, indicators, and detailed explainable findings.
 */
export function analyzeDomain(urlString) {
  let score = 0;
  const findings = [];
  const indicators = [];

  if (!urlString || typeof urlString !== 'string') {
    return {
      score: 10,
      indicators: [
        {
          category: 'DOMAIN',
          indicatorName: 'Missing or Incomplete URL',
          severity: 'MEDIUM',
          weight: 10,
          matchedEvidence: 'No URL provided',
          explanation: 'Scholarship was submitted without an official portal URL, preventing automated domain verification.',
        },
      ],
      findings: ['No URL provided for domain verification.'],
      metadata: { isHttps: false, domain: 'N/A' },
    };
  }

  let parsed;
  try {
    parsed = new URL(urlString.trim());
  } catch (err) {
    return {
      score: 18,
      indicators: [
        {
          category: 'DOMAIN',
          indicatorName: 'Malformed URL Syntax',
          severity: 'HIGH',
          weight: 18,
          matchedEvidence: urlString,
          explanation: 'The provided URL does not follow RFC 3986 standards, typical of obfuscated phishing links.',
        },
      ],
      findings: ['Invalid URL format provided.'],
      metadata: { isHttps: false, domain: 'Invalid' },
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  const protocol = parsed.protocol.toLowerCase();
  const pathname = parsed.pathname.toLowerCase();

  // 1. Protocol Security Check (0 - 5 pts)
  if (protocol === 'http:') {
    score += 5;
    findings.push('Unencrypted HTTP protocol in use. Legit scholarship applications should be served over secure HTTPS.');
    indicators.push({
      category: 'DOMAIN',
      indicatorName: 'Unencrypted HTTP Connection',
      severity: 'MEDIUM',
      weight: 5,
      matchedEvidence: `${protocol}//${hostname}`,
      explanation: 'Unencrypted communication exposes students to man-in-the-middle credential interception. Legit portals require HTTPS.',
    });
  } else if (protocol === 'https:') {
    findings.push('Secure HTTPS protocol detected (Note: HTTPS provides encryption but does not guarantee institutional authenticity).');
  }

  // 2. Direct IP Address Used in Hostname (15 pts)
  if (net.isIP(hostname)) {
    score += 15;
    findings.push(`Host is an IP address (${hostname}) instead of a registered domain name.`);
    indicators.push({
      category: 'DOMAIN',
      indicatorName: 'Direct IP Hostname Used',
      severity: 'HIGH',
      weight: 15,
      matchedEvidence: hostname,
      explanation: 'Legitimate scholarship programs utilize registered domain names. Using raw IP addresses is a strong indicator of rogue servers.',
    });
  }

  // 3. Excessive Subdomains (5 pts)
  const domainParts = hostname.split('.');
  if (domainParts.length >= 4 && !hostname.endsWith('.gov.in') && !hostname.endsWith('.ac.in')) {
    score += 5;
    findings.push(`Excessive subdomains detected (${hostname}). Deeply nested subdomains are often used to camouflage true origins.`);
    indicators.push({
      category: 'DOMAIN',
      indicatorName: 'Excessive Subdomain Nesting',
      severity: 'MEDIUM',
      weight: 5,
      matchedEvidence: hostname,
      explanation: 'Scammers frequently create nested subdomains (e.g. portal.gov.in.fraud-site.com) to visually mimic official agencies.',
    });
  }

  // 4. Lookalike & Impersonation Domain Detection (15 - 20 pts)
  for (const govDomain of KNOWN_GOV_DOMAINS) {
    const baseName = govDomain.replace(/\.(gov\.in|org|ac\.in)/g, '');
    if (hostname !== govDomain) {
      // Check if hostname contains the gov keyword or lookalike hyphenation
      if (
        (hostname.includes(baseName) || hostname.includes('scholarship-gov') || hostname.includes('nsp-portal') || hostname.includes('pm-scholarship')) &&
        !hostname.endsWith('.gov.in') &&
        !hostname.endsWith('.nic.in')
      ) {
        score += 18;
        findings.push(`Domain "${hostname}" appears to imitate official government domain "${govDomain}".`);
        indicators.push({
          category: 'DOMAIN',
          indicatorName: 'Government Domain Impersonation / Typosquatting',
          severity: 'CRITICAL',
          weight: 18,
          matchedEvidence: hostname,
          explanation: `The domain name appears designed to confuse students with official Government of India portal (${govDomain}).`,
        });
        break;
      }
    }
  }

  // 5. High-Risk TLD Check (8 pts)
  const isHighRiskTld = HIGH_RISK_TLDS.some((tld) => hostname.endsWith(tld));
  if (isHighRiskTld) {
    score += 8;
    findings.push(`Domain uses a high-risk generic Top-Level Domain (${hostname.substring(hostname.lastIndexOf('.'))}) commonly associated with disposable scam websites.`);
    indicators.push({
      category: 'DOMAIN',
      indicatorName: 'High-Risk Disposable TLD',
      severity: 'MEDIUM',
      weight: 8,
      matchedEvidence: hostname,
      explanation: 'Certain cheap or free TLDs (.xyz, .top, .buzz) have high fraud rates in student advance-fee scams.',
    });
  }

  // 6. High-Trust TLD Check (Mitigating factor)
  const isHighTrustTld = HIGH_TRUST_TLDS.some((tld) => hostname.endsWith(tld));
  if (isHighTrustTld) {
    findings.push(`Domain belongs to a verified institutional TLD (${hostname.substring(hostname.lastIndexOf('.'))}).`);
    score = Math.max(0, score - 8);
  }

  // 7. Suspicious Path Patterns (6 pts)
  for (const pattern of SUSPICIOUS_PATH_PATTERNS) {
    if (pattern.test(pathname)) {
      score += 6;
      findings.push(`Suspicious URL path pattern detected: "${pathname}".`);
      indicators.push({
        category: 'DOMAIN',
        indicatorName: 'Suspicious Path Target',
        severity: 'MEDIUM',
        weight: 6,
        matchedEvidence: pathname,
        explanation: 'URL path directly mentions payment, lottery, or instant disbursement triggers uncommon in authentic educational grants.',
      });
      break;
    }
  }

  // Cap score to maximum 25
  const finalScore = Math.min(25, Math.max(0, score));

  return {
    score: finalScore,
    indicators,
    findings,
    metadata: {
      hostname,
      protocol,
      isHttps: protocol === 'https:',
      isHighTrustTld,
      isHighRiskTld,
    },
  };
}
