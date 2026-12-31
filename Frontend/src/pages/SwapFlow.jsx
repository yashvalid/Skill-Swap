import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Calendar,
  Clock,
  CheckCircle2,
  Check,
  ArrowLeftRight,
  Globe,
  Download,
  ExternalLink
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { swapService } from '../services/swapService';
import toast from 'react-hot-toast';
import { isUserVerified } from '../utils/userVerification';
import { generateGoogleCalendarUrl, downloadIcsFile, formatSessionDate } from '../utils/calendar';

const TIME_SLOTS = [
  { time: '10:00', label: '10:00 AM', period: 'Morning' },
  { time: '11:30', label: '11:30 AM', period: 'Morning' },
  { time: '14:00', label: '02:00 PM', period: 'Afternoon' },
  { time: '16:00', label: '04:00 PM', period: 'Afternoon' },
  { time: '18:00', label: '06:00 PM', period: 'Evening' },
  { time: '19:30', label: '07:30 PM', period: 'Evening' }
];

const DURATIONS = [
  { minutes: 30, label: '30 mins', desc: 'Quick milestone' },
  { minutes: 45, label: '45 mins', desc: 'Standard swap' },
  { minutes: 60, label: '60 mins', desc: 'Deep dive' }
];

const SwapFlow = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user: currentUser } = useAuth();
  const [step, setStep] = useState(1);
  const totalSteps = 4;

  const passedPartner = location.state?.partner;
  const partner = passedPartner ? {
    _id: passedPartner._id,
    name: `${passedPartner.fullname?.firstname || ''} ${passedPartner.fullname?.lastname || ''}`.trim() || 'Partner',
    skill: passedPartner.skillsOffered?.[0] || passedPartner.role || 'Mentorship',
    seeking: passedPartner.skillsNeeded?.[0] || ''
  } : {
    _id: null,
    name: 'Partner',
    skill: 'Mentorship',
    seeking: ''
  };

  useEffect(() => {
    if (!passedPartner) {
      toast('Choose a partner from the marketplace to propose a swap.');
      navigate('/marketplace');
    }
  }, [passedPartner, navigate]);

  const offeringChoices = React.useMemo(() => {
    const items = [];
    const seen = new Set();
    const userSkills = currentUser?.skillsOffered || [];

    if (partner.seeking) {
      const lowerSeek = partner.seeking.toLowerCase();
      const matchesUser = userSkills.some(s => s.toLowerCase().includes(lowerSeek) || lowerSeek.includes(s.toLowerCase()));
      items.push({ title: partner.seeking, match: matchesUser || true, source: 'Partner goal' });
      seen.add(partner.seeking.toLowerCase());
    }

    for (const sk of userSkills) {
      if (sk && !seen.has(sk.toLowerCase())) {
        seen.add(sk.toLowerCase());
        items.push({ title: sk, match: false, source: 'Your profile skill' });
      }
    }

    if (items.length === 0 && currentUser?.role) {
      items.push({ title: currentUser.role, match: false, source: 'Your role' });
    }

    return items;
  }, [currentUser, partner.seeking]);

  const [selectedOffering, setSelectedOffering] = useState(() => offeringChoices[0]?.title || currentUser?.skillsOffered?.[0] || currentUser?.role || '');
  const [customOffering, setCustomOffering] = useState('');
  const [proposalNotes, setProposalNotes] = useState(
    `Hi ${partner.name.split(' ')[0]}! I'd love to swap skills with you. I can help you with ${partner.seeking || currentUser?.skillsOffered?.[0] || 'my domain'} in exchange for practicing ${partner.skill}. Let's build a great milestone together!`
  );

  const upcomingDays = React.useMemo(() => {
    const list = [];
    const today = new Date();
    for (let i = 1; i <= 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      list.push({
        dateObj: d,
        dayName: d.toLocaleDateString(undefined, { weekday: 'short' }),
        dateStr: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        isoDate: d.toISOString().split('T')[0]
      });
    }
    return list;
  }, []);

  const [selectedDay, setSelectedDay] = useState(upcomingDays[0]);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(TIME_SLOTS[2]);
  const [selectedDuration, setSelectedDuration] = useState(45);
  const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

  const scheduledDateTime = React.useMemo(() => {
    if (!selectedDay || !selectedTimeSlot) return null;
    return new Date(`${selectedDay.isoDate}T${selectedTimeSlot.time}:00`);
  }, [selectedDay, selectedTimeSlot]);

  const [submitting, setSubmitting] = useState(false);
  const [proposalSentData, setProposalSentData] = useState(null);

  const effectiveOffering = customOffering.trim() || selectedOffering;

  const nextStep = () => {
    if (step === 1 && !effectiveOffering) {
      toast.error('Please select or enter a skill you offer to teach');
      return;
    }
    setStep(s => Math.min(s + 1, totalSteps));
  };
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const steps = [
    { title: 'Skill', desc: 'Select offering' },
    { title: 'Proposal', desc: 'Draft message' },
    { title: 'Schedule', desc: 'Pick slot' },
    { title: 'Confirm', desc: 'Review & send' }
  ];

  const handleFinish = async () => {
    if (!partner._id || !effectiveOffering) return;
    setSubmitting(true);
    try {
      const payload = {
        toUserId: partner._id,
        offersSkill: effectiveOffering,
        requestsSkill: partner.skill,
        scheduledTime: scheduledDateTime ? scheduledDateTime.toISOString() : null,
        durationMinutes: selectedDuration,
        proposalNotes
      };

      const res = await swapService.requestSwap(payload);
      toast.success(`Swap proposal sent to ${partner.name}`);
      setProposalSentData({
        ...payload,
        swapId: res.data?.skillSwap?._id
      });
    } catch (err) {
      console.error('Swap request error', err);
      toast.error(err.response?.data?.message || 'Failed to send proposal');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadIcs = () => {
    if (!scheduledDateTime) return;
    downloadIcsFile({
      title: `SkillSwap: ${effectiveOffering} ⇄ ${partner.skill} with ${partner.name}`,
      description: proposalNotes,
      startTime: scheduledDateTime,
      durationMinutes: selectedDuration,
      locationUrl: window.location.origin + '/dashboard',
      filename: `skillswap-${partner.name.toLowerCase().replace(/\s+/g, '-')}.ics`
    });
    toast.success('Calendar event (.ics) downloaded');
  };

  const googleCalendarUrl = scheduledDateTime ? generateGoogleCalendarUrl({
    title: `SkillSwap: ${effectiveOffering} ⇄ ${partner.skill} with ${partner.name}`,
    description: proposalNotes,
    startTime: scheduledDateTime,
    durationMinutes: selectedDuration,
    locationUrl: window.location.origin + '/dashboard'
  }) : '#';

  return (
    <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="heading-h1 text-[#111827]">
          Propose a skill swap
        </h1>
        <p className="text-sm text-[#475569] mt-1.5">
          Set expectations, choose a kickoff slot, and send your reciprocal proposal.
        </p>
      </div>

      {/* Progress Stepper */}
      <div className="flex justify-between items-center mb-10 relative px-4 max-w-xl mx-auto">
        <div className="absolute top-5 left-10 right-10 h-0.5 bg-[#E2E8F0] -z-0" />
        {steps.map((s, i) => {
          const isCompleted = step > i + 1;
          const isCurrent = step === i + 1;
          return (
            <div key={i} className="flex flex-col items-center z-10">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-xs tabular-nums transition-colors ${
                  isCompleted
                    ? 'bg-[#1D4ED8] text-white'
                    : isCurrent
                    ? 'bg-white text-[#1D4ED8] border-2 border-[#1D4ED8] shadow-xs'
                    : 'bg-[#EEF1F6] text-[#5B687D] border border-[#E2E8F0]'
                }`}
              >
                {isCompleted ? <Check size={16} strokeWidth={2.5} /> : i + 1}
              </div>
              <p className={`mt-2 text-xs font-medium ${isCurrent ? 'text-[#111827] font-semibold' : 'text-[#5B687D]'}`}>
                {s.title}
              </p>
            </div>
          );
        })}
      </div>

      {/* Main Card */}
      <div className="ui-card overflow-hidden min-h-[460px] flex flex-col md:flex-row">
        {/* Summary Sidebar */}
        <aside className="w-full md:w-72 bg-[#F6F7F9] p-6 border-b md:border-b-0 md:border-r border-[#E2E8F0] flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold text-[#5B687D] mb-4">Swap summary</p>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-full overflow-hidden bg-white border border-[#E2E8F0] shrink-0">
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${partner.name}`} alt={partner.name} className="w-full h-full object-cover" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-sm text-[#111827] truncate">{partner.name}</p>
                {isUserVerified(passedPartner || partner) ? (
                  <span className="text-xs text-[#047857] flex items-center gap-1 font-medium">
                    <CheckCircle2 size={12} /> Verified
                  </span>
                ) : (
                  <span className="text-xs text-[#5B687D]">Community member</span>
                )}
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="p-3 rounded-lg bg-[#EEFBF9]">
                <p className="text-xs font-semibold text-[#115E59] mb-0.5">
                  Learning from {partner.name.split(' ')[0]}
                </p>
                <p className="font-medium text-sm text-[#111827]">{partner.skill}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#EFF4FF]">
                <p className="text-xs font-semibold text-[#1E40AF] mb-0.5">
                  Offering to {partner.name.split(' ')[0]}
                </p>
                <p className="font-medium text-sm text-[#111827]">{effectiveOffering || 'Select a skill'}</p>
              </div>
              {scheduledDateTime && (
                <div className="p-3 rounded-lg bg-white border border-[#E2E8F0]">
                  <p className="text-xs text-[#5B687D] mb-0.5">Proposed kickoff</p>
                  <p className="text-xs font-semibold text-[#111827] tabular-nums">
                    {selectedDay.dayName}, {selectedDay.dateStr} · {selectedTimeSlot.label}
                  </p>
                  <span className="text-xs text-[#5B687D] tabular-nums">{selectedDuration} mins</span>
                </div>
              )}
            </div>
          </div>

          <p className="pt-6 text-xs text-[#5B687D]">
            Zero fees · 100% reciprocal exchange
          </p>
        </aside>

        {/* Step Form Area */}
        <div className="flex-grow p-6 sm:p-8 flex flex-col justify-between bg-white">
          {proposalSentData ? (
            <div className="py-6 text-center space-y-5">
              <div className="w-14 h-14 rounded-2xl bg-[#ECFDF5] text-[#047857] flex items-center justify-center mx-auto border border-[#A7F3D0]">
                <CheckCircle2 size={28} />
              </div>
              <div>
                <h2 className="heading-h2 text-xl text-[#111827]">Swap proposal sent</h2>
                <p className="text-sm text-[#475569] mt-1 max-w-sm mx-auto">
                  {partner.name} has been notified. Add the kickoff slot to your calendar now.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F6F7F9] border border-[#E2E8F0] max-w-md mx-auto text-left space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#111827]">
                  <Calendar size={14} className="text-[#1D4ED8]" />
                  <span>Kickoff session</span>
                </div>
                <p className="text-sm text-[#111827] font-medium tabular-nums">
                  {formatSessionDate(scheduledDateTime)} ({selectedDuration} mins)
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={googleCalendarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary text-xs py-1.5 px-3"
                  >
                    <ExternalLink size={13} className="text-[#1D4ED8]" />
                    <span>Google Calendar</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleDownloadIcs}
                    className="btn btn-secondary text-xs py-1.5 px-3"
                  >
                    <Download size={13} className="text-[#1D4ED8]" />
                    <span>Download .ics</span>
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="btn btn-primary px-6"
                >
                  <span>Go to Dashboard</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          ) : (
            <>
              {step === 1 && (
                <div>
                  <h2 className="heading-h2 text-[#111827] mb-1">Select what you will teach</h2>
                  <p className="text-sm text-[#475569] mb-6">
                    Choose a skill from your profile or enter another topic you can teach.
                  </p>

                  <div className="space-y-3">
                    {offeringChoices.map((skill, i) => {
                      const active = !customOffering.trim() && selectedOffering === skill.title;
                      return (
                        <label
                          key={i}
                          onClick={() => { setSelectedOffering(skill.title); setCustomOffering(''); }}
                          className={`flex items-center gap-3.5 p-4 rounded-xl border transition-colors cursor-pointer ${
                            active
                              ? 'border-[#1D4ED8] bg-[#EFF4FF]/60'
                              : 'border-[#E2E8F0] hover:border-[#CBD5E1] bg-white'
                          }`}
                        >
                          <input
                            type="radio"
                            name="skill"
                            checked={active}
                            onChange={() => { setSelectedOffering(skill.title); setCustomOffering(''); }}
                            className="w-4 h-4 accent-[#1D4ED8]"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm text-[#111827]">{skill.title}</p>
                            <p className="text-xs text-[#5B687D]">{skill.source}</p>
                          </div>
                          {skill.match && (
                            <span className="tag-learn">Partner goal</span>
                          )}
                        </label>
                      );
                    })}

                    <div className="pt-2 input-group">
                      <label htmlFor="custom-offering" className="input-label">
                        Or enter a custom skill offering
                      </label>
                      <input
                        id="custom-offering"
                        type="text"
                        value={customOffering}
                        onChange={(e) => setCustomOffering(e.target.value)}
                        placeholder="e.g. Python Data Pipelines, Conversational French..."
                        className="input-field"
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <h2 className="heading-h2 text-[#111827] mb-1">Draft your proposal note</h2>
                  <p className="text-sm text-[#475569] mb-5">
                    Share your learning goal, current projects, and preferred topics to cover together.
                  </p>

                  <div className="input-group">
                    <label htmlFor="proposal-notes" className="input-label">Message to {partner.name.split(' ')[0]}</label>
                    <textarea
                      id="proposal-notes"
                      value={proposalNotes}
                      onChange={(e) => setProposalNotes(e.target.value)}
                      className="input-field h-36 resize-none"
                      placeholder="Explain what project or concept you want to tackle together..."
                    />
                  </div>

                  <div className="mt-4 p-3.5 rounded-lg bg-[#EFF4FF] flex items-start gap-2.5 text-xs text-[#1E40AF]">
                    <Sparkles size={15} className="shrink-0 mt-0.5" />
                    <span>Concrete milestones (like building a small feature or practicing a set scenario) lead to higher completion rates.</span>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h2 className="heading-h2 text-[#111827]">Schedule kickoff session</h2>
                    <span className="text-xs text-[#5B687D] flex items-center gap-1">
                      <Globe size={13} className="text-[#1D4ED8]" />
                      <span>{userTimezone}</span>
                    </span>
                  </div>
                  <p className="text-sm text-[#475569] mb-5">
                    Pick a day and time slot for your initial 1-on-1 video session.
                  </p>

                  <span className="input-label block mb-2">Day</span>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 mb-5">
                    {upcomingDays.map((d, i) => {
                      const isSelected = selectedDay.isoDate === d.isoDate;
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setSelectedDay(d)}
                          className={`p-2 rounded-lg text-center border transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                              : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#CBD5E1]'
                          }`}
                        >
                          <p className="text-[11px]">{d.dayName}</p>
                          <p className="font-semibold text-sm tabular-nums mt-0.5">{d.dateStr.split(' ')[1]}</p>
                        </button>
                      );
                    })}
                  </div>

                  <span className="input-label block mb-2">
                    Time slot ({selectedDay.dayName}, {selectedDay.dateStr})
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-5">
                    {TIME_SLOTS.map((slot, i) => {
                      const isSelected = selectedTimeSlot.time === slot.time;
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setSelectedTimeSlot(slot)}
                          className={`p-2.5 rounded-lg border text-left transition-colors flex items-center justify-between cursor-pointer ${
                            isSelected
                              ? 'bg-[#EFF4FF] border-[#1D4ED8] text-[#111827]'
                              : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#CBD5E1]'
                          }`}
                        >
                          <div>
                            <p className="text-xs font-semibold text-[#111827] tabular-nums">{slot.label}</p>
                            <span className="text-[11px] text-[#5B687D]">{slot.period}</span>
                          </div>
                          <Clock size={14} className={isSelected ? 'text-[#1D4ED8]' : 'text-[#5B687D]'} />
                        </button>
                      );
                    })}
                  </div>

                  <span className="input-label block mb-2">Session duration</span>
                  <div className="grid grid-cols-3 gap-2">
                    {DURATIONS.map((dur) => (
                      <button
                        key={dur.minutes}
                        type="button"
                        onClick={() => setSelectedDuration(dur.minutes)}
                        className={`p-2.5 rounded-lg text-center border transition-colors cursor-pointer ${
                          selectedDuration === dur.minutes
                            ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                            : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#CBD5E1]'
                        }`}
                      >
                        <p className="text-xs font-semibold tabular-nums">{dur.label}</p>
                        <span className={`text-[11px] ${selectedDuration === dur.minutes ? 'text-white/85' : 'text-[#5B687D]'}`}>
                          {dur.desc}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="py-2">
                  <div className="w-12 h-12 bg-[#EFF4FF] text-[#1D4ED8] rounded-xl flex items-center justify-center mx-auto mb-3">
                    <ArrowLeftRight size={22} strokeWidth={2.2} />
                  </div>
                  <h2 className="heading-h2 text-center text-[#111827] mb-1">Review your swap proposal</h2>
                  <p className="text-sm text-[#475569] text-center max-w-sm mx-auto mb-6">
                    Confirm the details before sending to {partner.name.split(' ')[0]}.
                  </p>

                  <div className="p-5 rounded-xl bg-[#F6F7F9] border border-[#E2E8F0] space-y-3.5 max-w-md mx-auto">
                    <div className="flex items-center gap-3">
                      <Calendar size={16} className="text-[#1D4ED8] shrink-0" />
                      <div>
                        <p className="text-xs text-[#5B687D]">Kickoff date & time</p>
                        <p className="text-sm font-semibold text-[#111827] tabular-nums">
                          {selectedDay.dayName}, {selectedDay.dateStr} · {selectedTimeSlot.label} ({selectedDuration} mins)
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Globe size={16} className="text-[#1D4ED8] shrink-0" />
                      <div>
                        <p className="text-xs text-[#5B687D]">Timezone</p>
                        <p className="text-sm font-medium text-[#111827]">{userTimezone}</p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#E2E8F0] space-y-1 text-sm">
                      <p className="text-[#111827]">
                        <strong className="text-[#1E40AF]">You teach:</strong> {effectiveOffering}
                      </p>
                      <p className="text-[#111827]">
                        <strong className="text-[#115E59]">You learn:</strong> {partner.skill}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="pt-6 mt-6 border-t border-[#E2E8F0] flex justify-between items-center">
                <button
                  type="button"
                  onClick={prevStep}
                  className={`btn btn-ghost text-sm ${step === 1 ? 'invisible' : ''}`}
                >
                  <ArrowLeft size={15} /> Back
                </button>

                {step < totalSteps ? (
                  <button type="button" onClick={nextStep} className="btn btn-primary px-5">
                    <span>Continue</span>
                    <ArrowRight size={15} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleFinish}
                    disabled={submitting}
                    className="btn btn-primary px-5"
                  >
                    <span>{submitting ? 'Sending...' : 'Confirm & send proposal'}</span>
                    <ArrowRight size={15} />
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SwapFlow;
