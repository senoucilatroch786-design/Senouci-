import { motion } from "framer-motion";
import { Settings, Globe, Moon, Sun, AlertTriangle, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { useLanguage } from "@/i18n/LanguageContext";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/hooks/useAuth";
import { EmergencyButton } from "./EmergencyButton";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

interface SettingsSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsSheet({ isOpen, onOpenChange }: SettingsSheetProps) {
  const { t, language, setLanguage, isRTL } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { signOut, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    toast.success(t("loggedOut"));
    navigate("/auth");
    onOpenChange(false);
  };

  const settingsOptions = [
    {
      id: "language",
      icon: Globe,
      label: t("language"),
      value: language === "ar" ? t("arabic") : t("english"),
      action: () => setLanguage(language === "ar" ? "en" : "ar"),
      type: "toggle" as const,
    },
    {
      id: "theme",
      icon: theme === "dark" ? Moon : Sun,
      label: t("darkMode"),
      value: theme === "dark",
      action: toggleTheme,
      type: "switch" as const,
    },
  ];

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent 
        side="bottom" 
        className="rounded-t-3xl max-h-[85vh] overflow-y-auto"
        dir={isRTL ? "rtl" : "ltr"}
      >
        <SheetHeader className="pb-4">
          <SheetTitle className="flex items-center gap-2 text-lg font-display">
            <Settings className="w-5 h-5 text-primary" />
            {t("settings")}
          </SheetTitle>
        </SheetHeader>

        <div className="space-y-2">
          {settingsOptions.map((option, index) => (
            <motion.div
              key={option.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <button
                onClick={option.action}
                className="w-full flex items-center justify-between p-4 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors touch-feedback"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                    <option.icon className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <span className="font-medium text-foreground">{option.label}</span>
                </div>
                {option.type === "switch" ? (
                  <Switch checked={option.value as boolean} onCheckedChange={option.action} />
                ) : (
                  <span className="text-sm text-muted-foreground">{option.value}</span>
                )}
              </button>
            </motion.div>
          ))}

          {/* Logout Section */}
          {user && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-between p-4 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors touch-feedback"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                    <LogOut className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div className="text-start">
                    <span className="font-medium text-foreground">{t("logout")}</span>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </div>
              </button>
            </motion.div>
          )}

          {/* Emergency Section */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="pt-4"
          >
            <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-destructive flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-destructive-foreground" />
                </div>
                <div>
                  <p className="font-medium text-foreground">{t("emergency")}</p>
                  <p className="text-xs text-muted-foreground">{t("emergencyNotice")}</p>
                </div>
              </div>
              <EmergencyButton />
            </div>
          </motion.div>

        </div>
      </SheetContent>
    </Sheet>
  );
}
