import React, { useState, useEffect } from 'react';
import {
  Search,
  Star,
  X,
  MapPin,
  Sparkles,
  Check,
  Copy,
  ArrowUpRight,
  ArrowLeftRight,
  Inbox,
  Compass,
  Zap
} from 'lucide-react';
import { userService } from '../services/userService';
import { swapService } from '../services/swapService';
import { aiService } from '../services/aiService';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { isUserVerified } from '../utils/userVerification';

const CATEGORY_MAP = {
  'Coding & Tech': [
    'developer', 'engineer', 'backend', 'frontend', 'full stack', 'fullstack',
    'system', 'python', 'react', 'code', 'docker', 'ai', 'data', 'sql', 'typescript',
    'golang', 'go', 'cloud', 'kubernetes', 'node', 'javascript', 'dev'
  ],
  'Design & Creative': [
    'design', 'figma', 'ui', 'ux', 'ui/ux', 'video', 'motion', 'animation', 'creative',
    'art', 'color grading', 'typography', 'tokens', 'prototyping', 'blender', '3d'
  ],
  'Languages': [
    'language', 'spanish', 'french', 'german', 'japanese', 'mandarin', 'polyglot',
    'linguist', 'accent', 'pronunciation', 'translation', 'jlpt', 'culture', 'tutor'
  ],
  'Music & Audio': [
    'music', 'audio', 'sound', 'guitar', 'piano', 'ableton', 'vocal', 'production',
    'mixing', 'mastering', 'synth', 'foley', 'acoustics'
  ],
  'Business & Growth': [
    'business', 'product', 'strategy', 'finance', 'marketing', 'leadership', 'sales',
    'speaking', 'pitch', 'pitching', 'founder', 'growth'
  ],
  'Writing': [
    'writing', 'copywriting', 'content', 'seo', 'storytelling', 'article', 'editorial',
    'technical writing', 'documentation'
  ]
};

