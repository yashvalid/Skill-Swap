import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftRight, Code, Globe, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';

const Footer = () => {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast('Newsletter sign-ups are not open yet.');
    setEmail('');
  };

  return (
    <footer className="mt-20 border-t border-[#E2E8F0] py-14 bg-white text-[#111827]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-10">
        {/* Brand Column */}
        <div className="md:col-span-4 space-y-4">
          <Link to="/" className="inline-flex items-center gap-2.5 group rounded-lg">
            <div className="w-8 h-8 rounded-lg bg-[#1D4ED8] text-white flex items-center justify-center transition-colors group-hover:bg-[#1E40AF]">
              <ArrowLeftRight size={16} strokeWidth={2.4} />
            </div>
            <span className="font-display font-bold text-lg tracking-[-0.02em] text-[#111827]">
              Skill<span className="text-[#1D4ED8]">Swap</span>
            </span>
          </Link>

          <p className="text-sm text-[#475569] leading-relaxed prose-measure">
            Direct 1-on-1 peer skill exchange. Developers, designers, language speakers, and creators trade structured mentorship without paywalls.
          </p>

          <div className="flex items-center gap-2 pt-1">
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="w-9 h-9 rounded-lg bg-[#F6F7F9] border border-[#E2E8F0] text-[#475569] hover:text-[#1D4ED8] hover:border-[#BFDBFE] flex items-center justify-center transition-colors"
              aria-label="GitHub Repository"
            >
              <Code size={16} />
            </a>
            <a
              href="https://skillswap.io"
              target="_blank"
              rel="noreferrer"
              className="w-9 h-9 rounded-lg bg-[#F6F7F9] border border-[#E2E8F0] text-[#475569] hover:text-[#1D4ED8] hover:border-[#BFDBFE] flex items-center justify-center transition-colors"
              aria-label="Official Website"
            >
              <Globe size={16} />
            </a>
            <Link
              to="/docs"
              className="w-9 h-9 rounded-lg bg-[#F6F7F9] border border-[#E2E8F0] text-[#475569] hover:text-[#1D4ED8] hover:border-[#BFDBFE] flex items-center justify-center transition-colors"
              aria-label="Documentation"
            >
              <BookOpen size={16} />
            </Link>
          </div>
        </div>

        {/* Explore Links */}
        <div className="md:col-span-2 space-y-3">
          <h4 className="text-sm font-semibold text-[#111827]">
            Explore
          </h4>
          <ul className="space-y-2 text-sm text-[#475569]">
            <li><Link to="/marketplace" className="hover:text-[#1D4ED8] transition-colors">Skill Marketplace</Link></li>
            <li><Link to="/feed" className="hover:text-[#1D4ED8] transition-colors">Showcases</Link></li>
            <li><Link to="/dashboard" className="hover:text-[#1D4ED8] transition-colors">Active Exchanges</Link></li>
            <li><Link to="/messages" className="hover:text-[#1D4ED8] transition-colors">SkillBot Tutor</Link></li>
          </ul>
        </div>

        {/* Platform Links */}
        <div className="md:col-span-2 space-y-3">
          <h4 className="text-sm font-semibold text-[#111827]">
            Platform
          </h4>
          <ul className="space-y-2 text-sm text-[#475569]">
            <li><Link to="/docs" className="hover:text-[#1D4ED8] transition-colors">How Swapping Works</Link></li>
            <li><Link to="/docs" className="hover:text-[#1D4ED8] transition-colors">Structured Milestones</Link></li>
            <li><Link to="/docs" className="hover:text-[#1D4ED8] transition-colors">Live Video Practice</Link></li>
            <li><Link to="/privacy" className="hover:text-[#1D4ED8] transition-colors">Privacy Policy</Link></li>
          </ul>
        </div>

        {/* Newsletter */}
        <div className="md:col-span-4 space-y-3">
          <h4 className="text-sm font-semibold text-[#111827]">
            Community Updates
          </h4>
          <p className="text-sm text-[#475569] leading-relaxed">
            Occasional highlights of community skill swaps, project milestones, and featured members.
          </p>
          <form onSubmit={handleSubscribe} className="space-y-2">
            <div className="input-group">
              <label htmlFor="newsletter-email" className="input-label text-xs text-[#475569]">
                Email address
              </label>
              <div className="flex gap-2">
                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field py-2 text-sm"
                  required
                />
                <button type="submit" className="btn btn-primary px-4 shrink-0">
                  Notify me
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 mt-12 pt-6 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#5B687D]">
        <p>SkillSwap Network — Peer-to-Peer Learning</p>
        <div className="flex items-center gap-4">
          <Link to="/privacy" className="hover:text-[#1D4ED8] transition-colors underline">
            Privacy Policy
          </Link>
          <Link to="/docs" className="hover:text-[#1D4ED8] transition-colors">
            Documentation
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
