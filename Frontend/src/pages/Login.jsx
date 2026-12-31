import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  ArrowRight,
  User,
  Briefcase,
  MapPin,
  AlignLeft,
  ShieldCheck,
  ArrowLeftRight,
  X,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [agreedToPolicy, setAgreedToPolicy] = useState(false);
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstname: '',
    lastname: '',
    email: '',
    password: '',
    role: '',
    location: '',
    bio: ''
  });

  useEffect(() => {
    if (!showPolicyModal) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowPolicyModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showPolicyModal]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      if (isLogin) {
        if (await login(formData.email, formData.password)) {
          navigate('/dashboard');
        }
      } else {
        if (!agreedToPolicy) {
          toast.error('Please read and agree to the Privacy Policy to create an account');
          return;
        }
        const userData = {
          fullname: {
            firstname: formData.firstname,
            lastname: formData.lastname
          },
          email: formData.email,
          password: formData.password,
          role: formData.role,
          location: formData.location,
          bio: formData.bio,
          agreedToPrivacyPolicy: true,
          privacyPolicyAccepted: true
        };
        if (await register(userData)) {
          navigate('/dashboard');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100dvh-10rem)] flex items-center justify-center py-10 px-4 sm:px-6">
      <div className="w-full max-w-lg">
        {/* Brand Header */}
        <div className="text-center mb-7">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-4 group rounded-lg">
            <div className="w-8 h-8 rounded-lg bg-[#1D4ED8] text-white flex items-center justify-center transition-colors group-hover:bg-[#1E40AF]">
              <ArrowLeftRight size={16} strokeWidth={2.4} />
            </div>
            <span className="font-display font-bold text-xl tracking-[-0.02em] text-[#111827]">
              Skill<span className="text-[#1D4ED8]">Swap</span>
            </span>
          </Link>
          <h1 className="heading-h1 text-2xl sm:text-3xl text-[#111827]">
            {isLogin ? 'Sign in to your account' : 'Create your account'}
          </h1>
          <p className="text-sm text-[#475569] mt-1.5">
            {isLogin
              ? 'Access your active swaps, study plans, and encrypted messages.'
              : 'Exchange skills 1-on-1 for free with zero platform fees.'}
          </p>
        </div>

        {/* Form Card */}
        <div className="ui-card p-5 sm:p-8">
          {/* Segmented Switcher */}
          <div className="grid grid-cols-2 p-1 bg-[#EEF1F6] rounded-lg mb-6" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={isLogin}
              onClick={() => setIsLogin(true)}
              className={`py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer ${
                isLogin
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-[#475569] hover:text-[#111827]'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isLogin}
              onClick={() => setIsLogin(false)}
              className={`py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer ${
                !isLogin
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-[#475569] hover:text-[#111827]'
              }`}
            >
              Create account
            </button>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {!isLogin && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="input-group">
                    <label htmlFor="auth-firstname" className="input-label">
                      First name
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5B687D]" aria-hidden="true">
                        <User size={15} />
                      </span>
                      <input
                        id="auth-firstname"
                        name="firstname"
                        value={formData.firstname}
                        onChange={handleChange}
                        type="text"
                        required
                        autoComplete="given-name"
                        placeholder="Alex"
                        className="input-field pl-9"
                      />
                    </div>
                  </div>

                  <div className="input-group">
                    <label htmlFor="auth-lastname" className="input-label">
                      Last name
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5B687D]" aria-hidden="true">
                        <User size={15} />
                      </span>
                      <input
                        id="auth-lastname"
                        name="lastname"
                        value={formData.lastname}
                        onChange={handleChange}
                        type="text"
                        required
                        autoComplete="family-name"
                        placeholder="Chen"
                        className="input-field pl-9"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="input-group">
                    <label htmlFor="auth-role" className="input-label">
                      Role or specialty
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5B687D]" aria-hidden="true">
                        <Briefcase size={15} />
                      </span>
                      <input
                        id="auth-role"
                        name="role"
                        value={formData.role}
                        onChange={handleChange}
                        type="text"
                        required
                        placeholder="Frontend Engineer"
                        className="input-field pl-9"
                      />
                    </div>
                  </div>

                  <div className="input-group">
                    <label htmlFor="auth-location" className="input-label">
                      Location
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5B687D]" aria-hidden="true">
                        <MapPin size={15} />
                      </span>
                      <input
                        id="auth-location"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        type="text"
                        required
                        placeholder="Remote"
                        className="input-field pl-9"
                      />
                    </div>
                  </div>
                </div>

                <div className="input-group">
                  <label htmlFor="auth-bio" className="input-label">
                    Bio & expertise
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-[#5B687D]" aria-hidden="true">
                      <AlignLeft size={15} />
                    </span>
                    <textarea
                      id="auth-bio"
                      name="bio"
                      value={formData.bio}
                      onChange={handleChange}
                      required
                      placeholder="Share what skills you can teach and what you want to learn..."
                      className="input-field pl-9 min-h-[76px] resize-none"
                    />
                  </div>
                </div>
              </>
            )}

            <div className="input-group">
              <label htmlFor="auth-email" className="input-label">
                Email address
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5B687D]" aria-hidden="true">
                  <Mail size={15} />
                </span>
                <input
                  id="auth-email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="alex.chen@example.com"
                  className="input-field pl-9"
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="auth-password" className="input-label">
                Password
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5B687D]" aria-hidden="true">
                  <Lock size={15} />
                </span>
                <input
                  id="auth-password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  type="password"
                  required
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  placeholder="••••••••"
                  className="input-field pl-9"
                />
              </div>
            </div>

            {!isLogin && (
              <div className="p-3.5 bg-[#F6F7F9] border border-[#E2E8F0] rounded-lg space-y-2">
                <div className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    id="privacyPolicyConsent"
                    checked={agreedToPolicy}
                    onChange={(e) => setAgreedToPolicy(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded accent-[#1D4ED8] cursor-pointer shrink-0"
                    required
                  />
                  <label htmlFor="privacyPolicyConsent" className="text-xs text-[#475569] leading-relaxed cursor-pointer select-none">
                    I have read and agree to the{' '}
                    <button
                      type="button"
                      onClick={() => setShowPolicyModal(true)}
                      className="text-[#1D4ED8] underline font-medium hover:text-[#1E40AF] cursor-pointer"
                    >
                      Privacy Policy
                    </button>
                    . I understand live video calls are peer-to-peer and my personal data is never monetized.
                  </label>
                </div>

                <div className="flex items-center justify-between pl-6 text-xs text-[#5B687D]">
                  <span>{agreedToPolicy ? 'Policy accepted' : 'Agreement required'}</span>
                  <button
                    type="button"
                    onClick={() => setShowPolicyModal(true)}
                    className="text-[#1D4ED8] hover:underline font-medium cursor-pointer"
                  >
                    Read policy
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn btn-primary py-2.5 mt-2"
            >
              <span>
                {submitting
                  ? (isLogin ? 'Signing in...' : 'Creating account...')
                  : (isLogin ? 'Sign in' : 'Create account')}
              </span>
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-[#E2E8F0] flex items-center justify-center gap-2 text-xs text-[#5B687D]">
            <ShieldCheck size={15} className="text-[#047857] shrink-0" />
            <span>Free 1-on-1 peer learning. Earn credits as you teach and learn.</span>
          </div>
        </div>
      </div>

      {/* Privacy Policy Reader Modal */}
      {showPolicyModal && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#0C111B]/60 backdrop-blur-xs"
          onClick={() => setShowPolicyModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="privacy-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="z-[300] relative w-full max-w-2xl bg-white border border-[#E2E8F0] shadow-2xl rounded-xl flex flex-col max-h-[85vh] overflow-hidden"
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F6F7F9]">
              <div className="flex items-center gap-2.5">
                <ShieldCheck size={18} className="text-[#1D4ED8]" />
                <div>
                  <h2 id="privacy-modal-title" className="text-base font-bold text-[#111827]">
                    SkillSwap Privacy Policy
                  </h2>
                  <p className="text-xs text-[#5B687D]">
                    Version 1.0 · Effective October 2026
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPolicyModal(false)}
                className="p-2 rounded-lg text-[#475569] hover:text-[#111827] hover:bg-[#EEF1F6] transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Scrollable Policy Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-sm text-[#475569] leading-relaxed">
              <div className="p-4 bg-[#EFF4FF] border border-[#BFDBFE] rounded-xl text-[#1E40AF] text-xs font-medium leading-relaxed">
                Summary: Video calls connect directly between devices, we do not record audio or video, and we never sell your personal data.
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#111827]">1. Information We Collect</h3>
                <p>
                  We store your name, email, chosen role, skills offered and needed, bio, and time zone to pair you with learning partners. We log call session timestamps and duration to chat for exchange accountability.
                </p>
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#111827]">2. Direct 1-on-1 Video & Audio</h3>
                <p>
                  Direct 1-on-1 video calls connect directly between you and your partner. SkillSwap does not listen to, record, or store your live calls on our servers.
                </p>
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#111827]">3. SkillBot AI Tutor</h3>
                <p>
                  Questions to SkillBot are processed in real time to generate study assistance and practice tips. They remain private to your session and are not used for third-party public model training.
                </p>
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#111827]">4. Security & Encryption</h3>
                <p>
                  Passwords are encrypted with industry-standard security and sessions use encrypted sign-in tokens.
                </p>
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#111827]">5. Recording of Acceptance</h3>
                <p>
                  When you create an account, your acceptance of these terms is recorded alongside a timestamp in our database.
                </p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-4 border-t border-[#E2E8F0] bg-[#F6F7F9] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <Link
                to="/privacy"
                target="_blank"
                rel="noreferrer"
                className="text-xs text-[#1D4ED8] hover:underline inline-flex items-center justify-center sm:justify-start gap-1 font-medium py-1"
              >
                <span>Open full policy page</span>
                <ExternalLink size={12} />
              </Link>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setShowPolicyModal(false)}
                  className="btn btn-secondary flex-1 sm:flex-initial"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAgreedToPolicy(true);
                    setShowPolicyModal(false);
                    toast.success('Privacy Policy accepted');
                  }}
                  className="btn btn-primary flex-1 sm:flex-initial"
                >
                  I read & agree
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
