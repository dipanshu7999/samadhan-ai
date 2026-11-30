import React, { useState, useMemo, useRef } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  Activity,
  MapPin,
  Sparkles,
  CheckCircle2,
  Clock,
  FileText,
  Building2,
  Layers,
  TrendingDown,
  Eye,
  Flag,
  Mic,
  MicOff,
  Lock,
  ChevronRight,
  BarChart3,
  Send,
  ClipboardCheck,
  Scale,
  X,
  Check,
  SlidersHorizontal,
  Info,
} from 'lucide-react';

// ============================================================================
// SYNTHETIC DE-IDENTIFIED DATASET — MP CM HELPLINE 181 PILOT CONTEXT
// ============================================================================

const DISTRICTS = ['All Districts', 'Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Ujjain'];
const DEPARTMENTS = [
  'All Departments',
  'PHE (Water Supply)',
  'Energy (MPMKVVCL)',
  'Urban Admin (UADD)',
  'Revenue',
  'Public Works (PWD)',
];
const TIME_WINDOWS = ['Last 30 Days', 'Last 90 Days', '12-Week Pilot'];

const INITIAL_CLUSTERS = [
  {
    id: 'RC-BPL-104',
    title: 'Recurring Low-Pressure & Contaminated Tap Supply After Valve Maintenance',
    hindiTitle: 'वॉल्व मरम्मत के बाद बार-बार गंदा पानी और कम प्रेशर की समस्या',
    district: 'Bhopal',
    ward: 'Ward 42, Kolar Road & Katara Belt',
    department: 'PHE (Water Supply)',
    severity: 'Critical',
    status: 'Pending Officer Review',
    ticketCount: 148,
    repeatRate: 64,
    reopenCount: 52,
    avgResolutionDays: 11.4,
    slaDays: 7,
    ruleRef: 'MP Lok Seva Guarantee Adhiniyam — PHE Norm 4.2 (7-Day Potable Supply SLA)',
    surfaceSymptom:
      'Citizens repeatedly log individual "no water / dirty water" tickets that get force-closed after temporary tanker dispatch.',
    rootCause:
      'Unscheduled pressure drops on aging 200mm Kolar feeder sub-main create negative suction during evening valve cycles, drawing storm-drain seepage into pipeline joints.',
    explainability: [
      '82% of tickets cluster within 450m of Overhead Tank #7 feeder line.',
      'Reopen spikes occur exactly 48–72 hours after "Closed via Tanker" status.',
      'Bilingual semantic match across 148 Hindi/Hinglish logs ("ganda paani", "pressure bilkul nahi", "tanker se kaam nahi chalta").',
    ],
    intervention:
      'Deploy acoustic leak inspection & replace 3 faulty air-release valves on Feeder Line 7B; halt premature ticket closure until 72-hr turbidity check passes.',
    estimatedRepeatDrop: 58,
    detectedInDays: 2.8,
    sampleTickets: [
      {
        id: 'CM181-884120',
        date: '2026-11-26',
        lang: 'Hinglish',
        reopened: 3,
        text: 'Ward 42 Kolar mein subah se ganda badbudaar paani aa raha hai. Pichle hafte bhi complaint ki thi [REDACTED_PHONE], sirf tanker bhej kar ticket band kar diya.',
      },
      {
        id: 'CM181-884395',
        date: '2026-11-27',
        lang: 'Hindi',
        reopened: 2,
        text: 'कटारा हिल्स फेस-2 लाइन में शाम को प्रेशर बिल्कुल नहीं आता। [REDACTED_NAME] द्वारा तीसरी बार 181 पर शिकायत दर्ज की गई है।',
      },
      {
        id: 'CM181-884901',
        date: '2026-11-28',
        lang: 'English',
        reopened: 2,
        text: 'Muddy water coming from municipal tap for 4 days near Overhead Tank 7. Previous complaint marked resolved without physical valve check.',
      },
    ],
  },
  {
    id: 'RC-IND-209',
    title: 'Repeated Transformer Tripping & Inflated Estimated Billing in Expanding Colonies',
    hindiTitle: 'नई कॉलोनियों में बार-बार ट्रांसफॉर्मर ट्रिपिंग और अनुमानित बढ़ा हुआ बिल',
    district: 'Indore',
    ward: 'Zone 14, Vijay Nagar & Nipania Fringe',
    department: 'Energy (MPMKVVCL)',
    severity: 'High',
    status: 'Pending Officer Review',
    ticketCount: 112,
    repeatRate: 51,
    reopenCount: 39,
    avgResolutionDays: 9.2,
    slaDays: 5,
    ruleRef: 'MPERC Supply Code Reg. 7.4 (Meter Reading & Voltage Stability Standard)',
    surfaceSymptom:
      'Surge in separate complaints for "wrong electricity bill" and "night power cuts" routed to disconnected billing and line teams.',
    rootCause:
      'Overloaded 200 kVA distribution transformer causes smart-meter telemetry dropouts, forcing the billing engine to fall back to inflated average-estimate slabs.',
    explainability: [
      'Cross-category correlation (r = 0.86) between feeder outage logs and average-bill complaints in Zone 14.',
      '67% of complainants reopened tickets within 1 billing cycle.',
      'Affected meters share Substation Feeder F-19.',
    ],
    intervention:
      'Load-balance Feeder F-19 onto adjacent 315 kVA unit and trigger automatic meter-reading reconciliation before next billing cycle.',
    estimatedRepeatDrop: 46,
    detectedInDays: 3.1,
    sampleTickets: [
      {
        id: 'CM181-881014',
        date: '2026-11-24',
        lang: 'Hinglish',
        reopened: 2,
        text: 'Nipania mein roz raat 11 baje light trip hoti hai aur is mahine average bill 8400 bhej diya. Meter ID [REDACTED_ID] check karein.',
      },
      {
        id: 'CM181-882441',
        date: '2026-11-26',
        lang: 'Hindi',
        reopened: 3,
        text: 'बार-बार वोल्टेज फ्लक्चुएशन और गलत बिजली बिल की शिकायत बंद कर दी जाती है, कोई लाइनमैन जांच करने नहीं आता।',
      },
    ],
  },
  {
    id: 'RC-JBP-315',
    title: 'Stalled Khasra / Namantaran Mutation Orders Due to Tehsil Document Mismatch',
    hindiTitle: 'तहसील स्तर पर दस्तावेज़ मिलान न होने से नामांतरण (म्यूटेशन) लंबित',
    district: 'Jabalpur',
    ward: 'Patan & Panagar Tehsil Blocks',
    department: 'Revenue',
    severity: 'High',
    status: 'Intervention Active',
    ticketCount: 94,
    repeatRate: 59,
    reopenCount: 44,
    avgResolutionDays: 24.5,
    slaDays: 15,
    ruleRef: 'MP Public Service Guarantee — Revenue Service 1.3 (Undisputed Mutation 15 Days)',
    surfaceSymptom:
      'Applicants repeatedly file 181 grievances citing "Patwari not responding" or "application rejected without reason".',
    rootCause:
      'Legacy Hindi spelling variations between RCMS registry deeds and Bhu-Abhilekh land records trigger silent portal validation rejections without SMS deficiency notices.',
    explainability: [
      '74% of repeated Revenue grievances cite identical "Pending at Verification" stage for >18 days.',
      'Zero automated deficiency SMS logs found for rejected applications in Patan Tehsil.',
    ],
    intervention:
      'Enable pre-submission Hindi phonetic name-match checklist at Lok Seva Kendras and mandate itemized SMS deficiency reason before returning files.',
    estimatedRepeatDrop: 52,
    detectedInDays: 4.0,
    sampleTickets: [
      {
        id: 'CM181-879302',
        date: '2026-11-21',
        lang: 'Hindi',
        reopened: 4,
        text: 'पाटन तहसील में नामांतरण आवेदन 40 दिन से पेंडिंग है। आधार [REDACTED_AADHAAR] और रजिस्ट्री देने के बाद भी बिना कारण बताए फाइल वापस कर दी।',
      },
      {
        id: 'CM181-880119',
        date: '2026-11-23',
        lang: 'English',
        reopened: 2,
        text: 'Undisputed land mutation stuck at Patwari verification stage past Lok Seva Guarantee deadline. Filing third follow-up on 181.',
      },
    ],
  },
  {
    id: 'RC-GWL-402',
    title: 'Missed Door-to-Door Waste Collection & Overflowing Secondary Transfer Points',
    hindiTitle: 'डोर-टू-डोर कचरा वाहन अनियमितता एवं सेकेंडरी डंप ओवरफ्लो',
    district: 'Gwalior',
    ward: 'Ward 28, Morar & Thatipur',
    department: 'Urban Admin (UADD)',
    severity: 'Medium',
    status: 'Pending Officer Review',
    ticketCount: 76,
    repeatRate: 44,
    reopenCount: 28,
    avgResolutionDays: 6.1,
    slaDays: 3,
    ruleRef: 'Swachh Bharat Urban MP — Daily Collection & 48-Hr Clearance Norm',
    surfaceSymptom:
      'Daily recurring sanitation tickets filed every Tuesday and Friday morning across 6 adjoining lanes.',
    rootCause:
      'Route-12 tipper vehicle misses narrow inner-lane turns due to morning market encroachment, causing residents to dump waste at an unscheduled corner point.',
    explainability: [
      'Temporal peak every Tue/Fri between 08:30 and 11:00 IST.',
      'GPS route logs diverge 180m from Morar Lane 4–9 on market days.',
    ],
    intervention:
      'Re-sequence Route-12 to 06:30 AM pre-market window using compact e-cart feeder and place geo-tagged bin audit at Secondary Point 4.',
    estimatedRepeatDrop: 49,
    detectedInDays: 2.5,
    sampleTickets: [
      {
        id: 'CM181-883510',
        date: '2026-11-27',
        lang: 'Hinglish',
        reopened: 2,
        text: 'Morar Gali 6 mein kachra gaadi hafte mein do baar nahi aati, nukkad par kachre ka dher laga hai.',
      },
    ],
  },
  {
    id: 'RC-UJN-511',
    title: 'Post-Monsoon Culvert Subsidence Causing Recurring Pothole Re-Formation',
    hindiTitle: 'पुलिया धंसने के कारण बार-बार सड़क पर गड्ढे बनना',
    district: 'Ujjain',
    ward: 'Freeganj & Nanakheda Link Road',
    department: 'Public Works (PWD)',
    severity: 'Medium',
    status: 'Intervention Active',
    ticketCount: 63,
    repeatRate: 48,
    reopenCount: 25,
    avgResolutionDays: 14.0,
    slaDays: 10,
    ruleRef: 'MP PWD Road Maintenance Manual — Structural Patching Standard',
    surfaceSymptom:
      'Citizens re-log road damage tickets within 3 weeks of bitumen patch repairs.',
    rootCause:
      'Blocked storm culvert beneath Nanakheda junction saturates sub-base soil, breaking surface cold-mix patches under heavy bus load.',
    explainability: [
      'Same 120m road coordinates triggered 63 tickets across 3 repair cycles.',
      'Satellite/ward drainage overlap confirms blocked cross-drainage outlet.',
    ],
    intervention:
      'Desilt and reinforce box culvert prior to full-depth granular sub-base relay instead of surface patch-work.',
    estimatedRepeatDrop: 61,
    detectedInDays: 3.6,
    sampleTickets: [
      {
        id: 'CM181-881890',
        date: '2026-11-25',
        lang: 'Hindi',
        reopened: 3,
        text: 'नानाखेड़ा रोड पर 15 दिन पहले पैचवर्क हुआ था फिर से बड़ा गड्ढा हो गया और पानी भरा रहता है।',
      },
    ],
  },
];

