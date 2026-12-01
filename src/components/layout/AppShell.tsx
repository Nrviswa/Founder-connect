import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarDays,
  Compass,
  LayoutDashboard,
  LogOut,
  QrCode,
  ScanLine,
  Settings,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { cn, getInitials } from '@/lib/utils';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { currentProfile, isDemoMode, notifications, signOut } = useApp();
  const navigate = useNavigate();
  const unreadCount = notifications.filter((n) => !n.read).length;

  const desktopNav = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/my-qr', label: 'My QR', icon: QrCode },
    { to: '/scan', label: 'Scan QR', icon: ScanLine },
    { to: '/network', label: 'My Network', icon: Users },
    { to: '/discover', label: 'Discover People', icon: Compass },
    { to: '/events', label: 'Events', icon: CalendarDays },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { to: '/profile', label: 'My Profile', icon: User },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200/80 z-30">
        <div className="h-16 px-6 flex items-center gap-2.5 border-b border-slate-100">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm shadow-indigo-600/30">
            <QrCode className="w-4 h-4" />
          </div>
          <div>
            <span className="font-display font-bold text-slate-900 text-base tracking-tight">
              Founder Connect
            </span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {desktopNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                )
              }
            >
              <span className="flex items-center gap-3">
                <item.icon className="w-4 h-4 shrink-0" />
                {item.label}
              </span>
              {item.badge ? (
                <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-indigo-600 text-white">
                  {item.badge}
                </span>
              ) : null}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          {currentProfile && (
            <div className="flex items-center gap-3 mb-3 px-1">
              <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 font-semibold text-xs flex items-center justify-center shrink-0">
                {getInitials(currentProfile.full_name)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {currentProfile.full_name}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {currentProfile.company_name || 'Founder'}
                </p>
              </div>
            </div>
          )}
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen pb-20 lg:pb-0">
        {/* Top Banner for Demo Mode */}
        {isDemoMode && (
          <div className="bg-indigo-600 text-white px-4 py-2 text-xs sm:text-sm flex items-center justify-center gap-2 text-center">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>
              <strong>Interactive Demo Mode</strong> — Exploring with sample founders &amp;{' '}
              <em>Chennai Startup Summit 2026</em>. Data is stored locally in this session.
            </span>
          </div>
        )}

        {/* Mobile Top Header */}
        <header className="lg:hidden h-14 bg-white border-b border-slate-200/80 px-4 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
              <QrCode className="w-4 h-4" />
            </div>
            <span className="font-display font-bold text-slate-900 text-sm">
              Founder Connect
            </span>
          </div>
          <div className="flex items-center gap-2">
            <NavLink
              to="/notifications"
              className="relative p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-600" />
              )}
            </NavLink>
            <NavLink
              to="/my-qr"
              className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
              aria-label="My QR"
            >
              <QrCode className="w-5 h-5" />
            </NavLink>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200/90 z-30 px-2 pb-safe">
        <div className="grid grid-cols-5 items-center h-16">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center gap-1 text-[11px] font-medium',
                isActive ? 'text-indigo-600' : 'text-slate-500'
              )
            }
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/network"
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center gap-1 text-[11px] font-medium',
                isActive ? 'text-indigo-600' : 'text-slate-500'
              )
            }
          >
            <Users className="w-5 h-5" />
            <span>Network</span>
          </NavLink>

          {/* Prominent Scan Button */}
          <div className="flex justify-center -mt-5">
            <NavLink
              to="/scan"
              className="w-14 h-14 rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/35 flex flex-col items-center justify-center gap-0.5 hover:bg-indigo-700 active:scale-95 transition-transform"
              aria-label="Scan QR"
            >
              <ScanLine className="w-6 h-6" />
              <span className="text-[10px] font-semibold">Scan</span>
            </NavLink>
          </div>

          <NavLink
            to="/events"
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center gap-1 text-[11px] font-medium',
                isActive ? 'text-indigo-600' : 'text-slate-500'
              )
            }
          >
            <CalendarDays className="w-5 h-5" />
            <span>Events</span>
          </NavLink>

          <NavLink
            to="/profile"
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center gap-1 text-[11px] font-medium',
                isActive ? 'text-indigo-600' : 'text-slate-500'
              )
            }
          >
            <User className="w-5 h-5" />
            <span>Profile</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
}
