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
    return { domain: 'Infrastructure Modernization', levelLabel: 'SKILL BADGE • INTRODUCTORY' };
  }
  if (t.includes('service accounts') || t.includes('iam')) {
    return { domain: 'Security', levelLabel: 'SKILL BADGE • INTRODUCTORY' };
  }
  if (t.includes('prototypes in google ai studio') || t.includes('gemini enterprise') || t.includes('speech and language solutions')) {
    return { domain: 'Artificial Intelligence', levelLabel: 'SKILL BADGE • INTRODUCTORY' };
  }
  if (t.includes('cloud vision') || t.includes('speech api')) {
    return { domain: 'Machine Learning & AI', levelLabel: 'SKILL BADGE • INTRODUCTORY' };
  }
  if (t.includes('store, process, and manage data')) {
    return { domain: 'Data Management', levelLabel: 'SKILL BADGE • INTRODUCTORY' };
  }
  if (t.includes('agent platform') || t.includes('vertex ai')) {
    return { domain: 'Machine Learning & AI', levelLabel: 'SKILL BADGE • INTERMEDIATE' };
  }
  return { domain: fallbackCategory || 'Google Cloud', levelLabel: 'SKILL BADGE • INTRODUCTORY' };
}

/**
 * Draws a Credly-style Google Cloud Skill Badge certificate card at (x, y)
 * matching the official Google Cloud Credly digital credential design.
 */
