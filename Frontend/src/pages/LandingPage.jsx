import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowLeftRight,
  CheckCircle2,
  Video,
  MessageSquare,
  Bot,
  Clock
} from 'lucide-react';

const SKILL_OPTIONS = [
  'Conversational Spanish',
  'Full-Stack React & Node',
  'UI/UX & Figma Design',
  'Acoustic Guitar & Music',
  'Video Editing & Motion',
  'Python & Machine Learning',
  'Public Speaking & Pitching',
  'Digital Marketing & SEO'
];

const DISCIPLINES = [
  'Web Development',
  'Conversational Spanish',
  'UI/UX Design',
  'Video & Motion',
  'Python & ML',
  'Music Production'
];

const LandingPage = () => {
  const [mySkill, setMySkill] = useState(SKILL_OPTIONS[0]);
  const [wantSkill, setWantSkill] = useState(SKILL_OPTIONS[1]);

  return (
    <div className="w-full">
      {/* Band 1: Hero — Asymmetric Split on Cool Porcelain Canvas */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-10 pb-16 sm:pt-16 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <h1 className="display-hero text-[#111827]">
              Trade what you know for what you want to learn.
            </h1>

            <p className="text-base sm:text-lg text-[#475569] leading-relaxed prose-measure">
              SkillSwap pairs developers, designers, language speakers, and musicians for structured 1-on-1 mentorship. Teach an hour of your craft, learn an hour of theirs — zero fees, zero subscriptions.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <Link to="/marketplace" className="btn btn-primary px-6 py-3 text-sm sm:text-base">
                <span>Browse mentors</span>
                <ArrowRight size={17} />
              </Link>
              <Link to="/docs" className="btn btn-secondary px-5 py-3 text-sm sm:text-base">
                How it works
              </Link>
            </div>

            {/* Discipline Quick Links */}
            <div className="pt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#5B687D] mr-1">
                Popular tracks:
              </span>
              {DISCIPLINES.map((track) => (
                <Link
                  key={track}
                  to="/marketplace"
                  className="text-xs font-medium text-[#475569] bg-white border border-[#E2E8F0] hover:border-[#BFDBFE] hover:text-[#1E40AF] px-2.5 py-1 rounded-full transition-colors"
                >
                  {track}
                </Link>
              ))}
            </div>
          </div>

          {/* Right Column: Bilateral Exchange Contract Specimen (Independent of Simulator) */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-full max-w-md ui-card overflow-hidden">
              <div className="px-5 py-3.5 bg-[#F6F7F9] border-b border-[#E2E8F0] flex items-center justify-between">
                <span className="text-xs font-semibold text-[#111827]">
                  Active Bilateral Pair
                </span>
                <span className="text-xs text-[#5B687D]">
                  Sample exchange
                </span>
              </div>

              <div className="p-5 space-y-4">
                {/* Partner A — Teach side (Cobalt) */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-[#1D4ED8] text-white font-semibold text-sm flex items-center justify-center shrink-0">
                      SL
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#111827] truncate">Sarah Lin</p>
                      <p className="text-xs text-[#5B687D] truncate">UI/UX Designer</p>
                    </div>
                  </div>
                  <span className="tag-teach shrink-0">
                    Teaches Figma Systems
                  </span>
                </div>

                {/* Reciprocal Connector Hairline */}
                <div className="flex items-center gap-3 py-0.5">
                  <div className="h-px flex-1 bg-[#E2E8F0]" />
                  <div className="w-8 h-8 rounded-full bg-[#EEF1F6] text-[#111827] flex items-center justify-center shrink-0">
                    <ArrowLeftRight size={14} strokeWidth={2.2} />
                  </div>
                  <div className="h-px flex-1 bg-[#E2E8F0]" />
                </div>

                {/* Partner B — Learn/Reciprocal side (Pine) */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-[#0F766E] text-white font-semibold text-sm flex items-center justify-center shrink-0">
                      MT
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#111827] truncate">Marcus Thorne</p>
                      <p className="text-xs text-[#5B687D] truncate">Language Coach</p>
                    </div>
                  </div>
                  <span className="tag-learn shrink-0">
                    Teaches Spanish
                  </span>
                </div>

                {/* Progress Strip */}
                <div className="pt-4 border-t border-[#E2E8F0] space-y-2.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[#5B687D]">4-week plan · 45 min weekly</span>
                    <span className="font-mono font-semibold text-[#111827] tabular-nums">Week 3 / 4</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#EEF1F6] overflow-hidden flex">
                    <div className="h-full bg-[#1D4ED8] w-3/8" />
                    <div className="h-full bg-[#0F766E] w-3/8" />
                  </div>
                  <div className="flex items-center justify-between text-xs pt-0.5">
                    <span className="text-[#475569]">Session 3 milestone logged</span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#047857]">
                      <CheckCircle2 size={13} /> Verified
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Full-Bleed Architectural Studio Ink Band — Interactive Preview */}
      <section className="w-full bg-[#111827] text-[#F8FAFC] py-16 sm:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-6 border-b border-[rgba(248,250,252,0.14)]">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#F8FAFC]">
              Preview a skill swap
            </h2>
            <p className="text-sm text-[#A8B5C9] max-w-md">
              Pick what you can teach and what you want to learn to see how a bilateral 4-week session cadence is structured.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Skill Selectors */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-semibold text-[#60A5FA] mb-2.5">
                  I can teach
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SKILL_OPTIONS.map((skill) => {
                    const selected = mySkill === skill;
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => setMySkill(skill)}
                        className={`text-xs p-3 rounded-lg border text-left font-medium leading-snug transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#1D4ED8] text-white border-[#60A5FA]'
                            : 'bg-[#1B2436] text-[#F8FAFC] border-[rgba(248,250,252,0.12)] hover:border-[#60A5FA]'
                        }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#2DD4BF] mb-2.5">
                  I want to learn
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SKILL_OPTIONS.map((skill) => {
                    const selected = wantSkill === skill;
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => setWantSkill(skill)}
                        className={`text-xs p-3 rounded-lg border text-left font-medium leading-snug transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#0F766E] text-white border-[#2DD4BF]'
                            : 'bg-[#1B2436] text-[#F8FAFC] border-[rgba(248,250,252,0.12)] hover:border-[#2DD4BF]'
                        }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Exchange Cadence Summary */}
            <div className="lg:col-span-5 bg-[#1B2436] border border-[rgba(248,250,252,0.14)] rounded-xl p-6 space-y-5">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[rgba(248,250,252,0.12)]">
                <span className="text-sm font-semibold text-[#F8FAFC]">Exchange Structure</span>
                <span className="font-mono text-xs text-[#A8B5C9] tabular-nums">45 min / week</span>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-[#60A5FA] font-medium shrink-0">You teach</span>
                  <span className="font-semibold text-[#F8FAFC] text-right">{mySkill}</span>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-[#2DD4BF] font-medium shrink-0">You learn</span>
                  <span className="font-semibold text-[#F8FAFC] text-right">{wantSkill}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-[rgba(248,250,252,0.12)] space-y-2 text-xs text-[#A8B5C9]">
                <div className="flex items-center gap-2 text-[#F8FAFC] font-medium">
                  <Clock size={14} className="text-[#60A5FA]" />
                  <span>Weekly 22 min / 22 min split format</span>
                </div>
                <p className="leading-relaxed">
                  Each session splits evenly with a built-in halfway timer, shared scratchpad notes, and a 4-week milestone syllabus generated for both skills.
                </p>
              </div>

              <Link
                to="/marketplace"
                className="btn btn-primary w-full justify-center text-sm"
              >
                <span>Find mentors for {wantSkill.split(' ')[0]}</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Band 3: Alternating Editorial Feature Rows */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16 sm:py-24 space-y-20 sm:space-y-24">
        {/* Row 1 */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-6 space-y-4">
            <h2 className="heading-h1 text-2xl sm:text-3xl text-[#111827]">
              Equal 1-on-1 time, zero paywalls
            </h2>
            <p className="text-base text-[#475569] leading-relaxed prose-measure">
              Self-paced courses lack real accountability, and private tutoring gets expensive fast. SkillSwap keeps every exchange balanced: you teach an hour of your domain, and your partner teaches an hour of theirs.
            </p>
            <ul className="space-y-2.5 pt-1 text-sm text-[#111827]">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 size={16} className="text-[#047857] shrink-0" />
                <span>Direct 1-on-1 sessions with peers and practicing mentors</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 size={16} className="text-[#047857] shrink-0" />
                <span>No commissions, paywalls, or recurring subscriptions</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 size={16} className="text-[#047857] shrink-0" />
                <span>Verified peer reviews gated to completed swaps</span>
              </li>
            </ul>
          </div>

          <div className="md:col-span-6">
            <div className="ui-card overflow-hidden">
              <div className="px-5 py-3.5 bg-[#F6F7F9] border-b border-[#E2E8F0] flex items-center justify-between">
                <span className="text-xs font-semibold text-[#111827]">Split-Session Agenda</span>
                <span className="font-mono text-xs text-[#047857] font-medium tabular-nums">60:00 total</span>
              </div>

              <div className="divide-y divide-[#E2E8F0]">
                <div className="px-5 py-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="tag-teach shrink-0">Part 1</span>
                    <span className="text-sm font-medium text-[#111827] truncate">Conversational Spanish Practice</span>
                  </div>
                  <span className="font-mono text-xs text-[#5B687D] tabular-nums shrink-0">Sofia · 30m</span>
                </div>

                <div className="px-5 py-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="tag-learn shrink-0">Part 2</span>
                    <span className="text-sm font-medium text-[#111827] truncate">React & Modern Web Design</span>
                  </div>
                  <span className="font-mono text-xs text-[#5B687D] tabular-nums shrink-0">Alex · 30m</span>
                </div>

                <div className="px-5 py-4 bg-[#F6F7F9] space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-[#111827]">
                    <CheckCircle2 size={14} className="text-[#047857] shrink-0" />
                    <span>Weekly goal check-in and warm-up</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#111827]">
                    <CheckCircle2 size={14} className="text-[#047857] shrink-0" />
                    <span>Live pronunciation feedback & dialogue drills</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#5B687D]">
                    <span className="w-3.5 h-3.5 rounded border border-[#CBD5E1] inline-block shrink-0" />
                    <span>Component architecture review & next week target</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Row 2 (Zig-Zag) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-6 order-2 md:order-1">
            <div className="ui-card overflow-hidden">
              <div className="px-5 py-3.5 bg-[#F6F7F9] border-b border-[#E2E8F0] flex items-center justify-between">
                <span className="text-xs font-semibold text-[#111827]">4-Week Milestone Roadmap</span>
                <span className="font-mono text-xs text-[#5B687D] tabular-nums">4 weeks</span>
              </div>

              <div className="divide-y divide-[#E2E8F0]">
                {[
                  { week: 'W1', title: 'Foundations & goal setting', status: 'Completed', pill: 'tag-verified' },
                  { week: 'W2', title: 'Core practice & guided exercises', status: 'Completed', pill: 'tag-verified' },
                  { week: 'W3', title: 'Real-world application & review', status: 'In progress', pill: 'tag-warning' },
                  { week: 'W4', title: 'Final project & skill verification', status: 'Scheduled', pill: 'tag-neutral' },
                ].map((m) => (
                  <div key={m.week} className="px-5 py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums w-7 shrink-0">
                        {m.week}
                      </span>
                      <span className="text-sm font-medium text-[#111827] truncate">{m.title}</span>
                    </div>
                    <span className={`${m.pill} shrink-0`}>{m.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="md:col-span-6 order-1 md:order-2 space-y-4">
            <h2 className="heading-h1 text-2xl sm:text-3xl text-[#111827]">
              Structured 4-week roadmaps
            </h2>
            <p className="text-base text-[#475569] leading-relaxed prose-measure">
              Unstructured calls rarely produce lasting progress. When a swap is accepted, both partners can generate a tailored 4-week syllabus with concrete weekly exercises — whether you are reviewing code, practicing Spanish, or mixing audio.
            </p>
            <ul className="space-y-2.5 pt-1 text-sm text-[#111827]">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 size={16} className="text-[#047857] shrink-0" />
                <span>Clear weekly milestones with practical exercises</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 size={16} className="text-[#047857] shrink-0" />
                <span>One-click Google Calendar and .ics session syncing</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 size={16} className="text-[#047857] shrink-0" />
                <span>Earn reputation credits as you complete verified milestones</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Row 3 */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-6 space-y-4">
            <h2 className="heading-h1 text-2xl sm:text-3xl text-[#111827]">
              Chat, AI SkillBot, and video studio in one place
            </h2>
            <p className="text-base text-[#475569] leading-relaxed prose-measure">
              Coordinate sessions and practice together without juggling extra apps. Message your partner with end-to-end encryption, prepare with SkillBot between meetings, and launch browser-based video calls with a live shared scratchpad.
            </p>
            <ul className="space-y-2.5 pt-1 text-sm text-[#111827]">
              <li className="flex items-center gap-2.5">
                <MessageSquare size={16} className="text-[#1D4ED8] shrink-0" />
                <span>End-to-end encrypted real-time chat with call logs</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Bot size={16} className="text-[#0F766E] shrink-0" />
                <span>24/7 AI study companion (SkillBot) for drills and prep</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Video size={16} className="text-[#1D4ED8] shrink-0" />
                <span>Direct browser video calls with screen sharing and shared notes</span>
              </li>
            </ul>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link to="/marketplace" className="btn btn-primary px-5">
                Find a swap partner
              </Link>
              <Link to="/feed" className="btn btn-secondary px-5">
                View showcases
              </Link>
            </div>
          </div>

          <div className="md:col-span-6">
            <div className="ui-card overflow-hidden">
              {/* Chat Header */}
              <div className="px-5 py-3.5 bg-[#F6F7F9] border-b border-[#E2E8F0] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#1D4ED8] text-white flex items-center justify-center font-semibold text-xs">
                    SA
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#111827] leading-tight">Sofia & Alex</p>
                    <p className="text-xs text-[#5B687D]">Spanish ⇄ React Swap</p>
                  </div>
                </div>
                <span className="tag-verified">Encrypted</span>
              </div>

              {/* Chat Stream */}
              <div className="p-5 space-y-3 bg-white">
                <div className="flex items-start gap-2.5">
                  <div className="px-3.5 py-2.5 bg-[#EEF1F6] text-sm text-[#111827] rounded-2xl rounded-tl-sm max-w-[85%]">
                    Ready for our session today? Let&apos;s start with 25 minutes of conversational Spanish.
                  </div>
                </div>

                <div className="flex justify-end">
                  <div className="px-3.5 py-2.5 bg-[#1D4ED8] text-sm text-white rounded-2xl rounded-tr-sm max-w-[85%]">
                    Sounds great. Joining the video studio now with our component notes open.
                  </div>
                </div>

                <div className="flex justify-center pt-1">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0] font-medium tabular-nums">
                    <Video size={12} /> Call completed · 45:12 · Logged to chat
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 4: Grounded Closing CTA */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 pb-8">
        <div className="ui-card p-8 sm:p-12 text-center bg-white border border-[#E2E8F0]">
          <div className="max-w-xl mx-auto space-y-4">
            <h2 className="heading-h1 text-2xl sm:text-3xl text-[#111827]">
              Start your first skill swap
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Browse peers ready to trade hands-on mentorship across code, design, languages, music, and more.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link to="/marketplace" className="btn btn-primary px-6">
                Browse mentors
              </Link>
              <Link to="/login" className="btn btn-secondary px-6">
                Create free account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
