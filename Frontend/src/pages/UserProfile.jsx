import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Star,
  MapPin,
  CheckCircle2,
  MessageSquare,
  Share2,
  Video,
  X,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import { userService } from '../services/userService';
import { feedService } from '../services/feedService';
import { swapService } from '../services/swapService';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useVideoCall } from '../context/VideoCallContext';
import { isUserVerified, getVerificationLabel } from '../utils/userVerification';

const UserProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const { startCall } = useVideoCall();

  const [profileUser, setProfileUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [offeredSkills, setOfferedSkills] = useState([]);
  const [skillsToLearn, setSkillsToLearn] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showRatingModal, setShowRatingModal] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [review, setReview] = useState('');
  const [hasConnection, setHasConnection] = useState(false);

  const fetchUserData = useCallback(async () => {
    setLoading(true);
    try {
      const userRes = await userService.getUserById(id);
      if (userRes.data?.user) {
        setProfileUser(userRes.data.user);
        setOfferedSkills(userRes.data.user.skillsOffered || []);
        setSkillsToLearn(userRes.data.user.skillsNeeded || []);
      } else {
        setProfileUser(null);
      }
    } catch (error) {
      console.error('Failed to fetch user data', error);
      setProfileUser(null);
    } finally {
      setLoading(false);
    }

    try {
      const postsRes = await feedService.getUserPosts(id);
      setPosts(postsRes.data?.posts || []);
    } catch {
      setPosts([]);
    }
  }, [id]);

  const checkConnection = useCallback(async () => {
    try {
      const res = await swapService.getAcceptedSwaps();
      const connectedUsers = res.data.allUsers || [];
      const connected = connectedUsers.some(s => s.otherUser?._id === id);
      setHasConnection(connected);
    } catch (error) {
      console.error('Error checking connection', error);
    }
  }, [id]);

  useEffect(() => {
    if (!id) return;
    if (currentUser && currentUser._id === id) {
      navigate('/profile');
      return;
    }
    fetchUserData();
    if (currentUser) {
      checkConnection();
    } else {
      setHasConnection(false);
    }
  }, [id, currentUser, navigate, fetchUserData, checkConnection]);

  useEffect(() => {
    if (!showRatingModal) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowRatingModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showRatingModal]);

  const handleRateSubmit = async (e) => {
    e.preventDefault();
    try {
      await userService.rateUser(id, { rating, review });
      toast.success('Review submitted');
      setShowRatingModal(false);
      setReview('');
      fetchUserData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit rating');
    }
  };

  const handleShareProfile = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Profile link copied');
  };

  const handleInitiateSwap = () => {
    if (!currentUser) {
      toast.error('Sign in to propose a skill exchange');
      navigate('/login');
      return;
    }
    navigate('/swap-flow', { state: { partner: profileUser } });
  };

  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-24 text-center">
        <div className="max-w-md mx-auto space-y-4">
          <div className="h-6 w-48 mx-auto skeleton-shimmer" />
          <div className="h-28 w-full skeleton-shimmer rounded-xl" />
          <p className="text-sm text-[#5B687D]">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-24 text-center">
        <div className="ui-card max-w-md mx-auto p-8 space-y-4">
          <h1 className="heading-h2 text-[#111827]">Member not found</h1>
          <p className="text-sm text-[#475569]">
            This profile could not be loaded or does not exist.
          </p>
          <button
            type="button"
            onClick={() => navigate('/marketplace')}
            className="btn btn-primary"
          >
            Back to Marketplace
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Profile Header */}
      <div className="ui-card p-6 sm:p-8 mb-8">
        <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="relative shrink-0">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-[#E2E8F0] bg-[#EEF1F6]">
                <img
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${profileUser.fullname?.firstname || 'User'}`}
                  alt={profileUser.fullname?.firstname}
                  className="w-full h-full object-cover"
                />
              </div>
              {isUserVerified(profileUser) && (
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-[#047857] text-white rounded-full flex items-center justify-center ring-2 ring-white">
                  <CheckCircle2 size={14} />
                </div>
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <h1 className="heading-h1 text-2xl sm:text-3xl text-[#111827]">
                  {profileUser.fullname?.firstname} {profileUser.fullname?.lastname}
                </h1>
                <span className="tag-neutral">{getVerificationLabel(profileUser)}</span>
                {isUserVerified(profileUser) && (
                  <span className="tag-verified">
                    <CheckCircle2 size={11} />
                    Verified
                  </span>
                )}
                {profileUser.averageRating ? (
                  <span className="tag-warning tabular-nums">
                    <Star size={11} fill="currentColor" className="text-[#D97706]" />
                    {profileUser.averageRating?.toFixed(1) || '5.0'}
                  </span>
                ) : null}
              </div>

              <p className="text-sm font-medium text-[#1D4ED8] mb-2">
                {profileUser.role || 'Member'}
              </p>

              <div className="flex flex-wrap gap-4 text-xs text-[#5B687D]">
                <span className="flex items-center gap-1.5">
                  <MapPin size={13} /> {profileUser.location || 'Remote'}
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck size={13} className={isUserVerified(profileUser) ? 'text-[#047857]' : 'text-[#5B687D]'} />
                  <span>{isUserVerified(profileUser) ? 'Verified swap standing' : 'Unverified (pending 1st swap)'}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            {hasConnection ? (
              <>
                <button
                  type="button"
                  onClick={() => startCall(profileUser)}
                  className="btn btn-primary text-xs"
                >
                  <Video size={14} />
                  <span>Start call</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/messages', { state: { partnerId: profileUser._id } })}
                  className="btn btn-secondary text-xs"
                >
                  <MessageSquare size={14} />
                  <span>Message</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowRatingModal(true)}
                  className="btn btn-secondary text-xs"
                >
                  <Star size={14} />
                  <span>Rate</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleInitiateSwap}
                className="btn btn-primary text-xs"
              >
                <span>Propose swap</span>
                <ArrowRight size={14} />
              </button>
            )}

            <button
              type="button"
              onClick={handleShareProfile}
              className="btn btn-secondary px-3"
              aria-label="Share profile"
            >
              <Share2 size={15} />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* About */}
          <section className="ui-card p-6">
            <h2 className="heading-h2 text-base text-[#111827] mb-3 pb-2 border-b border-[#E2E8F0]">
              About {profileUser.fullname?.firstname}
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed prose-measure">
              {profileUser.bio || 'Passionate about learning new skills, collaborating on projects, and sharing knowledge.'}
            </p>
          </section>

          {/* Skills Grid */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="ui-card p-6">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#E2E8F0]">
                <h2 className="heading-h2 text-base text-[#1E40AF]">Teaches</h2>
                <span className="text-xs font-semibold text-[#5B687D] tabular-nums">
                  {offeredSkills.length} skills
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {offeredSkills.map((sk, i) => (
                  <span key={i} className="tag-teach">
                    {sk}
                  </span>
                ))}
                {offeredSkills.length === 0 && (
                  <p className="text-xs text-[#5B687D] py-1">No skills registered yet.</p>
                )}
              </div>
            </div>

            <div className="ui-card p-6">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#E2E8F0]">
                <h2 className="heading-h2 text-base text-[#115E59]">Wants to learn</h2>
                <span className="text-xs font-semibold text-[#5B687D] tabular-nums">
                  {skillsToLearn.length} goals
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {skillsToLearn.map((sk, i) => (
                  <span key={i} className="tag-learn">
                    {sk}
                  </span>
                ))}
                {skillsToLearn.length === 0 && (
                  <p className="text-xs text-[#5B687D] py-1">Open to all reciprocal exchanges.</p>
                )}
              </div>
            </div>
          </section>

          {/* Showcases */}
          <section className="space-y-4">
            <h2 className="heading-h2 text-base text-[#111827]">Showcases ({posts.length})</h2>

            <div className="space-y-4">
              {posts.map(post => (
                <article key={post._id} className="ui-card p-5">
                  <p className="font-mono text-xs text-[#5B687D] mb-2 tabular-nums">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-[#111827] mb-4 whitespace-pre-wrap leading-relaxed prose-measure">
                    {post.content}
                  </p>

                  {post.mediaUrl && (
                    <div className="rounded-lg overflow-hidden aspect-video bg-[#111827] max-h-64 border border-[#E2E8F0]">
                      {post.mediaType === 'video' ? (
                        <video src={post.mediaUrl} controls className="w-full h-full object-contain" />
                      ) : (
                        <img src={post.mediaUrl} alt="Showcase media" className="w-full h-full object-cover" />
                      )}
                    </div>
                  )}
                </article>
              ))}

              {posts.length === 0 && (
                <div className="p-8 text-center ui-card">
                  <p className="text-sm text-[#5B687D]">No showcases published yet.</p>
                </div>
              )}
            </div>
          </section>

          {/* Peer Reviews */}
          <section className="ui-card p-6 space-y-4">
            <h2 className="heading-h2 text-base text-[#111827] pb-2 border-b border-[#E2E8F0]">
              Peer reviews
            </h2>

            <div className="divide-y divide-[#E2E8F0]">
              {profileUser.ratings?.map((r, i) => (
                <div key={i} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-sm text-[#111827]">
                      {r.user?.fullname?.firstname || 'Verified Partner'}
                    </span>
                    <div className="flex text-[#D97706]">
                      {[...Array(5)].map((_, j) => (
                        <Star key={j} size={13} fill={j < r.rating ? 'currentColor' : 'none'} />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-[#475569] leading-relaxed">{r.review}</p>
                </div>
              ))}
              {(!profileUser.ratings || profileUser.ratings.length === 0) && (
                <p className="text-sm text-[#5B687D] py-2">No reviews recorded yet.</p>
              )}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          <div className="ui-card p-6 space-y-4">
            <h2 className="heading-h2 text-base text-[#111827] pb-2 border-b border-[#E2E8F0]">
              Swap standing
            </h2>
            <div className="divide-y divide-[#E2E8F0] text-xs">
              <div className="flex items-center justify-between py-2.5 first:pt-0">
                <span className="text-[#5B687D]">Peer reviews</span>
                <span className="font-semibold text-[#111827] tabular-nums">{profileUser.totalRatings || 0}</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#5B687D]">Showcases shared</span>
                <span className="font-semibold text-[#111827] tabular-nums">{posts.length}</span>
              </div>
              <div className="flex items-center justify-between py-2.5 last:pb-0">
                <span className="text-[#5B687D]">Connection</span>
                <span className={hasConnection ? 'tag-verified' : 'tag-neutral'}>
                  {hasConnection ? 'Mutual partner' : 'Available'}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Rating Modal */}
      {showRatingModal && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#0C111B]/60 backdrop-blur-xs"
          onClick={() => setShowRatingModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="rating-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="z-[300] ui-card p-6 w-full max-w-md shadow-2xl"
          >
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-[#E2E8F0]">
              <h2 id="rating-modal-title" className="heading-h2 text-base text-[#111827]">
                Rate swap experience
              </h2>
              <button
                type="button"
                onClick={() => setShowRatingModal(false)}
                className="p-2 rounded-lg hover:bg-[#EEF1F6] text-[#475569] hover:text-[#111827] cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleRateSubmit} className="space-y-4">
              <div>
                <span className="input-label block mb-2 text-center">Select rating</span>
                <div className="flex justify-center gap-2 mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} out of 5`}
                      className="p-1.5 text-[#D97706] hover:scale-110 transition-transform cursor-pointer rounded-lg"
                    >
                      <Star
                        size={26}
                        fill={(hoverRating || rating) >= star ? 'currentColor' : 'none'}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="review-notes" className="input-label">Feedback & notes</label>
                <textarea
                  id="review-notes"
                  value={review}
                  onChange={(e) => setReview(e.target.value)}
                  required
                  placeholder="Share your session outcomes, mentoring clarity, and follow-through..."
                  className="input-field min-h-[90px] resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRatingModal(false)}
                  className="flex-1 btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 btn btn-primary"
                >
                  Submit review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfile;
