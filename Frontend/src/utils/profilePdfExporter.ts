import { jsPDF } from 'jspdf';
import type { Student } from '../types';

export interface ProfileLabSummary {
  courseNumber: string;
  title: string;
  category: string;
  estimatedHours: string;
  url: string;
  isCompleted: boolean;
}

export interface ProfilePdfOptions {
  student: Student;
  achievementTitle: string;
  labs: ProfileLabSummary[];
}

export const OFFICIAL_REPORT_ATTRIBUTION =
  'Official Verification Note: All data, milestones, and credentials represented in this profile are verified from the official Google Cloud Learn with Communities 2026 campaign report and official Google Cloud Credly digital badges.';

// Map each official course/badge title to its exact Credly track domain & badge level
function getCredlyBadgeMetadata(title: string, fallbackCategory: string): {
  domain: string;
  levelLabel: string;
} {
  const t = title.toLowerCase();
  if (t.includes('basics of google cloud compute') || t.includes('build a website')) {
    return { domain: 'Infrastructure Modernization', levelLabel: 'SKILL BADGE  •  INTRODUCTORY' };
  }
  if (t.includes('service accounts') || t.includes('iam')) {
    return { domain: 'Security', levelLabel: 'SKILL BADGE  •  INTRODUCTORY' };
  }
  if (
    t.includes('prototypes in google ai studio') ||
    t.includes('gemini enterprise') ||
    t.includes('speech and language solutions')
  ) {
    return { domain: 'Artificial Intelligence', levelLabel: 'SKILL BADGE  •  INTRODUCTORY' };
  }
  if (t.includes('cloud vision') || t.includes('speech api')) {
    return { domain: 'Machine Learning & AI', levelLabel: 'SKILL BADGE  •  INTRODUCTORY' };
  }
  if (t.includes('store, process, and manage data')) {
    return { domain: 'Data Management', levelLabel: 'SKILL BADGE  •  INTRODUCTORY' };
  }
  if (t.includes('agent platform') || t.includes('vertex ai')) {
    return { domain: 'Machine Learning & AI', levelLabel: 'SKILL BADGE  •  INTERMEDIATE' };
  }
  return { domain: fallbackCategory || 'Google Cloud', levelLabel: 'SKILL BADGE  •  INTRODUCTORY' };
}

/**
 * Draws centered "Google Cloud" text with authentic per-letter Google brand colors.
 */
function drawGoogleCloudHeader(doc: jsPDF, centerX: number, baselineY: number) {
  const parts: Array<{ text: string; color: [number, number, number]; bold: boolean }> = [
    { text: 'G', color: [66, 133, 244], bold: true },
    { text: 'o', color: [234, 67, 53], bold: true },
    { text: 'o', color: [251, 188, 4], bold: true },
    { text: 'g', color: [66, 133, 244], bold: true },
    { text: 'l', color: [52, 168, 83], bold: true },
    { text: 'e', color: [234, 67, 53], bold: true },
    { text: ' Cloud', color: [95, 99, 104], bold: false },
  ];

  doc.setFontSize(10.5);
  let totalWidth = 0;
  const widths = parts.map((p) => {
    doc.setFont('helvetica', p.bold ? 'bold' : 'normal');
    const w = doc.getTextWidth(p.text);
    totalWidth += w;
    return w;
  });

  let cursorX = centerX - totalWidth / 2;
  parts.forEach((p, idx) => {
    doc.setFont('helvetica', p.bold ? 'bold' : 'normal');
    doc.setTextColor(p.color[0], p.color[1], p.color[2]);
    doc.text(p.text, cursorX, baselineY);
    cursorX += widths[idx];
  });
}

/**
 * Draws an exact Google Cloud Skill Badge card matching the official Credly certificate layout:
 * - Clean white rounded card with subtle slate border
 * - Multi-color "Google Cloud" header
 * - Centered dark-grey title
 * - Centered track domain
 * - Short centered hairline divider
 * - "SKILL BADGE • INTRODUCTORY" (or INTERMEDIATE)
 * - Exact bottom 4-color bar: Red (29.4%), Blue (41.1%), Green (10.3%), Yellow (19.2%)
 */