const HOTSPOTS = [
  {
    district: 'Bhopal',
    x: 47,
    y: 54,
    repeatRate: 64,
    tickets: 148,
    topDept: 'PHE (Water Supply)',
    ward: 'Kolar Road & Katara Belt',
    status: 'Critical Cluster',
    trend: '-14% post-alert',
  },
  {
    district: 'Indore',
    x: 31,
    y: 63,
    repeatRate: 51,
    tickets: 112,
    topDept: 'Energy (MPMKVVCL)',
    ward: 'Zone 14, Nipania Fringe',
    status: 'High Repeat Density',
    trend: '-9% post-alert',
  },
  {
    district: 'Jabalpur',
    x: 69,
    y: 56,
    repeatRate: 59,
    tickets: 94,
    topDept: 'Revenue',
    ward: 'Patan & Panagar Tehsils',
    status: 'Intervention Active',
    trend: '-31% in pilot',
  },
  {
    district: 'Gwalior',
    x: 52,
    y: 19,
    repeatRate: 44,
    tickets: 76,
    topDept: 'Urban Admin (UADD)',
    ward: 'Ward 28, Morar',
    status: 'Recurring Cycle',
    trend: '-6% baseline',
  },
  {
    district: 'Ujjain',
    x: 29,
    y: 50,
    repeatRate: 48,
    tickets: 63,
    topDept: 'Public Works (PWD)',
    ward: 'Nanakheda Link Road',
    status: 'Intervention Active',
    trend: '-27% in pilot',
  },
];

