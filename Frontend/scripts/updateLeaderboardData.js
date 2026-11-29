import fs from 'fs';
import path from 'path';

const csvSourcePath = 'C:/Users/shaik/.gemini/antigravity/brain/ce87615f-2c1d-4871-b182-af7a190a5b58/.user_uploaded/media_1795972070819_61c7ace5.csv';
const targetCsv1 = path.resolve('GDGC-NECNL [27 Nov].csv');
const targetCsv2 = path.resolve('data-updates/latest_pasted_data.csv');
const targetCsv3 = path.resolve('data-updates/update_29_Nov.csv');

// Copy CSV to repository locations
fs.copyFileSync(csvSourcePath, targetCsv1);
fs.copyFileSync(csvSourcePath, targetCsv2);
fs.copyFileSync(csvSourcePath, targetCsv3);
console.log('Copied latest CSV to project data-updates directories.');

// Official 10 courses
const OFFICIAL_COURSES = [
  { id: 1, courseNumber: '01', title: 'The Basics of Google Cloud Compute', url: 'https://www.skills.google/course_templates/754', category: 'Compute & Infrastructure', iconName: 'Server', estimatedHours: '4h', badgeName: 'The Basics of Google Cloud Compute' },
  { id: 2, courseNumber: '02', title: 'Configure Service Accounts and IAM Roles for Google Cloud', url: 'https://www.skills.google/course_templates/702', category: 'Security & IAM', iconName: 'ShieldCheck', estimatedHours: '5h', badgeName: 'Configure Service Accounts and IAM Roles for Google Cloud' },
  { id: 3, courseNumber: '03', title: 'Implement Speech and Language Solutions with Pre-trained APIs', url: 'https://www.skills.google/course_templates/700', category: 'AI & Speech', iconName: 'Mic', estimatedHours: '4h', badgeName: 'Implement Speech and Language Solutions with Pre-trained APIs' },
  { id: 4, courseNumber: '04', title: 'Develop AI-Powered Prototypes in Google AI Studio', url: 'https://www.skills.google/course_templates/1426', category: 'Generative AI', iconName: 'Sparkles', estimatedHours: '3h', badgeName: 'Develop AI-Powered Prototypes in Google AI Studio' },
  { id: 5, courseNumber: '05', title: 'Analyze Images with the Cloud Vision API', url: 'https://www.skills.google/course_templates/633', category: 'Computer Vision', iconName: 'Image', estimatedHours: '4h', badgeName: 'Analyze Images with the Cloud Vision API' },
  { id: 6, courseNumber: '06', title: 'Build a Website on Google Cloud', url: 'https://www.skills.google/course_templates/638', category: 'Web & Hosting', iconName: 'Globe', estimatedHours: '5h', badgeName: 'Build a Website on Google Cloud' },
  { id: 7, courseNumber: '07', title: 'Create Your First Gemini Enterprise Application', url: 'https://www.skills.google/course_templates/1586/', category: 'Enterprise AI', iconName: 'Bot', estimatedHours: '6h', badgeName: 'Create Your First Gemini Enterprise Application' },
  { id: 8, courseNumber: '08', title: 'Store, Process, and Manage Data on Google Cloud - Console', url: 'https://www.skills.google/course_templates/658', category: 'Data & Databases', iconName: 'Database', estimatedHours: '5h', badgeName: 'Store, Process, and Manage Data on Google Cloud - Console' },
  { id: 9, courseNumber: '09', title: 'Using the Google Cloud Speech API', url: 'https://www.skills.google/course_templates/756', category: 'Audio & NLP', iconName: 'Volume2', estimatedHours: '3h', badgeName: 'Using the Google Cloud Speech API' },
  { id: 10, courseNumber: '10', title: 'Explore Generative AI in Agent Platform', url: 'https://www.skills.google/course_templates/959', category: 'Autonomous Agents', iconName: 'Cpu', estimatedHours: '4h', badgeName: 'Explore Generative AI in Agent Platform' }
];

