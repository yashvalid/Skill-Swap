import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  LayoutDashboard,
  MessageSquare,
  User,
  Menu,
  X,
  LogOut,
  ChevronRight,
  Layers,
  ArrowLeftRight,
  BookOpen
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const navLinks = user
    ? [
        { name: 'Marketplace', path: '/marketplace', icon: <Search size={15} /> },
        { name: 'Showcases', path: '/feed', icon: <Layers size={15} /> },
        { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={15} /> },
        { name: 'Messages', path: '/messages', icon: <MessageSquare size={15} /> },
        { name: 'How it Works', path: '/docs', icon: <BookOpen size={15} /> },
      ]
    : [
        { name: 'Marketplace', path: '/marketplace', icon: <Search size={15} /> },
        { name: 'Showcases', path: '/feed', icon: <Layers size={15} /> },
        { name: 'How it Works', path: '/docs', icon: <BookOpen size={15} /> },
      ];

  const isActive = (path) => {
    if (path === '/profile') {
      return location.pathname.startsWith('/profile');
    }
    return location.pathname === path;
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-[100] w-full bg-white/95 backdrop-blur-md border-b border-[#E2E8F0]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0 rounded-lg">
          <div className="w-8 h-8 rounded-lg bg-[#1D4ED8] text-white flex items-center justify-center transition-colors group-hover:bg-[#1E40AF]">
            <ArrowLeftRight size={16} strokeWidth={2.4} />
          </div>
          <span className="font-display font-bold text-lg tracking-[-0.02em] text-[#111827]">
            Skill<span className="text-[#1D4ED8]">Swap</span>
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const active = isActive(link.path);
            return (
              <Link
                key={link.name}
                to={link.path}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm whitespace-nowrap transition-colors ${
                  active
                    ? 'font-semibold text-[#111827] bg-[#EEF1F6]'
                    : 'font-medium text-[#475569] hover:text-[#111827] hover:bg-[#F6F7F9]'
                }`}
              >
                <span className={active ? 'text-[#1D4ED8]' : 'text-[#5B687D]'}>{link.icon}</span>
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Auth Actions */}
        <div className="flex items-center gap-2">
          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/profile"
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border transition-colors ${
                  isActive('/profile')
                    ? 'bg-[#EFF4FF] border-[#BFDBFE] text-[#111827]'
                    : 'bg-white border-[#E2E8F0] hover:border-[#CBD5E1] text-[#111827]'
                }`}
                title="View profile"
              >
                <div className="w-7 h-7 rounded-full bg-[#1D4ED8] text-white font-semibold text-xs flex items-center justify-center shrink-0">
                  {user.fullname?.firstname?.[0] || 'U'}
                </div>
                <div className="hidden sm:flex flex-col text-left leading-tight">
                  <span className="text-xs font-semibold text-[#111827] truncate max-w-[110px]">
                    {user.fullname?.firstname}
                  </span>
                  <span className="text-[11px] text-[#5B687D] truncate max-w-[110px]">
                    {user.role || 'Member'}
                  </span>
                </div>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="hidden md:inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#475569] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                title="Log out"
                aria-label="Log out"
              >
                <LogOut size={17} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn btn-ghost text-sm px-3.5 hidden sm:inline-flex">
                Log in
              </Link>
              <Link to="/login" className="btn btn-primary text-sm px-4">
                Get started
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden rounded-lg text-[#111827] hover:bg-[#EEF1F6] transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E2E8F0] bg-white p-4 space-y-3 shadow-lg">
          {user && (
            <div className="p-3 bg-[#F6F7F9] rounded-xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-[#1D4ED8] text-white font-semibold text-sm flex items-center justify-center shrink-0">
                  {user.fullname?.firstname?.[0] || 'U'}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#111827] truncate">
                    {user.fullname?.firstname} {user.fullname?.lastname}
                  </p>
                  <p className="text-xs text-[#5B687D] truncate">
                    {user.role || 'Member'}
                  </p>
                </div>
              </div>
              <span className="shrink-0 tag-teach tabular-nums font-semibold">
                {user.credits ?? 3} credits
              </span>
            </div>
          )}

          <div className="space-y-1">
            {navLinks.map((link) => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm min-h-[44px] transition-colors ${
                    active
                      ? 'bg-[#EFF4FF] text-[#1E40AF] font-semibold'
                      : 'text-[#475569] hover:text-[#111827] hover:bg-[#F6F7F9]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={active ? 'text-[#1D4ED8]' : 'text-[#5B687D]'}>{link.icon}</span>
                    <span>{link.name}</span>
                  </div>
                  <ChevronRight size={15} className="text-[#5B687D]" />
                </Link>
              );
            })}

            {user && (
              <Link
                to="/profile"
                aria-current={isActive('/profile') ? 'page' : undefined}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm min-h-[44px] transition-colors ${
                  isActive('/profile')
                    ? 'bg-[#EFF4FF] text-[#1E40AF] font-semibold'
                    : 'text-[#475569] hover:text-[#111827] hover:bg-[#F6F7F9]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <User size={15} className={isActive('/profile') ? 'text-[#1D4ED8]' : 'text-[#5B687D]'} />
                  <span>My Profile</span>
                </div>
                <ChevronRight size={15} className="text-[#5B687D]" />
              </Link>
            )}
          </div>

          {user ? (
            <div className="pt-2 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full btn btn-danger-outline min-h-[44px]"
              >
                <LogOut size={15} />
                <span>Log out</span>
              </button>
            </div>
          ) : (
            <div className="pt-3 border-t border-[#E2E8F0] flex flex-col gap-2">
              <Link to="/login" className="btn btn-secondary w-full min-h-[44px]">
                Log in
              </Link>
              <Link to="/login" className="btn btn-primary w-full min-h-[44px]">
                Create free account
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