function drawCredlyCertificateCard(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  badge: ProfileLabSummary
) {
  const { domain, levelLabel } = getCredlyBadgeMetadata(badge.title, badge.category);
  const completed = badge.isCompleted;

  // Outer Credly Card Container
  doc.setFillColor(255, 255, 255);
  if (completed) {
    doc.setDrawColor(229, 184, 51); // Warm Gold border for verified badges
    doc.setLineWidth(0.5);
  } else {
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.35);
  }
  doc.roundedRect(x, y, w, h, 3, 3, 'FD');

  // Inner Google Cloud Miniature Certificate Graphic
  const certW = 48;
  const certH = 26;
  const certX = x + (w - certW) / 2;
  const certY = y + 3.5;

  doc.setFillColor(completed ? 255 : 248, completed ? 255 : 250, completed ? 255 : 252);
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.25);
  doc.roundedRect(certX, certY, certW, certH, 1.2, 1.2, 'FD');

  // "Google Cloud" micro-header centered inside certificate thumbnail
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(5.5);
  doc.setTextColor(completed ? 66 : 148, completed ? 133 : 163, completed ? 244 : 184);
  doc.text('Google', certX + certW / 2 - 4.2, certY + 4.2, { align: 'center' });
  doc.setTextColor(completed ? 95 : 148, completed ? 99 : 163, completed ? 104 : 184);
  doc.text('Cloud', certX + certW / 2 + 4.5, certY + 4.2, { align: 'center' });

  // Certificate Badge Title inside thumbnail
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(5.4);
  doc.setTextColor(completed ? 32 : 148, completed ? 33 : 163, completed ? 36 : 184);
  const thumbTitleLines = doc.splitTextToSize(badge.title, certW - 5).slice(0, 3);
  doc.text(thumbTitleLines, certX + certW / 2, certY + 9.2, { align: 'center' });

  // Track Domain inside thumbnail
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(4.4);
  doc.setTextColor(completed ? 95 : 148, completed ? 99 : 163, completed ? 104 : 184);
  doc.text(domain, certX + certW / 2, certY + 19.6, { align: 'center' });

  // Skill Badge Level micro-caption
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(3.9);
  doc.setTextColor(completed ? 120 : 160, completed ? 125 : 170, completed ? 132 : 180);
  doc.text(levelLabel, certX + certW / 2, certY + 23.4, { align: 'center' });

  // Bottom 4-Color Google Cloud Stripe Bar inside Certificate Thumbnail
  const barY = certY + certH - 1.4;
  const segW = certW / 4;
  if (completed) {
    doc.setFillColor(66, 133, 244); // Blue
    doc.rect(certX, barY, segW, 1.4, 'F');
    doc.setFillColor(234, 67, 53); // Red
    doc.rect(certX + segW, barY, segW, 1.4, 'F');
    doc.setFillColor(251, 188, 4); // Yellow
    doc.rect(certX + segW * 2, barY, segW, 1.4, 'F');
    doc.setFillColor(52, 168, 83); // Green
    doc.rect(certX + segW * 3, barY, segW, 1.4, 'F');
  } else {
    doc.setFillColor(203, 213, 225);
    doc.rect(certX, barY, certW, 1.4, 'F');
  }

  // Below Thumbnail: Full Certificate Title, Issuer & Verification Status
  const infoY = certY + certH + 4.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(completed ? 20 : 100, completed ? 24 : 116, completed ? 43 : 139);
  const fullCertName = `${badge.title} Skill Badge`;
  const cardTitleLines = doc.splitTextToSize(fullCertName, w - 8).slice(0, 2);
  doc.text(cardTitleLines, x + 4, infoY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(71, 85, 105);
  doc.text('Google Cloud  •  Credly Digital Certificate', x + 4, infoY + 8.5);

  // Bottom Status Row inside Card
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  if (completed) {
    doc.setTextColor(200, 155, 29); // #C89B1D Gold
    doc.text('VERIFIED • REPORT & CREDLY (+50 pts)', x + 4, y + h - 3.2);
  } else {
    doc.setTextColor(148, 163, 184);
    doc.text('NOT YET EARNED', x + 4, y + h - 3.2);
  }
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

  // 2. Official Verification Note RIGHT ON PAGE 1 (Report + Credly Badges)
  doc.setFillColor(255, 250, 235);
  doc.setDrawColor(200, 155, 29);
  doc.setLineWidth(0.45);
  const noticeLines = doc.splitTextToSize(OFFICIAL_REPORT_ATTRIBUTION, contentWidth - 10);
  const noticeHeight = noticeLines.length * 4.2 + 5.5;
  doc.roundedRect(margin, y, contentWidth, noticeHeight, 2.2, 2.2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(140, 104, 11);
  doc.text(noticeLines, margin + 5, y + 5.2);
  y += noticeHeight + 4;

  // 3. Student Identity Card
  doc.setFillColor(255, 253, 247); // #FFFDF7
  doc.setDrawColor(253, 211, 91); // #FDD35B
  doc.setLineWidth(0.5);
  doc.roundedRect(margin, y, contentWidth, 36, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(200, 155, 29);
  const nameLines = doc.splitTextToSize(student.fullName, contentWidth - 52);
  doc.text(nameLines, margin + 5, y + 8.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.6);
  doc.setTextColor(71, 85, 105);
  const metaY = y + 8.5 + (nameLines.length - 1) * 5.5 + 5.5;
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

  y += 41;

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

  doc.setFontSize(8);
  for (const [label, value] of profileRows) {
    ensureSpace(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text(`${label}:`, margin, y);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 41, 59);
    const wrappedVal = doc.splitTextToSize(value, contentWidth - 55);
    doc.text(wrappedVal, margin + 55, y);
    y += Math.max(wrappedVal.length * 4, 4.8);
  }
  y += 4;

  // 5. Verified Google Cloud Credly Skill Badge Certificates Grid (2-Column Certificates)
  const completedBadges = labs.filter(l => l.isCompleted);
  const pendingBadges = labs.filter(l => !l.isCompleted);
  const orderedBadges = [...completedBadges, ...pendingBadges];

  ensureSpace(58);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(20, 24, 43);
  doc.text(
    `Google Cloud Skill Badge Certificates — Credly & Official Report (${completedBadges.length}/10 Earned)`,
    margin,
    y
  );
  y += 2.5;
  doc.setDrawColor(232, 222, 199);
  doc.line(margin, y, pageWidth - margin, y);
  y += 4.5;

  const colGap = 6;
  const cardW = (contentWidth - colGap) / 2;
  const cardH = 49;

  for (let i = 0; i < orderedBadges.length; i += 2) {
    ensureSpace(cardH + 4);
    const leftBadge = orderedBadges[i];
    const rightBadge = orderedBadges[i + 1];

    drawCredlyCertificateCard(doc, margin, y, cardW, cardH, leftBadge);
    if (rightBadge) {
      drawCredlyCertificateCard(doc, margin + cardW + colGap, y, cardW, cardH, rightBadge);
    }
    y += cardH + 4.5;
  }

  const safeFileName = student.fullName
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  doc.save(`${safeFileName || student.id}_GDG_NECN_Profile.pdf`);
}