const PILOT_INTERVENTIONS = [
  {
    id: 'INT-01',
    district: 'Jabalpur',
    department: 'Revenue',
    action: 'Lok Seva Kendra Hindi Phonetic Checklist + Mandatory Deficiency SMS',
    phase: 'Week 7 of 12 (Shadow + Pilot)',
    beforeRepeat: 61,
    afterRepeat: 29,
    closureStatus: 'Verified Impact',
  },
  {
    id: 'INT-02',
    district: 'Ujjain',
    department: 'Public Works (PWD)',
    action: 'Culvert Desilting Before Sub-Base Relay at Nanakheda Link Road',
    phase: 'Week 6 of 12 (Active Field Work)',
    beforeRepeat: 52,
    afterRepeat: 24,
    closureStatus: 'Verified Impact',
  },
  {
    id: 'INT-03',
    district: 'Bhopal',
    department: 'PHE (Water Supply)',
    action: 'Feeder 7B Valve Replacement + 72-Hr Turbidity Verification Gate',
    phase: 'Week 3 of 12 (Pending Approval)',
    beforeRepeat: 64,
    afterRepeat: 48,
    closureStatus: 'In Review',
  },
  {
    id: 'INT-04',
    district: 'Indore',
    department: 'Energy (MPMKVVCL)',
    action: 'Feeder F-19 Load Balancing & Automated Meter Reconciliation',
    phase: 'Week 2 of 12 (Diagnostics Ready)',
    beforeRepeat: 51,
    afterRepeat: 41,
    closureStatus: 'In Review',
  },
];

const SAMPLE_GRIEVANCES = [
  {
    label: 'Hinglish + PII (Water)',
    text: 'Mera naam Rajesh Sharma hai, phone 9826012345. Bhopal Kolar Ward 42 mein 4 din se ganda paani aur kam pressure aa raha hai. Pichli complaint bina check kiye band kar di.',
  },
  {
    label: 'Hindi + Aadhaar PII (Revenue)',
    text: 'पाटन तहसील जबलपुर में मेरा नामांतरण आवेदन 35 दिन से लंबित है। आधार 4521 8890 1234 जमा करने के बाद भी बिना कारण बताए फाइल रोक दी गई।',
  },
  {
    label: 'English (Electricity)',
    text: 'Frequent transformer tripping every night in Nipania Zone 14 Indore and sudden estimated electricity bill of Rs 9200 despite normal usage. Reopening complaint for the 2nd time.',
  },
];

// ============================================================================
// PRIVACY & LOCAL / GEMINI NLP ANALYZER ENGINE
// ============================================================================

function redactPII(rawText) {
  let redacted = rawText;
  const redactions = [];

  // Indian 10-digit mobile numbers (+91 or standalone)
  const phoneRegex = /(?:\+91[-\s]?)?[6-9]\d{9}\b/g;
  if (phoneRegex.test(redacted)) {
    redactions.push('Mobile Number');
    redacted = redacted.replace(phoneRegex, '[REDACTED_PHONE]');
  }

  // 12-digit Aadhaar-like sequences
  const aadhaarRegex = /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g;
  if (aadhaarRegex.test(redacted)) {
    redactions.push('Aadhaar/Govt ID');
    redacted = redacted.replace(aadhaarRegex, '[REDACTED_AADHAAR]');
  }

  // Email addresses
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
  if (emailRegex.test(redacted)) {
    redactions.push('Email');
    redacted = redacted.replace(emailRegex, '[REDACTED_EMAIL]');
  }

  // Common self-identified name patterns in Hindi/Hinglish/English
  const namePatterns = [
    /(?:mera naam|my name is|name[:\s]+)\s*([A-Za-z]+(?:\s+[A-Za-z]+)?)/gi,
    /(?:मेरा नाम)\s+([^\s,।]+(?:\s+[^\s,।]+)?)/g,
  ];
  namePatterns.forEach((regex) => {
    if (regex.test(redacted)) {
      if (!redactions.includes('Complainant Name')) redactions.push('Complainant Name');
      redacted = redacted.replace(regex, (match, captured) =>
        match.replace(captured, '[REDACTED_NAME]')
      );
    }
  });

  return { redactedText: redacted, redactions };
}

function detectLanguage(text) {
  const hasDevanagari = /[\u0900-\u097F]/.test(text);
  const hinglishWords = /\b(paani|pani|bijli|ganda|nahi|hai|mein|kachra|sadak|gaddha|band|mera|naam|pichli)\b/i;
  if (hasDevanagari) return 'Hindi (Devanagari)';
  if (hinglishWords.test(text)) return 'Hinglish (Code-Mixed Hindi/English)';
  return 'English';
}

