import { useState } from "react";
import AppShell from "./components/AppShell";

import ChatAssistant from "./components/ChatAssistant";
import ProfileForm from "./components/ProfileForm";
import DocumentUpload from "./components/DocumentUpload";
import TaxDashboard from "./components/TaxDashboard";

const tabs = [
  { id: "chat", label: "🤖 AI Assistant" },
  { id: "profile", label: "👤 My Profile" },
  { id: "documents", label: "📄 Documents" },
  { id: "dashboard", label: "📊 Dashboard" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("chat");

  const renderContent = () => {
    switch (activeTab) {
      case "chat":
        return <ChatAssistant />;
      case "profile":
        return <ProfileForm />;
      case "documents":
        return <DocumentUpload />;
      case "dashboard":
        return <TaxDashboard />;
      default:
        return null;
    }
  };

  return (
    <AppShell>
      <div className="flex gap-2 mb-6">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 rounded-lg text-sm ${
              activeTab === t.id
                ? "bg-cyan-600 text-white"
                : "bg-gray-800 text-gray-400"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {renderContent()}
    </AppShell>
  );
}