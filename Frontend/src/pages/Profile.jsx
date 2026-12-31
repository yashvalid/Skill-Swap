import React, { useState, useEffect, useCallback } from 'react';
import {
  Star,
  MapPin,
  CheckCircle2,
  Share2,
  Sparkles,
  ShieldCheck,
  Plus,
  Trash2,
  Edit,
  Settings,
  X,
  Camera
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { skillService } from '../services/skillService';
import { feedService } from '../services/feedService';
import { userService } from '../services/userService';
import { aiService } from '../services/aiService';
import toast from 'react-hot-toast';
import { isUserVerified, getVerificationLabel } from '../utils/userVerification';
import UserAvatar from '../components/UserAvatar';
import AvatarCustomizerModal from '../components/AvatarCustomizerModal';

const Profile = () => {
  const { user, setUser, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [offeredSkills, setOfferedSkills] = useState([]);
  const [skillsToLearn, setSkillsToLearn] = useState([]);
  const [showAddSkill, setShowAddSkill] = useState(false);
  const [newSkill, setNewSkill] = useState({ skill: '', des: '', type: 'offer' });
  const [posts, setPosts] = useState([]);

  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editProfileData, setEditProfileData] = useState({
    firstname: '',
    lastname: '',
    role: '',
    bio: '',
    location: ''
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [aiRawText, setAiRawText] = useState('');
  const [aiExtracting, setAiExtracting] = useState(false);

  const [showEditPost, setShowEditPost] = useState(false);
  const [editPostData, setEditPostData] = useState({ id: '', content: '' });
  const [showAvatarModal, setShowAvatarModal] = useState(false);

  const userId = user?._id;

  const fetchPosts = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await feedService.getUserPosts(userId);
      setPosts(res.data.posts || []);
    } catch (error) {
      console.error('Failed to fetch posts', error);
    }
  }, [userId]);

  const fetchSkills = useCallback(async () => {
    if (!userId) return;
    try {
      const [offeredRes, learnRes] = await Promise.all([
        skillService.getOfferedSkills(),
        skillService.getSkillsToLearn()
      ]);
      setOfferedSkills(offeredRes.data.skills || []);
      setSkillsToLearn(learnRes.data.skills || []);
    } catch (error) {
      console.error('Failed to fetch skills', error);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      fetchSkills();
      fetchPosts();
    }
  }, [userId, fetchSkills, fetchPosts]);

  useEffect(() => {
    if (user) {
      setEditProfileData({
        firstname: user.fullname?.firstname || '',
        lastname: user.fullname?.lastname || '',
        role: user.role || '',
        bio: user.bio || '',
        location: user.location || ''
      });
    }
  }, [user]);

  useEffect(() => {
    if (!showAddSkill && !showEditProfile && !showEditPost) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowAddSkill(false);
        setShowEditProfile(false);
        setShowEditPost(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showAddSkill, showEditProfile, showEditPost]);

  const handleAutoFillBio = async () => {
    if (!aiRawText.trim()) {
      toast.error('Please enter notes or background to extract from');
      return;
    }
    setAiExtracting(true);
    try {
      const res = await aiService.extractSkills(aiRawText);
      if (res.data?.suggestedBio) {
        setEditProfileData(prev => ({ ...prev, bio: res.data.suggestedBio }));
        toast.success('Bio drafted with AI');
      }
    } catch {
      toast.error('Failed to generate bio');
    } finally {
      setAiExtracting(false);
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    try {
      if (newSkill.type === 'offer') {
        await skillService.addOfferedSkill({ skill: newSkill.skill, des: newSkill.des });
      } else {
        await skillService.addSkillToLearn({ skill: newSkill.skill, des: newSkill.des });
      }
      toast.success('Skill added');
      setNewSkill({ skill: '', des: '', type: 'offer' });
      setShowAddSkill(false);
      await Promise.all([fetchSkills(), refreshProfile()]);
    } catch {
      toast.error('Failed to add skill');
    }
  };

  const handleDeleteSkill = async (skillId) => {
    try {
      await skillService.deleteSkill(skillId);
      toast.success('Skill removed');
      await Promise.all([fetchSkills(), refreshProfile()]);
    } catch {
      toast.error('Failed to delete skill');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        fullname: {
          firstname: editProfileData.firstname.trim(),
          lastname: editProfileData.lastname.trim()
        },
        role: editProfileData.role.trim(),
        location: editProfileData.location.trim(),
        bio: editProfileData.bio.trim()
      };
      const res = await userService.updateProfile(payload);
      toast.success('Profile updated');
      setShowEditProfile(false);
      if (res.data?.user) {
        setUser(res.data.user);
      } else {
        await refreshProfile();
      }
    } catch (err) {
      toast.error(err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Failed to update profile');
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText.trim().toUpperCase() !== 'DELETE' || deletingAccount) return;
    setDeletingAccount(true);
    try {
      await userService.deleteAccount();
      if (user?._id) {
        localStorage.removeItem(`ss_e2ee_priv_${user._id}`);
        localStorage.removeItem(`ss_e2ee_pub_${user._id}`);
      }
      localStorage.removeItem('token');
      setUser(null);
      toast.success('Your account and personal data have been permanently deleted.');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete account');
      setDeletingAccount(false);
    }
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm('Are you sure you want to remove this showcase?')) return;
    try {
      await feedService.deletePost(postId);
      toast.success('Showcase removed');
      fetchPosts();
    } catch {
      toast.error('Failed to delete showcase');
    }
  };

  const handleEditPostSubmit = async (e) => {
    e.preventDefault();
    try {
      await feedService.updatePost(editPostData.id, { content: editPostData.content });
      toast.success('Showcase updated');
      setShowEditPost(false);
      fetchPosts();
    } catch {
      toast.error('Failed to update showcase');
    }
  };

  const handleShareProfile = () => {
    const url = `${window.location.origin}/profile/${user._id}`;
    navigator.clipboard.writeText(url);
    toast.success('Profile link copied to clipboard');
  };

  if (!user) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-24 text-center">
        <div className="ui-card max-w-md mx-auto p-8">
          <p className="text-sm font-medium text-[#111827]">Please log in to manage your profile.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Profile Hero */}
      <div className="ui-card p-6 sm:p-8 mb-8">
        <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setShowAvatarModal(true)}
                className="group relative block rounded-2xl cursor-pointer"
                aria-label="Customize avatar or upload profile picture"
              >
                <UserAvatar
                  user={user}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border border-[#E2E8F0]"
                />
                <span className="absolute inset-0 rounded-2xl bg-[#111827]/0 group-hover:bg-[#111827]/35 transition-colors flex items-center justify-center">
                  <Camera size={20} className="text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                </span>
                <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 bg-[#1D4ED8] text-white rounded-full flex items-center justify-center ring-2 ring-white shadow-xs">
                  <Camera size={13} />
                </span>
              </button>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <h1 className="heading-h1 text-2xl sm:text-3xl text-[#111827]">
                  {user.fullname?.firstname} {user.fullname?.lastname}
                </h1>
                <span className="tag-neutral">{getVerificationLabel(user)}</span>
                {isUserVerified(user) && (
                  <span className="tag-verified">
                    <CheckCircle2 size={11} />
                    Verified
                  </span>
                )}
                {user.totalRatings > 0 ? (
                  <span className="tag-warning tabular-nums">
                    <Star size={11} fill="currentColor" className="text-[#D97706]" />
                    {user.averageRating?.toFixed(1) || '5.0'} ({user.totalRatings})
                  </span>
                ) : (
                  <span className="tag-neutral">New member</span>
                )}
              </div>

              <p className="text-sm font-medium text-[#1D4ED8] mb-2">
                {user.role || 'Community Member'}
              </p>

              <div className="flex flex-wrap gap-4 text-xs text-[#5B687D]">
                <span className="flex items-center gap-1.5">
                  <MapPin size={13} /> {user.location || 'Remote'}
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck size={13} className={isUserVerified(user) ? 'text-[#047857]' : 'text-[#5B687D]'} />
                  <span>{isUserVerified(user) ? 'Verified swap standing' : 'Unverified (complete 1 swap)'}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            <button
              type="button"
              onClick={() => setShowAddSkill(true)}
              className="btn btn-primary text-xs"
            >
              <Plus size={15} />
              <span>Add skill</span>
            </button>
            <button
              type="button"
              onClick={handleShareProfile}
              className="btn btn-secondary text-xs"
            >
              <Share2 size={14} />
              <span>Share</span>
            </button>
            <button
              type="button"
              onClick={() => setShowEditProfile(true)}
              className="btn btn-secondary px-3"
              aria-label="Edit profile settings"
            >
              <Settings size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* About */}
          <section className="ui-card p-6">
            <h2 className="heading-h2 text-base text-[#111827] mb-3 pb-2 border-b border-[#E2E8F0]">About</h2>
            <p className="text-sm text-[#475569] leading-relaxed prose-measure">
              {user.bio || 'No biography added yet. Open profile settings to add your bio or draft one with the AI bio assistant.'}
            </p>
          </section>

          {/* Bilateral Skills Grid */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Teaching (Cobalt) */}
            <div className="ui-card p-6">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#E2E8F0]">
                <h2 className="heading-h2 text-base text-[#1E40AF]">Teaching expertise</h2>
                <span className="text-xs font-semibold text-[#5B687D] tabular-nums">
                  {offeredSkills.length} skills
                </span>
              </div>
              <div className="space-y-2.5">
                {offeredSkills.map(s => (
                  <div key={s._id} className="p-3.5 rounded-lg bg-[#EFF4FF]/60 flex justify-between items-start gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#111827]">{s.skillname}</p>
                      <p className="text-xs text-[#475569] mt-0.5">{s.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSkill(s._id)}
                      className="text-[#5B687D] hover:text-[#B91C1C] p-1 rounded-md transition-colors cursor-pointer shrink-0"
                      aria-label={`Remove ${s.skillname}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                {offeredSkills.length === 0 && (
                  <p className="text-xs text-[#5B687D] py-2">No skills offered yet. Add your first skill above.</p>
                )}
              </div>
            </div>

            {/* Learning (Pine) */}
            <div className="ui-card p-6">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#E2E8F0]">
                <h2 className="heading-h2 text-base text-[#115E59]">Learning goals</h2>
                <span className="text-xs font-semibold text-[#5B687D] tabular-nums">
                  {skillsToLearn.length} goals
                </span>
              </div>
              <div className="space-y-2.5">
                {skillsToLearn.map(s => (
                  <div key={s._id} className="p-3.5 rounded-lg bg-[#EEFBF9]/80 flex justify-between items-start gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#111827]">{s.skillToLearn}</p>
                      <p className="text-xs text-[#475569] mt-0.5">{s.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSkill(s._id)}
                      className="text-[#5B687D] hover:text-[#B91C1C] p-1 rounded-md transition-colors cursor-pointer shrink-0"
                      aria-label={`Remove ${s.skillToLearn}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                {skillsToLearn.length === 0 && (
                  <p className="text-xs text-[#5B687D] py-2">No learning goals listed yet.</p>
                )}
              </div>
            </div>
          </section>

          {/* User Showcases */}
          <section className="space-y-4">
            <h2 className="heading-h2 text-base text-[#111827]">Your showcases ({posts.length})</h2>

            <div className="space-y-4">
              {posts.map(post => (
                <article key={post._id} className="ui-card p-5 relative">
                  <div className="absolute top-4 right-4 flex gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditPostData({ id: post._id, content: post.content });
                        setShowEditPost(true);
                      }}
                      className="p-1.5 rounded-lg text-[#475569] hover:text-[#111827] hover:bg-[#EEF1F6] transition-colors cursor-pointer"
                      aria-label="Edit showcase"
                    >
                      <Edit size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePost(post._id)}
                      className="p-1.5 rounded-lg text-[#475569] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                      aria-label="Delete showcase"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <p className="font-mono text-xs text-[#5B687D] mb-2 tabular-nums">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-[#111827] mb-4 whitespace-pre-wrap pr-16 leading-relaxed prose-measure">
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
                  <p className="text-sm text-[#5B687D]">You haven&apos;t posted any showcases yet. Share your milestones on Showcases.</p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          <div className="ui-card p-6 space-y-4">
            <h2 className="heading-h2 text-base text-[#111827] pb-2 border-b border-[#E2E8F0]">
              Account & standing
            </h2>

            <div className="divide-y divide-[#E2E8F0] text-xs">
              <div className="flex items-center justify-between py-2.5 first:pt-0">
                <span className="text-[#5B687D]">Swap standing</span>
                {isUserVerified(user) ? (
                  <span className="text-[#047857] font-semibold flex items-center gap-1">
                    Verified <CheckCircle2 size={13} />
                  </span>
                ) : (
                  <span className="text-[#5B687D]">Pending 1st swap</span>
                )}
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-[#5B687D]">Community guidelines</span>
                <span className="text-[#047857] font-semibold flex items-center gap-1">
                  Accepted <CheckCircle2 size={13} />
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5 last:pb-0 gap-2">
                <span className="text-[#5B687D] shrink-0">Email</span>
                <span className="text-[#111827] font-medium truncate">{user.email}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Add Skill Modal */}
      {showAddSkill && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#0C111B]/60 backdrop-blur-xs"
          onClick={() => setShowAddSkill(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-skill-title"
            onClick={(e) => e.stopPropagation()}
            className="z-[300] ui-card p-6 w-full max-w-md shadow-2xl"
          >
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-[#E2E8F0]">
              <h2 id="add-skill-title" className="heading-h2 text-base text-[#111827]">Add skill</h2>
              <button
                type="button"
                onClick={() => setShowAddSkill(false)}
                className="p-2 rounded-lg hover:bg-[#EEF1F6] text-[#475569] hover:text-[#111827] cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAddSkill} className="space-y-4">
              <div className="input-group">
                <label htmlFor="skill-title" className="input-label">Skill title</label>
                <input
                  id="skill-title"
                  type="text"
                  value={newSkill.skill}
                  onChange={(e) => setNewSkill({ ...newSkill, skill: e.target.value })}
                  required
                  placeholder="e.g. Conversational Spanish, React & Node, Acoustic Guitar"
                  className="input-field"
                />
              </div>
              <div className="input-group">
                <label htmlFor="skill-desc" className="input-label">Details & scope</label>
                <textarea
                  id="skill-desc"
                  value={newSkill.des}
                  onChange={(e) => setNewSkill({ ...newSkill, des: e.target.value })}
                  required
                  placeholder="Describe what you can teach or what you want to practice..."
                  className="input-field min-h-[90px] resize-none"
                />
              </div>
              <div className="input-group">
                <label htmlFor="skill-direction" className="input-label">Direction</label>
                <select
                  id="skill-direction"
                  value={newSkill.type}
                  onChange={(e) => setNewSkill({ ...newSkill, type: e.target.value })}
                  className="input-field"
                >
                  <option value="offer">Offering expertise (Teach)</option>
                  <option value="seek">Seeking knowledge (Learn)</option>
                </select>
              </div>
              <button type="submit" className="w-full btn btn-primary mt-2">
                Save skill
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#0C111B]/60 backdrop-blur-xs"
          onClick={() => setShowEditProfile(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-profile-title"
            onClick={(e) => e.stopPropagation()}
            className="z-[300] ui-card p-6 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-[#E2E8F0]">
              <h2 id="edit-profile-title" className="heading-h2 text-base text-[#111827]">Edit profile</h2>
              <button
                type="button"
                onClick={() => setShowEditProfile(false)}
                className="p-2 rounded-lg hover:bg-[#EEF1F6] text-[#475569] hover:text-[#111827] cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* AI Bio Assistant */}
            <div className="p-3.5 mb-5 rounded-lg bg-[#EFF4FF] space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="ai-bio-notes" className="text-xs font-semibold text-[#1E40AF] flex items-center gap-1.5">
                  <Sparkles size={13} /> AI bio assistant
                </label>
                <button
                  type="button"
                  onClick={handleAutoFillBio}
                  disabled={aiExtracting || !aiRawText.trim()}
                  className="text-xs font-semibold text-[#1D4ED8] hover:underline disabled:opacity-40 cursor-pointer"
                >
                  {aiExtracting ? 'Drafting...' : 'Draft bio'}
                </button>
              </div>
              <textarea
                id="ai-bio-notes"
                value={aiRawText}
                onChange={(e) => setAiRawText(e.target.value)}
                placeholder="Paste rough notes or background to generate a concise bio..."
                className="input-field text-xs min-h-[55px] resize-none bg-white"
              />
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="input-group">
                  <label htmlFor="edit-firstname" className="input-label">First name</label>
                  <input
                    id="edit-firstname"
                    type="text"
                    value={editProfileData.firstname}
                    onChange={(e) => setEditProfileData({ ...editProfileData, firstname: e.target.value })}
                    required
                    className="input-field"
                  />
                </div>
                <div className="input-group">
                  <label htmlFor="edit-lastname" className="input-label">Last name</label>
                  <input
                    id="edit-lastname"
                    type="text"
                    value={editProfileData.lastname}
                    onChange={(e) => setEditProfileData({ ...editProfileData, lastname: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
              <div className="input-group">
                <label htmlFor="edit-role" className="input-label">Role or title</label>
                <input
                  id="edit-role"
                  type="text"
                  value={editProfileData.role}
                  onChange={(e) => setEditProfileData({ ...editProfileData, role: e.target.value })}
                  required
                  minLength={2}
                  className="input-field"
                />
              </div>
              <div className="input-group">
                <label htmlFor="edit-location" className="input-label">Location & timezone</label>
                <input
                  id="edit-location"
                  type="text"
                  value={editProfileData.location}
                  onChange={(e) => setEditProfileData({ ...editProfileData, location: e.target.value })}
                  required
                  minLength={2}
                  className="input-field"
                />
              </div>
              <div className="input-group">
                <label htmlFor="edit-bio" className="input-label">Biography</label>
                <textarea
                  id="edit-bio"
                  value={editProfileData.bio}
                  onChange={(e) => setEditProfileData({ ...editProfileData, bio: e.target.value })}
                  required
                  minLength={3}
                  className="input-field min-h-[90px] resize-none"
                />
              </div>
              <button type="submit" className="w-full btn btn-primary mt-2">
                Save profile
              </button>
            </form>

            {/* Danger Zone */}
            <div className="mt-5 pt-4 border-t border-[#FECACA]">
              {!showDeleteConfirm ? (
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="text-xs font-semibold text-[#B91C1C] hover:underline flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 size={14} />
                  <span>Permanently delete account</span>
                </button>
              ) : (
                <div className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] space-y-2.5">
                  <p className="text-xs text-[#111827] leading-relaxed">
                    This permanently deletes your profile, skills, messages, swaps, and showcases. Type <strong className="font-mono text-[#B91C1C]">DELETE</strong> to confirm.
                  </p>
                  <label htmlFor="delete-confirm-input" className="sr-only">Type DELETE to confirm</label>
                  <input
                    id="delete-confirm-input"
                    type="text"
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    placeholder="Type DELETE"
                    className="input-field text-xs py-2 bg-white"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowDeleteConfirm(false);
                        setDeleteConfirmText('');
                      }}
                      className="flex-1 btn btn-secondary text-xs py-1.5"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={deleteConfirmText.trim().toUpperCase() !== 'DELETE' || deletingAccount}
                      onClick={handleDeleteAccount}
                      className="flex-1 btn btn-danger text-xs py-1.5"
                    >
                      {deletingAccount ? 'Deleting...' : 'Delete account'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Showcase Modal */}
      {showEditPost && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#0C111B]/60 backdrop-blur-xs"
          onClick={() => setShowEditPost(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-post-title"
            onClick={(e) => e.stopPropagation()}
            className="z-[300] ui-card p-6 w-full max-w-md shadow-2xl"
          >
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-[#E2E8F0]">
              <h2 id="edit-post-title" className="heading-h2 text-base text-[#111827]">Edit showcase</h2>
              <button
                type="button"
                onClick={() => setShowEditPost(false)}
                className="p-2 rounded-lg hover:bg-[#EEF1F6] text-[#475569] hover:text-[#111827] cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleEditPostSubmit} className="space-y-4">
              <div className="input-group">
                <label htmlFor="edit-post-caption" className="input-label">Caption</label>
                <textarea
                  id="edit-post-caption"
                  value={editPostData.content}
                  onChange={(e) => setEditPostData({ ...editPostData, content: e.target.value })}
                  required
                  className="input-field min-h-[120px] resize-none"
                />
              </div>
              <button type="submit" className="w-full btn btn-primary">
                Save showcase
              </button>
            </form>
          </div>
        </div>
      )}
      <AvatarCustomizerModal
        isOpen={showAvatarModal}
        onClose={() => setShowAvatarModal(false)}
        user={user}
        onUpdated={(updatedUser) => setUser(updatedUser)}
      />
    </div>
  );
};

export default Profile;
