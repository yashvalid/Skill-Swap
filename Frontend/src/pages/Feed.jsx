import React, { useState, useEffect } from 'react';
import {
  Heart,
  MessageCircle,
  Share2,
  Plus,
  Image as ImageIcon,
  X,
  Send,
  ArrowRight,
  ArrowUpRight,
  ArrowLeftRight,
  ShieldCheck,
  Layers,
  CheckCircle2,
  Flame
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { feedService } from '../services/feedService';
import toast from 'react-hot-toast';
import { useNavigate, Link } from 'react-router-dom';
import { isUserVerified } from '../utils/userVerification';

const CATEGORIES = ['All', 'Code & Tech', 'Design & Creative', 'Languages', 'Music & Audio', 'Milestones'];

const Feed = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [feedStats, setFeedStats] = useState({ completedSwaps: 0, totalShowcases: 0, averageRating: null });
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [activeCommentsPostId, setActiveCommentsPostId] = useState(null);
  const [commentsMap, setCommentsMap] = useState({});
  const [newComment, setNewComment] = useState('');
  const [commentsLoading, setCommentsLoading] = useState(false);

  useEffect(() => {
    fetchPosts(1, false);
  }, []);

  useEffect(() => {
    if (!isUploadModalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsUploadModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isUploadModalOpen]);

  const fetchPosts = async (targetPage = 1, append = false) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    try {
      const { data } = await feedService.getAllPosts({ page: targetPage, limit: 10 });
      const loadedPosts = data.posts || [];
      setPage(targetPage);
      setHasMore(Boolean(data.hasMore));
      setPosts((prev) => {
        if (!append) return loadedPosts;
        const existingIds = new Set(prev.map(p => p._id));
        const nextItems = loadedPosts.filter(p => !existingIds.has(p._id));
        return [...prev, ...nextItems];
      });
      if (data.stats) {
        setFeedStats(data.stats);
      } else {
        setFeedStats({ completedSwaps: 0, totalShowcases: data.total ?? loadedPosts.length, averageRating: null });
      }
    } catch (error) {
      console.error('Failed to load posts from database', error);
      if (!append) setPosts([]);
    } finally {
      if (append) {
        setLoadingMore(false);
      } else {
        setLoading(false);
      }
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File exceeds the 10MB upload limit');
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleOpenUpload = () => {
    if (!user) {
      toast.error('Please sign in to publish a showcase');
      navigate('/login');
      return;
    }
    setIsUploadModalOpen(true);
  };

  const toggleComments = async (postId) => {
    if (activeCommentsPostId === postId) {
      setActiveCommentsPostId(null);
      return;
    }

    setActiveCommentsPostId(postId);
    if (!commentsMap[postId]) {
      setCommentsLoading(true);
      try {
        const { data } = await feedService.getComments(postId);
        setCommentsMap(prev => ({ ...prev, [postId]: data.comments || [] }));
      } catch {
        toast.error('Failed to load comments');
      } finally {
        setCommentsLoading(false);
      }
    }
  };

  const handleComment = async (postId) => {
    if (!user) {
      toast.error('Sign in to comment on showcases');
      navigate('/login');
      return;
    }
    if (!newComment.trim()) return;

    try {
      const response = await feedService.commentPost(postId, newComment.trim());
      if (response.status === 201 || response.status === 200) {
        const { data } = await feedService.getComments(postId);
        const updatedComments = data.comments || [];
        setCommentsMap(prev => ({ ...prev, [postId]: updatedComments }));
        setPosts(prev => prev.map(p => p._id === postId ? { ...p, commentsCount: updatedComments.length } : p));
        setNewComment('');
        toast.success('Comment posted');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post comment');
    }
  };

  const handleLike = async (postId) => {
    if (!user) {
      toast.error('Sign in to appreciate projects');
      navigate('/login');
      return;
    }

    try {
      const { data } = await feedService.likePost(postId);
      setPosts(prev => prev.map(p => p._id === postId ? { ...p, likes: data.post.likes } : p));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update like');
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPostContent || !selectedFile) {
      return toast.error('Please provide both caption and media');
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('content', newPostContent);
    formData.append('media', selectedFile);

    try {
      const { data } = await feedService.createPost(formData);
      setPosts(prev => [{ ...data.post, commentsCount: 0 }, ...prev]);
      setFeedStats(prev => ({ ...prev, totalShowcases: (prev.totalShowcases || 0) + 1 }));
      setIsUploadModalOpen(false);
      setNewPostContent('');
      setSelectedFile(null);
      setPreviewUrl(null);
      toast.success('Showcase published');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create post');
    } finally {
      setUploading(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(`${window.location.origin}/feed`);
    toast.success('Showcase link copied to clipboard');
  };

  const filteredPosts = posts.filter(post => {
    if (activeCategory === 'All') return true;
    if (activeCategory === 'Milestones') {
      return post.exchange?.duration?.includes('Milestone') || post.content?.toLowerCase().includes('milestone');
    }
    if (post.exchange?.category === activeCategory) return true;
    const catLower = activeCategory.toLowerCase();
    return post.content?.toLowerCase().includes(catLower) ||
           post.user?.role?.toLowerCase().includes(catLower) ||
           (post.tags && post.tags.some(t => t.toLowerCase().includes(catLower.replace(/[^a-z]/g, ''))));
  });

  const topPost = [...posts].sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0))[0];

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Page Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-6 border-b border-[#E2E8F0]">
        <div>
          <h1 className="heading-h1 text-[#111827]">
            Showcases & Milestone Proof
          </h1>
          <p className="text-sm text-[#475569] mt-1.5 prose-measure">
            Project demos, milestone deliverables, and takeaways shared by members after their 1-on-1 swaps.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenUpload}
          className="btn btn-primary shrink-0 self-start sm:self-auto"
        >
          <Plus size={16} />
          <span>Publish showcase</span>
        </button>
      </header>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Feed Stream (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Quick Composer */}
          <div className="ui-card p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#1D4ED8] text-white font-semibold text-sm flex items-center justify-center shrink-0">
              {user?.fullname?.firstname?.[0] || 'U'}
            </div>
            <button
              type="button"
              onClick={handleOpenUpload}
              className="flex-grow text-left px-4 py-2.5 rounded-lg bg-[#F6F7F9] hover:bg-[#EEF1F6] text-sm text-[#5B687D] border border-[#E2E8F0] transition-colors cursor-pointer"
            >
              Completed a swap milestone? Share your work with peers...
            </button>
            <button
              type="button"
              onClick={handleOpenUpload}
              className="w-10 h-10 rounded-lg bg-[#F6F7F9] hover:bg-[#EFF4FF] text-[#1D4ED8] border border-[#E2E8F0] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              aria-label="Attach media and publish showcase"
            >
              <ImageIcon size={17} />
            </button>
          </div>

          {/* Category Filter Tabs */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 touch-pan-x">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer border ${
                  activeCategory === cat
                    ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                    : 'bg-white text-[#475569] border-[#E2E8F0] hover:text-[#111827] hover:border-[#CBD5E1]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Posts Stream */}
          {loading ? (
            <div className="space-y-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="ui-card p-6 h-72 skeleton-shimmer" />
              ))}
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="ui-card p-10 text-center">
              <div className="w-12 h-12 rounded-xl bg-[#EEF1F6] text-[#1D4ED8] flex items-center justify-center mx-auto mb-3">
                <Layers size={22} />
              </div>
              <h2 className="font-semibold text-base text-[#111827] mb-1">No showcases in {activeCategory}</h2>
              <p className="text-sm text-[#475569] mb-5">
                Be the first to share a milestone demo in this category.
              </p>
              <button
                type="button"
                onClick={() => setActiveCategory('All')}
                className="btn btn-secondary"
              >
                View all showcases
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredPosts.map((post) => {
                const isCommentsOpen = activeCommentsPostId === post._id;
                const postComments = commentsMap[post._id] || [];
                const isLiked = user ? post.likes?.includes(user._id) : false;

                return (
                  <article key={post._id} className="ui-card overflow-hidden">
                    {/* Post Meta Header */}
                    <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0]">
                      {post.user?._id ? (
                        <Link to={`/profile/${post.user._id}`} className="flex items-center gap-3 group rounded-lg">
                          <div className="w-10 h-10 rounded-full overflow-hidden bg-[#EEF1F6] border border-[#E2E8F0] shrink-0">
                            <img
                              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${post.user?.fullname?.firstname || 'Builder'}`}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-sm text-[#111827] group-hover:text-[#1D4ED8] transition-colors">
                                {post.user?.fullname?.firstname} {post.user?.fullname?.lastname}
                              </h3>
                              {isUserVerified(post.user) && (
                                <span className="tag-verified text-[11px] py-0 px-2">Verified</span>
                              )}
                            </div>
                            <p className="text-xs text-[#5B687D]">
                              {post.user?.role || 'Community Member'}
                            </p>
                          </div>
                        </Link>
                      ) : (
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#EEF1F6] shrink-0" />
                          <div>
                            <h3 className="font-semibold text-sm text-[#111827]">Community Member</h3>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center gap-2 self-start sm:self-auto">
                        {post.exchange?.duration && (
                          <span className="tag-verified">
                            <CheckCircle2 size={11} />
                            {post.exchange.duration}
                          </span>
                        )}
                        <span className="font-mono text-xs text-[#5B687D] tabular-nums">
                          {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : 'Active'}
                        </span>
                      </div>
                    </div>

                    {/* Bilateral Exchange Strip */}
                    {post.exchange && (
                      <div className="px-5 py-2.5 bg-[#F6F7F9] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-1.5 text-[#111827] font-medium">
                          <span>{post.user?.fullname?.firstname}</span>
                          <ArrowLeftRight size={13} className="text-[#1D4ED8]" />
                          <span>{post.exchange.partnerName}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[#475569]">
                          <span><strong className="text-[#1E40AF]">Taught:</strong> {post.exchange.taught}</span>
                          <span aria-hidden="true">·</span>
                          <span><strong className="text-[#115E59]">Learned:</strong> {post.exchange.learned}</span>
                        </div>
                      </div>
                    )}

                    {/* Media */}
                    {post.mediaUrl && (
                      <div className="aspect-video bg-[#111827] flex items-center justify-center overflow-hidden border-b border-[#E2E8F0]">
                        {post.mediaType === 'video' ? (
                          <video src={post.mediaUrl} controls className="max-h-full w-full object-contain" />
                        ) : (
                          <img
                            src={post.mediaUrl}
                            alt="Project demonstration"
                            className="max-h-full w-full object-cover"
                          />
                        )}
                      </div>
                    )}

                    {/* Body & Actions */}
                    <div className="p-5 sm:p-6">
                      <p className="text-sm text-[#111827] mb-4 leading-relaxed whitespace-pre-wrap prose-measure">
                        {post.content}
                      </p>

                      {post.tags && post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-5">
                          {post.tags.map((t, idx) => (
                            <span key={idx} className="tag-neutral">
                              #{t}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-4 border-t border-[#E2E8F0]">
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleLike(post._id)}
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                              isLiked
                                ? 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]'
                                : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#FECACA] hover:text-[#B91C1C]'
                            }`}
                          >
                            <Heart size={14} fill={isLiked ? 'currentColor' : 'none'} />
                            <span className="tabular-nums">{post.likes?.length || 0}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleComments(post._id)}
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                              isCommentsOpen
                                ? 'bg-[#EFF4FF] text-[#1E40AF] border-[#BFDBFE]'
                                : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#CBD5E1] hover:text-[#111827]'
                            }`}
                          >
                            <MessageCircle size={14} />
                            <span className="tabular-nums">
                              Comments ({commentsMap[post._id]?.length ?? post.commentsCount ?? 0})
                            </span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleShare(post._id)}
                          className="p-2 rounded-lg text-[#475569] hover:text-[#111827] hover:bg-[#EEF1F6] transition-colors cursor-pointer"
                          aria-label="Copy showcase link"
                        >
                          <Share2 size={16} />
                        </button>
                      </div>

                      {/* Collapsible Comments */}
                      {isCommentsOpen && (
                        <div className="mt-5 pt-5 border-t border-[#E2E8F0] space-y-4">
                          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                            {commentsLoading ? (
                              <div className="space-y-2 py-2">
                                <div className="h-10 skeleton-shimmer" />
                                <div className="h-10 skeleton-shimmer" />
                              </div>
                            ) : postComments.length > 0 ? (
                              postComments.map((comment) => (
                                <div key={comment._id} className="flex gap-3 items-start text-xs bg-[#F6F7F9] p-3 rounded-lg">
                                  <div className="w-7 h-7 rounded-full overflow-hidden bg-white border border-[#E2E8F0] shrink-0">
                                    <img
                                      src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.user?.fullname?.firstname || 'U'}`}
                                      alt=""
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <span className="font-semibold text-[#111827] block mb-0.5">
                                      {comment.user?.fullname?.firstname}
                                    </span>
                                    <p className="text-[#475569] leading-relaxed">{comment.content}</p>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <p className="text-xs text-[#5B687D] py-2 text-center">
                                No comments yet. Start the discussion below.
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 pt-1">
                            <label htmlFor={`comment-input-${post._id}`} className="sr-only">
                              Add a comment
                            </label>
                            <input
                              id={`comment-input-${post._id}`}
                              type="text"
                              placeholder="Add feedback or a question..."
                              value={newComment}
                              onChange={(e) => setNewComment(e.target.value)}
                              onKeyDown={(e) => e.key === 'Enter' && handleComment(post._id)}
                              className="input-field py-2 text-sm flex-grow"
                            />
                            <button
                              type="button"
                              onClick={() => handleComment(post._id)}
                              disabled={!newComment.trim()}
                              className="btn btn-primary min-h-[38px] px-3.5 shrink-0"
                              aria-label="Post comment"
                            >
                              <Send size={14} />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}

              {hasMore && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => fetchPosts(page + 1, true)}
                    disabled={loadingMore}
                    className="btn btn-secondary"
                  >
                    {loadingMore ? 'Loading more...' : 'Load more showcases'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Sidebar (4 cols) */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Community Momentum */}
          <div className="ui-card p-5 space-y-4">
            <h2 className="heading-h2 text-base text-[#111827]">
              Community Momentum
            </h2>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3 bg-[#F6F7F9] rounded-lg">
                <p className="text-xl font-bold text-[#1D4ED8] tabular-nums">
                  {feedStats.completedSwaps ?? 0}
                </p>
                <p className="text-xs text-[#5B687D] mt-0.5">Swaps</p>
              </div>
              <div className="p-3 bg-[#F6F7F9] rounded-lg">
                <p className="text-xl font-bold text-[#0F766E] tabular-nums">
                  {feedStats.averageRating != null ? `${feedStats.averageRating}/5` : '—'}
                </p>
                <p className="text-xs text-[#5B687D] mt-0.5">Rating</p>
              </div>
              <div className="p-3 bg-[#F6F7F9] rounded-lg">
                <p className="text-xl font-bold text-[#111827] tabular-nums">
                  {feedStats.totalShowcases ?? posts.length}
                </p>
                <p className="text-xs text-[#5B687D] mt-0.5">Showcases</p>
              </div>
            </div>

            <p className="text-xs text-[#475569] leading-relaxed">
              Every showcase represents a real peer milestone completed with zero fees exchanged.
            </p>
          </div>

          {/* Recent Showcases */}
          <div className="ui-card p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Flame size={16} className="text-[#D97706]" />
              <h2 className="heading-h2 text-base text-[#111827]">
                Recent Showcases
              </h2>
            </div>

            <div className="divide-y divide-[#E2E8F0]">
              {posts.slice(0, 4).map((p) => (
                <Link
                  key={p._id}
                  to={p.user?._id ? `/profile/${p.user._id}` : '/marketplace'}
                  className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2 group"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#111827] group-hover:text-[#1D4ED8] transition-colors truncate">
                      {p.user?.fullname?.firstname} {p.user?.fullname?.lastname}
                    </p>
                    <p className="text-xs text-[#5B687D] truncate">
                      {p.user?.role || 'Community Exchange'}
                    </p>
                  </div>
                  <span className="text-xs text-[#5B687D] tabular-nums shrink-0">
                    {p.likes?.length || 0} likes
                  </span>
                </Link>
              ))}
              {posts.length === 0 && !loading && (
                <p className="text-xs text-[#5B687D] py-2 text-center">No active showcases yet</p>
              )}
            </div>

            <Link to="/marketplace" className="btn btn-secondary w-full text-xs">
              <span>Explore skill tracks</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {/* Top Showcase */}
          {topPost?.user && (
            <div className="ui-card p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="heading-h2 text-base text-[#111827]">Top Showcase</h2>
                <span className="tag-teach tabular-nums">{topPost.likes?.length || 0} likes</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-[#EEF1F6] border border-[#E2E8F0] shrink-0">
                  <img
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${topPost.user.fullname?.firstname || 'Member'}`}
                    alt={topPost.user.fullname?.firstname || 'Member'}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[#111827] truncate">
                    {topPost.user.fullname?.firstname} {topPost.user.fullname?.lastname}
                  </p>
                  <p className="text-xs text-[#5B687D] truncate">
                    {topPost.user.role || 'Community Member'}
                  </p>
                </div>
              </div>

              <p className="text-xs text-[#475569] leading-relaxed line-clamp-3">
                &ldquo;{topPost.content}&rdquo;
              </p>

              <Link to={`/profile/${topPost.user._id}`} className="btn btn-primary w-full text-xs">
                <span>View {topPost.user.fullname?.firstname}&apos;s profile</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
          )}

          {/* Honor Code */}
          <div className="ui-card p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#111827]">
              <ShieldCheck size={16} className="text-[#047857]" />
              <span>Reciprocal Honor Code</span>
            </div>
            <p className="text-xs text-[#475569] leading-relaxed">
              Every exchange is 100% mutual. Zero subscriptions, zero tutoring invoices, and zero recruitment spam.
            </p>
          </div>
        </aside>
      </div>

      {/* Upload Modal */}
      {isUploadModalOpen && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#0C111B]/60 backdrop-blur-xs"
          onClick={() => setIsUploadModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="upload-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="z-[300] ui-card w-full max-w-lg overflow-hidden shadow-2xl"
          >
            <div className="p-5 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F6F7F9]">
              <h2 id="upload-modal-title" className="heading-h2 text-[#111827]">Publish project showcase</h2>
              <button
                type="button"
                onClick={() => setIsUploadModalOpen(false)}
                className="p-2 rounded-lg hover:bg-[#EEF1F6] text-[#475569] hover:text-[#111827] cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="p-6 space-y-5">
              <div className="input-group">
                <label htmlFor="showcase-notes" className="input-label">
                  Demo notes & milestone summary
                </label>
                <textarea
                  id="showcase-notes"
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder="Share what skills you swapped, what you built or practiced, and key takeaways..."
                  className="input-field resize-none h-28"
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="showcase-media" className="input-label">
                  Media attachment (screenshot or clip)
                </label>
                {!previewUrl ? (
                  <label
                    htmlFor="showcase-media"
                    className="border-2 border-dashed border-[#CBD5E1] hover:border-[#1D4ED8] rounded-xl p-8 flex flex-col items-center justify-center gap-2 bg-[#F6F7F9] hover:bg-[#EFF4FF]/50 cursor-pointer transition-colors"
                  >
                    <input
                      id="showcase-media"
                      type="file"
                      onChange={handleFileChange}
                      accept="image/*,video/*"
                      className="hidden"
                    />
                    <div className="w-10 h-10 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-center text-[#1D4ED8]">
                      <ImageIcon size={20} />
                    </div>
                    <p className="text-sm font-medium text-[#111827]">Upload screenshot or video clip</p>
                    <p className="text-xs text-[#5B687D]">PNG, JPG, MP4 up to 10MB</p>
                  </label>
                ) : (
                  <div className="relative rounded-xl overflow-hidden aspect-video bg-[#111827] border border-[#E2E8F0]">
                    {selectedFile.type?.startsWith('video') ? (
                      <video src={previewUrl} className="w-full h-full object-contain" />
                    ) : (
                      <img src={previewUrl} alt="Upload preview" className="w-full h-full object-cover" />
                    )}
                    <button
                      type="button"
                      onClick={() => { setSelectedFile(null); setPreviewUrl(null); }}
                      className="absolute top-2 right-2 p-1.5 bg-[#111827]/85 text-white rounded-lg hover:bg-[#111827] cursor-pointer"
                      aria-label="Remove attachment"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={uploading || !newPostContent || !selectedFile}
                className="btn btn-primary w-full"
              >
                {uploading ? 'Publishing...' : (
                  <>
                    <Send size={15} />
                    <span>Publish showcase</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Feed;
