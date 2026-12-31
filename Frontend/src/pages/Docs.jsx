import React, { useState } from 'react';
import {
  ShieldCheck,
  FileText,
  Layout,
  CheckCircle2
} from 'lucide-react';

const SECTIONS = [
  { id: 'introduction', title: 'Our Mission', icon: FileText },
  { id: 'product-requirements', title: 'Matching & Practice', icon: Layout },
  { id: 'safety-trust', title: 'Safety & Trust', icon: ShieldCheck }
];

const Docs = () => {
  const [activeSection, setActiveSection] = useState('introduction');

  const scrollTo = (id) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Header */}
      <header className="mb-8 sm:mb-12 pb-6 border-b border-[#E2E8F0]">
        <h1 className="heading-h1 text-[#111827]">
          How SkillSwap works & guidelines
        </h1>
        <p className="text-sm sm:text-base text-[#475569] mt-2 leading-relaxed prose-measure">
          Learn how bilateral matching, 1-on-1 video sessions, and community trust guidelines work across the platform.
        </p>
      </header>

      {/* Mobile Quick-Jump Pills */}
      <div className="md:hidden flex gap-2 overflow-x-auto pb-4 mb-6 border-b border-[#E2E8F0] touch-pan-x">
        {SECTIONS.map((link) => {
          const Icon = link.icon;
          const active = activeSection === link.id;
          return (
            <button
              key={link.id}
              type="button"
              onClick={() => scrollTo(link.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                  : 'bg-white text-[#475569] border-[#E2E8F0]'
              }`}
            >
              <Icon size={14} />
              <span>{link.title}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Desktop Sidebar */}
        <aside className="md:col-span-3 hidden md:block">
          <nav aria-label="Guide sections" className="sticky top-24 space-y-1 ui-card p-2">
            {SECTIONS.map((link) => {
              const Icon = link.icon;
              const active = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollTo(link.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left cursor-pointer ${
                    active
                      ? 'bg-[#EFF4FF] text-[#1E40AF] font-semibold'
                      : 'text-[#475569] hover:text-[#111827] hover:bg-[#F6F7F9]'
                  }`}
                >
                  <Icon size={15} className={active ? 'text-[#1D4ED8]' : 'text-[#5B687D]'} />
                  <span>{link.title}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Content */}
        <div className="md:col-span-9 space-y-8">
          <section id="introduction" className="ui-card p-6 sm:p-8 scroll-mt-24">
            <h2 className="heading-h2 text-xl text-[#111827] mb-4">The Peer Exchange Philosophy</h2>
            <div className="text-sm sm:text-base text-[#475569] space-y-4 leading-relaxed prose-measure">
              <p>
                SkillSwap replaces passive tutorial watching with active peer-to-peer learning. Instead of treating skills as a paywalled commodity, members teach and learn directly from each other.
              </p>
              <p>
                Peer accountability drives real retention: when two people give direct feedback on real projects, language practice, or creative craft, learning happens much faster than solo studying.
              </p>
            </div>
          </section>

          <section id="product-requirements" className="ui-card p-6 sm:p-8 scroll-mt-24">
            <h2 className="heading-h2 text-xl text-[#111827] mb-5">Swap Matching & Practice</h2>
            <div className="divide-y divide-[#E2E8F0]">
              {[
                {
                  title: 'Direct Peer Matching',
                  desc: 'Our matching system pairs Member A (teaches X, wants Y) with Member B (teaches Y, wants X) based on shared learning interests and verified ratings.'
                },
                {
                  title: 'Built-In 1-on-1 Video Calls',
                  desc: 'Practice live directly in your browser with screen sharing, a split session timer, and a shared scratchpad without downloading third-party software.'
                },
                {
                  title: 'Verified Reviews & Credits',
                  desc: 'Completed swaps award verified reviews and reputation credits to both members, building trust across the community.'
                }
              ].map((item, i) => (
                <div key={i} className="flex gap-3.5 items-start py-4 first:pt-0 last:pb-0">
                  <div className="w-8 h-8 rounded-lg bg-[#EFF4FF] text-[#1D4ED8] flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 size={16} />
                  </div>
                  <div className="prose-measure">
                    <h3 className="font-semibold text-sm sm:text-base text-[#111827] mb-1">{item.title}</h3>
                    <p className="text-sm text-[#475569] leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section id="safety-trust" className="ui-card p-6 sm:p-8 scroll-mt-24">
            <h2 className="heading-h2 text-xl text-[#111827] mb-4">Trust & Community Safety</h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed prose-measure mb-5">
              SkillSwap enforces a zero-tolerance policy against financial solicitation and corporate recruitment spam.
            </p>
            <ul className="space-y-3 text-sm text-[#475569] prose-measure">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#047857] shrink-0 mt-0.5" />
                <span><strong className="text-[#111827]">Verified standing:</strong> Badges are earned after completing a swap or receiving peer reviews.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#047857] shrink-0 mt-0.5" />
                <span><strong className="text-[#111827]">Gated ratings:</strong> Reviews are restricted strictly to partners with an accepted or completed swap.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 size={16} className="text-[#047857] shrink-0 mt-0.5" />
                <span><strong className="text-[#111827]">Private sessions:</strong> Authenticated WebSocket signaling, end-to-end encrypted messaging, and instant call disconnection.</span>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Docs;
