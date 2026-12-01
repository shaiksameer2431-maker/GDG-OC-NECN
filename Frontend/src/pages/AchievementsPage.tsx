import React from 'react';
import type { OfficialCourse, Student, CohortStats } from '../types';
import { Avatar } from '../components/common/Avatar';
import { MilestonePill } from '../components/common/BadgePill';
import { RankMedal } from '../components/common/RankMedal';
import { GoldMilestoneMedal } from '../components/achievements/GoldMilestoneMedal';
import goldMilestoneMedal from '../assets/gdg-gold-medal.png';
import { 
  Award, 
  Trophy, 
  Gift, 
  CheckCircle, 
  Crown, 
  ExternalLink,
  Flame,
  Sparkles
} from 'lucide-react';

interface AchievementsPageProps {
  stats: CohortStats;
  students: Student[];
  officialCourses: OfficialCourse[];
  onSelectStudent: (studentId: string) => void;
}

export const AchievementsPage: React.FC<AchievementsPageProps> = ({
  stats,
  students,
  officialCourses,
  onSelectStudent
}) => {
  const milestone2Champions = students.filter(s => s.skillBadgeCount >= 10 || s.milestone === 'Milestone 2');
  const goldAchieversCount = students.filter(s => (s.skillBadgeCount || 0) >= 5).length;
  const totalSkillBadgesEarned = stats.totalSkillBadges || students.reduce((sum, s) => sum + (s.skillBadgeCount || 0), 0);
  const goldAchievers = students
    .filter(s => (s.skillBadgeCount || 0) >= 5)
    .sort((a, b) => a.rank - b.rank);
  const achievementFrames: Array<{ name: string; threshold: string; completedCount: string; tier: 'gold' | 'silver' | 'bronze' }> = [
    { name: 'Gold Milestone', threshold: '5+ Labs completed', completedCount: '280 students completed', tier: 'gold' },
    { name: 'Silver Milestone', threshold: '3+ Labs completed', completedCount: '100 students completed', tier: 'silver' },
    { name: 'Bronze Milestone', threshold: '1+ Lab completed', completedCount: '50 students completed', tier: 'bronze' },
  ];
  const goldTargetPercentage = Math.round((goldAchieversCount / 280) * 100);

  // Configured Reward Tiers for Google Cloud Learn with Communities
  const rewardTiers = [
    {
      id: 'tier-3',
      name: 'Complete 10 Skill Badges',
      milestone: 'Milestone 2',
      badgeCount: '10 Badges',
      rewardHeadline: 'Earn an exclusive Developer Kit with a T-Shirt.',
      accentBg: 'bg-emerald-500/10 text-emerald-800 border-emerald-300',
      icon: Crown,
      perks: [
        'Earn an exclusive Developer Kit with a T-Shirt',
        'Official branded Google Cloud Water Bottle',
        'Verified Certificate of Cloud Excellence from GDG On Campus',
        'Direct Recommendation for Cloud & AI Internship Opportunities',
        'Featured profile on GDG NECN Hall of Champions',
        'Priority access to upcoming Hackathons & DevFests'
      ]
    },
    {
      id: 'tier-2',
      name: 'Complete 5 Skill Badges',
      milestone: 'Milestone 1',
      badgeCount: '5 Badges',
      rewardHeadline: 'Earn an official branded Water Bottle.',
      accentBg: 'bg-amber-500/10 text-amber-800 border-amber-300',
      icon: Trophy,
      perks: [
        'Earn an official branded Water Bottle',
        'GDG On Campus Certificate of Achievement',
        'LinkedIn Skill Endorsement from Campus Mentors',
        'Access to Advanced GenAI & Agent Mentorship Tracks'
      ]
    },
    {
      id: 'tier-1',
      name: 'Industry-Recognized Credentials',
      milestone: 'Skill Badges',
      badgeCount: '1+ Badges',
      rewardHeadline: 'Earn digital Google Cloud skill badges for resume & LinkedIn.',
      accentBg: 'bg-[#FDD35B]/20 text-amber-950 border-[#FDD35B]/60',
      icon: Award,
      perks: [
        'Earn digital Google Cloud skill badges to display directly on your resume and LinkedIn profile',
        'Shareable public verification links from Google Skills Boost',
        'Digital Certificate of Participation',
        'GDG NECN Community Badge & Recognition',
        'Access to Cloud Study Jams & Peer Learning Circles'
      ]
    }
  ];

  return (
    <div className="space-y-12 pt-20 sm:pt-24">
      {/* HEADER */}
      <div className="border-b border-slate-200/80 pb-5 space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-[#FDD35B]/25 via-[#FED45C]/20 to-[#FDD35B]/25 text-amber-950 border border-amber-300/60 shadow-2xs">
          <Award className="w-3.5 h-3.5 text-amber-700" />
          <span>RECOGNITION & REWARDS</span>
        </div>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
          Achievements & Rewards Gallery
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-3xl leading-relaxed">
          Celebrating the hard work and technical credentials earned by our students. Verified skill badges, milestone completion benefits, and official swag threshold criteria.
        </p>
      </div>

      {/* GOLD MILESTONE GALLERY — THREE AWARDS AND EVERY 5+ LAB ACHIEVER */}
      <section className="space-y-5">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-300">
            <Trophy className="w-3.5 h-3.5 text-amber-600" />
            <span>GOLD MILESTONE ACHIEVED</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Gold Milestone Achievers</h2>
          <p className="text-xs text-slate-600">Students who completed 5 or more labs / skill badges.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 max-w-4xl mx-auto gap-4 sm:gap-6">
          {achievementFrames.map(frame => (
            <div
              key={frame.name}
              className="rounded-3xl border border-amber-300/80 shadow-[10px_10px_24px_#E8DEC7,-10px_-10px_24px_#FFFDF7] p-4 sm:p-5 text-center bg-gradient-to-b from-[#FFFDF7] to-[#FAF5E8] flex flex-col items-center justify-between transition-transform duration-300 hover:-translate-y-1"
            >
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.14em] text-amber-900 bg-amber-200/50 border border-amber-300/80 shadow-2xs">
                <Sparkles className="w-3 h-3 text-amber-600" />
                <span>Achievement Frame</span>
              </div>

              <div className="my-2.5 flex items-center justify-center">
                <GoldMilestoneMedal tier={frame.tier} size={168} animate={true} showRibbon={true} />
              </div>

              <div className="w-full space-y-1">
                <h3 className="font-extrabold text-slate-900 text-base sm:text-lg tracking-tight">{frame.name}</h3>
                <p className="text-xs font-bold text-slate-600">{frame.threshold}</p>

                {/* Below Badges Count: 280 / 100 / 50 Students Completed */}
                <div className="mt-3 pt-2.5 border-t border-amber-200/70 w-full">
                  <div className="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-2xl bg-gradient-to-r from-amber-500/15 via-yellow-400/25 to-amber-500/15 border border-amber-400/60 shadow-[inset_1px_1px_3px_rgba(255,255,255,0.9),0_2px_6px_rgba(217,119,6,0.12)] text-xs font-black text-amber-950 uppercase tracking-wide">
                    <Trophy className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <span>{frame.completedCount}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {goldAchievers.map(student => (
            <button
              type="button"
              key={student.id}
              onClick={() => onSelectStudent(student.id)}
              className="text-left p-4 rounded-2xl bg-gradient-to-b from-[#FFFDF7] to-[#FAF5E8] border border-amber-300/60 shadow-[6px_6px_16px_#E8DEC7,-6px_-6px_16px_#FFFDF7] hover:-translate-y-1 hover:border-amber-400 transition-all duration-300 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Avatar name={student.fullName} size="md" />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-black text-[#C89B1D]">{student.fullName}</h3>
                  <p className="text-[11px] font-mono text-slate-500">{student.points} pts</p>
                </div>
                <img src={goldMilestoneMedal} alt="Gold milestone" className="h-10 w-10 object-contain drop-shadow-[0_3px_4px_rgba(113,70,0,0.24)]" />
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-amber-200/60 pt-2 text-xs">
                <span className="font-bold text-slate-600">Gold Milestone</span>
                <span className="font-mono font-black text-amber-700">{student.skillBadgeCount} labs</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* OFFICIAL GDG ON CAMPUS CHAPTER GOLD MILESTONE ANNOUNCEMENT */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#FFFDF7] via-[#FAF5E8] to-[#FFFDF7] border border-[#FDD35B]/70 p-5 sm:p-6 shadow-[8px_8px_20px_#E8DEC7,-8px_-8px_20px_#FFFDF7]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-extrabold bg-[#FDD35B]/20 text-amber-950 border border-[#FDD35B]/50">
              <span className="text-[#C89B1D]">✦</span>
              <span>OFFICIAL COMMUNITY MILESTONE</span>
              <span className="text-[#C89B1D]">•</span>
              <span>GDG ON CAMPUS NECN</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black italic text-[#C89B1D] tracking-tight uppercase">
              GOLD MILESTONE ACHIEVED
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-slate-600">
              <strong className="text-slate-900">280+ Students Completed 5+ Badges ({totalSkillBadgesEarned.toLocaleString()} Total Badges)!</strong>
              <span className="mx-2 text-slate-300">|</span>
              Together, we <span className="text-[#4285F4] font-bold">Learn.</span> We <span className="text-[#EA4335] font-bold">Build.</span> We <span className="text-[#34A853] font-bold">Grow.</span>
            </p>
          </div>
          <div className="shrink-0 flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="px-4 py-2 rounded-xl bg-white/95 border border-[#FDD35B]/60 shadow-xs text-center">
              <span className="block text-lg font-black text-[#C89B1D]">{goldAchieversCount}</span>
              <span className="text-[10px] font-bold text-slate-500 uppercase">Achievers (5+ Badges)</span>
            </div>
            <div className="px-4 py-2 rounded-xl bg-white/95 border border-[#FDD35B]/60 shadow-xs text-center">
              <span className="block text-lg font-black text-[#C89B1D]">{totalSkillBadgesEarned.toLocaleString()}</span>
              <span className="text-[10px] font-bold text-slate-500 uppercase">Skill Badges</span>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
              <span className="block text-xs font-bold text-emerald-800">{goldTargetPercentage}%</span>
              <span className="text-[10px] font-semibold text-emerald-600">Target Unlocked</span>
            </div>
          </div>
        </div>
      </div>

      {/* WALL OF CHAMPIONS - MILESTONE 2 LEADERS (NEOMORPHIC CARDS) */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 uppercase tracking-wider">
              <Flame className="w-4 h-4 text-amber-500" />
              <span>WALL OF CHAMPIONS (MILESTONE 2)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Elite 10-Badge Master Achievers ({milestone2Champions.length})
            </h2>
          </div>
          <span className="text-xs text-amber-800 font-mono font-bold bg-amber-50 px-3 py-1 rounded-full border border-amber-200 shadow-2xs">
            Maximum 720 Points Tier
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {milestone2Champions.map(champ => (
            <div
              key={champ.id}
              onClick={() => onSelectStudent(champ.id)}
              className="p-5 rounded-2xl bg-white/85 backdrop-blur-xl shadow-[0_8px_24px_rgba(20,43,112,0.05),4px_4px_14px_#D0DCED,-4px_-4px_14px_#FFFFFF] border border-white/95 hover:-translate-y-1 cursor-pointer transition-all duration-300 group space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={champ.fullName} rank={champ.rank} size="md" />
                  <div className="min-w-0">
                    <h3 className="text-xs font-extrabold text-[#C89B1D] group-hover:text-[#A67F12] transition-colors truncate">
                      {champ.fullName}
                    </h3>
                    <span className="text-[10px] font-mono text-slate-500 block truncate">
                      {champ.id}
                    </span>
                  </div>
                </div>
                {champ.rank <= 3 ? (
                  <RankMedal rank={champ.rank as 1 | 2 | 3} size="sm" />
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-mono text-[10px] font-bold">
                    #{champ.rank}
                  </span>
                )}
              </div>

              <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                <span className="text-[10px] text-slate-500 uppercase font-medium">Skill Badges:</span>
                <span className="font-mono font-bold text-amber-700">{champ.skillBadgeCount}/10</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-[10px] text-slate-500 uppercase font-medium">Verified Points:</span>
                <span className="font-mono font-black text-slate-900">{champ.points} pts</span>
              </div>

              <div className="pt-1 flex items-center justify-between">
                <MilestonePill milestone={champ.milestone} size="sm" />
                <span className="text-[10px] font-semibold text-amber-800 group-hover:underline">
                  View →
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* REWARD TIERS & SWAG CRITERIA (NEOMORPHIC CARDS) */}
      <section className="space-y-5">
        <div className="border-b border-slate-200/80 pb-4">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 uppercase tracking-wider">
            <Gift className="w-4 h-4 text-amber-700" />
            <span>OFFICIAL PROGRAM PERKS</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <span>✊</span> Exclusive Rewards &amp; Milestones
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Official milestone incentives for the Google Cloud Learn with Communities cohort at NECN.
          </p>
        </div>

        {/* PROMINENT REWARD SUMMARY CALLOUT */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-emerald-500/10 to-blue-500/10 border border-slate-200/80 shadow-xs space-y-2.5">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Summary of Rewards</span>
          </h3>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
            <li className="p-3 rounded-xl bg-white/90 border border-amber-200/80 shadow-2xs">
              <span className="font-extrabold text-amber-800 block text-xs">• Complete 5 Skill Badges:</span>
              <span className="text-slate-700 text-[11px] leading-relaxed">Earn an official branded <strong>Water Bottle</strong>.</span>
            </li>
            <li className="p-3 rounded-xl bg-white/90 border border-emerald-200/80 shadow-2xs">
              <span className="font-extrabold text-emerald-800 block text-xs">• Complete 10 Skill Badges:</span>
              <span className="text-slate-700 text-[11px] leading-relaxed">Earn an exclusive <strong>Developer Kit with a T-Shirt</strong>.</span>
            </li>
            <li className="p-3 rounded-xl bg-white/90 border border-[#FDD35B]/50 shadow-2xs">
              <span className="font-extrabold text-amber-900 block text-xs">• Industry-Recognized Credentials:</span>
              <span className="text-slate-700 text-[11px] leading-relaxed">Earn digital Google Cloud skill badges to display directly on your <strong>resume and LinkedIn profile</strong>.</span>
            </li>
          </ul>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {rewardTiers.map(tier => {
            const Icon = tier.icon;
            return (
              <div 
                key={tier.id} 
                className="p-6 rounded-3xl bg-white/85 backdrop-blur-xl shadow-[0_10px_32px_rgba(20,43,112,0.06),6px_6px_18px_#D0DCED,-6px_-6px_18px_#FFFFFF] border border-white/95 space-y-4 hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">
                      {tier.badgeCount} Required
                    </span>
                    <h3 className="text-base font-black text-slate-900 mt-0.5">
                      {tier.name}
                    </h3>
                    <p className="text-[11px] font-semibold text-slate-600 mt-0.5">
                      {tier.rewardHeadline}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-2xl neo-inset text-amber-600">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-200/60">
                  <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                    Included Benefits:
                  </span>
                  <ul className="space-y-2 text-xs text-slate-600">
                    {tier.perks.map((perk, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="leading-snug">{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* OFFICIAL 10 SKILL BADGES CATALOG (NEOMORPHIC CARDS) */}
      <section className="space-y-5">
        <div className="border-b border-slate-200/80 pb-4">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 uppercase tracking-wider">
            <Award className="w-4 h-4 text-indigo-600" />
            <span>CREDENTIAL CATALOG</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            The 10 Official Google Cloud Skill Badges
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Each completed badge awards +50 points on the verified leaderboard and unlocks technical milestones.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {officialCourses.map(course => {
            const count = students.filter(s => s.skillBadges.some(b => b.includes(course.badgeName) || course.badgeName.includes(b))).length;

            return (
              <div 
                key={course.id} 
                className="p-5 rounded-2xl bg-[#F0F4F9] shadow-[6px_6px_16px_#D0DCED,-6px_-6px_16px_#FFFFFF] border border-white/85 hover:-translate-y-0.5 hover:shadow-[8px_8px_20px_#CAD7E8,-8px_-8px_20px_#FFFFFF] transition-all duration-300 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl neo-inset text-amber-900 flex items-center justify-center font-mono font-bold text-xs shrink-0">
                      #{course.courseNumber}
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-mono text-slate-500 font-bold">
                        {course.category}
                      </span>
                      <h4 className="text-xs font-extrabold text-slate-900">
                        {course.badgeName}
                      </h4>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-2.5 border-t border-slate-200/60">
                  <span className="text-slate-600">
                    Cohort Completers: <strong className="text-slate-900 font-bold">{count}</strong> students
                  </span>
                  <a
                    href={course.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-amber-800 hover:text-amber-600 font-bold"
                  >
                    <span>Lab Details</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
