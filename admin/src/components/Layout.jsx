import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCircle2,
  Cpu,
  FolderKanban,
  FileText,
  Briefcase,
  MessageSquareQuote,
  Sparkles,
  Image as ImageIcon,
  Inbox,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Command,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PORTFOLIO_URL } from '../lib/api';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/about', label: 'About Profile', icon: UserCircle2 },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/skills', label: 'Skills', icon: Cpu },
  { to: '/blogs', label: 'Blog Posts', icon: FileText },
  { to: '/experience', label: 'Experience', icon: Briefcase },
  { to: '/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { to: '/services', label: 'Services', icon: Sparkles },
  { to: '/media', label: 'Media Library', icon: ImageIcon },
  { to: '/messages', label: 'Messages', icon: Inbox },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen flex bg-[#F6F6F4]">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-stone-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-stone-200/80 flex flex-col transition-transform duration-200 lg:translate-x-0 lg:static ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-5 border-b border-stone-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-stone-900 text-white flex items-center justify-center">
              <Command className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight text-stone-900 leading-none">
                Portfolio CMS
              </p>
              <p className="text-[11px] text-stone-500 mt-0.5">Custom Studio</p>
            </div>
          </div>
          <button
            className="lg:hidden p-1 text-stone-500"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-stone-900 text-white shadow-sm'
                      : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-stone-100 space-y-2">
          <a
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100 transition"
          >
            <span>View Live Portfolio</span>
            <ExternalLink className="w-3.5 h-3.5 text-stone-500" />
          </a>

          <div className="flex items-center justify-between rounded-lg px-2 py-1.5">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-stone-900 truncate">{user?.name || 'Admin'}</p>
              <p className="text-[11px] text-stone-500 truncate">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg text-stone-500 hover:bg-red-50 hover:text-red-600 transition"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/80 backdrop-blur border-b border-stone-200/80 sticky top-0 z-20 flex items-center justify-between px-4 sm:px-6 lg:px-8">
          <button
            className="lg:hidden p-2 rounded-lg text-stone-600 hover:bg-stone-100"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="hidden lg:flex items-center gap-2 text-xs font-medium text-stone-500">
            <span className="inline-block w-2 h-2 rounded-full bg-teal-500" />
            <span>Connected to Custom Express API</span>
          </div>
          <div className="flex items-center gap-3 ml-auto">
            <span className="hidden sm:inline-block rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-600">
              Role: {user?.role || 'admin'}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
