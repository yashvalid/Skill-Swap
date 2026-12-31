import React from 'react';
import { Link } from 'react-router-dom';
import {
  Lock,
  EyeOff,
  Video,
  Database,
  UserCheck,
  CheckCircle2,
  ArrowLeft,
  FileText,
  Bot
} from 'lucide-react';

const PrivacyPolicy = () => {
  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-8 md:py-12">
      {/* Back Navigation */}
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#1D4ED8] transition-colors"
        >
          <ArrowLeft size={15} />
          <span>Back to home</span>
        </Link>
      </div>

      {/* Header */}
      <div className="ui-card p-6 sm:p-10 mb-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
          <h1 className="heading-h1 text-2xl sm:text-3xl text-[#111827]">
            SkillSwap Privacy Policy
          </h1>
          <div className="text-left sm:text-right text-xs text-[#5B687D] bg-[#F6F7F9] px-3.5 py-2 rounded-lg border border-[#E2E8F0]">
            <p className="font-semibold text-[#111827]">Version 1.0 (Active)</p>
            <p className="mt-0.5">Effective: October 2026</p>
          </div>
        </div>

        <p className="text-sm sm:text-base text-[#475569] mt-6 leading-relaxed prose-measure">
          At SkillSwap, our mission is direct peer-to-peer knowledge sharing. We believe learning works best when members exchange expertise freely without surveillance or invasive data monetization. This policy explains what information we collect, how it is handled, and how we protect your privacy.
        </p>

        {/* Key Commitments */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-[#E2E8F0]">
          <div className="p-4 bg-[#F6F7F9] rounded-xl space-y-2">
            <div className="w-8 h-8 rounded-lg bg-[#EFF4FF] text-[#1D4ED8] flex items-center justify-center">
              <EyeOff size={16} />
            </div>
            <h2 className="text-sm font-semibold text-[#111827]">No Ad Tracking</h2>
            <p className="text-xs text-[#475569] leading-relaxed">
              We never sell, rent, or monetize your personal information or browsing behavior with advertising networks.
            </p>
          </div>

          <div className="p-4 bg-[#F6F7F9] rounded-xl space-y-2">
            <div className="w-8 h-8 rounded-lg bg-[#EEFBF9] text-[#0F766E] flex items-center justify-center">
              <Video size={16} />
            </div>
            <h2 className="text-sm font-semibold text-[#111827]">Direct Video Calls</h2>
            <p className="text-xs text-[#475569] leading-relaxed">
              Live 1-on-1 audio and video calls connect directly between you and your partner. We do not record or store calls.
            </p>
          </div>

          <div className="p-4 bg-[#F6F7F9] rounded-xl space-y-2">
            <div className="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#047857] flex items-center justify-center">
              <Lock size={16} />
            </div>
            <h2 className="text-sm font-semibold text-[#111827]">Encrypted & Protected</h2>
            <p className="text-xs text-[#475569] leading-relaxed">
              Passwords are strongly hashed and your policy acceptance timestamp is recorded securely upon registration.
            </p>
          </div>
        </div>
      </div>

      {/* Main Sections */}
      <div className="space-y-6 text-sm text-[#475569] leading-relaxed">
        <section className="ui-card p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#EFF4FF] text-[#1D4ED8]">
              <Database size={16} />
            </div>
            <h2 className="heading-h2 text-lg text-[#111827]">
              1. Information We Collect
            </h2>
          </div>
          <p className="prose-measure">
            We only collect information essential to facilitating skill exchanges, community discovery, and account security:
          </p>
          <ul className="space-y-2.5 prose-measure">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 size={16} className="text-[#047857] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#111827]">Profile & Account Data:</strong> Your name, email address, chosen role, location or timezone, bio, skills offered, and skills you want to learn.
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 size={16} className="text-[#047857] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#111827]">Exchange Communications:</strong> Messages sent between swap partners so you can coordinate schedules, share links, and preserve conversation history.
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 size={16} className="text-[#047857] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#111827]">Call Session Logs:</strong> When a 1-on-1 video call finishes, a call log entry (participants, start time, and duration) is posted to chat for mutual verification.
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 size={16} className="text-[#047857] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#111827]">Policy Acceptance Record:</strong> When you register an account, we record your confirmation, the timestamp of acceptance, and the policy version.
              </div>
            </li>
          </ul>
        </section>

        <section className="ui-card p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#EEFBF9] text-[#0F766E]">
              <Video size={16} />
            </div>
            <h2 className="heading-h2 text-lg text-[#111827]">
              2. Live Video & Audio Call Privacy
            </h2>
          </div>
          <p className="prose-measure">
            SkillSwap connects live calls directly between user browsers:
          </p>
          <div className="p-4 bg-[#EFF4FF] border border-[#BFDBFE] rounded-xl text-sm space-y-2 prose-measure">
            <p className="font-semibold text-[#1E40AF]">Direct peer-to-peer streams</p>
            <p className="text-[#475569]">
              Your live video, screen shares, and audio streams travel directly between your device and your swap partner&apos;s device. SkillSwap only helps establish the initial connection.
            </p>
            <p className="text-[#111827] font-medium">
              We do not intercept, record, view, listen to, or save your live video or audio streams on our servers.
            </p>
          </div>
        </section>

        <section className="ui-card p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#EEFBF9] text-[#0F766E]">
              <Bot size={16} />
            </div>
            <h2 className="heading-h2 text-lg text-[#111827]">
              3. AI Study Companion (SkillBot) Interactions
            </h2>
          </div>
          <p className="prose-measure">
            When you ask questions to our AI companion (SkillBot), your queries are processed solely to generate study recommendations, practice exercises, and concept clarifications. SkillBot conversations stay private to your session and are not used to train public language models.
          </p>
        </section>

        <section className="ui-card p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#ECFDF5] text-[#047857]">
              <Lock size={16} />
            </div>
            <h2 className="heading-h2 text-lg text-[#111827]">
              4. Data Security & Storage Practices
            </h2>
          </div>
          <ul className="space-y-2.5 prose-measure">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 size={16} className="text-[#047857] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#111827]">Password Security:</strong> Passwords are never saved in plain text and use modern industry-standard hashing.
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 size={16} className="text-[#047857] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#111827]">Secure Sign-In:</strong> Authenticated requests use signed session tokens.
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 size={16} className="text-[#047857] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#111827]">No Unauthorized Sharing:</strong> We do not share, sell, or rent your personal profile information to third-party vendors.
              </div>
            </li>
          </ul>
        </section>

        <section className="ui-card p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#EFF4FF] text-[#1D4ED8]">
              <UserCheck size={16} />
            </div>
            <h2 className="heading-h2 text-lg text-[#111827]">
              5. Your Rights & Data Ownership
            </h2>
          </div>
          <p className="prose-measure">
            You retain full control over your data on SkillSwap:
          </p>
          <ul className="space-y-2.5 prose-measure">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 size={16} className="text-[#047857] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#111827]">Access & Update:</strong> Edit your profile details, bio, skills offered, and skills needed anytime in Profile settings.
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 size={16} className="text-[#047857] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#111827]">Account Deletion:</strong> Permanently delete your account and all associated messages, swaps, and profile records directly from Profile settings.
              </div>
            </li>
          </ul>
        </section>

        <section className="ui-card p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#EEF1F6] text-[#475569]">
              <FileText size={16} />
            </div>
            <h2 className="heading-h2 text-lg text-[#111827]">
              6. Policy Modifications & Inquiries
            </h2>
          </div>
          <p className="prose-measure">
            If we make significant updates to this policy, we will update the version number and effective date at the top of this page. Continued use of SkillSwap following changes constitutes acceptance of the revised terms.
          </p>
          <p className="prose-measure">
            Questions about this Privacy Policy or your personal data can be sent to <span className="font-mono text-[#1D4ED8]">privacy@skillswap.local</span>.
          </p>
        </section>
      </div>

      {/* Footer CTA */}
      <div className="mt-10 pt-6 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
        <Link to="/login" className="btn btn-primary">
          Create an account
        </Link>
        <Link to="/marketplace" className="btn btn-secondary">
          Explore Marketplace
        </Link>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
