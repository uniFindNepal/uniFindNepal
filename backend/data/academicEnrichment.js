const ACADEMIC_CATEGORIES = [
  {
    id: 'it-computer-science',
    name: 'IT / Computer Science',
    shortDesc: 'Software, Information Technology, Computer Science, AI, and Digital Systems'
  },
  {
    id: 'engineering',
    name: 'Engineering',
    shortDesc: 'Civil, Computer, Electrical, Electronics, Mechanical, and Technical Engineering'
  },
  {
    id: 'medical-health',
    name: 'Medical / Health',
    shortDesc: 'MBBS, Nursing, Pharmacy, Public Health, Dentistry, Ayurveda, and Allied Health'
  },
  {
    id: 'management',
    name: 'Management',
    shortDesc: 'BBA, BBS, BBM, MBA, Commerce, Finance, Accounting, and Public Administration'
  },
  {
    id: 'education',
    name: 'Education',
    shortDesc: 'B.Ed., M.Ed., Teacher Education, Curriculum Design, and Educational Leadership'
  },
  {
    id: 'agriculture',
    name: 'Agriculture',
    shortDesc: 'Agriculture, Agronomy, Horticulture, Forestry, Veterinary, and Wildlife Conservation'
  },
  {
    id: 'science',
    name: 'Science',
    shortDesc: 'Physics, Chemistry, Mathematics, Biology, Microbiology, Statistics, and Research'
  },
  {
    id: 'law',
    name: 'Law',
    shortDesc: 'LLB, BA LLB, LLM, Constitutional Law, and Legal Studies'
  },
  {
    id: 'humanities-social-sciences',
    name: 'Humanities / Social Sciences',
    shortDesc: 'Arts, Languages, Psychology, Economics, Social Work, Development, and Buddhist/Sanskrit Studies'
  }
];

const OFFICIAL_WEBSITES = {
  U01: { url: 'https://tu.edu.np', verifiedDate: '2026-11' },
  U02: { url: 'https://nsu.edu.np', verifiedDate: '2026-11' },
  U03: { url: 'https://ku.edu.np', verifiedDate: '2026-11' },
  U04: { url: 'https://pu.edu.np', verifiedDate: '2026-11' },
  U05: { url: 'https://lbu.edu.np', verifiedDate: '2026-11' },
  U06: { url: 'https://afu.edu.np', verifiedDate: '2026-11' },
  U07: { url: 'https://mu.edu.np', verifiedDate: '2026-11' },
  U08: { url: 'https://nou.edu.np', verifiedDate: '2026-11' },
  U09: { url: 'https://rju.edu.np', verifiedDate: '2026-11' },
  U10: { url: 'https://mbust.edu.np', verifiedDate: '2026-11' },
  U11: { url: 'https://fwu.edu.np', verifiedDate: '2026-11' },
  U15: { url: 'https://purbuniv.edu.np', verifiedDate: '2026-11' },
  U16: { url: 'https://mtu.edu.np', verifiedDate: '2026-11' },
  U17: { url: 'https://gandakiuniversity.edu.np', verifiedDate: '2026-11' },
  U18: { url: 'https://mau.edu.np', verifiedDate: '2026-11' },
  U19: { url: 'https://madheshuniversity.edu.np', verifiedDate: '2026-11' },
  U20: { url: 'https://ltu.edu.np', verifiedDate: '2026-11' },
  U21: { url: 'https://bpu.edu.np', verifiedDate: '2026-11' }
};

// Verified published national rankings (EduRank + THE World University Rankings where listed).
const UNIVERSITY_RANKINGS = {
  U01: { nepalRank: 1, globalBand: 'THE World 1801–2000', source: 'EduRank & Times Higher Education' },
  U03: { nepalRank: 2, globalBand: 'THE World 1801–2000', source: 'EduRank & Times Higher Education' },
  U04: { nepalRank: 3, globalBand: null, source: 'EduRank' },
  U06: { nepalRank: 4, globalBand: null, source: 'EduRank' },
  U15: { nepalRank: 5, globalBand: null, source: 'EduRank' },
  U11: { nepalRank: 6, globalBand: null, source: 'EduRank' },
  U05: { nepalRank: 7, globalBand: null, source: 'EduRank' },
  U07: { nepalRank: 8, globalBand: null, source: 'EduRank' },
  U02: { nepalRank: 9, globalBand: null, source: 'EduRank' }
};

function getUniversityRanking(universityId) {
  const entry = UNIVERSITY_RANKINGS[universityId];
  if (!entry) {
    return {
      status: 'unranked',
      nepalRank: null,
      globalBand: null,
      source: 'Not yet indexed in national rankings'
    };
  }
  return {
    status: 'ranked',
    ...entry
  };
}

