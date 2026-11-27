import prisma from '../lib/prisma';

// Known legitimate national and international entities to protect against impersonation
const KNOWN_LEGIT_ENTITIES = [
  {
    name: 'Ministry of Education',
    aliases: ['MoE', 'MHRD', 'Department of Higher Education', 'National Scholarship Portal', 'NSP'],
    officialDomains: ['scholarships.gov.in', 'education.gov.in', 'mhrd.gov.in'],
  },
  {
    name: 'All India Council for Technical Education',
    aliases: ['AICTE', 'AICTE Pragati', 'AICTE Saksham'],
    officialDomains: ['aicte-india.org'],
  },
  {
    name: 'University Grants Commission',
    aliases: ['UGC', 'UGC NET Fellowship', 'UGC Ishan Uday'],
    officialDomains: ['ugc.ac.in', 'ugcnet.nta.nic.in'],
  },
  {
    name: 'Department of Science and Technology',
    aliases: ['DST', 'INSPIRE Scholarship'],
    officialDomains: ['dst.gov.in', 'online-inspire.gov.in'],
  },
  {
    name: 'Tata Trusts',
    aliases: ['Sir Ratan Tata Trust', 'Navajbai Ratan Tata Trust'],
    officialDomains: ['tatatrusts.org'],
  },
  {
    name: 'British Council',
    aliases: ['GREAT Scholarships', 'Charles Wallace Trust'],
    officialDomains: ['britishcouncil.in', 'britishcouncil.org'],
  },
];

const FREE_EMAIL_PROVIDERS = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'rediffmail.com'];

/**
 * Analyzes organization legitimacy and impersonation risks.
 * Max Score: 20 points.
 * Statuses: 'VERIFIED', 'UNVERIFIED', 'SUSPICIOUS'.
 */
export async function verifyOrganization(orgName, submittedDomain, contactEmail = null) {
  let score = 0;
  let status = 'UNVERIFIED';
  const findings = [];
  const indicators = [];

  const name = (orgName || '').trim();
  const domain = (submittedDomain || '').toLowerCase().trim();

  // If no organization specified
  if (!name) {
    return {
      status: 'UNVERIFIED',
      score: 10,
      findings: ['No organization name provided for verification. Authenticity could not be evaluated.'],
      indicators: [
        {
          category: 'ORGANIZATION',
          indicatorName: 'Missing Organization Identity',
          severity: 'MEDIUM',
          weight: 10,
          matchedEvidence: 'Organization field was blank',
          explanation: 'Without a clear operating entity, claims cannot be matched against accredited educational registries.',
        },
      ],
    };
  }

  // 1. Check against Known Legitimate Entities for Impersonation
  let impersonationMatch = null;
  for (const entity of KNOWN_LEGIT_ENTITIES) {
    const nameMatch = entity.name.toLowerCase() === name.toLowerCase();
    const aliasMatch = entity.aliases.some((alias) =>
      name.toLowerCase().includes(alias.toLowerCase())
    );

    if (nameMatch || aliasMatch) {
      impersonationMatch = entity;
      break;
    }
  }

  if (impersonationMatch) {
    const isDomainMatch = domain && impersonationMatch.officialDomains.some((d) =>
      domain === d || domain.endsWith('.' + d)
    );

    if (isDomainMatch) {
      status = 'VERIFIED';
      score = 0;
      findings.push(`Organization matches accredited registry: ${impersonationMatch.name} (Official Domain: ${domain}).`);
    } else {
      // High-risk impersonation!
      status = 'SUSPICIOUS';
      score = 20;
      findings.push(`Organization claims to be "${impersonationMatch.name}", but the submitted domain ("${domain || 'None'}") does not match any official verified domains (${impersonationMatch.officialDomains.join(', ')}).`);
      indicators.push({
        category: 'ORGANIZATION',
        indicatorName: 'Institutional Impersonation Detected',
        severity: 'CRITICAL',
        weight: 20,
        matchedEvidence: `Claimed: ${name} | Domain: ${domain}`,
        explanation: `The scholarship claims affiliation with ${impersonationMatch.name}, but is hosted on an unverified domain instead of the official portal (${impersonationMatch.officialDomains[0]}).`,
      });
      return { status, score, findings, indicators };
    }
  }

  // 2. Query Database Organizations
  try {
    const dbOrg = await prisma.organization.findFirst({
      where: {
        OR: [
          { name: { contains: name } },
          domain ? { domain: { equals: domain } } : undefined,
        ].filter(Boolean),
      },
    });

    if (dbOrg) {
      if (dbOrg.verificationStatus === 'VERIFIED') {
        status = 'VERIFIED';
        score = 0;
        findings.push(`Organization is verified in the system registry: ${dbOrg.name}.`);
      } else if (dbOrg.verificationStatus === 'SUSPICIOUS') {
        status = 'SUSPICIOUS';
        score = 18;
        findings.push(`Organization is flagged as SUSPICIOUS in the database: ${dbOrg.name}.`);
        indicators.push({
          category: 'ORGANIZATION',
          indicatorName: 'Previously Flagged Organization',
          severity: 'HIGH',
          weight: 18,
          matchedEvidence: dbOrg.name,
          explanation: dbOrg.notes || 'This organization has been linked to previous fraudulent scholarship alerts.',
        });
      }
    }
  } catch (err) {
    // Graceful fallback if database query error occurs
  }

  // 3. Free Email Provider Check for Corporate / Govt Claims
  if (contactEmail) {
    const emailLower = contactEmail.toLowerCase();
    const emailDomain = emailLower.split('@')[1];
    const isFreeEmail = FREE_EMAIL_PROVIDERS.includes(emailDomain);

    if (isFreeEmail && (name.toLowerCase().includes('ministry') || name.toLowerCase().includes('government') || name.toLowerCase().includes('national council'))) {
      score += 12;
      status = 'SUSPICIOUS';
      findings.push(`Entity claiming to be a national government or statutory body is using a generic consumer email address (${contactEmail}).`);
      indicators.push({
        category: 'ORGANIZATION',
        indicatorName: 'Government Impersonation Using Consumer Email',
        severity: 'HIGH',
        weight: 12,
        matchedEvidence: contactEmail,
        explanation: 'Official government institutions communicate via official .gov.in or .nic.in email servers, never free consumer accounts.',
      });
    }
  }

  // 4. If still Unverified
  if (status === 'UNVERIFIED') {
    score = 6;
    findings.push('Organization is not yet listed in the verified institutional directory. Note: An unverified status means records are pending validation and does NOT necessarily indicate fraudulent intent.');
    indicators.push({
      category: 'ORGANIZATION',
      indicatorName: 'Unverified Third-Party Organization',
      severity: 'LOW',
      weight: 6,
      matchedEvidence: name,
      explanation: 'The scholarship provider has not undergone verified accreditation. Students should independently confirm its standing.',
    });
  }

  const finalScore = Math.min(20, Math.max(0, score));

  return {
    status,
    score: finalScore,
    findings,
    indicators,
  };
}