function localAnalyzeGrievance(redactedText, clusters) {
  const lower = redactedText.toLowerCase();
  const lang = detectLanguage(redactedText);

  let matched = clusters[0];
  let confidence = 0.89;
  let department = 'PHE (Water Supply)';
  let category = 'Water Quality & Low Pressure';
  let rootCause =
    'Pressure drop & negative suction on sub-main feeder valve cycle causing repeated contamination after temporary tanker closure.';
  let preventiveSOP =
    'Link ticket to Cluster RC-BPL-104; prevent auto-closure via tanker; schedule Feeder 7B valve pressure test & 72-hr turbidity audit.';
  let repeatRisk = 'High (84% match to active repeat cluster)';

  if (
    /bijli|light|transformer|bill|meter|voltage|electricity|nipania|power|बिजली|बिल/.test(lower)
  ) {
    matched = clusters.find((c) => c.id === 'RC-IND-209') || clusters[1];
    department = 'Energy (MPMKVVCL)';
    category = 'Transformer Tripping & Estimated Billing';
    confidence = 0.93;
    rootCause =
      'Distribution transformer overload causing smart-meter telemetry dropout and automatic fallback to inflated average billing.';
    preventiveSOP =
      'Attach to Cluster RC-IND-209; freeze estimated bill recovery pending Feeder F-19 load-balancing and manual meter verification.';
    repeatRisk = 'High (88% semantic overlap with Zone 14 feeder cluster)';
  } else if (
    /namantaran|mutation|khasra|patwari|tehsil|zameen|land|नामांतरण|तहसील|खसरा|पेंडिंग/.test(lower)
  ) {
    matched = clusters.find((c) => c.id === 'RC-JBP-315') || clusters[2];
    department = 'Revenue';
    category = 'Delayed Mutation / Land Record Verification';
    confidence = 0.94;
    rootCause =
      'Hindi phonetic mismatch between RCMS registry deed and Bhu-Abhilekh database triggering silent rejection without deficiency SMS.';
    preventiveSOP =
      'Route to Cluster RC-JBP-315; issue itemized SMS deficiency notice to applicant and apply phonetic verification SOP under Lok Seva Guarantee 1.3.';
    repeatRisk = 'Critical (91% match to Patan/Panagar mutation backlog)';
  } else if (
    /kachra|garbage|waste|safai|drain|nala|morar|कचरा|सफाई|नाली/.test(lower)
  ) {
    matched = clusters.find((c) => c.id === 'RC-GWL-402') || clusters[3];
    department = 'Urban Admin (UADD)';
    category = 'Sanitation Route Disruption';
    confidence = 0.88;
    rootCause =
      'Morning market encroachment forces sanitation vehicle route skips, creating recurring secondary dumping hotspots.';
    preventiveSOP =
      'Tag under Cluster RC-GWL-402; shift lane pickup to 06:30 AM e-cart window and verify GPS geo-fence completion.';
    repeatRisk = 'Moderate-High (79% temporal match to Tue/Fri route skip)';
  } else if (
    /sadak|road|pothole|gaddha|culvert|puliya|सड़क|गड्ढा|पुलिया/.test(lower)
  ) {
    matched = clusters.find((c) => c.id === 'RC-UJN-511') || clusters[4];
    department = 'Public Works (PWD)';
    category = 'Recurring Road Subsidence';
    confidence = 0.9;
    rootCause =
      'Blocked sub-surface storm culvert saturates road sub-base, causing repeated failure of cold-mix patch repairs.';
    preventiveSOP =
      'Group under Cluster RC-UJN-511; block superficial patch-only work order and mandate culvert desilting + granular sub-base repair.';
    repeatRisk = 'High (82% geospatial match to repeat patch zone)';
  }

  return {
    engine: 'Built-in Bilingual Root-Cause Engine (Offline-Safe)',
    language: lang,
    department,
    category,
    confidence,
    matchedClusterId: matched.id,
    matchedClusterTitle: matched.title,
    duplicateScore: Math.round(confidence * 100),
    repeatRisk,
    rootCause,
    preventiveSOP,
    guardrailCheck: 'Passed — PII redacted pre-inference; recommendation requires Officer HITL review.',
  };
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function SamadhanAI() {
  const [activeTab, setActiveTab] = useState('clusters');
  const [selectedDistrict, setSelectedDistrict] = useState('All Districts');
  const [selectedDept, setSelectedDept] = useState('All Departments');
  const [timeWindow, setTimeWindow] = useState('Last 30 Days');

  const [clusters, setClusters] = useState(INITIAL_CLUSTERS);
  const [inspectedCluster, setInspectedCluster] = useState(null);
  const [flaggingClusterId, setFlaggingClusterId] = useState(null);
  const [flagNote, setFlagNote] = useState('');
  const [selectedHotspot, setSelectedHotspot] = useState(HOTSPOTS[0]);
  const [showGuardrailsModal, setShowGuardrailsModal] = useState(false);

  // Live AI Analyzer State
  const [grievanceInput, setGrievanceInput] = useState(SAMPLE_GRIEVANCES[0].text);
  const [voiceConsented, setVoiceConsented] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const recognitionRef = useRef(null);

  // Governance Audit Log State
  const [auditLogs, setAuditLogs] = useState([
    {
      id: 'AUD-904',
      time: '10:42 IST',
      actor: 'System Guardrail',
      action: 'Auto-redacted 184 phone numbers & 29 Aadhaar patterns across incoming 181 batch.',
      type: 'privacy',
    },
    {
      id: 'AUD-903',
      time: '09:55 IST',
      actor: 'Dy. Collector (Jabalpur Pilot)',
      action: 'Approved RC-JBP-315 preventive SOP (Lok Seva phonetic check + SMS notice).',
      type: 'approval',
    },
    {
      id: 'AUD-902',
      time: '09:18 IST',
      actor: 'Executive Engineer (Ujjain PWD)',
      action: 'Accepted RC-UJN-511 culvert desilting recommendation; rejected patch-only closure.',
      type: 'approval',
    },
  ]);

  // Filtered clusters based on top bar
  const filteredClusters = useMemo(() => {
    return clusters.filter((c) => {
      const distMatch = selectedDistrict === 'All Districts' || c.district === selectedDistrict;
      const deptMatch = selectedDept === 'All Departments' || c.department === selectedDept;
      return distMatch && deptMatch;
    });
  }, [clusters, selectedDistrict, selectedDept]);

  // Dynamic KPIs reflecting Officer HITL actions
  const kpis = useMemo(() => {
    const activeCount = clusters.filter((c) => c.status === 'Intervention Active').length;
    const refinedCount = clusters.filter((c) => c.status === 'Refined by Officer').length;
    const totalReviewed = activeCount + refinedCount;
    const acceptanceRate = totalReviewed > 0 ? Math.round((activeCount / totalReviewed) * 100) : 84;
    const baseRepeat = 34.2;
    const adjustedRepeat = Math.max(18.5, +(baseRepeat - activeCount * 2.1).toFixed(1));
    const closureRate = Math.min(94, 62 + activeCount * 6);

    return {
      repeatRate: adjustedRepeat,
      activeClusters: filteredClusters.length,
      detectionDays: '3.2 Days',
      closureRate,
      acceptanceRate,
      approvedInterventions: activeCount,
    };
  }, [clusters, filteredClusters]);

  const addAuditLog = (actor, action, type = 'approval') => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')} IST`;
    setAuditLogs((prev) => [
      { id: `AUD-${905 + prev.length}`, time: timeStr, actor, action, type },
      ...prev,
    ]);
  };

  const handleApproveIntervention = (clusterId) => {
    const target = clusters.find((c) => c.id === clusterId);
    setClusters((prev) =>
      prev.map((c) => (c.id === clusterId ? { ...c, status: 'Intervention Active' } : c))
    );
    if (target) {
      addAuditLog(
        `Nodal Officer (${target.district})`,
        `Approved preventive intervention for ${target.id} (${target.department}). Zero adverse punitive triggers.`,
        'approval'
      );
    }
  };

  const handleSubmitFlag = (clusterId) => {
    if (!flagNote.trim()) return;
    const target = clusters.find((c) => c.id === clusterId);
    setClusters((prev) =>
      prev.map((c) =>
        c.id === clusterId
          ? { ...c, status: 'Refined by Officer', officerNote: flagNote.trim() }
          : c
      )
    );
    if (target) {
      addAuditLog(
        `Nodal Officer (${target.district})`,
        `Flagged/refined root cause on ${target.id}: "${flagNote.trim()}" (fed back to model review queue).`,
        'feedback'
      );
    }
    setFlaggingClusterId(null);
    setFlagNote('');
  };

  // Optional Consented Speech-to-Text
  const toggleVoiceInput = () => {
    if (!voiceConsented) return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Your browser does not support Web Speech API. Please type or paste a grievance.');
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'hi-IN';
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setGrievanceInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      setIsListening(false);
      addAuditLog(
        'Voice Intake Module',
        'Consented Hindi/English speech-to-text transcription completed; audio discarded after text capture.',
        'privacy'
      );
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  // Live Grievance Analysis (Client-Side PII Redaction -> Optional Gemini API -> Guaranteed Local Fallback)
  const runLiveAnalysis = async () => {
    if (!grievanceInput.trim()) return;
    setIsAnalyzing(true);

    const { redactedText, redactions } = redactPII(grievanceInput.trim());
    const apiKey = import.meta.env?.VITE_GEMINI_API_KEY;

    // Slight delay for clean UX feedback
    await new Promise((r) => setTimeout(r, 450));

    let result = localAnalyzeGrievance(redactedText, clusters);

    if (apiKey) {
      try {
        const prompt = `You are SamadhanAI for Madhya Pradesh CM Helpline 181. Analyze this already PII-redacted citizen grievance (Hindi/Hinglish/English) and return ONLY strict JSON with keys: department, category, rootCause, preventiveSOP, repeatRisk. Grievance: "${redactedText}"`;
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: 'application/json' },
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          const textPayload = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (textPayload) {
            const parsed = JSON.parse(textPayload);
            result = {
              ...result,
              engine: 'Gemini API + Redacted Context Pipeline',
              department: parsed.department || result.department,
              category: parsed.category || result.category,
              rootCause: parsed.rootCause || result.rootCause,
              preventiveSOP: parsed.preventiveSOP || result.preventiveSOP,
              repeatRisk: parsed.repeatRisk || result.repeatRisk,
            };
          }
        }
      } catch {
        // Gracefully falls back to built-in bilingual engine
      }
    }

    setAnalysisResult({
      ...result,
      redactedText,
      redactions,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });

    addAuditLog(
      'Live Analyzer',
      `Processed ${result.language} grievance (${redactions.length} PII entities redacted). Mapped to ${result.matchedClusterId}.`,
      'privacy'
    );
    setIsAnalyzing(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-amber-500/30">
      {/* =====================================================================
          TOP INSTITUTIONAL CONTEXT BAR
      ===================================================================== */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-slate-950 shadow-lg shadow-amber-500/20">
                <Scale className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-bold tracking-tight text-white">SamadhanAI</h1>
                  <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                    CM Helpline 181 • MP Pilot
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Grievance Root-Cause Intelligence &amp; Repeat-Complaint Prevention Layer
                </p>
              </div>
            </div>

            {/* Guardrails Live Status Button */}
            <button
              onClick={() => setShowGuardrailsModal(true)}
              className="flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/20"
            >
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Guardrails Active: PII Redacted • HITL Only</span>
              <Info className="h-3.5 w-3.5 opacity-75" />
            </button>
          </div>

          {/* Filter Strip */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                <SlidersHorizontal className="h-3.5 w-3.5" /> Scope:
              </span>
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
              >
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>

              <select
                value={timeWindow}
                onChange={(e) => setTimeWindow(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
              >
                {TIME_WINDOWS.map((tw) => (
                  <option key={tw} value={tw}>
                    {tw}
                  </option>
                ))}
              </select>
            </div>

            <div className="text-[11px] text-slate-400">
              Dataset: <span className="text-slate-300">De-identified Synthetic MP Pilot Cohort</span> • Baseline figures subject to dept verification
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* =====================================================================
            EXECUTIVE KPI OVERVIEW STRIP
        ===================================================================== */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Repeat Complaint Rate</span>
              <TrendingDown className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-white">{kpis.repeatRate}%</span>
              <span className="text-xs font-medium text-emerald-400">
                ↓ from 34.2%
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">Primary outcome metric (not speed alone)</p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Systemic Clusters</span>
              <Layers className="h-4 w-4 text-amber-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-white">{kpis.activeClusters}</span>
              <span className="text-xs text-amber-300">in current filter</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">493 linked tickets grouped by root cause</p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Time to Detect Issue</span>
              <Clock className="h-4 w-4 text-sky-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-white">{kpis.detectionDays}</span>
              <span className="text-xs text-sky-400">vs 19.0d manual</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">Early spike alert before mass reopens</p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Action Closure Rate</span>
              <ClipboardCheck className="h-4 w-4 text-violet-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-white">{kpis.closureRate}%</span>
              <span className="text-xs text-violet-300">{kpis.approvedInterventions} active SOPs</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">Preventive fixes verified post-72 hrs</p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Officer Acceptance</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-white">{kpis.acceptanceRate}%</span>
              <span className="text-xs text-slate-400">F1: 0.91</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">Human-in-the-loop officer feedback loop</p>
          </div>
        </section>

        {/* =====================================================================
            NAVIGATION TABS
        ===================================================================== */}
        <nav className="mt-6 flex flex-wrap gap-2 border-b border-slate-800 pb-3">
          {[
            { id: 'clusters', label: 'Root-Cause Clusters & Officer Loop', icon: Layers },
            { id: 'geospatial', label: 'Geospatial Repeat Hotspots', icon: MapPin },
            { id: 'analyzer', label: 'Live Bilingual AI Analyzer', icon: Sparkles },
            { id: 'governance', label: 'Interventions & Pilot Governance', icon: ShieldCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* =====================================================================
            TAB 1: ROOT-CAUSE CLUSTERS & OFFICER FEEDBACK LOOP
        ===================================================================== */}
        {activeTab === 'clusters' && (
          <section className="mt-6 space-y-4">
            {filteredClusters.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-10 text-center text-sm text-slate-400">
                No active root-cause clusters match the selected District and Department filter.
              </div>
            ) : (
              filteredClusters.map((cluster) => (
                <div
                  key={cluster.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 transition hover:border-slate-700"
                >
                  {/* Cluster Header */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs font-semibold text-amber-400">
                          {cluster.id}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            cluster.severity === 'Critical'
                              ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                              : cluster.severity === 'High'
                              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                              : 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                          }`}
                        >
                          {cluster.severity} Priority
                        </span>
                        <span className="flex items-center gap-1 text-xs text-slate-400">
                          <MapPin className="h-3.5 w-3.5 text-slate-500" />
                          {cluster.district} • {cluster.ward}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-slate-400">
                          <Building2 className="h-3.5 w-3.5 text-slate-500" />
                          {cluster.department}
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-bold text-white sm:text-lg">
                        {cluster.title}
                      </h3>
                      <p className="text-xs text-slate-400">{cluster.hindiTitle}</p>
                    </div>

                    {/* Status Pill */}
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        cluster.status === 'Intervention Active'
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'
                          : cluster.status === 'Refined by Officer'
                          ? 'bg-violet-500/15 text-violet-300 border border-violet-500/40'
                          : 'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}
                    >
                      {cluster.status}
                    </span>
                  </div>

                  {/* Quick Signal Badges */}
                  <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    <div className="rounded-lg bg-slate-950/70 p-2.5 border border-slate-800/80">
                      <div className="text-[11px] text-slate-400">Linked Grievances</div>
                      <div className="text-sm font-bold text-white">{cluster.ticketCount} tickets</div>
                    </div>
                    <div className="rounded-lg bg-slate-950/70 p-2.5 border border-slate-800/80">
                      <div className="text-[11px] text-slate-400">Repeat / Reopen Rate</div>
                      <div className="text-sm font-bold text-rose-400">
                        {cluster.repeatRate}% ({cluster.reopenCount} reopened)
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-950/70 p-2.5 border border-slate-800/80">
                      <div className="text-[11px] text-slate-400">Avg Resolution vs SLA</div>
                      <div className="text-sm font-bold text-amber-300">
                        {cluster.avgResolutionDays}d vs {cluster.slaDays}d SLA
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-950/70 p-2.5 border border-slate-800/80">
                      <div className="text-[11px] text-slate-400">Projected Repeat Drop</div>
                      <div className="text-sm font-bold text-emerald-400">
                        -{cluster.estimatedRepeatDrop}% in 4 weeks
                      </div>
                    </div>
                  </div>

                  {/* Symptom vs Root Cause vs Preventive Intervention */}
                  <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-3">
                    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        1. Surface Symptom (Ticket-Level)
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                        {cluster.surfaceSymptom}
                      </p>
                    </div>

                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                        2. Systemic Root Cause (AI Cluster)
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                        {cluster.rootCause}
                      </p>
                    </div>

                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                        3. Recommended Preventive SOP
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                        {cluster.intervention}
                      </p>
                    </div>
                  </div>

                  {/* Explainable Signals + Rule Mapping */}
                  <div className="mt-3 rounded-xl border border-slate-800/80 bg-slate-950/40 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-sky-300">
                        Explainable Evidence Signals
                      </span>
                      <span className="text-[11px] text-slate-400">{cluster.ruleRef}</span>
                    </div>
                    <ul className="mt-2 space-y-1 text-xs text-slate-300">
                      {cluster.explainability.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                    {cluster.officerNote && (
                      <div className="mt-2.5 rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-xs text-violet-200">
                        <strong>Officer Refinement Note:</strong> {cluster.officerNote}
                      </div>
                    )}
                  </div>

                  {/* Officer Feedback Loop Actions */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => handleApproveIntervention(cluster.id)}
                        disabled={cluster.status === 'Intervention Active'}
                        className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                          cluster.status === 'Intervention Active'
                            ? 'cursor-default bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        {cluster.status === 'Intervention Active'
                          ? 'Intervention Approved & Tracked'
                          : 'Accept & Launch Preventive SOP'}
                      </button>

                      <button
                        onClick={() =>
                          setFlaggingClusterId(
                            flaggingClusterId === cluster.id ? null : cluster.id
                          )
                        }
                        className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
                      >
                        <Flag className="h-3.5 w-3.5 text-amber-400" />
                        Flag / Refine Root Cause
                      </button>

                      <button
                        onClick={() => setInspectedCluster(cluster)}
                        className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-500 hover:text-white"
                      >
                        <Eye className="h-3.5 w-3.5 text-sky-400" />
                        Inspect Redacted Tickets ({cluster.sampleTickets.length})
                      </button>
                    </div>

                    <span className="text-[11px] text-slate-500">
                      Detected in {cluster.detectedInDays} days • Advisory Only (HITL)
                    </span>
                  </div>

                  {/* Inline Officer Flag/Refine Box */}
                  {flaggingClusterId === cluster.id && (
                    <div className="mt-3 flex flex-col gap-2 rounded-xl border border-slate-700 bg-slate-950 p-3 sm:flex-row">
                      <input
                        type="text"
                        value={flagNote}
                        onChange={(e) => setFlagNote(e.target.value)}
                        placeholder="Enter field officer feedback (e.g., 'Leak is on secondary sub-line 7C, not main valve')..."
                        className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                      />
                      <button
                        onClick={() => handleSubmitFlag(cluster.id)}
                        className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400"
                      >
                        Submit Feedback
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </section>
        )}

        {/* =====================================================================
            TAB 2: GEOSPATIAL HOTSPOT & REPEAT-LOCATION MAP
        ===================================================================== */}
        {activeTab === 'geospatial' && (
          <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Interactive Madhya Pradesh Spatial Schematic */}
            <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-white">
                    Madhya Pradesh Repeat-Complaint Hotspot Map (5-District Pilot)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Click any district pulse node to inspect ward-level repeat density &amp; systemic cause.
                  </p>
                </div>
                <span className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-[11px] text-slate-300">
                  Ward-Aggregated Geo-Privacy Enabled
                </span>
              </div>

              <div className="relative mt-4 h-80 w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950 sm:h-96">
                {/* Subtle Coordinate Grid */}
                <div
                  className="absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, #334155 1px, transparent 1px), linear-gradient(to bottom, #334155 1px, transparent 1px)',
                    backgroundSize: '36px 36px',
                  }}
                />

                {/* Stylized MP Boundary Silhouette */}
                <svg
                  viewBox="0 0 100 100"
                  className="absolute inset-0 h-full w-full"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M 46,10 L 58,12 L 62,24 L 74,34 L 88,42 L 85,58 L 72,68 L 58,74 L 40,78 L 22,74 L 14,58 L 20,44 L 34,36 L 40,22 Z"
                    fill="rgba(30, 41, 59, 0.55)"
                    stroke="rgba(148, 163, 184, 0.35)"
                    strokeWidth="0.8"
                  />
                </svg>

                {/* Interactive Hotspot Markers */}
                {HOTSPOTS.map((spot) => {
                  const isSelected = selectedHotspot.district === spot.district;
                  const isCritical = spot.repeatRate >= 58;
                  return (
                    <button
                      key={spot.district}
                      onClick={() => setSelectedHotspot(spot)}
                      style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                      className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                    >
                      <span
                        className={`absolute -inset-3 rounded-full opacity-35 animate-ping ${
                          isCritical ? 'bg-rose-500' : 'bg-amber-500'
                        }`}
                      />
                      <span
                        className={`relative flex h-6 w-6 items-center justify-center rounded-full border-2 text-[10px] font-bold shadow-lg transition ${
                          isSelected
                            ? 'scale-125 border-white bg-amber-400 text-slate-950'
                            : isCritical
                            ? 'border-rose-300 bg-rose-600 text-white'
                            : 'border-amber-300 bg-amber-600 text-slate-950'
                        }`}
                      >
                        {spot.repeatRate}
                      </span>
                      <span className="mt-1 block whitespace-nowrap rounded bg-slate-900/90 px-2 py-0.5 text-[11px] font-semibold text-white border border-slate-700">
                        {spot.district}
                      </span>
                    </button>
                  );
                })}

                {/* Map Legend */}
                <div className="absolute bottom-3 left-3 flex flex-wrap gap-3 rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-1.5 text-[11px] text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Critical Repeat (&gt;58%)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> High Repeat (40–57%)
                  </span>
                </div>
              </div>
            </div>

            {/* Selected Hotspot Diagnostic Panel */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                    District Diagnostic
                  </span>
                  <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] text-slate-300">
                    {selectedHotspot.status}
                  </span>
                </div>
                <h3 className="mt-2 text-2xl font-bold text-white">{selectedHotspot.district}</h3>
                <p className="text-xs text-slate-400">{selectedHotspot.ward}</p>

                <div className="mt-5 space-y-3">
                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                    <div className="text-xs text-slate-400">Repeat-Complaint Density</div>
                    <div className="mt-1 flex items-baseline justify-between">
                      <span className="text-xl font-bold text-rose-400">
                        {selectedHotspot.repeatRate}%
                      </span>
                      <span className="text-xs font-medium text-emerald-400">
                        {selectedHotspot.trend}
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-500 to-rose-500"
                        style={{ width: `${selectedHotspot.repeatRate}%` }}
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                    <div className="text-xs text-slate-400">Primary Affected Department</div>
                    <div className="mt-1 text-sm font-semibold text-white">
                      {selectedHotspot.topDept}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                    <div className="text-xs text-slate-400">Active Clustered Volume</div>
                    <div className="mt-1 text-sm font-semibold text-white">
                      {selectedHotspot.tickets} de-identified complaints
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedDistrict(selectedHotspot.district);
                  setActiveTab('clusters');
                }}
                className="mt-5 w-full rounded-xl bg-amber-500 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
              >
                Inspect {selectedHotspot.district} Root-Cause Clusters →
              </button>
            </div>
          </section>
        )}

        {/* =====================================================================
            TAB 3: LIVE BILINGUAL AI GRIEVANCE ANALYZER
        ===================================================================== */}
        {activeTab === 'analyzer' && (
          <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Input Panel */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-white">
                    Live Hindi / Hinglish / English Grievance Intake Tester
                  </h2>
                  <p className="text-xs text-slate-400">
                    Tests automated PII redaction, duplicate cluster matching, and preventive SOP generation.
                  </p>
                </div>
                <Lock className="h-5 w-5 text-emerald-400 shrink-0" />
              </div>

              {/* Quick Sample Presets */}
              <div className="mt-4 flex flex-wrap gap-2">
                {SAMPLE_GRIEVANCES.map((sample, i) => (
                  <button
                    key={i}
                    onClick={() => setGrievanceInput(sample.text)}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition hover:border-amber-500 hover:text-amber-300"
                  >
                    Load: {sample.label}
                  </button>
                ))}
              </div>

              <textarea
                rows={5}
                value={grievanceInput}
                onChange={(e) => setGrievanceInput(e.target.value)}
                placeholder="Type or paste a CM Helpline 181 complaint in Hindi, Hinglish, or English..."
                className="mt-3 w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 text-sm text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
              />

              {/* Consented Speech-to-Text Control */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={voiceConsented}
                    onChange={(e) => setVoiceConsented(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-600 accent-amber-500"
                  />
                  <span>Citizen voice transcription consent verified</span>
                </label>

                <button
                  onClick={toggleVoiceInput}
                  disabled={!voiceConsented}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    !voiceConsented
                      ? 'cursor-not-allowed bg-slate-800 text-slate-500'
                      : isListening
                      ? 'bg-rose-500 text-white animate-pulse'
                      : 'bg-slate-800 text-amber-300 hover:bg-slate-700'
                  }`}
                >
                  {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                  {isListening ? 'Listening (hi-IN)...' : 'Consented Voice Input'}
                </button>
              </div>

              <button
                onClick={runLiveAnalysis}
                disabled={isAnalyzing || !grievanceInput.trim()}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-400 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {isAnalyzing
                  ? 'Redacting PII & Matching Root-Cause Clusters...'
                  : 'Run PII Redaction & Root-Cause Intelligence'}
              </button>
            </div>

            {/* Output Panel */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
              <h2 className="text-base font-bold text-white">Explainable AI Intelligence Output</h2>
              <p className="text-xs text-slate-400">
                PII is stripped client-side before clustering or optional Gemini API inference.
              </p>

              {!analysisResult ? (
                <div className="mt-10 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 p-8 text-center">
                  <Sparkles className="h-8 w-8 text-amber-400/70" />
                  <p className="mt-3 text-sm font-medium text-slate-300">
                    Click &ldquo;Run PII Redaction &amp; Root-Cause Intelligence&rdquo; to test live.
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Try including a 10-digit phone number or 12-digit Aadhaar number to see live masking.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-3.5">
                  {/* PII Redaction Proof */}
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                        <ShieldCheck className="h-4 w-4" /> Step 1: De-Identified Text
                      </span>
                      <span className="text-[11px] text-emerald-400">
                        {analysisResult.redactions.length > 0
                          ? `Redacted: ${analysisResult.redactions.join(', ')}`
                          : 'No direct PII detected'}
                      </span>
                    </div>
                    <p className="mt-2 rounded-lg bg-slate-950/80 p-2.5 font-mono text-xs text-slate-200">
                      {analysisResult.redactedText}
                    </p>
                  </div>

                  {/* Taxonomy & Duplicate Detection */}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                      <div className="text-[11px] text-slate-400">Language &amp; Department</div>
                      <div className="mt-1 text-xs font-bold text-white">
                        {analysisResult.department}
                      </div>
                      <div className="text-[11px] text-sky-300">{analysisResult.language}</div>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                      <div className="text-[11px] text-slate-400">Near-Duplicate Cluster Match</div>
                      <div className="mt-1 text-xs font-bold text-amber-300">
                        {analysisResult.matchedClusterId} ({analysisResult.duplicateScore}% match)
                      </div>
                      <div className="text-[11px] text-rose-300">{analysisResult.repeatRisk}</div>
                    </div>
                  </div>

                  {/* Root Cause & SOP */}
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                      Likely Service-Delivery Root Cause
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-200">
                      {analysisResult.rootCause}
                    </p>
                  </div>

                  <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-3.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                      Recommended Preventive Intervention (Advisory)
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-200">
                      {analysisResult.preventiveSOP}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Engine: {analysisResult.engine}</span>
                    <span>{analysisResult.timestamp}</span>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* =====================================================================
            TAB 4: INTERVENTION TRACKER & PILOT GOVERNANCE
        ===================================================================== */}
        {activeTab === 'governance' && (
          <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Pre vs Post Intervention Impact */}
            <div className="lg:col-span-2 space-y-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-white">
                      8–12 Week District Pilot — Repeat Complaint Reduction Tracker
                    </h2>
                    <p className="text-xs text-slate-400">
                      Shadow-mode historical calibration followed by officer-approved preventive SOPs.
                    </p>
                  </div>
                  <BarChart3 className="h-5 w-5 text-amber-400" />
                </div>

                <div className="mt-5 space-y-4">
                  {PILOT_INTERVENTIONS.map((item) => {
                    const drop = item.beforeRepeat - item.afterRepeat;
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-slate-800 bg-slate-950/70 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-mono text-xs font-semibold text-amber-400">
                              {item.id} • {item.district} ({item.department})
                            </span>
                            <h4 className="text-sm font-semibold text-white">{item.action}</h4>
                          </div>
                          <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                            -{drop} pts repeat drop
                          </span>
                        </div>

                        <div className="mt-3 space-y-2">
                          <div>
                            <div className="flex justify-between text-[11px] text-slate-400">
                              <span>Baseline Repeat Rate (Pre-SOP)</span>
                              <span>{item.beforeRepeat}%</span>
                            </div>
                            <div className="mt-1 h-2 w-full rounded-full bg-slate-800">
                              <div
                                className="h-full rounded-full bg-rose-500/80"
                                style={{ width: `${item.beforeRepeat}%` }}
                              />
                            </div>
                          </div>

                          <div>
                            <div className="flex justify-between text-[11px] text-slate-300">
                              <span>Post-Intervention Repeat Rate ({item.phase})</span>
                              <span className="font-bold text-emerald-400">
                                {item.afterRepeat}%
                              </span>
                            </div>
                            <div className="mt-1 h-2 w-full rounded-full bg-slate-800">
                              <div
                                className="h-full rounded-full bg-emerald-500"
                                style={{ width: `${item.afterRepeat}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Governance Audit Log */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-400" />
                <h2 className="text-base font-bold text-white">Governance &amp; HITL Audit Log</h2>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Every redaction, officer approval, and model refinement is immutably logged.
              </p>

              <div className="mt-4 space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="font-mono text-amber-400">{log.id}</span>
                      <span>{log.time}</span>
                    </div>
                    <div className="mt-1 font-semibold text-slate-200">{log.actor}</div>
                    <p className="mt-0.5 text-slate-400 leading-relaxed">{log.action}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* =====================================================================
          MODAL 1: INSPECT LINKED REDACTED TICKETS
      ===================================================================== */}
      {inspectedCluster && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono text-xs text-amber-400">{inspectedCluster.id}</span>
                <h3 className="text-lg font-bold text-white">
                  De-Identified Sample Tickets ({inspectedCluster.district})
                </h3>
                <p className="text-xs text-slate-400">
                  All complainant names, phone numbers, and government IDs are redacted prior to officer view.
                </p>
              </div>
              <button
                onClick={() => setInspectedCluster(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 max-h-96 overflow-y-auto">
              {inspectedCluster.sampleTickets.map((t) => (
                <div
                  key={t.id}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span className="font-mono font-semibold text-sky-400">{t.id}</span>
                    <span>
                      {t.date} • {t.lang} •{' '}
                      <strong className="text-rose-400">Reopened {t.reopened}×</strong>
                    </span>
                  </div>
                  <p className="mt-2 leading-relaxed text-slate-200">{t.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL 2: SAFETY, LEGAL & GOVERNANCE GUARDRAILS
      ===================================================================== */}
      {showGuardrailsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-emerald-500/40 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-6 w-6 text-emerald-400" />
                <h3 className="text-lg font-bold text-white">
                  Safety, Legal &amp; Governance Guardrails
                </h3>
              </div>
              <button
                onClick={() => setShowGuardrailsModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <ul className="mt-4 space-y-3 text-xs text-slate-300">
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  <strong className="text-white">Zero Automated Adverse Action:</strong> The system
                  never issues disciplinary notices against field officers or auto-rejects citizen
                  complaints. Every SOP requires Human-in-the-Loop (HITL) officer review.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  <strong className="text-white">Pre-Inference PII Redaction:</strong> Names, mobile
                  numbers, and Aadhaar-like identifiers are masked before analytics or LLM API calls.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  <strong className="text-white">Consented Speech-to-Text Only:</strong> Voice
                  transcription is disabled unless explicit citizen consent is checked.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  <strong className="text-white">Auditability &amp; Ward-Level Aggregation:</strong>{' '}
                  Geospatial maps aggregate at ward/block level to protect individual complainant
                  identities.
                </span>
              </li>
            </ul>

            <button
              onClick={() => setShowGuardrailsModal(false)}
              className="mt-5 w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
            >
              Understood
            </button>
          </div>
        </div>
      )}
    </div>
  );
}