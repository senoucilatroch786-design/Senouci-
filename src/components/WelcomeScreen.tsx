import { motion } from "framer-motion";
import { Activity, MapPin, MessageCircle, Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/LanguageContext";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeToggle } from "./ThemeToggle";
import logoImage from "@/assets/logo.png";

interface WelcomeScreenProps {
  onGetStarted: () => void;
}

export function WelcomeScreen({ onGetStarted }: WelcomeScreenProps) {
  const { t, isRTL } = useLanguage();

  const features = [
    {
      icon: Activity,
      title: t("aiDiagnosis"),
      description: t("aiDiagnosisDesc"),
    },
    {
      icon: MessageCircle,
      title: t("voiceChat"),
      description: t("voiceChatDesc"),
    },
    {
      icon: MapPin,
      title: t("findCare"),
      description: t("findCareDesc"),
    },
  ];

  return (
    <div className="min-h-screen gradient-calm safe-top safe-bottom flex flex-col" dir={isRTL ? "rtl" : "ltr"}>
      {/* Top Controls */}
      <div className="absolute top-4 end-4 z-10 flex items-center gap-2">
        <ThemeToggle />
        <LanguageSwitcher />
      </div>

      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex-1 flex flex-col items-center justify-center px-6 pt-8 pb-4"
      >
        {/* Logo */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="relative mb-8"
        >
          <div className="w-24 h-24 rounded-3xl shadow-glow flex items-center justify-center overflow-hidden">
            <img src={logoImage} alt="MediCare AI Logo" className="w-full h-full object-cover" />
          </div>
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.3 }}
            className="absolute -bottom-2 -end-2 w-10 h-10 rounded-xl bg-accent shadow-medium flex items-center justify-center"
          >
            <Mic className="w-5 h-5 text-accent-foreground" />
          </motion.div>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-3xl font-display font-bold text-foreground text-center mb-3"
        >
          {t("appName")}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="text-muted-foreground text-center text-base max-w-xs mb-10"
        >
          {t("appTagline")}
        </motion.p>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="w-full max-w-sm space-y-3"
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + index * 0.1, duration: 0.4 }}
              className="flex items-center gap-4 p-4 bg-card rounded-2xl shadow-soft"
            >
              <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground text-sm">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground text-xs">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      {/* CTA Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9, duration: 0.5 }}
        className="px-6 pb-8"
      >
        <Button
          variant="hero"
          size="xl"
          className="w-full"
          onClick={onGetStarted}
        >
          {t("getStarted")}
        </Button>
        <p className="text-center text-xs text-muted-foreground mt-4">
          {t("termsAgreement")}
        </p>
      </motion.div>
    </div>
  );
}