function parseCSV(content) {
  const lines = [];
  let currentLine = '';
  let inQuotes = false;

  for (let i = 0; i < content.length; i++) {
    const char = content[i];
    if (char === '"') {
      if (inQuotes && content[i + 1] === '"') {
        currentLine += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if ((char === '\n' || (char === '\r' && content[i + 1] === '\n')) && !inQuotes) {
      if (char === '\r') i++;
      lines.push(currentLine);
      currentLine = '';
    } else {
      currentLine += char;
    }
  }
  if (currentLine.trim()) lines.push(currentLine);

  function parseFields(line) {
    const fields = [];
    let cur = '';
    let inQ = false;
    for (let j = 0; j < line.length; j++) {
      const c = line[j];
      if (c === '"') {
        if (inQ && line[j + 1] === '"') {
          cur += '"';
          j++;
        } else {
          inQ = !inQ;
        }
      } else if (c === ',' && !inQ) {
        fields.push(cur);
        cur = '';
      } else {
        cur += c;
      }
    }
    fields.push(cur);
    return fields.map(f => f.trim());
  }

  const rawHeaders = parseFields(lines[0]);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const f = parseFields(lines[i]);
    const obj = {};
    rawHeaders.forEach((h, idx) => {
      obj[h] = f[idx] || '';
    });
    rows.push(obj);
  }
  return rows;
}

function extractBadgeList(badgeNamesRaw) {
  if (!badgeNamesRaw || !badgeNamesRaw.trim()) return [];
  const raw = badgeNamesRaw.trim();
  const matched = [];

  for (const c of OFFICIAL_COURSES) {
    if (raw.includes(c.badgeName)) {
      matched.push(c.badgeName);
    }
  }

  if (matched.length === 0 && raw.length > 0) {
    return raw.split(',').map(s => s.trim()).filter(Boolean);
  }
  return matched;
}

function calculatePoints(student) {
  let pts = 0;
  if (student.milestone === 'Milestone 3') pts += 300;
  else if (student.milestone === 'Milestone 2') pts += 200;
  else if (student.milestone === 'Milestone 1') pts += 100;

  pts += (student.skillBadgeCount || 0) * 50;

  if (student.googleSkillsProfileStatus === 'All Good') pts += 20;
  if (student.googleDeveloperProfileStatus === 'All Good') pts += 20;

  return pts;
}

const rawContent = fs.readFileSync(csvSourcePath, 'utf8');
const rows = parseCSV(rawContent);
console.log(`Parsed ${rows.length} rows from CSV.`);

const publicStudents = [];
const adminVault = [];

rows.forEach((r, idx) => {
  const rawRedemption = r['Access Code Redemption Status'] || '';
  const isRedeemed = rawRedemption.trim().toLowerCase() === 'yes';
  const redemptionStatus = isRedeemed ? 'Redeemed' : 'Not Redeemed';

  let ms = r['Milestone Completed'] ? r['Milestone Completed'].trim() : 'No Milestone';
  if (!ms || ms.toLowerCase() === 'no milestone' || ms.toLowerCase() === 'none') {
    ms = 'No Milestone';
  }

  const badgeCount = parseInt(r['Skill Badges Completed Count'] || '0', 10) || 0;
  const badgeList = extractBadgeList(r['Skill Badges Completed Names'] || '');
  const id = `necn-${String(idx + 1).padStart(3, '0')}`;
  const fullName = r['User Name'] ? r['User Name'].trim() : 'Anonymous Student';

  const student = {
    id,
    fullName,
    googleSkillsProfileUrl: r['Google Skills Profile URL'] || '',
    googleSkillsProfileStatus: r['Google Skills Profile Status'] || 'Not applicable',
    googleDeveloperProfileUrl: r['Google Developer Profile URL'] || '',
    googleDeveloperProfileStatus: r['Google Developer Profile Status'] || 'Not applicable',
    redemptionStatus,
    milestone: ms,
    gearBadges: r['GEAR Digital Badges'] || 'Not applicable',
    skillBadgeCount: badgeCount,
    skillBadges: badgeList,
    points: 0,
    rank: 0,
    courseProgress: OFFICIAL_COURSES.map(course => ({
      courseId: course.id,
      courseTitle: course.title,
      status: 'Not Tracked',
      completedAt: null
    }))
  };

  student.points = calculatePoints(student);
  publicStudents.push(student);

  adminVault.push({
    studentId: id,
    fullName,
    email: r['User Email'] ? r['User Email'].trim() : '',
    accessCode: r['Access Code'] ? r['Access Code'].trim() : '',
    redemptionStatus,
    importedAt: new Date().toISOString()
  });
});

// User's Exact Sorting Order:
// 1. Students with 5 and above badges: order student names as per their initial letters (alphabetical A-Z)
// 2. Students with 1-4 and 0 badges: keep them after completing the 5 and above 5 badge students.
publicStudents.sort((a, b) => {
  const isGoldA = a.skillBadgeCount >= 5;
  const isGoldB = b.skillBadgeCount >= 5;

  // 1. Both have 5+ badges: strictly alphabetical by initial letter/full name
  if (isGoldA && isGoldB) {
    return a.fullName.localeCompare(b.fullName, undefined, { sensitivity: 'base' });
  }

  // 2. One has 5+ badges and other doesn't: 5+ badge student comes first
  if (isGoldA !== isGoldB) {
    return isGoldA ? -1 : 1;
  }

  // 3. Both have < 5 badges (1-4, 0 badges):
  // 1-4 badge students come before 0 badge students (badges descending: 4, 3, 2, 1, 0)
  if (b.skillBadgeCount !== a.skillBadgeCount) {
    return b.skillBadgeCount - a.skillBadgeCount;
  }

  // Tie-breaker within same badge count for < 5 badge students: Points descending, then name
  if (b.points !== a.points) {
    return b.points - a.points;
  }

  return a.fullName.localeCompare(b.fullName, undefined, { sensitivity: 'base' });
});

// Assign sequential ranks
publicStudents.forEach((s, idx) => {
  s.rank = idx + 1;
});

// Update studentId in adminVault to match newly ordered public student IDs
const idMap = new Map();
publicStudents.forEach((s, idx) => {
  const oldId = s.id;
  const newId = `necn-${String(idx + 1).padStart(3, '0')}`;
  s.id = newId;
  idMap.set(oldId, newId);
});

adminVault.forEach(v => {
  const newId = idMap.get(v.studentId);
  if (newId) v.studentId = newId;
});

console.log('=== DATA SUMMARY ===');
console.log(`Total students: ${publicStudents.length}`);
const goldCount = publicStudents.filter(s => s.skillBadgeCount >= 5).length;
const oneToFourCount = publicStudents.filter(s => s.skillBadgeCount >= 1 && s.skillBadgeCount <= 4).length;
const zeroCount = publicStudents.filter(s => s.skillBadgeCount === 0).length;
console.log(`5+ badge students (Gold Tier): ${goldCount}`);
console.log(`1-4 badge students: ${oneToFourCount}`);
console.log(`0 badge students: ${zeroCount}`);

console.log('\nFirst 5 Gold Students (Rank 1 to 5):');
publicStudents.slice(0, 5).forEach(s => {
  console.log(`  #${s.rank} ${s.fullName} - Badges: ${s.skillBadgeCount}, Points: ${s.points}`);
});

console.log('\nLast 3 Gold Students:');
publicStudents.slice(goldCount - 3, goldCount).forEach(s => {
  console.log(`  #${s.rank} ${s.fullName} - Badges: ${s.skillBadgeCount}, Points: ${s.points}`);
});

console.log('\nFirst 5 Non-Gold Students (Rank ' + (goldCount + 1) + ' onwards):');
publicStudents.slice(goldCount, goldCount + 5).forEach(s => {
  console.log(`  #${s.rank} ${s.fullName} - Badges: ${s.skillBadgeCount}, Points: ${s.points}`);
});

console.log('\nLast 3 Students (0 Badges):');
publicStudents.slice(-3).forEach(s => {
  console.log(`  #${s.rank} ${s.fullName} - Badges: ${s.skillBadgeCount}, Points: ${s.points}`);
});

const dataDir = path.resolve('src/data');
fs.writeFileSync(path.join(dataDir, 'initialStudents.json'), JSON.stringify(publicStudents, null, 2));
fs.writeFileSync(path.join(dataDir, 'adminVault.json'), JSON.stringify(adminVault, null, 2));
console.log('\nWrote updated data to src/data/initialStudents.json and adminVault.json');