const Marketplace = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [swapData, setSwapData] = useState({ offersSkill: '', requestsSkill: '' });
  const [guestModalOpen, setGuestModalOpen] = useState(false);

  const [discoveryMode, setDiscoveryMode] = useState('all'); // 'all' | 'affinity'
  const [affinityMatches, setAffinityMatches] = useState([]);
  const [loadingAffinity, setLoadingAffinity] = useState(false);
  const [interestSearchActive, setInterestSearchActive] = useState(false);

  const [pitchData, setPitchData] = useState(null);
  const [generatingPitch, setGeneratingPitch] = useState(false);
  const [copiedPitch, setCopiedPitch] = useState(false);

  const categories = ['All', 'Coding & Tech', 'Design & Creative', 'Languages', 'Music & Audio', 'Business & Growth', 'Writing'];

  useEffect(() => {
    fetchUsers();
  }, [currentUser]);

  useEffect(() => {
    if (!guestModalOpen && !selectedUser) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setGuestModalOpen(false);
        setSelectedUser(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [guestModalOpen, selectedUser]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const [usersRes, affinityRes] = await Promise.allSettled([
        userService.getAllUsers(),
        aiService.getRecommendedMatches()
      ]);

      let serverUsers = [];
      if (usersRes.status === 'fulfilled' && usersRes.value.data?.users) {
        serverUsers = usersRes.value.data.users;
      }

      let affinityMap = {};
      if (affinityRes.status === 'fulfilled' && affinityRes.value.data?.matches) {
        affinityRes.value.data.matches.forEach(m => {
          if (m.user?._id) {
            affinityMap[m.user._id] = m.affinity;
          }
        });
      }

      const enrichedUsers = serverUsers.map(u => ({
        ...u,
        affinity: affinityMap[u._id] || null
      }));

      const sortedUsers = [...enrichedUsers].sort((a, b) => {
        if (Boolean(a.isVerified) !== Boolean(b.isVerified)) {
          return a.isVerified ? -1 : 1;
        }
        const aSkills = (a.skillsOffered?.length || 0);
        const bSkills = (b.skillsOffered?.length || 0);
        if (aSkills !== bSkills) return bSkills - aSkills;
        return (b.totalRatings || 0) - (a.totalRatings || 0);
      });

      setUsers(sortedUsers);

      const ranked = [...enrichedUsers]
        .filter(u => u.affinity?.matchScore)
        .sort((a, b) => (b.affinity?.matchScore || 0) - (a.affinity?.matchScore || 0));

      setAffinityMatches(ranked);
    } catch (error) {
      console.error('Failed to load marketplace users from database', error);
      setUsers([]);
      setAffinityMatches([]);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleDiscoveryMode = (mode) => {
    setDiscoveryMode(mode);
    setInterestSearchActive(false);
  };

  const handleInterestSearch = async (e) => {
    if (e) e.preventDefault();
    if (!searchTerm.trim()) {
      setInterestSearchActive(false);
      return;
    }

    setLoadingAffinity(true);
    setInterestSearchActive(true);
    try {
      const res = await aiService.matchByInterest(searchTerm.trim());
      if (res.data?.matches && res.data.matches.length > 0) {
        const formatted = res.data.matches.map(m => ({
          ...m.user,
          affinity: m.affinity
        }));
        setAffinityMatches(formatted);
        setDiscoveryMode('affinity');
      } else {
        toast('No direct domain match found for that query; showing all peers.');
      }
    } catch (err) {
      console.error('Search by interest failed', err);
      toast.error('Search by interest failed');
    } finally {
      setLoadingAffinity(false);
    }
  };

  const handleOpenSwapModal = (targetUser) => {
    if (!currentUser) {
      setGuestModalOpen(true);
      return;
    }
    setSelectedUser(targetUser);
    setSwapData({
      offersSkill: currentUser.skillsOffered?.[0] || '',
      requestsSkill: targetUser.skillsOffered?.[0] || ''
    });
    if (targetUser.affinity?.icebreaker) {
      setPitchData({
        hook: `Mutual Interest in ${targetUser.affinity.sharedDomains?.[0] || targetUser.role}`,
        pitch: targetUser.affinity.icebreaker
      });
    } else {
      setPitchData(null);
    }
  };

  const handleRequestSwap = async (e) => {
    e.preventDefault();
    try {
      await swapService.requestSwap({
        toUserId: selectedUser._id,
        skillOffered: swapData.offersSkill,
        skillRequested: swapData.requestsSkill
      });
      toast.success('Swap request sent');
      setSelectedUser(null);
      setSwapData({ offersSkill: '', requestsSkill: '' });
      setPitchData(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send request');
    }
  };

  const handleGeneratePitch = async () => {
    if (!swapData.offersSkill || !swapData.requestsSkill) {
      toast.error('Please specify both skills to draft a proposal');
      return;
    }
    setGeneratingPitch(true);
    try {
      const res = await aiService.enhancePitch({
        offersSkill: swapData.offersSkill,
        requestsSkill: swapData.requestsSkill,
        partnerName: selectedUser?.fullname?.firstname || 'Partner'
      });
      if (res.data?.pitch) {
        setPitchData(res.data);
      }
    } catch {
      toast.error('Failed to generate pitch');
    } finally {
      setGeneratingPitch(false);
    }
  };

  const handleCopyPitch = () => {
    if (!pitchData?.pitch) return;
    navigator.clipboard.writeText(pitchData.pitch);
    setCopiedPitch(true);
    toast.success('Pitch copied to clipboard');
    setTimeout(() => setCopiedPitch(false), 2000);
  };

  const activePool = (discoveryMode === 'affinity' && affinityMatches.length > 0)
    ? affinityMatches
    : users;

  const filteredUsers = activePool.filter(u => {
    if (currentUser && u._id === currentUser._id) return false;

    if (activeCategory !== 'All') {
      const categoryKeywords = CATEGORY_MAP[activeCategory] || [];
      const userText = [
        u.role || '',
        u.bio || '',
        ...(u.skillsOffered || []),
        ...(u.skillsNeeded || []),
        ...(u.affinity?.sharedDomains || [])
      ].join(' ').toLowerCase();

      const matchesCat = categoryKeywords.some(kw => userText.includes(kw.toLowerCase()));
      if (!matchesCat) return false;
    }

    if (discoveryMode === 'affinity' && interestSearchActive) {
      return true;
    }

    const query = searchTerm.trim().toLowerCase();
    if (!query) return true;

    return (
      u.fullname?.firstname?.toLowerCase().includes(query) ||
      u.fullname?.lastname?.toLowerCase().includes(query) ||
      u.role?.toLowerCase().includes(query) ||
      u.bio?.toLowerCase().includes(query) ||
      (u.skillsOffered && u.skillsOffered.some(s => s.toLowerCase().includes(query))) ||
      (u.skillsNeeded && u.skillsNeeded.some(s => s.toLowerCase().includes(query))) ||
      (u.affinity?.sharedDomains && u.affinity.sharedDomains.some(d => d.toLowerCase().includes(query))) ||
      (u.affinity?.synergyTags && u.affinity.synergyTags.some(t => t.toLowerCase().includes(query)))
    );
  });

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Header */}
      <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between pb-6 border-b border-[#E2E8F0] gap-4">
        <div>
          <h1 className="heading-h1 text-[#111827]">
            Skill Marketplace
          </h1>
          <p className="text-sm text-[#475569] mt-1.5 prose-measure">
            Meet peers with complementary skills or shared interests and propose 1-on-1 reciprocal swaps.
          </p>
        </div>

        {/* Discovery Mode Switcher */}
        <div className="inline-flex items-center p-1 bg-[#EEF1F6] rounded-lg self-start md:self-auto" role="tablist" aria-label="Discovery view">
          <button
            type="button"
            role="tab"
            aria-selected={discoveryMode === 'all'}
            onClick={() => handleToggleDiscoveryMode('all')}
            className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              discoveryMode === 'all'
                ? 'bg-white text-[#111827] shadow-xs'
                : 'text-[#475569] hover:text-[#111827]'
            }`}
          >
            <Compass size={14} />
            <span className="tabular-nums">All mentors ({users.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={discoveryMode === 'affinity'}
            onClick={() => handleToggleDiscoveryMode('affinity')}
            className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
              discoveryMode === 'affinity'
                ? 'bg-[#1D4ED8] text-white shadow-xs'
                : 'text-[#475569] hover:text-[#111827]'
            }`}
          >
            <Sparkles size={14} />
            <span>Matched for you</span>
          </button>
        </div>
      </header>

      {/* Search & Category Filter */}
      <div className="flex flex-col lg:flex-row gap-4 mb-8 items-stretch lg:items-center justify-between">
        <form onSubmit={handleInterestSearch} className="relative w-full lg:max-w-md flex items-center">
          <label htmlFor="marketplace-search" className="sr-only">Search by skill or interest</label>
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5B687D]" size={16} aria-hidden="true" />
          <input
            id="marketplace-search"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by skill or interest (e.g. Figma, Spanish, Python)..."
            className="input-field pl-10 pr-24 py-2.5 text-sm"
          />

          <div className="absolute right-1.5 flex items-center gap-1">
            {searchTerm && (
              <button
                type="button"
                onClick={() => { setSearchTerm(''); setInterestSearchActive(false); }}
                className="p-1.5 text-[#5B687D] hover:text-[#111827] rounded-md cursor-pointer"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
            <button
              type="submit"
              className="btn btn-secondary min-h-[32px] text-xs py-1 px-2.5"
              title="Run semantic interest match"
            >
              <Sparkles size={12} className="text-[#1D4ED8]" />
              <span>Match</span>
            </button>
          </div>
        </form>

        {/* Category Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 touch-pan-x">
          {categories.map((cat) => {
            const active = activeCategory === cat && !interestSearchActive;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => { setActiveCategory(cat); setInterestSearchActive(false); }}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer border ${
                  active
                    ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                    : 'bg-white text-[#475569] border-[#E2E8F0] hover:text-[#111827] hover:border-[#CBD5E1]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Discovery Mode Banner */}
      {discoveryMode === 'affinity' && (
        <div className="mb-6 p-4 rounded-xl bg-[#EFF4FF] border border-[#BFDBFE] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
              <Sparkles size={18} />
            </div>
            <div>
              <h2 className="font-semibold text-sm text-[#111827]">
                Semantic Affinity Ranking
              </h2>
              <p className="text-xs text-[#475569] mt-0.5">
                {interestSearchActive
                  ? `Showing peers ranked by relevance to "${searchTerm}".`
                  : 'Ranking mentors by shared domain clusters, bio context, and reciprocal learning goals.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => { setDiscoveryMode('all'); setInterestSearchActive(false); }}
            className="text-xs font-semibold text-[#1D4ED8] hover:underline shrink-0 cursor-pointer"
          >
            View all mentors
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading || loadingAffinity ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 my-6">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div key={idx} className="ui-card p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full skeleton-shimmer" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-3/4 skeleton-shimmer" />
                  <div className="h-3 w-1/2 skeleton-shimmer" />
                </div>
              </div>
              <div className="h-14 w-full skeleton-shimmer" />
              <div className="h-10 w-full skeleton-shimmer" />
            </div>
          ))}
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="ui-card p-10 text-center max-w-md mx-auto my-12">
          <div className="w-12 h-12 rounded-xl bg-[#EEF1F6] text-[#1D4ED8] flex items-center justify-center mx-auto mb-3">
            <Inbox size={22} />
          </div>
          <h2 className="font-semibold text-base text-[#111827] mb-1">No matching mentors found</h2>
          <p className="text-sm text-[#475569] mb-5">
            Try clearing your search query or exploring all categories.
          </p>
          <button
            type="button"
            onClick={() => { setSearchTerm(''); setActiveCategory('All'); setDiscoveryMode('all'); setInterestSearchActive(false); }}
            className="btn btn-secondary"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map((u) => {
            const initials = `${u.fullname?.firstname?.[0] || 'U'}${u.fullname?.lastname?.[0] || 'P'}`;
            const affinity = u.affinity;

            return (
              <article
                key={u._id}
                className="ui-card-interactive p-6 flex flex-col justify-between"
              >
                <div>
                  {/* Top Bar */}
                  <div className="flex items-start justify-between gap-2 mb-3.5">
                    <Link
                      to={`/profile/${u._id}`}
                      className="flex items-center gap-3 min-w-0 group rounded-lg"
                    >
                      <div className="w-11 h-11 rounded-full bg-[#1D4ED8] text-white font-semibold text-sm flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-bold text-base text-[#111827] group-hover:text-[#1D4ED8] transition-colors truncate">
                            {u.fullname?.firstname} {u.fullname?.lastname}
                          </h3>
                          {isUserVerified(u) && (
                            <span className="tag-verified text-[11px] py-0 px-2" title="Verified Swap Member">
                              Verified
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#5B687D] truncate max-w-[170px]">
                          {u.role}
                        </p>
                      </div>
                    </Link>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      {affinity?.matchScore && (discoveryMode === 'affinity' || affinity.matchScore >= 60) && (
                        <span className="tag-teach tabular-nums font-semibold">
                          <Sparkles size={11} />
                          <span>{affinity.matchScore}%</span>
                        </span>
                      )}

                      {u.totalRatings > 0 ? (
                        <span className="tag-warning tabular-nums font-semibold">
                          <Star size={11} fill="currentColor" className="text-[#D97706]" />
                          <span>{u.averageRating?.toFixed(1) || '5.0'}</span>
                        </span>
                      ) : (
                        <span className="tag-neutral">New</span>
                      )}
                    </div>
                  </div>

                  {/* Why Connect Insight */}
                  {affinity?.whyConnect && (discoveryMode === 'affinity' || affinity.matchScore >= 70) && (
                    <div className="mb-3.5 p-3 rounded-lg bg-[#EFF4FF] text-xs">
                      <div className="flex items-center gap-1 font-semibold text-[#1E40AF] mb-0.5">
                        <Zap size={12} /> Why connect
                      </div>
                      <p className="text-[#475569] leading-relaxed">
                        {affinity.whyConnect}
                      </p>
                    </div>
                  )}

                  {/* Synergy Hashtags */}
                  {affinity?.synergyTags && affinity.synergyTags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {affinity.synergyTags.map((tag, i) => (
                        <span key={i} className="text-[11px] px-2 py-0.5 rounded-md bg-[#F6F7F9] text-[#5B687D]">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Bio */}
                  <p className="text-sm text-[#475569] line-clamp-2 leading-relaxed mb-4">
                    {u.bio || 'Passionate about reciprocal skill mastery and hands-on peer exchange.'}
                  </p>

                  {/* Offers Section — Cobalt */}
                  <div className="space-y-1.5 mb-3.5 p-3 rounded-lg bg-[#F6F7F9]">
                    <span className="text-xs font-semibold text-[#1E40AF] block">
                      Offers to teach
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {u.skillsOffered && u.skillsOffered.length > 0 ? (
                        u.skillsOffered.slice(0, 3).map((sk, i) => (
                          <span key={i} className="tag-teach">
                            {sk}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-[#5B687D]">Exploring options</span>
                      )}
                      {u.skillsOffered?.length > 3 && (
                        <span className="text-xs text-[#5B687D] px-1 py-0.5 tabular-nums">
                          +{u.skillsOffered.length - 3}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Seeking Section — Pine */}
                  {u.skillsNeeded && u.skillsNeeded.length > 0 && (
                    <div className="space-y-1.5 mb-5">
                      <span className="text-xs font-semibold text-[#115E59] block">
                        Wants to learn
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {u.skillsNeeded.slice(0, 2).map((sk, i) => (
                          <span key={i} className="tag-learn">
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Action Row */}
                <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
                  <span className="text-xs text-[#5B687D] flex items-center gap-1 truncate">
                    <MapPin size={13} className="shrink-0" />
                    <span className="truncate">{u.location || 'Remote'}</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => handleOpenSwapModal(u)}
                    className="btn btn-primary min-h-[36px] text-xs py-1.5 px-3.5 shrink-0"
                  >
                    <span>Propose swap</span>
                    <ArrowUpRight size={14} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Guest Modal */}
      {guestModalOpen && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#0C111B]/60 backdrop-blur-xs"
          onClick={() => { setGuestModalOpen(false); setSelectedUser(null); }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="guest-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="z-[300] ui-card p-6 sm:p-8 max-w-md w-full text-center shadow-2xl"
          >
            <div className="w-12 h-12 rounded-xl bg-[#EFF4FF] text-[#1D4ED8] flex items-center justify-center mx-auto mb-4">
              <ArrowLeftRight size={22} strokeWidth={2.3} />
            </div>
            <h2 id="guest-modal-title" className="heading-h2 text-[#111827] mb-2">
              Join SkillSwap to propose a swap
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed mb-6">
              Sign in or create a free account to propose skill exchanges, generate 4-week study plans, and schedule 1-on-1 sessions.
            </p>
            <div className="space-y-2.5">
              <Link to="/login" className="btn btn-primary w-full">
                Create free account
              </Link>
              <button
                type="button"
                onClick={() => { setGuestModalOpen(false); setSelectedUser(null); }}
                className="btn btn-secondary w-full"
              >
                Continue browsing
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Propose Swap Modal */}
      {selectedUser && !guestModalOpen && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-4 bg-[#0C111B]/60 backdrop-blur-xs"
          onClick={() => setSelectedUser(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="propose-swap-title"
            onClick={(e) => e.stopPropagation()}
            className="z-[300] ui-card p-5 sm:p-7 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-[#E2E8F0]">
              <h2 id="propose-swap-title" className="heading-h2 text-[#111827]">
                Propose swap with {selectedUser.fullname?.firstname}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="p-2 rounded-lg hover:bg-[#EEF1F6] text-[#475569] hover:text-[#111827] cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleRequestSwap} className="space-y-4">
              <div className="input-group">
                <label htmlFor="swap-offer-skill" className="input-label">
                  Skill you offer to teach
                </label>
                <input
                  id="swap-offer-skill"
                  type="text"
                  value={swapData.offersSkill}
                  onChange={(e) => setSwapData({ ...swapData, offersSkill: e.target.value })}
                  required
                  placeholder="e.g. Modern React & TypeScript Architecture"
                  className="input-field"
                />
              </div>

              <div className="input-group">
                <label htmlFor="swap-request-skill" className="input-label">
                  Skill you want to learn
                </label>
                <input
                  id="swap-request-skill"
                  type="text"
                  value={swapData.requestsSkill}
                  onChange={(e) => setSwapData({ ...swapData, requestsSkill: e.target.value })}
                  required
                  placeholder="e.g. Figma Design Systems"
                  className="input-field"
                />
              </div>

              {/* AI Proposal Pitch Helper */}
              <div className="p-4 rounded-xl bg-[#F6F7F9] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#111827] flex items-center gap-1.5">
                    <Sparkles size={14} className="text-[#1D4ED8]" /> Proposal assistant
                  </span>
                  <button
                    type="button"
                    onClick={handleGeneratePitch}
                    disabled={generatingPitch || !swapData.offersSkill || !swapData.requestsSkill}
                    className="text-xs font-semibold text-[#1D4ED8] hover:underline disabled:opacity-40 flex items-center gap-1 cursor-pointer"
                  >
                    <span>{generatingPitch ? 'Drafting...' : 'Draft pitch'}</span>
                  </button>
                </div>

                {generatingPitch && (
                  <div className="h-14 w-full skeleton-shimmer" />
                )}

                {pitchData && !generatingPitch && (
                  <div className="p-3 rounded-lg bg-white border border-[#E2E8F0] text-xs space-y-1.5">
                    <div className="flex justify-between items-center gap-2">
                      <span className="font-semibold text-[#111827]">{pitchData.hook}</span>
                      <button
                        type="button"
                        onClick={handleCopyPitch}
                        className="text-[#475569] hover:text-[#111827] flex items-center gap-1 text-xs font-medium cursor-pointer shrink-0"
                      >
                        {copiedPitch ? <Check size={13} className="text-[#047857]" /> : <Copy size={13} />}
                        <span>{copiedPitch ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <p className="text-[#475569] leading-relaxed">
                      &ldquo;{pitchData.pitch}&rdquo;
                    </p>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full btn btn-primary mt-2"
              >
                Send swap request
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Marketplace;