function drawGoogleCloudSkillBadgeCard(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  badge: ProfileLabSummary
) {
  const { domain, levelLabel } = getCredlyBadgeMetadata(badge.title, badge.category);
  const centerX = x + w / 2;
  const radius = 2.6;

  // Clip interior elements cleanly to the rounded card corners
  doc.saveGraphicsState();
  doc.roundedRect(x, y, w, h, radius, radius, null);
  doc.clip();
  doc.discardPath();

  // Pure white card background
  doc.setFillColor(255, 255, 255);
  doc.rect(x, y, w, h, 'F');

  // Bottom 4-color Google Cloud stripe bar (exact proportions from official Credly card)
  const barH = 2.1;
  const barY = y + h - barH;
  const redW = w * 0.294;
  const blueW = w * 0.411;
  const greenW = w * 0.103;
  const yellowW = w - (redW + blueW + greenW);

  doc.setFillColor(234, 67, 53); // Red #EA4335
  doc.rect(x, barY, redW + 0.15, barH + 0.5, 'F');
  doc.setFillColor(66, 133, 244); // Blue #4285F4
  doc.rect(x + redW, barY, blueW + 0.15, barH + 0.5, 'F');
  doc.setFillColor(52, 168, 83); // Green #34A853
  doc.rect(x + redW + blueW, barY, greenW + 0.15, barH + 0.5, 'F');
  doc.setFillColor(251, 188, 4); // Yellow #FBBC04
  doc.rect(x + redW + blueW + greenW, barY, yellowW + 0.5, barH + 0.5, 'F');

  doc.restoreGraphicsState();

  // Subtle rounded border around the card
  doc.setDrawColor(196, 203, 212);
  doc.setLineWidth(0.35);
  doc.roundedRect(x, y, w, h, radius, radius, 'S');

  // 1. Top "Google Cloud" Brand Mark
  drawGoogleCloudHeader(doc, centerX, y + 9.5);

  // 2. Centered Badge Title (always set font BEFORE splitTextToSize)
  doc.setFont('helvetica', 'normal');
  let titleFontSize = 11;
  doc.setFontSize(titleFontSize);
  let titleLines = doc.splitTextToSize(badge.title, w - 16);
  if (titleLines.length > 2) {
    titleFontSize = 9.6;
    doc.setFontSize(titleFontSize);
    titleLines = doc.splitTextToSize(badge.title, w - 14).slice(0, 3);
  }
  doc.setTextColor(74, 78, 84); // #4A4E54
  const lineH = titleFontSize * 0.43;
  const titleStartY = titleLines.length <= 2 ? y + 19.5 : y + 17.5;
  doc.text(titleLines, centerX, titleStartY, { align: 'center', lineHeightFactor: 1.2 });

  // 3. Track Domain Label
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(95, 99, 104); // #5F6368
  const domainY = Math.max(titleStartY + titleLines.length * lineH + 4.5, y + 34.5);
  doc.text(domain, centerX, domainY, { align: 'center' });

  // 4. Centered Hairline Divider
  const dividerY = domainY + 4.2;
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.line(centerX - 6.5, dividerY, centerX + 6.5, dividerY);

  // 5. Skill Badge Level Caption
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(95, 99, 104);
  doc.text(levelLabel, centerX, y + h - 6.8, { align: 'center' });
}

/**
 * Generates and downloads a complete, gold-accented PDF portfolio containing
 * all verified student profile data, Page 1 official report & Credly note,
 * and Credly-style Google Cloud Skill Badge certificates.
 */