// Returns verified national fee ceilings where published; otherwise marks as unavailable.
function getCourseFeeInfo(courseName, facultyName) {
  const c = String(courseName || '').toLowerCase();
  const f = String(facultyName || '').toLowerCase();

  if (c === 'mbbs') {
    return {
      status: 'verified',
      currency: 'NPR',
      tuitionDisplay: 'NPR 4,168,090 (Inside Kathmandu Valley) / NPR 4,595,720 (Outside Valley)',
      feeType: 'Total regulated undergraduate tuition ceiling (Scholarship seats available via MECEE-BL)',
      source: 'Medical Education Commission (MEC), Government of Nepal',
      lastVerified: 'November 2026'
    };
  }

  if (c === 'dentistry') {
    return {
      status: 'verified',
      currency: 'NPR',
      tuitionDisplay: 'NPR 2,092,290 (Regulated BDS tuition ceiling)',
      feeType: 'Total regulated undergraduate tuition ceiling',
      source: 'Medical Education Commission (MEC), Government of Nepal',
      lastVerified: 'November 2026'
    };
  }

  if (c === 'bams') {
    return {
      status: 'verified',
      currency: 'NPR',
      tuitionDisplay: 'NPR 1,132,390 (Regulated BAMS tuition ceiling)',
      feeType: 'Total regulated undergraduate tuition ceiling',
      source: 'Medical Education Commission (MEC), Government of Nepal',
      lastVerified: 'November 2026'
    };
  }

  if (
    f.includes('engineering (ioe') &&
    (c.includes('civil engineering') ||
      c.includes('computer engineering') ||
      c.includes('electrical engineering') ||
      c.includes('electronics engineering') ||
      c.includes('mechanical engineering'))
  ) {
    return {
      status: 'verified',
      currency: 'NPR',
      tuitionDisplay: 'Approx. NPR 56,700 (Regular / Merit Track) to NPR 490,000 (Full-Fee Track at IOE Constituent Campuses); ~NPR 750,000–950,000 at KU',
      feeType: '4-Year Bachelor of Engineering (BE) total constituent campus tuition (excluding hostel & exam fees)',
      source: 'TU Institute of Engineering (IOE) & Kathmandu University Official Fee Schedules',
      lastVerified: 'November 2026'
    };
  }

  return {
    status: 'unavailable',
    currency: 'NPR',
    tuitionDisplay: 'Not centrally standardized — varies by university, campus, and scholarship track',
    feeType: 'Contact the offering constituent campus or university admissions office for current semester fee structure',
    source: 'Not yet verified in central registry',
    lastVerified: null
  };
}

function classifyCourseCategories(courseName, facultyName) {
  const c = String(courseName || '').toLowerCase();
  const f = String(facultyName || '').toLowerCase();
  const matched = new Set();

  if (
    /\b(computer science|computer engineering|computer applications|b\.tech in it|b\.tech in cs|bachelor of it|it and other)\b/i.test(c) ||
    (c === 'technology' && (f.includes('information technology') || f.includes('science & technology')))
  ) {
    matched.add('IT / Computer Science');
  }

  if (
    /\b(engineering|b\.tech in civil|technical programmes)\b/i.test(c) ||
    (c.includes('programmes within') && f.includes('engineering'))
  ) {
    matched.add('Engineering');
  }

  if (
    /\b(mbbs|clinical medicine|medical|medicine|nursing|midwifery|bams|ayurvedic|dentistry|pharmacy|public health|physiotherapy|laboratory technology|health sciences|allied health)\b/i.test(c)
  ) {
    matched.add('Medical / Health');
  }

  if (
    /\b(bbs|bba|bbm|mba|management|accounting|finance|commerce|public administration|sports management)\b/i.test(c)
  ) {
    matched.add('Management');
  }

  if (/\b(b\.ed|education|teacher|curriculum|educational leadership)\b/i.test(c)) {
    matched.add('Education');
  }

  if (
    /\b(agriculture|agronomy|horticulture|plant protection|soil science|animal science|forestry|natural resource|wildlife|environmental conservation|veterinary|fisheries|biotechnology)\b/i.test(c)
  ) {
    matched.add('Agriculture');
  }

  if (
    /\b(mathematics|physics|chemistry|biology|microbiology|statistics|b\.sc|science|interdisciplinary research)\b/i.test(c) &&
    !c.includes('social science') &&
    !c.includes('health science') &&
    !c.includes('animal science') &&
    !c.includes('soil science') &&
    !c.includes('veterinary science') &&
    !c.includes('computer science')
  ) {
    matched.add('Science');
  }

  if (/\b(llb|law|legal studies)\b/i.test(c)) {
    matched.add('Law');
  }

  if (
    /\b(ba\b|languages|translation|fine arts|painting|sculpture|social sciences|sanskrit|vedic|philosophy|grammar|literature|traditional knowledge|humanities|development studies|social work|psychology|economics|buddhist|pali|liberal arts)\b/i.test(c)
  ) {
    matched.add('Humanities / Social Sciences');
  }

  // Fall back to faculty name for broad umbrella course entries
  if (matched.size === 0) {
    if (f.includes('engineering')) matched.add('Engineering');
    if (f.includes('management')) matched.add('Management');
    if (f.includes('health') || f.includes('medicine') || f.includes('ayurveda')) matched.add('Medical / Health');
    if (f.includes('agriculture') || f.includes('forestry')) matched.add('Agriculture');
    if (f.includes('education')) matched.add('Education');
    if (f.includes('law')) matched.add('Law');
    if (f.includes('science')) matched.add('Science');
    if (f.includes('humanities') || f.includes('liberal arts') || f.includes('sanskrit') || f.includes('buddhist')) {
      matched.add('Humanities / Social Sciences');
    }
  }

  return Array.from(matched);
}

