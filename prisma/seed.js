const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('--- Starting Seed Process for Scholarship Scam Detection Platform ---');

  // 1. Clean existing records (in order of relations)
  await prisma.fraudIndicator.deleteMany({});
  await prisma.detectionResult.deleteMany({});
  await prisma.savedScholarship.deleteMany({});
  await prisma.scamReport.deleteMany({});
  await prisma.sourceReference.deleteMany({});
  await prisma.scan.deleteMany({});
  await prisma.adminActivity.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.scholarship.deleteMany({});
  await prisma.organization.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('Cleaned previous database records.');

  // 2. Create Users
  const passwordHash = await bcrypt.hash('Admin@123', 10);
  const studentPasswordHash = await bcrypt.hash('Student@123', 10);

  const adminUser = await prisma.user.create({
    data: {
      name: 'System Administrator',
      email: 'admin@scholarshipscam.org',
      password: passwordHash,
      role: 'ADMIN',
      college: 'National Cyber Security Directorate',
    },
  });

  const studentUser = await prisma.user.create({
    data: {
      name: 'Aarav Patel',
      email: 'student@scholarshipscam.org',
      password: studentPasswordHash,
      role: 'STUDENT',
      college: 'Lovely Professional University',
    },
  });

  const studentUser2 = await prisma.user.create({
    data: {
      name: 'Priya Sharma',
      email: 'priya.sharma@example.edu',
      password: studentPasswordHash,
      role: 'STUDENT',
      college: 'Delhi Technological University',
    },
  });

  console.log('Seeded 3 Users (1 Admin, 2 Students).');

  // 3. Create Organizations
  const nspOrg = await prisma.organization.create({
    data: {
      name: 'National Scholarship Portal (Ministry of Electronics & IT)',
      legalName: 'Ministry of Electronics and Information Technology, Government of India',
      officialWebsite: 'https://scholarships.gov.in',
      domain: 'scholarships.gov.in',
      contactEmail: 'helpdesk@nsp.gov.in',
      contactPhone: '0120-6619540',
      address: 'National Informatics Centre, CGO Complex, Lodhi Road, New Delhi',
      country: 'India',
      state: 'Delhi',
      isVerified: true,
      verificationStatus: 'VERIFIED',
      notes: 'Official Government of India national scholarship central platform. Validated domain.',
    },
  });

  const aicteOrg = await prisma.organization.create({
    data: {
      name: 'All India Council for Technical Education (AICTE)',
      legalName: 'Statutory Body under Department of Higher Education, MoE',
      officialWebsite: 'https://www.aicte-india.org',
      domain: 'aicte-india.org',
      contactEmail: 'support@aicte-india.org',
      contactPhone: '011-29581000',
      address: 'Nelson Mandela Marg, Vasant Kunj, New Delhi',
      country: 'India',
      state: 'Delhi',
      isVerified: true,
      verificationStatus: 'VERIFIED',
      notes: 'Apex advisory body for technical education.',
    },
  });

  const tataOrg = await prisma.organization.create({
    data: {
      name: 'Tata Trusts Education Grants',
      legalName: 'Sir Ratan Tata Trust & Navajbai Ratan Tata Trust',
      officialWebsite: 'https://www.tatatrusts.org',
      domain: 'tatatrusts.org',
      contactEmail: 'igp@tatatrusts.org',
      contactPhone: '022-66658282',
      address: 'Bombay House, 24 Homi Mody Street, Mumbai',
      country: 'India',
      state: 'Maharashtra',
      isVerified: true,
      verificationStatus: 'VERIFIED',
      notes: 'Reputable philanthropic trust offering legitimate merit and means assistance without any fee.',
    },
  });

  const unverifiedOrg = await prisma.organization.create({
    data: {
      name: 'Global Youth Leadership Foundation',
      legalName: 'Youth Leaders International Trust',
      officialWebsite: 'https://globalyouth-fellowship.org',
      domain: 'globalyouth-fellowship.org',
      contactEmail: 'contact@globalyouth-fellowship.org',
      address: 'Indiranagar, Bengaluru',
      country: 'India',
      state: 'Karnataka',
      isVerified: false,
      verificationStatus: 'UNVERIFIED',
      notes: 'New private initiative. No official government registration records mapped yet.',
    },
  });

  const fakeOrg = await prisma.organization.create({
    data: {
      name: 'Prime Minister Direct Student Welfare Cell (Fake Entity)',
      legalName: 'Unregistered Entity - Suspected Scam',
      officialWebsite: 'http://pm-scholarship-direct.xyz',
      domain: 'pm-scholarship-direct.xyz',
      contactEmail: 'relief-help@gmail.com',
      address: 'Unknown / Fake Delhi Address',
      country: 'India',
      state: 'Delhi',
      isVerified: false,
      verificationStatus: 'SUSPICIOUS',
      notes: 'Impersonating the Prime Minister Office / Ministry of Education. Demands upfront ₹499 registration fee.',
    },
  });

  console.log('Seeded 5 Organizations (3 Verified, 1 Unverified, 1 Suspicious Impersonator).');

  // 4. Create Scholarships
  const s1 = await prisma.scholarship.create({
    data: {
      title: 'National Means-cum-Merit Scholarship Scheme (NMMSS)',
      organizationId: nspOrg.id,
      organizationName: nspOrg.name,
      description: 'The objective of the Scheme is to award scholarships to meritorious students of economically weaker sections to arrest their drop out at class VIII and encourage them to continue study at secondary stage. Selected students receive Rs. 12,000 per annum (Rs. 1,000 per month). Real government scholarships NEVER charge any application or registration fee.',
      amount: 12000,
      currency: 'INR',
      deadline: new Date('2026-12-31'),
      eligibility: 'Class VIII passed with minimum 55% marks; parental annual income not exceeding Rs. 3,50,000 from all sources.',
      category: 'MEANS',
      educationLevel: 'SCHOOL',
      state: 'All India',
      isGovt: true,
      applicationUrl: 'https://scholarships.gov.in/public/schemeGuidelines/NMMSSGuidelines.pdf',
      officialWebsiteUrl: 'https://scholarships.gov.in',
      sourceUrl: 'https://scholarships.gov.in',
      verificationStatus: 'VERIFIED',
      isFeatured: true,
      isDemo: true,
    },
  });

  const s2 = await prisma.scholarship.create({
    data: {
      title: 'AICTE Pragati Scholarship for Female Engineering Students',
      organizationId: aicteOrg.id,
      organizationName: aicteOrg.name,
      description: 'Pragati is an MHRD Scheme being implemented by AICTE aimed at providing assistance for Advancement of Girls pursuing Technical Education. A total of 5,000 girls are awarded ₹50,000 per annum for every year of study. AICTE does not demand processing charges at any stage of application.',
      amount: 50000,
      currency: 'INR',
      deadline: new Date('2026-11-30'),
      eligibility: 'Only female students admitted to 1st year of degree/diploma technical program with family income under 8 LPA.',
      category: 'WOMEN',
      educationLevel: 'UNDERGRADUATE',
      state: 'All India',
      isGovt: true,
      applicationUrl: 'https://www.aicte-india.org/schemes/students-development-schemes/Pragati',
      officialWebsiteUrl: 'https://www.aicte-india.org',
      sourceUrl: 'https://www.aicte-india.org',
      verificationStatus: 'VERIFIED',
      isFeatured: true,
      isDemo: true,
    },
  });

  const s3 = await prisma.scholarship.create({
    data: {
      title: 'Tata Trust Medical and Healthcare Scholars Grant',
      organizationId: tataOrg.id,
      organizationName: tataOrg.name,
      description: 'Merit-cum-means assistance provided to meritorious students pursuing MBBS, BDS, and allied healthcare professional degrees in recognized colleges across India. Grant provides partial tuition assistance.',
      amount: 100000,
      currency: 'INR',
      deadline: new Date('2026-10-15'),
      eligibility: 'Enrolled in 2nd year onwards in accredited medical college in India with academic aggregate above 65%.',
      category: 'MERIT',
      educationLevel: 'UNDERGRADUATE',
      state: 'All India',
      isGovt: false,
      applicationUrl: 'https://www.tatatrusts.org/our-work/individual-grants-programme/education-grants',
      officialWebsiteUrl: 'https://www.tatatrusts.org',
      sourceUrl: 'https://www.tatatrusts.org',
      verificationStatus: 'VERIFIED',
      isFeatured: true,
      isDemo: true,
    },
  });

  const s4 = await prisma.scholarship.create({
    data: {
      title: 'Global Youth Sustainability Leadership Fellowship',
      organizationId: unverifiedOrg.id,
      organizationName: unverifiedOrg.name,
      description: 'A newly announced grant for students working on green campus technologies and environmental projects. Applications submitted through online Google Form. No registration fee required.',
      amount: 35000,
      currency: 'INR',
      deadline: new Date('2026-09-30'),
      eligibility: 'Undergraduate or postgraduate students in STEM or Environmental Studies.',
      category: 'STEM',
      educationLevel: 'UNDERGRADUATE',
      state: 'All India',
      isGovt: false,
      applicationUrl: 'https://globalyouth-fellowship.org/apply',
      officialWebsiteUrl: 'https://globalyouth-fellowship.org',
      sourceUrl: 'https://globalyouth-fellowship.org',
      verificationStatus: 'UNVERIFIED',
      isFeatured: false,
      isDemo: true,
    },
  });

  const s5 = await prisma.scholarship.create({
    data: {
      title: '[FLAGGED SCAM] Prime Minister ₹75,000 Direct Student Relief Scheme',
      organizationId: fakeOrg.id,
      organizationName: fakeOrg.name,
      description: 'CONGRATULATIONS! Under PM special directive, every student is guaranteed Rs 75,000 directly deposited to bank account. 100% selection guaranteed! Limited 500 seats remaining. Apply immediately before portal closes. A one-time refundable registration fee of Rs 499 must be paid via UPI to generate scholarship approval code. Send screenshot of transaction and ATM card copy.',
      amount: 75000,
      currency: 'INR',
      deadline: new Date('2026-08-31'),
      eligibility: 'Any student. No criteria needed. Everyone qualifies.',
      category: 'GENERAL',
      educationLevel: 'UNDERGRADUATE',
      state: 'All India',
      isGovt: false,
      applicationUrl: 'http://pm-scholarship-direct.xyz/pay-fee',
      officialWebsiteUrl: 'http://pm-scholarship-direct.xyz',
      sourceUrl: 'http://pm-scholarship-direct.xyz',
      verificationStatus: 'SUSPICIOUS',
      isFeatured: false,
      isDemo: true,
    },
  });

  console.log('Seeded 5 Scholarships (3 Verified, 1 Unverified, 1 Flagged Scam).');

  // 5. Create Source References
  await prisma.sourceReference.create({
    data: {
      scholarshipId: s1.id,
      sourceName: 'Official NSP Portal Gazette',
      sourceUrl: 'https://scholarships.gov.in',
      verificationMethod: 'GOV_DOMAIN_VALIDATED',
      confidenceScore: 0.99,
    },
  });

  await prisma.sourceReference.create({
    data: {
      scholarshipId: s2.id,
      sourceName: 'AICTE Institutional Circular',
      sourceUrl: 'https://www.aicte-india.org',
      verificationMethod: 'APEX_ACADEMIC_BODY',
      confidenceScore: 0.98,
    },
  });

  // 6. Create Saved Scholarships
  await prisma.savedScholarship.create({
    data: {
      userId: studentUser.id,
      scholarshipId: s1.id,
    },
  });

  await prisma.savedScholarship.create({
    data: {
      userId: studentUser.id,
      scholarshipId: s2.id,
    },
  });

  // 7. Seed Past Scans & Detailed Fraud Indicators (For demonstration and viva)
  const scamScan = await prisma.scan.create({
    data: {
      userId: studentUser.id,
      scholarshipId: s5.id,
      submittedUrl: 'http://pm-scholarship-direct.xyz/pay-fee',
      scholarshipTitle: 'Prime Minister Direct Student Relief Scheme',
      organizationName: 'Prime Minister Direct Student Welfare Cell',
      rawDescription: 'CONGRATULATIONS! Under PM special directive, every student is guaranteed Rs 75,000 directly deposited to bank account. 100% selection guaranteed! Limited 500 seats remaining. Apply immediately before portal closes. A one-time refundable registration fee of Rs 499 must be paid via UPI to generate scholarship approval code. Send screenshot of transaction and ATM card copy.',
      feeDemanded: 499,
      paymentNotes: 'Demanded ₹499 upfront registration fee via UPI.',
      overallRiskScore: 92,
      riskLevel: 'HIGH',
      confidenceScore: 95,
      isInsufficientData: false,
      explanation: 'Critical risk: Demands upfront registration fee, uses suspicious unencrypted .xyz domain impersonating official government schemes, and relies on coercive urgency tactics.',
      status: 'COMPLETED',
      ipAddress: '127.0.0.1',
    },
  });

  await prisma.detectionResult.create({
    data: {
      scanId: scamScan.id,
      domainScore: 24, // out of 25
      domainFindings: JSON.stringify({
        isHttps: false,
        protocol: 'http:',
        tld: '.xyz',
        isHighRiskTld: true,
        impersonationDetected: true,
        impersonatedEntity: 'Government of India / PM Scheme',
        findings: [
          'Protocol is unencrypted HTTP, not secure HTTPS.',
          'High-risk generic top-level domain (.xyz) frequently linked with temporary scam portals.',
          'Domain "pm-scholarship-direct.xyz" is a lookalike domain attempting to impersonate official Indian government scholarship platforms (.gov.in).'
        ]
      }),
      paymentScore: 25, // out of 25
      paymentFindings: JSON.stringify({
        hasFeeDemand: true,
        feeAmount: 499,
        keywords: ['registration fee', 'paid via upi', 'refundable deposit'],
        findings: [
          'Direct demand for upfront payment: "refundable registration fee of Rs 499".',
          'Payment required via UPI prior to receiving scholarship disbursement.',
          'Legitimate scholarships never require applicants to pay registration or processing fees.'
        ]
      }),
      orgScore: 18, // out of 20
      orgFindings: JSON.stringify({
        status: 'SUSPICIOUS',
        findings: [
          'Organization claims to be an official PM cell but has no registered government records or valid NIC domain.',
          'Contact address is unverifiable.'
        ]
      }),
      similarityScore: 10, // out of 15
      similarityFindings: JSON.stringify({
        similarityPercent: 68,
        referenceMatch: 'Known UPI Scholarship Advance-Fee Scam Template',
        findings: [
          '68% similarity with previously documented fee scam templates reported on cybercrime portals.'
        ]
      }),
      languageScore: 15, // out of 15
      languageFindings: JSON.stringify({
        coercivePhrases: ['100% selection guaranteed', 'apply immediately', 'limited 500 seats', 'send atm card copy'],
        findings: [
          'Unrealistic guarantee: "100% selection guaranteed".',
          'High-pressure urgency: "limited 500 seats remaining", "apply immediately".',
          'High-risk data harvesting: requests "ATM card copy".'
        ]
      }),
      summary: 'High-risk fraudulent scam mimicking government scholarship programs with upfront fee extortion and financial credential harvesting.',
      recommendedActions: JSON.stringify([
        'DO NOT send money or UPI payments under any circumstances.',
        'DO NOT disclose bank details, ATM PIN, or card credentials.',
        'Submit a report on the National Cyber Crime Reporting Portal (cybercrime.gov.in).',
        'Verify legitimate government scholarship schemes exclusively through scholarships.gov.in.'
      ]),
    },
  });

  await prisma.fraudIndicator.createMany({
    data: [
      {
        scanId: scamScan.id,
        category: 'PAYMENT',
        indicatorName: 'Upfront Registration Fee Demand',
        severity: 'CRITICAL',
        weight: 25,
        matchedEvidence: 'refundable registration fee of Rs 499 must be paid via UPI',
        explanation: 'Genuine scholarships NEVER charge registration fees, security deposits, or advance charges.',
      },
      {
        scanId: scamScan.id,
        category: 'DOMAIN',
        indicatorName: 'Government Impersonation & High-Risk TLD',
        severity: 'HIGH',
        weight: 24,
        matchedEvidence: 'http://pm-scholarship-direct.xyz',
        explanation: 'Uses unencrypted HTTP and a commercial .xyz domain to impersonate official Indian government (.gov.in) schemes.',
      },
      {
        scanId: scamScan.id,
        category: 'LANGUAGE',
        indicatorName: 'Deceptive Guarantee & Social Engineering Urgency',
        severity: 'HIGH',
        weight: 15,
        matchedEvidence: '100% selection guaranteed! Limited 500 seats remaining. Apply immediately',
        explanation: 'Deceptive psychological triggers used to pressure victims into hasty compliance without due diligence.',
      },
      {
        scanId: scamScan.id,
        category: 'ORGANIZATION',
        indicatorName: 'Fictitious Government Cell',
        severity: 'HIGH',
        weight: 18,
        matchedEvidence: 'Prime Minister Direct Student Welfare Cell',
        explanation: 'No such autonomous cell exists outside official Ministry frameworks.',
      },
    ],
  });

  // Seed a Low-Risk Scan (Legitimate AICTE Pragati)
  const legitScan = await prisma.scan.create({
    data: {
      userId: studentUser2.id,
      scholarshipId: s2.id,
      submittedUrl: 'https://www.aicte-india.org/schemes/students-development-schemes/Pragati',
      scholarshipTitle: 'AICTE Pragati Scholarship for Female Students',
      organizationName: 'All India Council for Technical Education',
      rawDescription: 'Pragati is an MHRD Scheme being implemented by AICTE aimed at providing assistance for Advancement of Girls pursuing Technical Education. A total of 5,000 girls are awarded ₹50,000 per annum for every year of study. AICTE does not demand processing charges at any stage of application.',
      feeDemanded: 0,
      paymentNotes: 'Zero fee required.',
      overallRiskScore: 8,
      riskLevel: 'LOW',
      confidenceScore: 92,
      isInsufficientData: false,
      explanation: 'Low risk: Hosted on official verified educational body domain with HTTPS. No payment requests or manipulative urgency indicators detected.',
      status: 'COMPLETED',
      ipAddress: '127.0.0.1',
    },
  });

  await prisma.detectionResult.create({
    data: {
      scanId: legitScan.id,
      domainScore: 2,
      domainFindings: JSON.stringify({
        isHttps: true,
        protocol: 'https:',
        tld: '.org',
        isHighRiskTld: false,
        findings: ['Valid HTTPS protocol.', 'Established domain registered to statutory body.']
      }),
      paymentScore: 0,
      paymentFindings: JSON.stringify({
        hasFeeDemand: false,
        findings: ['No registration fees or processing charges detected.']
      }),
      orgScore: 2,
      orgFindings: JSON.stringify({
        status: 'VERIFIED',
        findings: ['Organization AICTE is an official government statutory council.']
      }),
      similarityScore: 2,
      similarityFindings: JSON.stringify({
        similarityPercent: 12,
        findings: ['Original institutional content.']
      }),
      languageScore: 2,
      languageFindings: JSON.stringify({
        findings: ['Clear objective criteria, no coercive urgency or unrealistic promises.']
      }),
      summary: 'Legitimate scholarship opportunity managed by a statutory government institution.',
      recommendedActions: JSON.stringify([
        'Proceed through official portal at www.aicte-india.org.',
        'Ensure you satisfy eligibility criteria before deadline.',
        'Never share passwords or banking credentials on third-party sites.'
      ]),
    },
  });

  // 8. Seed Scam Reports
  await prisma.scamReport.create({
    data: {
      userId: studentUser.id,
      scholarshipId: s5.id,
      scholarshipName: 'Prime Minister Direct Student Relief Scheme',
      websiteUrl: 'http://pm-scholarship-direct.xyz',
      organizationName: 'Prime Minister Direct Student Welfare Cell',
      suspectedFraudType: 'UPFRONT_FEE',
      description: 'The website requested ₹499 via Google Pay / UPI before showing any application form. When asked about contact address, the phone number went to an unknown individual in Jamtara.',
      evidenceText: 'UPI ID shown: studentrelief2026@ybl. Claims approval in 10 minutes after payment.',
      status: 'VERIFIED_SUSPICIOUS',
      adminNotes: 'Confirmed fake portal. Added domain to high-risk blacklist and forwarded to cyber cell.',
      reviewedBy: adminUser.name,
      reviewedAt: new Date(),
    },
  });

  await prisma.scamReport.create({
    data: {
      userId: studentUser2.id,
      scholarshipName: 'National Laptop Scheme for College Students',
      websiteUrl: 'http://free-laptop-gov.online',
      organizationName: 'National Digital Board',
      suspectedFraudType: 'DATA_THEFT',
      description: 'Circulated on WhatsApp groups. Asking students to forward the message to 10 WhatsApp contacts and submit Aadhaar and bank details to claim free laptops.',
      evidenceText: 'WhatsApp chain message with link pointing to ad-filled phishing page.',
      status: 'UNDER_REVIEW',
      adminNotes: 'Initial inspection shows ad redirect farm. Investigating WHOIS registrant.',
      reviewedBy: adminUser.name,
      reviewedAt: new Date(),
    },
  });

  // 9. Seed Notifications
  await prisma.notification.createMany({
    data: [
      {
        userId: studentUser.id,
        title: 'High Risk Alert: PM Relief Scheme Scanned',
        message: 'Your recent scan of http://pm-scholarship-direct.xyz was flagged as HIGH RISK (Score 92/100). Do not transfer any funds.',
        type: 'ALERT',
        link: `/scanner/results/${scamScan.id}`,
      },
      {
        userId: studentUser.id,
        title: 'Report Verified: PM Relief Portal Flagged',
        message: 'The scam report you submitted has been verified and marked as Suspicious by administrators. Thank you for protecting the student community!',
        type: 'SUCCESS',
        link: '/dashboard/reports',
      },
      {
        userId: studentUser2.id,
        title: 'Scan Complete: AICTE Pragati',
        message: 'Your scan for AICTE Pragati Scholarship is complete. Result: LOW RISK (Score 8/100).',
        type: 'INFO',
        link: `/scanner/results/${legitScan.id}`,
      },
    ],
  });

  // 10. Seed Admin Activities
  await prisma.adminActivity.createMany({
    data: [
      {
        adminId: adminUser.id,
        action: 'VERIFY_ORGANIZATION',
        targetType: 'Organization',
        targetId: nspOrg.id,
        details: 'Verified official national scholarship portal domain (scholarships.gov.in).',
      },
      {
        adminId: adminUser.id,
        action: 'FLAG_SUSPICIOUS_DOMAIN',
        targetType: 'Scholarship',
        targetId: s5.id,
        details: 'Classified http://pm-scholarship-direct.xyz as high-risk impersonation scam.',
      },
      {
        adminId: adminUser.id,
        action: 'RESOLVE_COMMUNITY_REPORT',
        targetType: 'ScamReport',
        details: 'Processed report for PM Student Relief scheme and issued community advisory.',
      },
    ],
  });

  console.log('--- Seed completed successfully with realistic data! ---');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
