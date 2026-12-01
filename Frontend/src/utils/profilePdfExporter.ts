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
  'Note: The data represented in this profile is provided by the official Google Cloud Learn with Communities 2026 campaign report.';

/**
 * Generates and downloads a complete, gold-accented PDF dossier containing
 * all verified profile data, metrics, URLs, and 10-lab progress for a student.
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
  let y = 14;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 16) {
      doc.addPage();
      y = 16;
    }
  };

  // Header Banner (Luxury Cream + Gold Border)
  doc.setFillColor(250, 246, 236); // #FAF6EC
  doc.setDrawColor(200, 155, 29); // #C89B1D
  doc.setLineWidth(0.6);
  doc.roundedRect(margin, y, contentWidth, 26, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(140, 104, 11);
  doc.text('GDG ON CAMPUS • NARAYANA ENGINEERING COLLEGE, NELLORE', margin + 5, y + 7);

  doc.setFontSize(14);
  doc.setTextColor(200, 155, 29); // #C89B1D
  doc.text('NECN CLOUD CHAMPIONS — VERIFIED LEARNER PROFILE', margin + 5, y + 14.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(87, 83, 78);
  doc.text(
    `Google Cloud Learn with Communities 2026  •  Generated: ${new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })}`,
    margin + 5,
    y + 21
  );
  y += 32;

  // Student Identity Card
  doc.setFillColor(255, 253, 247); // #FFFDF7
  doc.setDrawColor(253, 211, 91); // #FDD35B
  doc.setLineWidth(0.5);
  doc.roundedRect(margin, y, contentWidth, 40, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(200, 155, 29);
  const nameLines = doc.splitTextToSize(student.fullName, contentWidth - 52);
  doc.text(nameLines, margin + 5, y + 9);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  const metaY = y + 9 + (nameLines.length - 1) * 6 + 6;
  doc.text(
    `Student ID: ${student.id}   |   Cohort Rank: #${student.rank}   |   Title: ${achievementTitle}`,
    margin + 5,
    metaY
  );
  doc.text(
    `Milestone Tier: ${student.milestone}   |   Access Code Redemption: ${student.redemptionStatus}`,
    margin + 5,
    metaY + 6
  );
  doc.text(
    `Gold Milestone Status: ${(student.skillBadgeCount || 0) >= 5 ? 'Achieved & Verified (5+ Badges)' : 'In Progress'}`,
    margin + 5,
    metaY + 12
  );

  // Right-side Verified Points Box inside Identity Card
  doc.setFillColor(250, 246, 236);
  doc.setDrawColor(200, 155, 29);
  doc.roundedRect(pageWidth - margin - 43, y + 5, 38, 30, 2.5, 2.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(120, 113, 108);
  doc.text('VERIFIED POINTS', pageWidth - margin - 24, y + 11.5, { align: 'center' });
  doc.setFontSize(16);
  doc.setTextColor(20, 24, 43);
  doc.text(String(student.points), pageWidth - margin - 24, y + 20, { align: 'center' });
  doc.setFontSize(8);
  doc.setTextColor(200, 155, 29);
  doc.text(`${student.skillBadgeCount} / 10 Badges`, pageWidth - margin - 24, y + 26.5, { align: 'center' });
  doc.setFontSize(7.5);
  doc.setTextColor(140, 104, 11);
  doc.text('VERIFIED', pageWidth - margin - 24, y + 31.5, { align: 'center' });

  y += 46;

  // Profile Credentials & Links Section
  ensureSpace(34);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(20, 24, 43);
  doc.text('Verified Profile Credentials & Links', margin, y);
  y += 3;
  doc.setDrawColor(232, 222, 199);
  doc.line(margin, y, pageWidth - margin, y);
  y += 5;

  const profileRows: Array<[string, string]> = [
    ['Google Skills Profile Status', student.googleSkillsProfileStatus || 'Not applicable'],
    ['Google Skills Profile URL', student.googleSkillsProfileUrl || 'Not applicable'],
    ['Google Developer Profile Status', student.googleDeveloperProfileStatus || 'Not applicable'],
    ['Google Developer Profile URL', student.googleDeveloperProfileUrl || 'Not applicable'],
    ['GEAR Digital Badges', student.gearBadges || 'Not applicable'],
  ];

  doc.setFontSize(8.2);
  for (const [label, value] of profileRows) {
    ensureSpace(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text(`${label}:`, margin, y);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 41, 59);
    const wrappedVal = doc.splitTextToSize(value, contentWidth - 55);
    doc.text(wrappedVal, margin + 55, y);
    y += Math.max(wrappedVal.length * 4.2, 5.2);
  }
  y += 4;

  // 10 Official Labs Progress Track Section
  ensureSpace(20);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(20, 24, 43);
  doc.text(`10 Official Curriculum Labs & Badges (${student.skillBadgeCount}/10 Completed)`, margin, y);
  y += 3;
  doc.setDrawColor(232, 222, 199);
  doc.line(margin, y, pageWidth - margin, y);
  y += 4;

  for (const lab of labs) {
    const titleLines = doc.splitTextToSize(`${lab.courseNumber}. ${lab.title}`, contentWidth - 42);
    const rowHeight = Math.max(titleLines.length * 4.2 + 7, 13);
    ensureSpace(rowHeight + 2);

    if (lab.isCompleted) {
      doc.setFillColor(255, 250, 235);
      doc.setDrawColor(253, 211, 91);
    } else {
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
    }
    doc.roundedRect(margin, y, contentWidth, rowHeight, 1.8, 1.8, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(20, 24, 43);
    doc.text(titleLines, margin + 3, y + 5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(100, 116, 139);
    doc.text(`${lab.category}  •  Duration: ${lab.estimatedHours}`, margin + 3, y + 5 + titleLines.length * 4);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    if (lab.isCompleted) {
      doc.setTextColor(200, 155, 29);
      doc.text('COMPLETED (+50 pts)', pageWidth - margin - 3, y + 6, { align: 'right' });
    } else {
      doc.setTextColor(148, 163, 184);
      doc.text('NOT COMPLETED', pageWidth - margin - 3, y + 6, { align: 'right' });
    }

    y += rowHeight + 2;
  }

  // Raw Completed Badges List (if present)
  if (Array.isArray(student.skillBadges) && student.skillBadges.length > 0) {
    y += 3;
    ensureSpace(18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(20, 24, 43);
    doc.text(`Verified Earned Skill Badges (${student.skillBadges.length})`, margin, y);
    y += 3;
    doc.setDrawColor(232, 222, 199);
    doc.line(margin, y, pageWidth - margin, y);
    y += 5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(51, 65, 85);
    student.skillBadges.forEach((badgeName, idx) => {
      const lines = doc.splitTextToSize(`${idx + 1}. ${badgeName}`, contentWidth - 4);
      ensureSpace(lines.length * 4.2 + 1);
      doc.text(lines, margin + 2, y);
      y += lines.length * 4.2 + 1;
    });
  }

  // Official Attribution Notice Box
  y += 4;
  ensureSpace(18);
  doc.setFillColor(250, 246, 236);
  doc.setDrawColor(200, 155, 29);
  doc.setLineWidth(0.4);
  const noticeLines = doc.splitTextToSize(OFFICIAL_REPORT_ATTRIBUTION, contentWidth - 8);
  const noticeHeight = noticeLines.length * 4.5 + 7;
  doc.roundedRect(margin, y, contentWidth, noticeHeight, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(140, 104, 11);
  doc.text(noticeLines, margin + 4, y + 6);

  const safeFileName = student.fullName
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  doc.save(`${safeFileName || student.id}_GDG_NECN_Profile.pdf`);
}