export function downloadStudentProfilePdf({
  student,
  achievementTitle,
  labs,
}: ProfilePdfOptions): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let y = 12;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 14) {
      doc.addPage();
      y = 14;
    }
  };

  // 1. Header Banner (Luxury Cream + Gold Border)
  doc.setFillColor(250, 246, 236); // #FAF6EC
  doc.setDrawColor(200, 155, 29); // #C89B1D
  doc.setLineWidth(0.6);
  doc.roundedRect(margin, y, contentWidth, 23, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(140, 104, 11);
  doc.text('GDG ON CAMPUS • NARAYANA ENGINEERING COLLEGE, NELLORE', margin + 5, y + 6.5);

  doc.setFontSize(13);
  doc.setTextColor(200, 155, 29); // #C89B1D
  doc.text('NECN CLOUD CHAMPIONS — VERIFIED LEARNER PROFILE', margin + 5, y + 13.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(87, 83, 78);
  doc.text(
    `Google Cloud Learn with Communities 2026  •  Generated: ${new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })}`,
    margin + 5,
    y + 19.2
  );
  y += 27;

  // 2. Official Verification Note RIGHT ON PAGE 1 (Set bold font BEFORE splitTextToSize!)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  const noticeLines = doc.splitTextToSize(OFFICIAL_REPORT_ATTRIBUTION, contentWidth - 12);
  const noticeHeight = noticeLines.length * 4.2 + 5.5;

  doc.setFillColor(255, 250, 235);
  doc.setDrawColor(200, 155, 29);
  doc.setLineWidth(0.45);
  doc.roundedRect(margin, y, contentWidth, noticeHeight, 2.2, 2.2, 'FD');

  doc.setTextColor(140, 104, 11);
  doc.text(noticeLines, margin + 5, y + 5.2);
  y += noticeHeight + 4;

  // 3. Student Identity Card (Set bold font BEFORE splitTextToSize!)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  const nameLines = doc.splitTextToSize(student.fullName, contentWidth - 52);
  const cardExtraHeight = Math.max(0, nameLines.length - 1) * 5.5;
  const identityCardH = 36 + cardExtraHeight;

  doc.setFillColor(255, 253, 247); // #FFFDF7
  doc.setDrawColor(253, 211, 91); // #FDD35B
  doc.setLineWidth(0.5);
  doc.roundedRect(margin, y, contentWidth, identityCardH, 3, 3, 'FD');

  doc.setTextColor(200, 155, 29);
  doc.text(nameLines, margin + 5, y + 8.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.6);
  doc.setTextColor(71, 85, 105);
  const metaY = y + 8.5 + cardExtraHeight + 5.5;
  doc.text(
    `Student ID: ${student.id}   |   Cohort Rank: #${student.rank}   |   Title: ${achievementTitle}`,
    margin + 5,
    metaY
  );
  doc.text(
    `Milestone Tier: ${student.milestone}   |   Access Code Redemption: ${student.redemptionStatus}`,
    margin + 5,
    metaY + 5.5
  );
  doc.text(
    `Gold Milestone Status: ${(student.skillBadgeCount || 0) >= 5 ? 'Achieved & Verified (5+ Badges)' : 'In Progress'}`,
    margin + 5,
    metaY + 11
  );

  // Right-side Verified Points Box inside Identity Card
  doc.setFillColor(250, 246, 236);
  doc.setDrawColor(200, 155, 29);
  doc.roundedRect(pageWidth - margin - 42, y + 4.5, 37, 27, 2.5, 2.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(120, 113, 108);
  doc.text('VERIFIED POINTS', pageWidth - margin - 23.5, y + 10.2, { align: 'center' });
  doc.setFontSize(15);
  doc.setTextColor(20, 24, 43);
  doc.text(String(student.points), pageWidth - margin - 23.5, y + 17.8, { align: 'center' });
  doc.setFontSize(7.8);
  doc.setTextColor(200, 155, 29);
  doc.text(`${student.skillBadgeCount} / 10 Badges`, pageWidth - margin - 23.5, y + 23.6, { align: 'center' });
  doc.setFontSize(7.2);
  doc.setTextColor(140, 104, 11);
  doc.text('VERIFIED', pageWidth - margin - 23.5, y + 28.4, { align: 'center' });

  y += identityCardH + 5;

  // 4. Profile Credentials & Links Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(20, 24, 43);
  doc.text('Verified Profile Credentials & Links', margin, y);
  y += 2.5;
  doc.setDrawColor(232, 222, 199);
  doc.line(margin, y, pageWidth - margin, y);
  y += 4.5;

  const profileRows: Array<[string, string]> = [
    ['Google Skills Profile Status', student.googleSkillsProfileStatus || 'Not applicable'],
    ['Google Skills Profile URL', student.googleSkillsProfileUrl || 'Not applicable'],
    ['Google Developer Profile Status', student.googleDeveloperProfileStatus || 'Not applicable'],
    ['Google Developer Profile URL', student.googleDeveloperProfileUrl || 'Not applicable'],
    ['GEAR Digital Badges', student.gearBadges || 'Not applicable'],
  ];

  for (const [label, value] of profileRows) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    const wrappedVal = doc.splitTextToSize(value, contentWidth - 56);
    ensureSpace(Math.max(wrappedVal.length * 4, 5));

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text(`${label}:`, margin, y);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 41, 59);
    doc.text(wrappedVal, margin + 55, y);
    y += Math.max(wrappedVal.length * 4, 4.8);
  }
  y += 4;

  // 5. Verified Google Cloud Skill Badge Certificates Grid (Exact Credly Certificate Cards)
  const completedBadges = labs.filter(l => l.isCompleted);
  const pendingBadges = labs.filter(l => !l.isCompleted);

  ensureSpace(64);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(20, 24, 43);
  doc.text(
    `Verified Google Cloud Skill Badge Certificates (${completedBadges.length}/10 Earned)`,
    margin,
    y
  );
  y += 2.5;
  doc.setDrawColor(232, 222, 199);
  doc.line(margin, y, pageWidth - margin, y);
  y += 4.5;

  const colGap = 8;
  const cardW = (contentWidth - colGap) / 2; // 87mm
  const cardH = 54; // Clean ~1.6:1 / 1.4:1 Google Cloud Skill Badge Card proportions

  if (completedBadges.length === 0) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text('No skill badges earned yet.', margin, y + 4);
    y += 10;
  } else {
    for (let i = 0; i < completedBadges.length; i += 2) {
      ensureSpace(cardH + 5);
      const leftBadge = completedBadges[i];
      const rightBadge = completedBadges[i + 1];

      drawGoogleCloudSkillBadgeCard(doc, margin, y, cardW, cardH, leftBadge);
      if (rightBadge) {
        drawGoogleCloudSkillBadgeCard(doc, margin + cardW + colGap, y, cardW, cardH, rightBadge);
      }
      y += cardH + 5;
    }
  }

  // Remaining Pending Modules (only shown if student has < 10 completed badges)
  if (pendingBadges.length > 0) {
    y += 2;
    ensureSpace(16);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    doc.text(`Remaining Curriculum Badges (${pendingBadges.length} Pending)`, margin, y);
    y += 2.5;
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y, pageWidth - margin, y);
    y += 4.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    pendingBadges.forEach((b) => {
      const lines = doc.splitTextToSize(`${b.courseNumber}. ${b.title} (${b.category}) — Pending`, contentWidth - 4);
      ensureSpace(lines.length * 4 + 1.5);
      doc.text(lines, margin + 2, y);
      y += lines.length * 4 + 1.2;
    });
  }

  const safeFileName = student.fullName
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  doc.save(`${safeFileName || student.id}_GDG_NECN_Profile.pdf`);
}
