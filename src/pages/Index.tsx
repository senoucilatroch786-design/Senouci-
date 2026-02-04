import { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { WelcomeScreen } from "@/components/WelcomeScreen";
import { ChatInterface } from "@/components/ChatInterface";
import { FacilityMap } from "@/components/FacilityMap";
import { VoiceChat } from "@/components/VoiceChat";
import { BottomNavigation } from "@/components/BottomNavigation";
import { SettingsSheet } from "@/components/SettingsSheet";

type Screen = "welcome" | "main";
type Tab = "chat" | "facilities" | "voice" | "settings";

const Index = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>("welcome");
  const [activeTab, setActiveTab] = useState<Tab>("chat");
  const [isVoiceChatOpen, setIsVoiceChatOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [hasSeenWelcome, setHasSeenWelcome] = useState(false);

  // Initial navigation state (supports debug query params)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const forcedScreen = params.get("screen");
    const forcedTab = params.get("tab") as Tab | null;

    const seen = localStorage.getItem("medicare-welcome-seen");

    if (forcedScreen === "main" || seen) {
      setCurrentScreen("main");
      setHasSeenWelcome(true);
    }

    if (forcedTab === "chat" || forcedTab === "facilities") {
      setActiveTab(forcedTab);
    }
  }, []);

  const handleGetStarted = () => {
    localStorage.setItem("medicare-welcome-seen", "true");
    setHasSeenWelcome(true);
    setCurrentScreen("main");
  };

  const handleTabChange = (tab: Tab) => {
    if (tab === "voice") {
      setIsVoiceChatOpen(true);
    } else if (tab === "settings") {
      setIsSettingsOpen(true);
    } else {
      setActiveTab(tab);
    }
  };

  const handleBackToChat = () => {
    setActiveTab("chat");
  };

  const handleFindFacilities = () => {
    setActiveTab("facilities");
  };

  if (currentScreen === "welcome") {
    return <WelcomeScreen onGetStarted={handleGetStarted} />;
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <AnimatePresence mode="wait">
        {activeTab === "chat" && (
          <ChatInterface
            key="chat"
            onBack={() => {
              localStorage.removeItem("medicare-welcome-seen");
              setCurrentScreen("welcome");
            }}
            onFindFacilities={handleFindFacilities}
          />
        )}
        {activeTab === "facilities" && (
          <FacilityMap key="facilities" onBack={handleBackToChat} />
        )}
      </AnimatePresence>

      <VoiceChat
        isOpen={isVoiceChatOpen}
        onClose={() => setIsVoiceChatOpen(false)}
      />

      <SettingsSheet
        isOpen={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
      />

      <BottomNavigation
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onMenuOpen={() => setIsSettingsOpen(true)}
      />
    </div>
  );
};

export default Index;
