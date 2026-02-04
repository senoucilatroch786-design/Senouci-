import { motion } from "framer-motion";
import { MessageCircle, MapPin, Mic, Settings } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";

type Tab = "chat" | "facilities" | "voice" | "settings";

interface BottomNavigationProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  onMenuOpen: () => void;
}

export function BottomNavigation({ activeTab, onTabChange, onMenuOpen }: BottomNavigationProps) {
  const { t, isRTL } = useLanguage();

  const tabs = [
    { id: "chat" as Tab, icon: MessageCircle, label: t("chat") },
    { id: "voice" as Tab, icon: Mic, label: t("voice") },
    { id: "facilities" as Tab, icon: MapPin, label: t("facilities") },
    { id: "settings" as Tab, icon: Settings, label: t("settings") },
  ];

  const handleTabClick = (tab: Tab) => {
    if (tab === "settings") {
      onMenuOpen();
    } else {
      onTabChange(tab);
    }
  };

  return (
    <motion.nav
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-lg border-t border-border safe-bottom z-40"
      dir={isRTL ? "rtl" : "ltr"}
    >
      <div className="flex items-center justify-around px-4 py-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTabClick(tab.id)}
            className={`flex flex-col items-center gap-1 py-2 px-4 rounded-xl transition-all touch-feedback ${
              activeTab === tab.id
                ? "text-primary"
                : "text-muted-foreground"
            }`}
          >
            <div className={`relative ${activeTab === tab.id ? "scale-110" : ""} transition-transform`}>
              <tab.icon className="w-6 h-6" />
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeIndicator"
                  className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary"
                />
              )}
            </div>
            <span className="text-xs font-medium">{tab.label}</span>
          </button>
        ))}
      </div>
    </motion.nav>
  );
}
