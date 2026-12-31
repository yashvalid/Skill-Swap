import React, { useState, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  Clock,
  MessageSquare,
  ArrowRight,
  Calendar,
  XCircle,
  UserCheck,
  Sparkles,
  X,
  Copy,
  Check,
  Video,
  Download,
  ExternalLink,
  CalendarCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useVideoCall } from '../context/VideoCallContext';
import { swapService } from '../services/swapService';
import { aiService } from '../services/aiService';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  generateGoogleCalendarUrl,
  downloadIcsFile,
  formatSessionDate,
  getSessionCountdown
} from '../utils/calendar';

const TIME_SLOTS = [
  { time: '10:00', label: '10:00 AM' },
  { time: '11:30', label: '11:30 AM' },
  { time: '14:00', label: '02:00 PM' },
  { time: '16:00', label: '04:00 PM' },
  { time: '18:00', label: '06:00 PM' },
  { time: '19:30', label: '07:30 PM' }
];

const Dashboard = () => {
  const { user, refreshProfile } = useAuth();
  const { swapEvent } = useSocket();
  const { startCall } = useVideoCall();
  const refreshProfileRef = useRef(refreshProfile);
  refreshProfileRef.current = refreshProfile;
  const navigate = useNavigate();
  const [pendingSwaps, setPendingSwaps] = useState([]);
  const [acceptedSwaps, setAcceptedSwaps] = useState([]);
  const [loading, setLoading] = useState(true);

  const [curriculumModalOpen, setCurriculumModalOpen] = useState(false);
  const [activeCurriculumSwap, setActiveCurriculumSwap] = useState(null);
  const [curriculumData, setCurriculumData] = useState(null);
  const [curriculumLoading, setCurriculumLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleSlot, setRescheduleSlot] = useState('14:00');
  const [rescheduleDuration, setRescheduleDuration] = useState(45);
  const [rescheduling, setRescheduling] = useState(false);

  useEffect(() => {
    if (user) {
      fetchSwaps();
      if (swapEvent?.type === 'swap-completed') {
        refreshProfileRef.current();
      }
    }
  }, [user, swapEvent]);

  useEffect(() => {
    if (!curriculumModalOpen && !rescheduleModalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setCurriculumModalOpen(false);
        setRescheduleModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [curriculumModalOpen, rescheduleModalOpen]);

  const fetchSwaps = async () => {
    try {
      const [pendingRes, acceptedRes] = await Promise.all([
        swapService.getPendingSwaps(),
        swapService.getAcceptedSwaps()
      ]);
      setPendingSwaps(pendingRes.data.pendingSwaps || []);
      setAcceptedSwaps(acceptedRes.data.allUsers || []);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (id) => {
    try {
      await swapService.acceptSwap(id);
      toast.success('Swap request accepted');
      fetchSwaps();
    } catch {
      toast.error('Failed to accept swap');
    }
  };

  const handleReject = async (id) => {
    try {
      await swapService.rejectSwap(id);
      toast.success('Swap request declined');
      fetchSwaps();
    } catch {
      toast.error('Failed to decline swap');
    }
  };

  const handleCompleteSwap = async (id) => {
    try {
      await swapService.completeSwap(id);
      toast.success('Milestone completed (+1 credit)');
      await Promise.all([fetchSwaps(), refreshProfile()]);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to complete milestone');
    }
  };

  const handleOpenCurriculum = async (swap) => {
    setActiveCurriculumSwap(swap);
    setCurriculumModalOpen(true);
    setCurriculumLoading(true);
    setCurriculumData(null);
    setCopied(false);

    try {
      const partnerName = swap.otherUser?.fullname?.firstname || 'Partner';
      const res = await aiService.generateCurriculum({
        skillToLearn: swap.skillOffered,
        skillToTeach: swap.requestedSkill,
        partnerName
      });
      if (res.data?.curriculum) {
        setCurriculumData(res.data.curriculum);
      }
    } catch {
      toast.error('Failed to generate study plan');
    } finally {
      setCurriculumLoading(false);
    }
  };

  const handleCopyCurriculum = () => {
    if (!curriculumData) return;
    const weeks = curriculumData.weeks || curriculumData.weeklyPlan || [];
    const lines = weeks.map((w) => {
      if (w.learnTopic || w.teachTopic || w.milestoneExercise) {
        return `Week ${w.week}: ${w.focus}\n- Learn: ${w.learnTopic || ''}\n- Teach: ${w.teachTopic || ''}\n- Exercise: ${w.milestoneExercise || ''}`;
      }
      return `Week ${w.week}: ${w.focus}\n- ${(w.actionItems || []).join('\n- ')}`;
    });
    const header = `${curriculumData.title || '4-Week Exchange Plan'}\n${curriculumData.summary || curriculumData.overview || ''}`;
    navigator.clipboard.writeText(`${header}\n\n${lines.join('\n\n')}`);
    setCopied(true);
    toast.success('Syllabus copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenReschedule = (swap) => {
    setRescheduleTarget(swap);
    const existingDate = swap.scheduledTime ? new Date(swap.scheduledTime).toISOString().split('T')[0] : '';
    setRescheduleDate(existingDate || new Date(Date.now() + 86400000).toISOString().split('T')[0]);
    setRescheduleSlot(swap.scheduledTime ? new Date(swap.scheduledTime).toTimeString().substring(0, 5) : '14:00');
    setRescheduleDuration(swap.durationMinutes || 45);
    setRescheduleModalOpen(true);
  };

  const handleSaveReschedule = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget || !rescheduleDate) return;
    setRescheduling(true);
    try {
      const scheduledTime = new Date(`${rescheduleDate}T${rescheduleSlot}:00`).toISOString();
      await swapService.rescheduleSwap({
        swapId: rescheduleTarget.swapId,
        scheduledTime,
        durationMinutes: rescheduleDuration
      });
      toast.success('Session rescheduled');
      setRescheduleModalOpen(false);
      fetchSwaps();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reschedule session');
    } finally {
      setRescheduling(false);
    }
  };

  const upcomingSessions = acceptedSwaps
    .filter(s => s.scheduledTime)
    .sort((a, b) => new Date(a.scheduledTime) - new Date(b.scheduledTime));

  const nextUpcomingSession = upcomingSessions.find(s => {
    const end = new Date(new Date(s.scheduledTime).getTime() + (s.durationMinutes || 30) * 60 * 1000);
    return end > new Date();
  }) || upcomingSessions[0];

  const nextCountdown = nextUpcomingSession ? getSessionCountdown(nextUpcomingSession.scheduledTime, nextUpcomingSession.durationMinutes) : null;

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Header */}
      <header className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between pb-6 border-b border-[#E2E8F0] gap-4">
        <div>
          <h1 className="heading-h1 text-[#111827]">
            Dashboard
          </h1>
          <p className="text-sm text-[#475569] mt-1.5">
            Track ongoing swaps, schedule 1-on-1 sessions, and manage peer milestones.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/marketplace')}
          className="btn btn-primary self-start sm:self-auto"
        >
          <span>Find a partner</span>
          <ArrowRight size={15} />
        </button>
      </header>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2/3) */}
        <div className="lg:col-span-2 space-y-8">
          {/* Metrics Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="ui-card p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#5B687D]">Incoming requests</span>
                {pendingSwaps.length > 0 && (
                  <span className="tag-warning">Action needed</span>
                )}
              </div>
              <p className="text-3xl font-bold text-[#111827] tabular-nums">
                {pendingSwaps.length}
              </p>
            </div>

            <div className="ui-card p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#5B687D]">Active swaps</span>
              </div>
              <p className="text-3xl font-bold text-[#1D4ED8] tabular-nums">
                {acceptedSwaps.filter(s => s.status !== 'completed').length}
              </p>
            </div>

            <div className="ui-card p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#5B687D]">Swap credits</span>
                <span className="text-xs text-[#5B687D]">+1 per swap</span>
              </div>
              <p className="text-3xl font-bold text-[#0F766E] tabular-nums">
                {user?.credits !== undefined ? user.credits : 3}
              </p>
            </div>
          </div>

          {/* Incoming Swap Requests */}
          {pendingSwaps.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="heading-h2 text-[#111827]">
                  Incoming requests ({pendingSwaps.length})
                </h2>
              </div>

              <div className="space-y-3">
                {pendingSwaps.map((swap) => (
                  <div
                    key={swap._id}
                    className="ui-card p-5 border-[#FDE68A] bg-[#FFFBEB]/40 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between"
                  >
                    <div className="flex items-start gap-3.5 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-[#1D4ED8] text-white font-semibold flex items-center justify-center shrink-0 mt-0.5">
                        {swap.fromUser?.fullname?.firstname?.[0] || 'U'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-base text-[#111827]">
                          {swap.fromUser?.fullname?.firstname} {swap.fromUser?.fullname?.lastname}
                        </h3>
                        <div className="flex flex-wrap gap-2 mt-1.5">
                          <span className="tag-teach">Offers: {swap.offersSkill}</span>
                          <span className="tag-learn">Requests: {swap.requestsSkill}</span>
                        </div>

                        {swap.scheduledTime && (
                          <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-[#E2E8F0] text-xs text-[#475569] tabular-nums">
                            <Calendar size={13} className="text-[#1D4ED8]" />
                            <span>Proposed: {formatSessionDate(swap.scheduledTime)} ({swap.durationMinutes || 30}m)</span>
                          </div>
                        )}

                        {swap.proposalNotes && (
                          <p className="text-xs text-[#475569] mt-2 line-clamp-2">
                            &ldquo;{swap.proposalNotes}&rdquo;
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0">
                      <button
                        type="button"
                        onClick={() => handleAccept(swap._id)}
                        className="btn btn-primary min-h-[36px] text-xs py-1.5 px-3.5"
                      >
                        <UserCheck size={14} />
                        <span>Accept</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReject(swap._id)}
                        className="btn btn-danger-outline min-h-[36px] text-xs py-1.5 px-3"
                      >
                        <XCircle size={14} />
                        <span>Decline</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Active Skill Swaps */}
          <section className="space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-[#E2E8F0]">
              <h2 className="heading-h2 text-[#111827]">Active skill swaps</h2>
              <button
                type="button"
                onClick={() => navigate('/marketplace')}
                className="text-xs font-semibold text-[#1D4ED8] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Browse more</span>
                <ArrowRight size={13} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {acceptedSwaps.map((swap) => {
                const partner = swap.otherUser;
                const key = swap.swapId || swap._id || (partner && partner._id);
                const isCompleted = swap.status === 'completed';
                const hasSchedule = Boolean(swap.scheduledTime);
                const countdown = hasSchedule ? getSessionCountdown(swap.scheduledTime, swap.durationMinutes) : null;

                const googleCalUrl = hasSchedule ? generateGoogleCalendarUrl({
                  title: `SkillSwap: ${swap.skillOffered} ⇄ ${swap.requestedSkill} with ${partner?.fullname?.firstname || 'Partner'}`,
                  description: swap.proposalNotes || `Skill exchange between ${user?.fullname?.firstname || 'You'} and ${partner?.fullname?.firstname || 'Partner'}`,
                  startTime: swap.scheduledTime,
                  durationMinutes: swap.durationMinutes || 30,
                  locationUrl: window.location.origin + '/messages'
                }) : '#';

                return (
                  <article
                    key={key}
                    className="ui-card-interactive p-5 flex flex-col justify-between"
                  >
                    <div>
                      {/* Partner Head */}
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-[#1D4ED8] text-white font-semibold text-sm flex items-center justify-center shrink-0">
                          {partner?.fullname?.firstname?.[0] || 'P'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-sm text-[#111827] truncate">
                            {partner?.fullname?.firstname} {partner?.fullname?.lastname}
                          </h3>
                          <span className="text-xs text-[#5B687D]">
                            {isCompleted ? 'Milestone completed' : 'Active exchange'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate('/messages', { state: { partnerId: partner?._id } })}
                          className="w-9 h-9 rounded-lg hover:bg-[#EEF1F6] text-[#475569] hover:text-[#1D4ED8] flex items-center justify-center transition-colors cursor-pointer"
                          aria-label={`Message ${partner?.fullname?.firstname || 'partner'}`}
                        >
                          <MessageSquare size={16} />
                        </button>
                      </div>

                      {/* Bilateral Learning / Teaching Strips */}
                      <div className="space-y-2 mb-4 text-xs">
                        <div className="p-3 rounded-lg bg-[#EEFBF9]">
                          <span className="font-semibold text-[#115E59] block">You learn</span>
                          <p className="text-[#111827] font-medium mt-0.5 text-sm">{swap.skillOffered}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-[#EFF4FF]">
                          <span className="font-semibold text-[#1E40AF] block">You teach</span>
                          <p className="text-[#111827] font-medium mt-0.5 text-sm">{swap.requestedSkill}</p>
                        </div>
                      </div>

                      {/* Schedule Row */}
                      <div className="mb-4 p-3 rounded-lg bg-[#F6F7F9]">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs font-medium text-[#5B687D] flex items-center gap-1">
                            <Clock size={12} /> Session slot
                          </span>
                          {countdown && (
                            <span className={`tabular-nums ${countdown.isLive ? 'tag-verified' : 'tag-neutral'}`}>
                              {countdown.label}
                            </span>
                          )}
                        </div>

                        {hasSchedule ? (
                          <div>
                            <p className="text-xs font-semibold text-[#111827] tabular-nums">
                              {formatSessionDate(swap.scheduledTime)} ({swap.durationMinutes || 30}m)
                            </p>
                            <div className="flex flex-wrap gap-1.5 mt-2.5">
                              <a
                                href={googleCalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs px-2.5 py-1 rounded-md bg-white text-[#1D4ED8] hover:bg-[#EFF4FF] border border-[#E2E8F0] flex items-center gap-1 font-medium"
                              >
                                <ExternalLink size={11} />
                                <span>Google Cal</span>
                              </a>
                              <button
                                type="button"
                                onClick={() => downloadIcsFile({
                                  title: `SkillSwap: ${swap.skillOffered} ⇄ ${swap.requestedSkill}`,
                                  description: swap.proposalNotes || '',
                                  startTime: swap.scheduledTime,
                                  durationMinutes: swap.durationMinutes || 30,
                                  locationUrl: window.location.origin + '/messages',
                                  filename: `skillswap-${(partner?.fullname?.firstname || 'session').toLowerCase()}.ics`
                                })}
                                className="text-xs px-2.5 py-1 rounded-md bg-white text-[#475569] hover:text-[#111827] border border-[#E2E8F0] flex items-center gap-1 font-medium cursor-pointer"
                              >
                                <Download size={11} />
                                <span>.ics</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenReschedule(swap)}
                                className="text-xs px-2.5 py-1 rounded-md bg-white text-[#475569] hover:text-[#111827] border border-[#E2E8F0] font-medium cursor-pointer"
                              >
                                Reschedule
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-[#5B687D]">No slot scheduled</span>
                            <button
                              type="button"
                              onClick={() => handleOpenReschedule(swap)}
                              className="btn btn-primary min-h-[32px] text-xs py-1 px-3"
                            >
                              <Calendar size={12} />
                              <span>Schedule</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="space-y-2 pt-3 border-t border-[#E2E8F0]">
                      <button
                        type="button"
                        onClick={() => handleOpenCurriculum(swap)}
                        className="w-full btn btn-secondary text-xs py-2"
                      >
                        <Sparkles size={14} className="text-[#1D4ED8]" />
                        <span>AI 4-week study syllabus</span>
                      </button>

                      {!isCompleted ? (
                        <button
                          type="button"
                          onClick={() => handleCompleteSwap(swap.swapId)}
                          className="w-full btn btn-ghost text-xs py-2 text-[#047857] hover:bg-[#ECFDF5]"
                        >
                          <CheckCircle2 size={14} />
                          <span>Mark milestone done (+1 credit)</span>
                        </button>
                      ) : (
                        <div className="py-2 text-center text-xs font-medium text-[#047857] bg-[#ECFDF5] rounded-lg border border-[#A7F3D0]">
                          Milestone complete · +1 credit earned
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}

              {loading ? (
                <>
                  <div className="h-56 skeleton-shimmer rounded-xl" />
                  <div className="h-56 skeleton-shimmer rounded-xl" />
                </>
              ) : acceptedSwaps.length === 0 ? (
                <div className="md:col-span-2 p-8 text-center ui-card">
                  <p className="text-sm text-[#475569] mb-4">
                    You do not have any active swaps yet.
                  </p>
                  <button type="button" onClick={() => navigate('/marketplace')} className="btn btn-primary">
                    Find a partner
                  </button>
                </div>
              ) : null}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          {/* Upcoming Session */}
          <div className="ui-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="heading-h2 text-base text-[#111827]">
                Upcoming session
              </h2>
              {nextCountdown && (
                <span className={`tabular-nums ${nextCountdown.isLive ? 'tag-verified' : 'tag-teach'}`}>
                  {nextCountdown.label}
                </span>
              )}
            </div>

            {nextUpcomingSession ? (
              <div className="space-y-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#1D4ED8] text-white font-semibold flex items-center justify-center shrink-0">
                    {nextUpcomingSession.otherUser?.fullname?.firstname?.[0] || 'P'}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-[#111827] truncate">
                      {nextUpcomingSession.otherUser?.fullname?.firstname} {nextUpcomingSession.otherUser?.fullname?.lastname}
                    </p>
                    <p className="text-xs text-[#5B687D] truncate">
                      {nextUpcomingSession.otherUser?.role || 'Skill Mentor'}
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-[#F6F7F9]">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#111827] tabular-nums mb-0.5">
                    <Calendar size={13} className="text-[#1D4ED8]" />
                    <span>{formatSessionDate(nextUpcomingSession.scheduledTime)}</span>
                  </div>
                  <p className="text-xs text-[#5B687D] tabular-nums">
                    Duration: {nextUpcomingSession.durationMinutes || 30} minutes
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => startCall(nextUpcomingSession.otherUser)}
                  className="w-full btn btn-primary"
                >
                  <Video size={16} />
                  <span>Join video call</span>
                </button>

                <div className="flex gap-2">
                  <a
                    href={generateGoogleCalendarUrl({
                      title: `SkillSwap with ${nextUpcomingSession.otherUser?.fullname?.firstname || 'Partner'}`,
                      description: nextUpcomingSession.proposalNotes || '',
                      startTime: nextUpcomingSession.scheduledTime,
                      durationMinutes: nextUpcomingSession.durationMinutes || 30,
                      locationUrl: window.location.origin + '/messages'
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 btn btn-secondary text-xs py-1.5"
                  >
                    <ExternalLink size={12} className="text-[#1D4ED8]" />
                    <span>Google Cal</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => downloadIcsFile({
                      title: `SkillSwap with ${nextUpcomingSession.otherUser?.fullname?.firstname || 'Partner'}`,
                      description: nextUpcomingSession.proposalNotes || '',
                      startTime: nextUpcomingSession.scheduledTime,
                      durationMinutes: nextUpcomingSession.durationMinutes || 30,
                      locationUrl: window.location.origin + '/messages',
                      filename: 'skillswap-session.ics'
                    })}
                    className="flex-1 btn btn-secondary text-xs py-1.5"
                  >
                    <Download size={12} className="text-[#1D4ED8]" />
                    <span>Save .ics</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-4 space-y-3">
                <CalendarCheck size={28} className="mx-auto text-[#1D4ED8]" />
                <p className="text-xs text-[#475569]">No upcoming session scheduled yet.</p>
                {acceptedSwaps.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => handleOpenReschedule(acceptedSwaps[0])}
                    className="w-full btn btn-primary text-xs"
                  >
                    <Calendar size={14} />
                    <span>Schedule next session</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate('/marketplace')}
                    className="w-full btn btn-primary text-xs"
                  >
                    <span>Find a swap partner</span>
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Honor Code */}
          <div className="ui-card p-6 space-y-3">
            <h2 className="heading-h2 text-base text-[#111827]">Honor Code</h2>
            <ul className="text-xs text-[#475569] space-y-2.5 leading-relaxed">
              <li className="flex items-start gap-2">
                <CheckCircle2 size={14} className="text-[#047857] shrink-0 mt-0.5" />
                <span>Both partners share knowledge reciprocally with zero monetary fees.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={14} className="text-[#047857] shrink-0 mt-0.5" />
                <span>Complete weekly milestones to maintain verified standing.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={14} className="text-[#047857] shrink-0 mt-0.5" />
                <span>Earn 1 reputation credit for each verified completion.</span>
              </li>
            </ul>
          </div>
        </aside>
      </div>

      {/* Reschedule Modal */}
      {rescheduleModalOpen && rescheduleTarget && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#0C111B]/60 backdrop-blur-xs"
          onClick={() => setRescheduleModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reschedule-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="z-[300] ui-card max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <h2 id="reschedule-modal-title" className="heading-h2 text-base text-[#111827]">
                Schedule with {rescheduleTarget.otherUser?.fullname?.firstname || 'Partner'}
              </h2>
              <button
                type="button"
                onClick={() => setRescheduleModalOpen(false)}
                className="p-2 rounded-lg hover:bg-[#EEF1F6] text-[#475569] hover:text-[#111827] cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveReschedule} className="space-y-4">
              <div className="input-group">
                <label htmlFor="reschedule-date" className="input-label">Date</label>
                <input
                  id="reschedule-date"
                  type="date"
                  value={rescheduleDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <span className="input-label block mb-2">Time slot</span>
                <div className="grid grid-cols-3 gap-2">
                  {TIME_SLOTS.map((s) => (
                    <button
                      key={s.time}
                      type="button"
                      onClick={() => setRescheduleSlot(s.time)}
                      className={`p-2 rounded-lg text-center border text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                        rescheduleSlot === s.time
                          ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                          : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#CBD5E1]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="input-label block mb-2">Duration</span>
                <div className="grid grid-cols-3 gap-2">
                  {[30, 45, 60].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setRescheduleDuration(mins)}
                      className={`p-2 rounded-lg text-center border text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                        rescheduleDuration === mins
                          ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                          : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#CBD5E1]'
                      }`}
                    >
                      {mins} mins
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setRescheduleModalOpen(false)}
                  className="flex-1 btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={rescheduling}
                  className="flex-1 btn btn-primary"
                >
                  {rescheduling ? 'Saving...' : 'Update schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Curriculum Modal */}
      {curriculumModalOpen && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#0C111B]/60 backdrop-blur-xs"
          onClick={() => setCurriculumModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="curriculum-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="z-[300] ui-card max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="p-5 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F6F7F9]">
              <div>
                <h2 id="curriculum-modal-title" className="heading-h2 text-lg text-[#111827]">
                  {curriculumData?.title || '4-Week Study Syllabus'}
                </h2>
                {activeCurriculumSwap?.otherUser?.fullname?.firstname && (
                  <p className="text-xs text-[#5B687D] mt-0.5">
                    With {activeCurriculumSwap.otherUser.fullname.firstname}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setCurriculumModalOpen(false)}
                className="p-2 rounded-lg hover:bg-[#EEF1F6] text-[#475569] hover:text-[#111827] cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 flex-grow">
              {curriculumLoading ? (
                <div className="space-y-4 py-6">
                  <div className="h-4 w-1/3 skeleton-shimmer" />
                  <div className="h-16 w-full skeleton-shimmer" />
                  <div className="h-16 w-full skeleton-shimmer" />
                  <div className="h-16 w-full skeleton-shimmer" />
                </div>
              ) : curriculumData ? (
                <div className="space-y-5">
                  <div className="p-4 rounded-xl bg-[#F6F7F9] space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-[#5B687D]">Overview</span>
                      {curriculumData.recommendedSessionCadence && (
                        <span className="tag-teach">{curriculumData.recommendedSessionCadence}</span>
                      )}
                    </div>
                    <p className="text-sm font-medium text-[#111827]">
                      {curriculumData.summary || curriculumData.overview}
                    </p>
                  </div>

                  <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-xl overflow-hidden">
                    {(curriculumData.weeks || curriculumData.weeklyPlan || []).map((week) => (
                      <div key={week.week} className="p-4 bg-white space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums">
                            Week {week.week}
                          </span>
                        </div>
                        <h3 className="font-semibold text-sm text-[#111827]">{week.focus}</h3>
                        {week.learnTopic || week.teachTopic || week.milestoneExercise ? (
                          <div className="space-y-1.5 text-xs text-[#475569] pt-1">
                            {week.learnTopic && (
                              <p><strong className="text-[#115E59]">Learn:</strong> {week.learnTopic}</p>
                            )}
                            {week.teachTopic && (
                              <p><strong className="text-[#1E40AF]">Teach:</strong> {week.teachTopic}</p>
                            )}
                            {week.milestoneExercise && (
                              <p className="pt-1.5 border-t border-[#E2E8F0]">
                                <strong className="text-[#B45309]">Exercise:</strong> {week.milestoneExercise}
                              </p>
                            )}
                          </div>
                        ) : (
                          <ul className="text-xs text-[#475569] space-y-1 list-disc list-inside">
                            {week.actionItems?.map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-[#5B687D] text-center py-8">No study plan generated.</p>
              )}
            </div>

            <div className="p-4 border-t border-[#E2E8F0] bg-[#F6F7F9] flex justify-between items-center">
              <button
                type="button"
                onClick={handleCopyCurriculum}
                disabled={!curriculumData}
                className="btn btn-secondary text-xs"
              >
                {copied ? <Check size={14} className="text-[#047857]" /> : <Copy size={14} />}
                <span>{copied ? 'Copied' : 'Copy syllabus'}</span>
              </button>
              <button
                type="button"
                onClick={() => setCurriculumModalOpen(false)}
                className="btn btn-primary text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
