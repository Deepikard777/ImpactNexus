import { useState } from "react";
import AppShell from "./components/AppShell";

import ChatAssistant from "./components/ChatAssistant";
import ProfileForm from "./components/ProfileForm";
import DocumentUpload from "./components/DocumentUpload";
import TaxDashboard from "./components/TaxDashboard";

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
    <AppShell activeTab={activeTab} onTabChange={setActiveTab}>
      {renderContent()}
    </AppShell>
  );
}