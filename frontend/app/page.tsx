'use client';

import { useState } from "react";
import AppShell from "@/components/AppShell";
import ChatAssistant from "@/components/ChatAssistant";
import ProfileForm from "@/components/ProfileForm";
import DocumentUpload from "@/components/DocumentUpload";
import TaxDashboard from "@/components/TaxDashboard";
import ErrorBoundary from "@/components/ErrorBoundary";

export default function Home() {
  const [activeTab, setActiveTab] = useState("dashboard");

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <ErrorBoundary fallbackTitle="Tax Dashboard Error">
            <TaxDashboard />
          </ErrorBoundary>
        );
      case "chat":
        return (
          <ErrorBoundary fallbackTitle="AI Assistant Error">
            <ChatAssistant />
          </ErrorBoundary>
        );
      case "profile":
        return (
          <ErrorBoundary fallbackTitle="Profile Form Error">
            <ProfileForm />
          </ErrorBoundary>
        );
      case "documents":
        return (
          <ErrorBoundary fallbackTitle="Document OCR Scanner Error">
            <DocumentUpload />
          </ErrorBoundary>
        );
      default:
        return <TaxDashboard />;
    }
  };

  return (
    <AppShell activeTab={activeTab} onTabChange={setActiveTab}>
      {renderContent()}
    </AppShell>
  );
}
