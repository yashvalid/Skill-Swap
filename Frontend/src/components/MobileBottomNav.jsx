import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Search,
  Layers,
  LayoutDashboard,
  MessageSquare,
  User,
  LogIn,
  BookOpen
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const MobileBottomNav = () => {
  const location = useLocation();
  const { user } = useAuth();

  const isActive = (path) => {
    if (path === '/profile') {
      return location.pathname.startsWith('/profile');
    }
    return location.pathname === path;
  };

  const navItems = user
    ? [
        { label: 'Explore', path: '/marketplace', icon: Search },
        { label: 'Showcases', path: '/feed', icon: Layers },
        { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { label: 'Messages', path: '/messages', icon: MessageSquare },
        { label: 'Profile', path: '/profile', icon: User, isAvatar: true },
      ]
    : [
        { label: 'Explore', path: '/marketplace', icon: Search },
        { label: 'Showcases', path: '/feed', icon: Layers },
        { label: 'Guide', path: '/docs', icon: BookOpen },
        { label: 'Sign in', path: '/login', icon: LogIn },
      ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-[90] bg-white/95 backdrop-blur-md border-t border-[#E2E8F0] px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] shadow-[0_-2px_12px_rgba(15,23,42,0.06)]"
    >
      <div className="max-w-md mx-auto flex items-center justify-around">
        {navItems.map((item) => {
          const active = isActive(item.path);
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              to={item.path}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-lg transition-colors min-w-[56px] min-h-[48px] ${
                active
                  ? 'text-[#1D4ED8] bg-[#EFF4FF]'
                  : 'text-[#5B687D] hover:text-[#111827] hover:bg-[#F6F7F9]'
              }`}
            >
              <div className="flex items-center justify-center">
                {item.isAvatar ? (
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center font-semibold text-[11px] ${
                      active ? 'bg-[#1D4ED8] text-white' : 'bg-[#EEF1F6] text-[#111827]'
                    }`}
                  >
                    {user?.fullname?.firstname?.[0] || 'U'}
                  </div>
                ) : (
                  <Icon size={19} strokeWidth={active ? 2.4 : 2} />
                )}
              </div>
              <span className={`text-[11px] mt-1 leading-none ${active ? 'font-semibold' : 'font-medium'}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileBottomNav;
