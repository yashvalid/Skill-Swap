import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  Phone, 
  PhoneOff, 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  MonitorUp, 
  MonitorOff, 
  Maximize2, 
  Minimize2, 
  X, 
  Radio, 
  BookOpen, 
  Code, 
  FileText, 
  CheckSquare, 
  Square, 
  Plus, 
  Trash2, 
  Copy, 
  Download, 
  Clock, 
  ArrowRightLeft, 
  Eye, 
  Edit3, 
  Save, 
  CheckCircle2, 
  Sparkles, 
  ChevronRight,
  Loader2,
  PanelRightClose,
  PanelRightOpen
} from 'lucide-react';
import { useVideoCall } from '../context/VideoCallContext';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import { swapService } from '../services/swapService';
import toast from 'react-hot-toast';

const VideoCallModal = () => {
  const { 
    callStatus, 
    remoteUser, 
    localStream, 
    remoteStream, 
    hasRemoteVideo,
    iceStatus,
    isMuted, 
    isVideoDisabled, 
    isScreenSharing, 
    callDuration, 
    formatDuration, 
    isAnswering,
    acceptCall, 
    rejectCall, 
    endCall, 
    toggleMic, 
    toggleVideo, 
    toggleScreenShare 
  } = useVideoCall();

  const { socket } = useSocket();
  const { user: currentUser } = useAuth();

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const containerRef = useRef(null);
  const textareaRef = useRef(null);
  const outgoingTypingTimerRef = useRef(null);
  const partnerTypingTimerRef = useRef(null);
  const autosaveTimerRef = useRef(null);
  const isLocalTypingRef = useRef(false);
  const isWorkspaceDirtyRef = useRef(false);
  const lastAppliedRemoteRef = useRef(0);
  const hasPlayedHalfwayCueRef = useRef(false);

  const [isFullscreen, setIsFullscreen] = useState(false);
  // Keep Collaborative Studio local to each user (never forced by partner toggles)
  const [showStudio, setShowStudio] = useState(false);
  const [studioTab, setStudioTab] = useState('scratchpad'); // 'scratchpad' | 'agenda'
  const [studioMode, setStudioMode] = useState('notes'); // 'notes' | 'code'
  const [codeLanguage, setCodeLanguage] = useState('javascript');
  const [showPreview, setShowPreview] = useState(false);

  // Scratchpad Content
  const [studioContent, setStudioContent] = useState(
    '# Pair Learning Session Notes\n\n- Discuss swap objectives\n- Live code walkthrough\n- Next steps & review\n'
  );
  const [partnerIsTyping, setPartnerIsTyping] = useState(false);

  // Bilateral Split-Timer & Role
  const [targetDuration, setTargetDuration] = useState(30); // minutes
  const [currentTeacher, setCurrentTeacher] = useState('you'); // 'you' | 'partner'

  // Milestones
  const [milestones, setMilestones] = useState([
    { id: 'm1', title: 'Review fundamentals & goals', completed: true },
    { id: 'm2', title: 'Hands-on practice & code breakdown', completed: false },
    { id: 'm3', title: 'Q&A and knowledge recap', completed: false }
  ]);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');

  // Active Linked Swap (if any)
  const [activeSwap, setActiveSwap] = useState(null);
  const [isSavingWorkspace, setIsSavingWorkspace] = useState(false);
  const [remoteAudioBlocked, setRemoteAudioBlocked] = useState(false);

  const studioContentRef = useRef(studioContent);
  studioContentRef.current = studioContent;
  const studioModeRef = useRef(studioMode);
  studioModeRef.current = studioMode;
  const codeLanguageRef = useRef(codeLanguage);
  codeLanguageRef.current = codeLanguage;
  const milestonesRef = useRef(milestones);
  milestonesRef.current = milestones;
  const targetDurationRef = useRef(targetDuration);
  targetDurationRef.current = targetDuration;
  const activeSwapRef = useRef(activeSwap);
  activeSwapRef.current = activeSwap;

  // Bind local video stream to permanently-mounted video element
  useEffect(() => {
    const video = localVideoRef.current;
    if (video && localStream) {
      if (video.srcObject !== localStream) {
        video.srcObject = localStream;
      }
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {});
      }
    }
  }, [localStream, callStatus, isVideoDisabled]);

  const attemptPlayRemoteVideo = useCallback(() => {
    const video = remoteVideoRef.current;
    if (!video || !remoteStream) return;
    if (video.srcObject !== remoteStream) {
      video.srcObject = remoteStream;
    }
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          if (!video.muted) setRemoteAudioBlocked(false);
        })
        .catch(() => {
          video.muted = true;
          video.play().catch(() => {});
          setRemoteAudioBlocked(true);
        });
    }
  }, [remoteStream]);

  // Bind remote video stream to permanently-mounted video element with autoplay safeguard
  useEffect(() => {
    if (!remoteStream || callStatus === 'idle') {
      setRemoteAudioBlocked(false);
      return;
    }
    attemptPlayRemoteVideo();
  }, [remoteStream, hasRemoteVideo, callStatus, attemptPlayRemoteVideo]);

  const handleUnmuteRemoteAudio = () => {
    const video = remoteVideoRef.current;
    if (!video) return;
    video.muted = false;
    video.play().catch(() => {});
    setRemoteAudioBlocked(false);
  };

  // Fullscreen toggle
  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        if (containerRef.current?.requestFullscreen) {
          await containerRef.current.requestFullscreen();
          setIsFullscreen(true);
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
          setIsFullscreen(false);
        }
      }
    } catch (err) {
      console.warn('Fullscreen error:', err);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Fetch linked active swap record when call begins
  useEffect(() => {
    if (callStatus === 'ongoing' && remoteUser?._id && currentUser?._id) {
      hasPlayedHalfwayCueRef.current = false;
      swapService.getAcceptedSwaps()
        .then(res => {
          const list = res.data?.allUsers || [];
          const partnerId = remoteUser._id.toString();
          const match = list.find(s => {
            const pId = s.otherUser?._id?.toString() || s.fromUser?.toString() || s.toUser?.toString();
            return pId === partnerId;
          });
          if (match) {
            setActiveSwap(match);
            if (match.durationMinutes) {
              setTargetDuration(match.durationMinutes);
            }
            if (match.milestones && match.milestones.length > 0) {
              setMilestones(match.milestones.map((m, idx) => ({
                id: m._id || `m-${idx}`,
                title: m.title,
                completed: Boolean(m.completed)
              })));
            }
            if (match.sessionNotes) {
              setStudioContent(match.sessionNotes);
            }
          }
        })
        .catch(() => {});
    }
  }, [callStatus, remoteUser, currentUser]);

  // Sound chime synthesizer for halfway switch notification
  const playHalfwayChime = useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.15); // G5
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch {
      // Web Audio playback skipped without user gesture
    }
  }, []);

  // Halfway Split Timer monitor
  const targetSeconds = (targetDuration || 30) * 60;
  const halfwaySeconds = Math.floor(targetSeconds / 2);

  useEffect(() => {
    if (callStatus === 'ongoing' && halfwaySeconds > 0) {
      if (callDuration >= halfwaySeconds && !hasPlayedHalfwayCueRef.current) {
        hasPlayedHalfwayCueRef.current = true;
        playHalfwayChime();
        toast('Halfway checkpoint reached. Time to swap teaching roles.', {
          duration: 6000,
        });
        setCurrentTeacher('partner');
      }
    }
  }, [callDuration, callStatus, halfwaySeconds, playHalfwayChime]);

  // Outgoing sync helper
  const broadcastSync = useCallback((payload) => {
    if (!socket || !remoteUser?._id) return;
    socket.emit('studio-sync', {
      to: remoteUser._id,
      ...payload,
      updatedAt: Date.now(),
      lastEditedBy: currentUser?.fullname?.firstname || 'Partner'
    });
  }, [socket, remoteUser, currentUser]);

  const persistWorkspace = useCallback(async (silent = true) => {
    const swap = activeSwapRef.current;
    if (!swap?._id) {
      if (!silent) toast('Workspace synced live with partner');
      return;
    }
    if (silent && !isWorkspaceDirtyRef.current) return;

    if (!silent) setIsSavingWorkspace(true);
    try {
      await swapService.updateWorkspace({
        swapId: swap._id,
        milestones: milestonesRef.current.map(m => ({ title: m.title, completed: m.completed })),
        sessionNotes: studioContentRef.current
      });
      isWorkspaceDirtyRef.current = false;
      if (!silent) toast.success('Workspace saved to swap history');
    } catch {
      if (!silent) toast.error('Failed to persist workspace to swap');
    } finally {
      if (!silent) setIsSavingWorkspace(false);
    }
  }, []);

  const scheduleWorkspaceAutosave = useCallback(() => {
    isWorkspaceDirtyRef.current = true;
    if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    autosaveTimerRef.current = setTimeout(() => {
      persistWorkspace(true);
    }, 3000);
  }, [persistWorkspace]);

  const handleHangupWithSave = useCallback(async () => {
    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = null;
    }
    if (isWorkspaceDirtyRef.current && activeSwapRef.current?._id) {
      await Promise.race([
        persistWorkspace(true),
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    }
    endCall();
  }, [persistWorkspace, endCall]);

  // Sync live collaborative workspace state in the background when call becomes active
  useEffect(() => {
    if (callStatus === 'idle') {
      setShowStudio(false);
      return undefined;
    }
    if (callStatus === 'ongoing') {
      isWorkspaceDirtyRef.current = false;
      lastAppliedRemoteRef.current = 0;
      if (socket && remoteUser?._id) {
        const timer = setTimeout(() => {
          socket.emit('studio-sync-request', { to: remoteUser._id });
        }, 300);
        return () => clearTimeout(timer);
      }
    }
    return undefined;
  }, [callStatus, socket, remoteUser]);

  // Socket listener for real-time collaborative workspace sync
  useEffect(() => {
    if (!socket) return;

    const handleStudioSync = (data) => {
      const incomingTs = Number(data.updatedAt) || Date.now();
      if (!data.isSyncSnapshot && data.updatedAt && incomingTs < lastAppliedRemoteRef.current) {
        return;
      }
      lastAppliedRemoteRef.current = incomingTs;

      if (data.content !== undefined && !isLocalTypingRef.current) {
        setStudioContent(data.content);
      }
      if (data.mode) setStudioMode(data.mode);
      if (data.language) setCodeLanguage(data.language);
      if (data.milestones) setMilestones(data.milestones);
      if (data.currentPhase) {
        setCurrentTeacher(data.currentPhase === 'you' ? 'partner' : 'you');
      }
      if (data.targetDuration) setTargetDuration(data.targetDuration);
    };

    const handleStudioSyncRequest = ({ from }) => {
      const targetId = from || remoteUser?._id;
      if (!targetId) return;
      socket.emit('studio-sync', {
        to: targetId,
        isSyncSnapshot: true,
        content: studioContentRef.current,
        mode: studioModeRef.current,
        language: codeLanguageRef.current,
        milestones: milestonesRef.current,
        targetDuration: targetDurationRef.current,
        updatedAt: Date.now()
      });
    };

    const handleStudioTyping = (data) => {
      setPartnerIsTyping(Boolean(data.isTyping));
      if (data.isTyping) {
        if (partnerTypingTimerRef.current) clearTimeout(partnerTypingTimerRef.current);
        partnerTypingTimerRef.current = setTimeout(() => {
          setPartnerIsTyping(false);
        }, 2000);
      }
    };

    socket.on('studio-sync', handleStudioSync);
    socket.on('studio-sync-request', handleStudioSyncRequest);
    socket.on('studio-typing', handleStudioTyping);

    return () => {
      socket.off('studio-sync', handleStudioSync);
      socket.off('studio-sync-request', handleStudioSyncRequest);
      socket.off('studio-typing', handleStudioTyping);
      if (partnerTypingTimerRef.current) clearTimeout(partnerTypingTimerRef.current);
    };
  }, [socket, remoteUser]);

  useEffect(() => {
    return () => {
      if (outgoingTypingTimerRef.current) clearTimeout(outgoingTypingTimerRef.current);
      if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    };
  }, []);

  // Content edit with debounce & typing status
  const handleContentChange = (e) => {
    const val = e.target.value;
    isLocalTypingRef.current = true;
    setStudioContent(val);
    scheduleWorkspaceAutosave();

    if (socket && remoteUser?._id) {
      socket.emit('studio-typing', {
        to: remoteUser._id,
        isTyping: true,
        user: currentUser?.fullname?.firstname
      });
    }

    if (outgoingTypingTimerRef.current) clearTimeout(outgoingTypingTimerRef.current);
    outgoingTypingTimerRef.current = setTimeout(() => {
      isLocalTypingRef.current = false;
      broadcastSync({ content: val, mode: studioMode, language: codeLanguage });
      if (socket && remoteUser?._id) {
        socket.emit('studio-typing', { to: remoteUser._id, isTyping: false });
      }
    }, 200);
  };

  // Handle Tab key in code scratchpad
  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const nextContent = studioContent.substring(0, start) + '  ' + studioContent.substring(end);
      setStudioContent(nextContent);
      scheduleWorkspaceAutosave();
      broadcastSync({ content: nextContent, mode: studioMode, language: codeLanguage });
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2;
        }
      }, 0);
    }
  };

  // Toggle studio visibility locally for this participant only
  const handleToggleStudio = () => {
    setShowStudio(prev => !prev);
  };

  // Toggle mode (Notes vs Code)
  const handleModeChange = (mode) => {
    setStudioMode(mode);
    broadcastSync({ mode });
  };

  // Change code language
  const handleLanguageChange = (lang) => {
    setCodeLanguage(lang);
    broadcastSync({ language: lang });
  };

  // Quick insertion helpers for notes
  const insertText = (prefix, suffix = '') => {
    if (!textareaRef.current) return;
    const start = textareaRef.current.selectionStart;
    const end = textareaRef.current.selectionEnd;
    const selected = studioContent.substring(start, end);
    const replacement = `${prefix}${selected || 'text'}${suffix}`;
    const nextContent = studioContent.substring(0, start) + replacement + studioContent.substring(end);
    setStudioContent(nextContent);
    scheduleWorkspaceAutosave();
    broadcastSync({ content: nextContent, mode: studioMode });
  };

  // Milestones handlers
  const handleToggleMilestone = (id) => {
    const updated = milestones.map(m => m.id === id ? { ...m, completed: !m.completed } : m);
    setMilestones(updated);
    scheduleWorkspaceAutosave();
    broadcastSync({ milestones: updated });
  };

  const handleAddMilestone = (e) => {
    e.preventDefault();
    if (!newMilestoneTitle.trim()) return;
    const item = {
      id: `m-${Date.now()}`,
      title: newMilestoneTitle.trim(),
      completed: false
    };
    const updated = [...milestones, item];
    setMilestones(updated);
    setNewMilestoneTitle('');
    scheduleWorkspaceAutosave();
    broadcastSync({ milestones: updated });
  };

  const handleDeleteMilestone = (id) => {
    const updated = milestones.filter(m => m.id !== id);
    setMilestones(updated);
    scheduleWorkspaceAutosave();
    broadcastSync({ milestones: updated });
  };

  // Swap teaching roles manually
  const handleToggleRole = () => {
    const nextRole = currentTeacher === 'you' ? 'partner' : 'you';
    setCurrentTeacher(nextRole);
    broadcastSync({ currentPhase: nextRole });
    toast.success(`Active teacher switched to ${nextRole === 'you' ? 'You' : partnerName}`);
  };

  // Change target duration
  const handleDurationSelect = (mins) => {
    setTargetDuration(mins);
    broadcastSync({ targetDuration: mins });
  };

  // Copy workspace to clipboard
  const handleCopy = () => {
    navigator.clipboard.writeText(studioContent);
    toast.success('Workspace copied to clipboard');
  };

  // Download workspace as file
  const handleDownload = () => {
    const ext = studioMode === 'code' ? (codeLanguage === 'python' ? 'py' : codeLanguage === 'html' ? 'html' : 'js') : 'md';
    const blob = new Blob([studioContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skillswap-${studioMode}-${Date.now()}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded session file (.${ext})`);
  };

  // Save workspace to MongoDB
  const handleSaveWorkspace = () => persistWorkspace(false);

  // Simple Markdown renderer (Dark Theater surface)
  const renderMarkdown = (text) => {
    if (!text?.trim()) {
      return <p className="text-[#A8B5C9] italic text-xs">Empty scratchpad. Begin taking notes...</p>;
    }
    const lines = text.split('\n');
    return (
      <div className="space-y-1.5 text-xs text-[#F8FAFC]">
        {lines.map((line, idx) => {
          if (line.startsWith('### ')) {
            return <h4 key={idx} className="font-bold text-[#60A5FA] text-sm pt-2">{line.slice(4)}</h4>;
          }
          if (line.startsWith('## ')) {
            return <h3 key={idx} className="font-bold text-[#60A5FA] text-base pt-3 border-b border-[rgba(248,250,252,0.12)] pb-1">{line.slice(3)}</h3>;
          }
          if (line.startsWith('# ')) {
            return <h2 key={idx} className="font-bold text-[#F8FAFC] text-lg pt-2">{line.slice(2)}</h2>;
          }
          if (line.startsWith('- [x] ') || line.startsWith('- [X] ')) {
            return (
              <div key={idx} className="flex items-center gap-2 text-[#A8B5C9] line-through">
                <CheckSquare size={13} className="text-[#2DD4BF] shrink-0" />
                <span>{line.slice(6)}</span>
              </div>
            );
          }
          if (line.startsWith('- [ ] ')) {
            return (
              <div key={idx} className="flex items-center gap-2">
                <Square size={13} className="text-[#A8B5C9] shrink-0" />
                <span>{line.slice(6)}</span>
              </div>
            );
          }
          if (line.startsWith('- ') || line.startsWith('* ')) {
            return (
              <div key={idx} className="flex items-start gap-2 pl-2">
                <span className="text-[#60A5FA] font-bold">•</span>
                <span>{line.slice(2)}</span>
              </div>
            );
          }
          if (line.startsWith('```')) {
            return <div key={idx} className="text-[10px] font-mono text-[#2DD4BF] py-0.5">{line}</div>;
          }
          if (!line.trim()) {
            return <div key={idx} className="h-1.5" />;
          }
          return <p key={idx} className="leading-relaxed text-[#F8FAFC]/90">{line}</p>;
        })}
      </div>
    );
  };

  if (callStatus === 'idle') return null;

  const partnerName = `${remoteUser?.fullname?.firstname || 'Partner'} ${remoteUser?.fullname?.lastname || ''}`.trim();
  const avatarSeed = remoteUser?.fullname?.firstname || 'Partner';

  const progressPercent = Math.min(100, Math.round((callDuration / Math.max(1, targetSeconds)) * 100));
  const isSecondHalf = callDuration >= halfwaySeconds;
  const currentPhaseSecondsRemaining = isSecondHalf
    ? Math.max(0, targetSeconds - callDuration)
    : Math.max(0, halfwaySeconds - callDuration);

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-[#0C111B]/85 backdrop-blur-md p-2 sm:p-4">
      {/* 1. Incoming Call Dialog (Dark Theater) */}
      {callStatus === 'incoming' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Incoming video call from ${partnerName}`}
          className="z-[300] p-6 sm:p-8 rounded-2xl border border-[rgba(248,250,252,0.16)] shadow-2xl text-center max-w-sm w-full bg-[#1B2436] text-[#F8FAFC]"
        >
          <div className="w-20 h-20 rounded-full overflow-hidden mx-auto mb-4 border-2 border-[#60A5FA] shadow-lg bg-[#0C111B] relative">
            <img
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}`}
              alt=""
              className="w-full h-full object-cover"
            />
          </div>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#1D4ED8]/25 border border-[#60A5FA]/40 text-[#60A5FA] text-xs font-medium mb-2">
            <Radio size={11} className="animate-pulse" />
            <span>Incoming video call</span>
          </div>

          <h2 className="font-display font-bold text-lg text-[#F8FAFC] mb-1">
            {partnerName}
          </h2>
          <p className="text-[#A8B5C9] text-xs mb-6">
            {isAnswering ? 'Connecting audio and video...' : '1-on-1 reciprocal session'}
          </p>

          <div className="flex justify-center items-center gap-6">
            <button
              type="button"
              onClick={rejectCall}
              disabled={isAnswering}
              className="w-12 h-12 rounded-full bg-[#DC2626] text-white flex items-center justify-center hover:bg-[#B91C1C] transition-colors shadow-md cursor-pointer disabled:opacity-50"
              aria-label="Decline call"
            >
              <PhoneOff size={20} />
            </button>
            <button
              type="button"
              onClick={acceptCall}
              disabled={isAnswering}
              className={`w-12 h-12 rounded-full bg-[#10B981] text-white flex items-center justify-center hover:bg-[#059669] transition-colors shadow-md cursor-pointer ${
                isAnswering ? 'opacity-80 cursor-wait' : ''
              }`}
              aria-label="Accept call"
            >
              {isAnswering ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <Phone size={20} />
              )}
            </button>
          </div>
        </div>
      )}

      {/* 2. Calling & Ongoing Call Workspace (Dark Theater) */}
      {(callStatus === 'calling' || callStatus === 'ongoing') && (
        <div
          ref={containerRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Video call with ${partnerName}`}
          className={`z-[300] relative w-full h-full ${
            showStudio ? 'max-w-[1360px] max-h-[92vh]' : 'max-w-5xl max-h-[85vh]'
          } bg-[#0C111B] rounded-2xl overflow-hidden shadow-2xl border border-[rgba(248,250,252,0.14)] flex flex-col justify-between transition-all duration-200`}
        >
          {/* Top Call Status Bar */}
          <div className="p-3 px-4 sm:px-6 bg-[#141B29] border-b border-[rgba(248,250,252,0.12)] flex items-center justify-between z-20 gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                callStatus === 'ongoing' ? 'bg-[#10B981]' : 'bg-[#FBBF24]'
              }`} />
              <div className="truncate">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-[#F8FAFC] block truncate">
                    {partnerName}
                  </span>
                  {isScreenSharing && (
                    <span className="bg-[#1D4ED8]/25 text-[#60A5FA] border border-[#60A5FA]/40 px-2 py-0.5 rounded-full text-[11px] font-medium">
                      Sharing screen
                    </span>
                  )}
                </div>
                <span className="text-xs text-[#A8B5C9] block">
                  {callStatus === 'ongoing'
                    ? `Leading: ${currentTeacher === 'you' ? 'You' : partnerName}`
                    : 'Calling partner...'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {callStatus === 'ongoing' && (
                <div className="font-mono text-xs font-semibold bg-[#1B2436] text-[#F8FAFC] border border-[rgba(248,250,252,0.14)] px-2.5 py-1 rounded-full tabular-nums">
                  {formatDuration(callDuration)}
                </div>
              )}

              {callStatus === 'ongoing' && (
                <button
                  type="button"
                  onClick={handleToggleStudio}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    showStudio
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-[#1B2436] text-[#F8FAFC] hover:bg-[#243047] border border-[rgba(248,250,252,0.14)]'
                  }`}
                  aria-label={showStudio ? 'Minimize Studio' : 'Open Studio'}
                >
                  {showStudio ? <PanelRightClose size={14} /> : <PanelRightOpen size={14} />}
                  <span className="hidden sm:inline">Studio</span>
                  {partnerIsTyping && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2DD4BF] animate-pulse ml-0.5" />
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={toggleFullscreen}
                className="p-2 rounded-lg bg-[#1B2436] hover:bg-[#243047] text-[#F8FAFC] cursor-pointer"
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              >
                {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>

              <button
                type="button"
                onClick={handleHangupWithSave}
                className="p-2 rounded-lg bg-[#DC2626]/20 hover:bg-[#DC2626] text-[#FCA5A5] hover:text-white transition-colors cursor-pointer"
                aria-label="End call"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Central Workspace Area */}
          <div className="relative flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden bg-[#0C111B]">
            {/* Video Viewport Column */}
            <div className={`relative min-h-0 flex flex-col items-center justify-center overflow-hidden transition-all duration-200 ${
              showStudio ? 'w-full lg:w-[52%] h-1/2 lg:h-full border-b lg:border-b-0 lg:border-r border-[rgba(248,250,252,0.12)]' : 'w-full h-full'
            }`}>
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                onLoadedMetadata={attemptPlayRemoteVideo}
                className={`w-full h-full object-contain bg-black transition-opacity ${hasRemoteVideo ? 'opacity-100' : 'opacity-0 pointer-events-none absolute inset-0'}`}
              />

              {remoteStream && remoteAudioBlocked && (
                <button
                  type="button"
                  onClick={handleUnmuteRemoteAudio}
                  className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-[#2563EB] text-white text-xs font-semibold shadow-xl cursor-pointer hover:bg-[#1D4ED8]"
                >
                  Tap to enable partner audio
                </button>
              )}

              {!hasRemoteVideo && (
                <div className="flex flex-col items-center justify-center text-[#F8FAFC] gap-4 p-8 text-center">
                  <div className="w-24 h-24 rounded-full overflow-hidden bg-[#1B2436] flex items-center justify-center border border-[rgba(248,250,252,0.16)] shadow-xl relative">
                    <img
                      src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}`}
                      alt=""
                      className="w-full h-full object-cover opacity-90"
                    />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-[#F8FAFC] mb-1">
                      {callStatus === 'calling'
                        ? `Calling ${partnerName}...`
                        : remoteStream
                        ? `${partnerName} · Audio connected`
                        : `Connecting with ${partnerName}...`}
                    </h3>
                    <p className="text-[#A8B5C9] text-xs">
                      {callStatus === 'calling'
                        ? 'Waiting for answer...'
                        : remoteStream
                        ? 'Partner camera is off or unavailable'
                        : iceStatus === 'reconnecting'
                        ? 'Reconnecting peer...'
                        : 'Establishing direct connection...'}
                    </p>
                  </div>
                </div>
              )}

              {/* Local Video PiP */}
              <div className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 w-28 sm:w-44 aspect-video bg-[#141B29] rounded-xl overflow-hidden border border-[rgba(248,250,252,0.22)] shadow-2xl z-10">
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  playsInline
                  onLoadedMetadata={() => localVideoRef.current?.play().catch(() => {})}
                  className={`w-full h-full object-cover scale-x-[-1] ${(isVideoDisabled || !localStream || localStream.getVideoTracks().length === 0) ? 'hidden' : 'block'}`}
                />
                {(isVideoDisabled || !localStream || localStream.getVideoTracks().length === 0) && (
                  <div className="w-full h-full flex flex-col items-center justify-center text-[#A8B5C9] text-[11px] bg-[#1B2436] gap-1 p-1 text-center">
                    <VideoOff size={14} className="text-[#FCA5A5]" />
                    <span>{localStream && localStream.getVideoTracks().length === 0 ? 'Audio only' : 'Camera off'}</span>
                  </div>
                )}
                <div className="absolute bottom-1 left-1.5 font-mono text-[9px] bg-black/75 px-1.5 py-0.5 rounded text-white">
                  You {isMuted && '· Muted'} {isScreenSharing && '· Screen'}
                </div>
              </div>

              {/* Split Role Status Badge */}
              {callStatus === 'ongoing' && (
                <div className="absolute bottom-2.5 left-2.5 sm:bottom-3 sm:left-3 z-10 flex items-center gap-2 bg-[#141B29]/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-[rgba(248,250,252,0.14)]">
                  <span className={`w-2 h-2 rounded-full ${currentTeacher === 'you' ? 'bg-[#60A5FA]' : 'bg-[#2DD4BF]'}`} />
                  <span className="text-xs text-[#F8FAFC] font-medium">
                    {currentTeacher === 'you' ? 'Leading: You' : `Leading: ${partnerName}`}
                  </span>
                  <span className="font-mono text-[11px] text-[#A8B5C9] tabular-nums">
                    ({formatDuration(currentPhaseSecondsRemaining)} left)
                  </span>
                </div>
              )}

              {!showStudio && callStatus === 'ongoing' && (
                <button
                  type="button"
                  onClick={handleToggleStudio}
                  className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-10 flex items-center gap-1.5 bg-[#2563EB] text-white font-semibold text-xs px-3 py-1.5 rounded-lg shadow-lg hover:bg-[#1D4ED8] cursor-pointer transition-colors"
                >
                  <BookOpen size={14} />
                  <span>Open Studio</span>
                </button>
              )}
            </div>

            {/* Collaborative Studio Column */}
            {showStudio && (
              <div className="w-full lg:w-[48%] h-1/2 lg:h-full min-h-0 flex flex-col bg-[#141B29] overflow-hidden">
                {/* Studio Header */}
                <div className="p-2.5 sm:p-3 bg-[#141B29] border-b border-[rgba(248,250,252,0.12)] flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1 bg-[#0C111B] p-1 rounded-lg border border-[rgba(248,250,252,0.1)]">
                    <button
                      type="button"
                      onClick={() => setStudioTab('scratchpad')}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                        studioTab === 'scratchpad'
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#A8B5C9] hover:text-[#F8FAFC]'
                      }`}
                    >
                      <Edit3 size={13} />
                      <span>Scratchpad</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStudioTab('agenda')}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                        studioTab === 'agenda'
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#A8B5C9] hover:text-[#F8FAFC]'
                      }`}
                    >
                      <Clock size={13} />
                      <span>Split Agenda</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {partnerIsTyping && (
                      <span className="text-xs text-[#2DD4BF] flex items-center gap-1 mr-1">
                        <Sparkles size={12} /> {partnerName} typing...
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={handleCopy}
                      className="p-1.5 rounded-lg bg-[#1B2436] hover:bg-[#243047] text-[#A8B5C9] hover:text-[#F8FAFC] border border-[rgba(248,250,252,0.1)] cursor-pointer"
                      aria-label="Copy workspace content"
                    >
                      <Copy size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={handleDownload}
                      className="p-1.5 rounded-lg bg-[#1B2436] hover:bg-[#243047] text-[#A8B5C9] hover:text-[#F8FAFC] border border-[rgba(248,250,252,0.1)] cursor-pointer"
                      aria-label="Download workspace file"
                    >
                      <Download size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveWorkspace}
                      disabled={isSavingWorkspace}
                      className="px-2.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      aria-label="Save workspace to swap history"
                    >
                      <Save size={13} />
                      <span className="hidden sm:inline">Save</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleStudio}
                      className="p-1.5 rounded-lg bg-[#1B2436] hover:bg-[#243047] text-[#A8B5C9] hover:text-[#F8FAFC] border border-[rgba(248,250,252,0.1)] cursor-pointer"
                      aria-label="Minimize Studio"
                    >
                      <PanelRightClose size={14} />
                    </button>
                  </div>
                </div>

                {/* Tab 1: Scratchpad */}
                {studioTab === 'scratchpad' && (
                  <div className="flex-1 flex flex-col min-h-0 bg-[#0C111B]">
                    <div className="px-3 py-1.5 bg-[#141B29] border-b border-[rgba(248,250,252,0.08)] flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleModeChange('notes')}
                          className={`px-2 py-0.5 rounded text-xs font-medium transition-colors cursor-pointer ${
                            studioMode === 'notes' ? 'bg-[#1B2436] text-[#60A5FA] border border-[#60A5FA]/40' : 'text-[#A8B5C9]'
                          }`}
                        >
                          Markdown Notes
                        </button>
                        <button
                          type="button"
                          onClick={() => handleModeChange('code')}
                          className={`px-2 py-0.5 rounded text-xs font-medium transition-colors cursor-pointer ${
                            studioMode === 'code' ? 'bg-[#1B2436] text-[#60A5FA] border border-[#60A5FA]/40' : 'text-[#A8B5C9]'
                          }`}
                        >
                          Code Scratchpad
                        </button>
                      </div>

                      {studioMode === 'code' ? (
                        <select
                          aria-label="Code language"
                          value={codeLanguage}
                          onChange={(e) => handleLanguageChange(e.target.value)}
                          className="bg-[#1B2436] text-[#F8FAFC] text-xs font-mono rounded px-2 py-0.5 border border-[rgba(248,250,252,0.14)]"
                        >
                          <option value="javascript">JavaScript / TS</option>
                          <option value="python">Python</option>
                          <option value="html">HTML / CSS</option>
                          <option value="sql">SQL</option>
                          <option value="plaintext">Plain Text</option>
                        </select>
                      ) : (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => insertText('**', '**')}
                            className="px-1.5 py-0.5 font-bold text-xs hover:bg-[#1B2436] text-[#A8B5C9] hover:text-white rounded cursor-pointer"
                            aria-label="Insert bold text"
                          >
                            B
                          </button>
                          <button
                            type="button"
                            onClick={() => insertText('`', '`')}
                            className="px-1.5 py-0.5 font-mono text-xs hover:bg-[#1B2436] text-[#A8B5C9] hover:text-white rounded cursor-pointer"
                            aria-label="Insert inline code"
                          >
                            {'{}'}
                          </button>
                          <button
                            type="button"
                            onClick={() => insertText('\n- [ ] ')}
                            className="p-1 hover:bg-[#1B2436] text-[#A8B5C9] hover:text-white rounded cursor-pointer"
                            aria-label="Insert checklist item"
                          >
                            <CheckSquare size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowPreview(prev => !prev)}
                            className={`p-1 rounded cursor-pointer ml-1 ${
                              showPreview ? 'bg-[#2563EB] text-white' : 'hover:bg-[#1B2436] text-[#A8B5C9] hover:text-white'
                            }`}
                            aria-label="Toggle markdown preview"
                          >
                            <Eye size={13} />
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 p-3 overflow-y-auto font-mono text-xs text-[#F8FAFC]">
                      {showPreview && studioMode === 'notes' ? (
                        <div className="p-3 bg-[#141B29] rounded-xl border border-[rgba(248,250,252,0.1)] min-h-full">
                          {renderMarkdown(studioContent)}
                        </div>
                      ) : (
                        <textarea
                          ref={textareaRef}
                          aria-label="Collaborative session scratchpad"
                          value={studioContent}
                          onChange={handleContentChange}
                          onKeyDown={handleKeyDown}
                          placeholder={studioMode === 'code' ? '// Write or paste shared code here...' : '# Session Notes\n- Add key topics covered...'}
                          className="w-full h-full bg-transparent resize-none outline-none border-none leading-relaxed text-[#F8FAFC] placeholder:text-[#8896AE] font-mono text-xs sm:text-sm"
                          spellCheck="false"
                        />
                      )}
                    </div>

                    <div className="px-3 py-1.5 bg-[#141B29] border-t border-[rgba(248,250,252,0.08)] flex items-center justify-between text-[11px] font-mono text-[#A8B5C9] tabular-nums">
                      <span>{studioContent.length} chars · {studioContent.split('\n').length} lines</span>
                      <span className="flex items-center gap-1.5 text-[#2DD4BF]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2DD4BF]" />
                        Synced live
                      </span>
                    </div>
                  </div>
                )}

                {/* Tab 2: Split Agenda & Milestones */}
                {studioTab === 'agenda' && (
                  <div className="flex-1 flex flex-col p-3 sm:p-4 overflow-y-auto space-y-4 bg-[#0C111B]">
                    {/* Split Timer Card */}
                    <div className="p-4 bg-[#1B2436] rounded-xl border border-[rgba(248,250,252,0.12)] space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Clock size={15} className="text-[#60A5FA]" />
                          <h4 className="text-xs font-semibold text-[#F8FAFC]">
                            Split session timer
                          </h4>
                        </div>
                        <div className="flex items-center gap-1 bg-[#0C111B] p-0.5 rounded-lg border border-[rgba(248,250,252,0.1)] text-xs font-mono tabular-nums">
                          {[30, 45, 60].map(mins => (
                            <button
                              key={mins}
                              type="button"
                              onClick={() => handleDurationSelect(mins)}
                              className={`px-2 py-0.5 rounded cursor-pointer ${
                                targetDuration === mins ? 'bg-[#2563EB] text-white font-semibold' : 'text-[#A8B5C9]'
                              }`}
                            >
                              {mins}m
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="relative w-full h-2.5 bg-[#0C111B] rounded-full overflow-hidden border border-[rgba(248,250,252,0.1)]">
                          <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-white/40 z-10" title="50% swap point" />
                          <div
                            className={`h-full transition-all duration-300 ${
                              isSecondHalf ? 'bg-[#14B8A6]' : 'bg-[#2563EB]'
                            }`}
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>

                        <div className="flex justify-between items-center text-[11px] text-[#A8B5C9] mt-1.5 tabular-nums">
                          <span className={currentTeacher === 'you' ? 'text-[#60A5FA] font-semibold' : ''}>
                            Part 1: You ({Math.round(targetDuration / 2)}m)
                          </span>
                          <span className="text-[#8896AE]">50% swap</span>
                          <span className={currentTeacher === 'partner' ? 'text-[#2DD4BF] font-semibold' : ''}>
                            Part 2: {partnerName} ({Math.round(targetDuration / 2)}m)
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-2.5 bg-[#141B29] rounded-lg border border-[rgba(248,250,252,0.1)]">
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${
                            currentTeacher === 'you' ? 'bg-[#60A5FA]' : 'bg-[#2DD4BF]'
                          }`} />
                          <div className="text-xs">
                            <span className="text-[#A8B5C9] block text-[10px]">Currently leading</span>
                            <span className="text-[#F8FAFC] font-semibold">
                              {currentTeacher === 'you' ? 'You' : partnerName}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleToggleRole}
                          className="px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <ArrowRightLeft size={13} />
                          <span>Swap roles</span>
                        </button>
                      </div>
                    </div>

                    {/* Milestones Card */}
                    <div className="p-4 bg-[#1B2436] rounded-xl border border-[rgba(248,250,252,0.12)] space-y-3 flex-1 flex flex-col">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 size={15} className="text-[#2DD4BF]" />
                          <h4 className="text-xs font-semibold text-[#F8FAFC]">
                            Session milestones
                          </h4>
                        </div>
                        <span className="font-mono text-[11px] text-[#A8B5C9] bg-[#141B29] px-2 py-0.5 rounded-full tabular-nums">
                          {milestones.filter(m => m.completed).length} / {milestones.length} done
                        </span>
                      </div>

                      <div className="space-y-2 flex-1 overflow-y-auto max-h-52">
                        {milestones.map((m) => (
                          <div
                            key={m.id}
                            className={`flex items-center justify-between p-2.5 rounded-lg border transition-colors ${
                              m.completed
                                ? 'bg-[#141B29]/60 border-[rgba(248,250,252,0.06)] text-[#8896AE]'
                                : 'bg-[#141B29] border-[rgba(248,250,252,0.1)] text-[#F8FAFC]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => handleToggleMilestone(m.id)}
                              className="flex items-center gap-2 text-left flex-1 min-w-0 cursor-pointer"
                            >
                              {m.completed ? (
                                <CheckSquare size={15} className="text-[#2DD4BF] shrink-0" />
                              ) : (
                                <Square size={15} className="text-[#A8B5C9] shrink-0" />
                              )}
                              <span className={`text-xs truncate ${m.completed ? 'line-through text-[#8896AE]' : 'font-medium'}`}>
                                {m.title}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteMilestone(m.id)}
                              className="p-1 text-[#A8B5C9] hover:text-[#FCA5A5] transition-colors cursor-pointer shrink-0 ml-1"
                              aria-label={`Delete milestone ${m.title}`}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        ))}
                      </div>

                      <form onSubmit={handleAddMilestone} className="flex gap-1.5 pt-1">
                        <label htmlFor="new-milestone-input" className="sr-only">Add new milestone goal</label>
                        <input
                          id="new-milestone-input"
                          type="text"
                          value={newMilestoneTitle}
                          onChange={(e) => setNewMilestoneTitle(e.target.value)}
                          placeholder="Add new milestone goal..."
                          className="flex-1 bg-[#141B29] border border-[rgba(248,250,252,0.14)] rounded-lg px-2.5 py-1.5 text-xs text-[#F8FAFC] placeholder:text-[#8896AE] focus:border-[#60A5FA]"
                        />
                        <button
                          type="submit"
                          className="px-2.5 py-1.5 bg-[#2563EB] text-white rounded-lg font-semibold text-xs flex items-center justify-center hover:bg-[#1D4ED8] transition-colors cursor-pointer shrink-0"
                          aria-label="Add milestone"
                        >
                          <Plus size={14} />
                        </button>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bottom Action Controls Bar */}
          <div className="p-3 bg-[#141B29] border-t border-[rgba(248,250,252,0.12)] flex items-center justify-center gap-2.5 sm:gap-3.5 z-20 flex-wrap">
            <button
              type="button"
              onClick={toggleMic}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                isMuted
                  ? 'bg-[#DC2626] text-white shadow-md'
                  : 'bg-[#1B2436] border border-[rgba(248,250,252,0.16)] hover:bg-[#243047] text-[#F8FAFC]'
              }`}
              aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
            >
              {isMuted ? <MicOff size={17} /> : <Mic size={17} />}
            </button>

            <button
              type="button"
              onClick={toggleVideo}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                isVideoDisabled
                  ? 'bg-[#DC2626] text-white shadow-md'
                  : 'bg-[#1B2436] border border-[rgba(248,250,252,0.16)] hover:bg-[#243047] text-[#F8FAFC]'
              }`}
              aria-label={isVideoDisabled ? 'Enable camera' : 'Disable camera'}
            >
              {isVideoDisabled ? <VideoOff size={17} /> : <Video size={17} />}
            </button>

            <button
              type="button"
              onClick={toggleScreenShare}
              disabled={callStatus !== 'ongoing'}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0 ${
                isScreenSharing
                  ? 'bg-[#2563EB] text-white shadow-md'
                  : 'bg-[#1B2436] border border-[rgba(248,250,252,0.16)] hover:bg-[#243047] text-[#F8FAFC]'
              }`}
              aria-label={isScreenSharing ? 'Stop sharing screen' : 'Share screen'}
            >
              {isScreenSharing ? <MonitorOff size={17} /> : <MonitorUp size={17} />}
            </button>

            <button
              type="button"
              onClick={handleToggleStudio}
              disabled={callStatus !== 'ongoing'}
              className={`h-11 px-4 rounded-full flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0 text-xs font-semibold ${
                showStudio
                  ? 'bg-[#2563EB] text-white shadow-md'
                  : 'bg-[#1B2436] border border-[rgba(248,250,252,0.16)] hover:bg-[#243047] text-[#F8FAFC]'
              }`}
              aria-label={showStudio ? 'Close collaborative studio' : 'Open collaborative studio'}
            >
              <BookOpen size={16} />
              <span>Studio</span>
            </button>

            <button
              type="button"
              onClick={handleHangupWithSave}
              className="h-11 px-5 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white flex items-center gap-2 font-semibold text-xs transition-colors shadow-md cursor-pointer ml-1 shrink-0"
              aria-label={callStatus === 'calling' ? 'Cancel call' : 'Hang up call'}
            >
              <PhoneOff size={16} />
              <span>{callStatus === 'calling' ? 'Cancel' : 'Hang up'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoCallModal;
