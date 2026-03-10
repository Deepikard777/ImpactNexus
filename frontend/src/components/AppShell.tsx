import React from "react";
import {
  LayoutDashboard,
  MessageSquare,
  User,
  FileText,
  Settings,
  HelpCircle,
  Sparkles,
} from "lucide-react";

interface AppShellProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "chat", label: "AI Assistant", icon: MessageSquare },
  { id: "profile", label: "My Profile", icon: User },
  { id: "documents", label: "Tax Documents", icon: FileText },
];

const BOTTOM_NAV = [
  { label: "Settings", icon: Settings },
  { label: "Support Center", icon: HelpCircle },
];

export default function AppShell({ children, activeTab, onTabChange }: AppShellProps) {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#f1f5f9] font-sans">

      {/* ── Sidebar ───────────────────────────────── */}
      <aside className="w-[260px] flex-shrink-0 bg-sidebar flex flex-col justify-between">

        {/* Logo */}
        <div>
          <div className="flex items-center gap-3 px-6 py-6">
            <div className="w-9 h-9 rounded-lg bg-primary-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-[15px] font-bold text-white leading-tight tracking-tight">TaxTwin AI</h1>
              <p className="text-[11px] text-slate-400">Your Financial Expert</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="mt-2 px-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-[13px] font-medium transition-all border-0 ${isActive
                      ? "bg-primary-600 text-white shadow-md shadow-primary-600/30"
                      : "text-slate-400 hover:bg-sidebar-hover hover:text-slate-200"
                    }`}
                >
                  <Icon className="w-[18px] h-[18px]" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section */}
        <div className="px-3 pb-5">
          {/* Pro plan card */}
          <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-xl p-4 mb-4">
            <p className="text-[10px] font-bold tracking-wider text-primary-200 uppercase mb-1">Pro Plan</p>
            <p className="text-[12px] text-slate-200 leading-snug mb-3">Unlimited AI advice & document OCR</p>
            <button className="w-full bg-white text-primary-700 text-[12px] font-semibold py-2 rounded-lg hover:bg-primary-50 transition-colors border-0">
              Upgrade Now
            </button>
          </div>

          {/* Bottom nav */}
          {BOTTOM_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-slate-500 hover:text-slate-300 text-[13px] transition-colors border-0 bg-transparent"
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </aside>

      {/* ── Main Content ──────────────────────────── */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">

        {/* Top Navbar */}
        <header className="bg-white border-b border-surface-border px-8 py-4 flex items-center justify-between flex-shrink-0">
          <h2 className="text-lg font-semibold text-slate-800 capitalize">
            {activeTab === "chat" ? "AI Assistant" : activeTab}
          </h2>

          <div className="flex items-center gap-4">
            {/* Search */}
            <div className="hidden md:flex items-center bg-slate-100 rounded-lg px-3 py-2 w-56">
              <svg className="w-4 h-4 text-slate-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search data, documents..."
                className="bg-transparent text-[13px] text-slate-600 placeholder-slate-400 outline-none w-full border-0"
              />
            </div>

            {/* Notification bell */}
            <button className="relative p-2 rounded-lg hover:bg-slate-100 transition-colors border-0 bg-transparent">
              <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 00-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>

            {/* User avatar */}
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
              <span className="text-white text-xs font-bold">JD</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}