function toSlug(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Appends -2, -3 only on duplicate names so internal DB IDs stay out of public URLs.
function buildUniqueSlugs(rows, nameField, idField) {
  const counts = {};
  const slugById = {};
  for (const r of rows) {
    const base = toSlug(r[nameField]);
    counts[base] = (counts[base] || 0) + 1;
    slugById[r[idField]] = counts[base] === 1 ? base : `${base}-${counts[base]}`;
  }
  return slugById;
}

async function getCampusSlugMap(pool) {
  const [rows] = await pool.query('SELECT Campus_ID, Campus_Name FROM CAMPUS ORDER BY Campus_ID ASC');
  return buildUniqueSlugs(rows, 'Campus_Name', 'Campus_ID');
}

async function getCourseSlugMap(pool) {
  const [rows] = await pool.query('SELECT Course_ID, Course_Name FROM FACULTY_COURSE ORDER BY Course_ID ASC');
  return buildUniqueSlugs(rows, 'Course_Name', 'Course_ID');
}

function expandStudentSearchTerms(rawQuery) {
  const q = String(rawQuery || '').trim().toLowerCase();
  if (!q) return [];
  const terms = new Set([q]);

  const synonymMap = {
    'it': ['information technology', 'computer science', 'computer engineering', 'computer applications', 'b.tech in it'],
    'cs': ['computer science', 'computer engineering', 'b.tech in cs'],
    'csit': ['computer science', 'information technology', 'science & technology'],
    'bca': ['computer applications', 'computer science', 'humanities'],
    'bit': ['bachelor of it', 'b.tech in it', 'computer science'],
    'be': ['engineering', 'civil engineering', 'computer engineering', 'electrical engineering', 'electronics engineering', 'mechanical engineering'],
    'ioe': ['engineering', 'pulchowk', 'thapathali', 'purwanchal', 'pashchimanchal', 'chitwan engineering'],
    'iom': ['medicine', 'mbbs', 'nursing', 'maharajgunj'],
    'doctor': ['mbbs', 'clinical medicine', 'medicine', 'bams', 'dentistry'],
    'medical': ['mbbs', 'medicine', 'nursing', 'health sciences', 'pharmacy', 'public health', 'dentistry'],
    'business': ['management', 'bbs', 'bba', 'bbm', 'mba', 'commerce', 'finance', 'accounting'],
    'bba': ['bbs / bba / bbm', 'management', 'commerce'],
    'mba': ['mba', 'management', 'commerce'],
    'tu': ['tribhuvan university'],
    'ku': ['kathmandu university'],
    'pu': ['pokhara university', 'purbanchal university'],
    'afu': ['agriculture and forestry university'],
    'fwu': ['far-western university'],
    'mwu': ['mid-west university'],
    'nsu': ['nepal sanskrit university'],
    'lbu': ['lumbini buddhist university'],
    'nou': ['nepal open university']
  };

  for (const [key, expansions] of Object.entries(synonymMap)) {
    if (q === key || q.split(/\s+/).includes(key)) {
      expansions.forEach((e) => terms.add(e));
    }
  }

  return Array.from(terms);
}

module.exports = {
  ACADEMIC_CATEGORIES,
  OFFICIAL_WEBSITES,
  UNIVERSITY_RANKINGS,
  getUniversityRanking,
  getCourseFeeInfo,
  classifyCourseCategories,
  toSlug,
  buildUniqueSlugs,
  getCampusSlugMap,
  getCourseSlugMap,
  expandStudentSearchTerms
};
