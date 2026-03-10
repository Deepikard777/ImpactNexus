'use client';

import React, { useState } from "react";
import {
  LayoutDashboard,
  MessageSquare,
  User,
  FileText,
  Settings,
  HelpCircle,
  Sparkles,
  Menu,
  X,
  ShieldCheck,
  Bell,
  Search,
} from "lucide-react";

interface AppShellProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const NAV_ITEMS = [
  { id: "dashboard", label: "Tax Dashboard", icon: LayoutDashboard, badge: "Live" },
  { id: "chat", label: "Gemini AI Advisor", icon: MessageSquare, badge: "Gemini" },
  { id: "profile", label: "Financial Profile", icon: User },
  { id: "documents", label: "Tax Documents", icon: FileText, badge: "OCR" },
];

const BOTTOM_NAV = [
  { label: "Settings", icon: Settings },
  { label: "Support & Docs", icon: HelpCircle },
];

export default function AppShell({ children, activeTab, onTabChange }: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#050505] text-white font-sans">
      {/* ── Sidebar (Desktop) ───────────────────────────────── */}
      <aside className="hidden lg:flex w-[270px] flex-shrink-0 bg-[#09090b] border-r border-[#27272a] flex-col justify-between z-20">
        <div>
          {/* Brand Header */}
          <div className="flex items-center gap-3.5 px-6 py-6 border-b border-[#27272a]">
            <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-black">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-white tracking-tight">ImpactNexus</h1>
                <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-200 border border-zinc-700">
                  v2.0
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-medium">Enterprise Tax Intelligence</p>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="mt-6 px-4 space-y-1.5">
            <p className="px-3 text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-3">
              Navigation
            </p>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all duration-150 border ${
                    isActive
                      ? "bg-white text-black border-white shadow-sm"
                      : "text-zinc-400 border-transparent hover:bg-[#121215] hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? "text-black" : "text-zinc-400"}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                        isActive
                          ? "bg-black text-white"
                          : "bg-zinc-800 text-zinc-400 border border-zinc-700"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Card */}
        <div className="px-4 pb-6 space-y-4">
          <div className="rounded-xl bg-[#121215] border border-[#27272a] p-4">
            <div className="flex items-center gap-2 mb-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-bold text-white">FY 2024-25 Compliance</span>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed mb-3">
              Engineered with Google Gemini AI tax advice & native calculations.
            </p>
            <div className="flex items-center justify-between text-[10px] text-emerald-400 font-extrabold uppercase bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
              <span>Status</span>
              <span>100% Active</span>
            </div>
          </div>

          <div className="pt-2 border-t border-[#27272a]">
            {BOTTOM_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-zinc-400 hover:text-white text-xs font-semibold transition-colors"
                >
                  <Icon className="w-4 h-4 text-zinc-500" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* ── Mobile Sidebar Drawer ───────────────────────────────── */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative flex-1 max-w-xs w-full bg-[#09090b] border-r border-[#27272a] p-6 flex flex-col justify-between z-10">
            <div>
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white text-black flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">ImpactNexus</h2>
                    <p className="text-xs text-zinc-400">Enterprise AI</p>
                  </div>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-2">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onTabChange(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                        isActive
                          ? "bg-white text-black"
                          : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>
      )}

      {/* ── Main View Container ──────────────────────────── */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden bg-[#050505]">
        {/* Header Bar */}
        <header className="h-16 bg-[#09090b] border-b border-[#27272a] px-6 md:px-8 flex items-center justify-between flex-shrink-0 z-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-zinc-900 text-zinc-300 hover:text-white border border-[#27272a]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-base font-extrabold text-white tracking-tight capitalize">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label || activeTab}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Search Input */}
            <div className="hidden md:flex items-center bg-[#000000] border border-[#27272a] rounded-xl px-3.5 py-1.5 w-64 focus-within:border-white transition-all">
              <Search className="w-4 h-4 text-zinc-500 mr-2.5" />
              <input
                type="text"
                placeholder="Search tax sections, 80C..."
                className="bg-transparent text-xs text-white placeholder-zinc-500 outline-none w-full"
              />
            </div>

            {/* Notification */}
            <button className="relative p-2 rounded-xl bg-[#000000] border border-[#27272a] hover:border-zinc-500 text-zinc-400 hover:text-white transition-all">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-emerald-400 rounded-full" />
            </button>

            {/* User Profile Pill */}
            <div className="flex items-center gap-3 pl-3 border-l border-[#27272a]">
              <div className="w-8 h-8 rounded-xl bg-white text-black font-extrabold text-xs flex items-center justify-center shadow-sm">
                IN
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-white leading-tight">Taxpayer Account</p>
                <p className="text-[10px] text-zinc-400">Salaried • Metro</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Main Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}