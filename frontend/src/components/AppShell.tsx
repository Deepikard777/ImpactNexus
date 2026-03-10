import React from "react";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#05080f] text-white">
      
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 border-r border-gray-800 p-4">
        <h1 className="text-xl font-bold text-cyan-400">TaxTwin AI</h1>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        
        {/* Navbar */}
        <header className="border-b border-gray-800 px-6 py-4">
          Dashboard
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>

      </div>
    </div>
  );
}