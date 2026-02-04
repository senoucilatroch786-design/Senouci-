import { MapPin, Navigation, Loader2, AlertCircle, Signal } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/LanguageContext";
import { cn } from "@/lib/utils";

interface LocationStatusProps {
  userLocation: [number, number] | null;
  nearestFacilityName: string | null;
  nearestFacilityDistance: string | null;
  nearestFacilityLat?: number;
  nearestFacilityLng?: number;
  accuracy: "high" | "medium" | "low" | null;
  isLoading: boolean;
  error: string | null;
  onRefresh: () => void;
  compact?: boolean;
}

export function LocationStatus({
  userLocation,
  nearestFacilityName,
  nearestFacilityDistance,
  nearestFacilityLat,
  nearestFacilityLng,
  accuracy,
  isLoading,
  error,
  onRefresh,
  compact = false,
}: LocationStatusProps) {
  const { t, isRTL } = useLanguage();

  const getAccuracyColor = () => {
    switch (accuracy) {
      case "high": return "text-success";
      case "medium": return "text-warning";
      case "low": return "text-destructive";
      default: return "text-muted-foreground";
    }
  };

  const getAccuracyLabel = () => {
    switch (accuracy) {
      case "high": return t("highAccuracy");
      case "medium": return t("mediumAccuracy");
      case "low": return t("lowAccuracy");
      default: return "";
    }
  };

  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-2 px-3 py-2 bg-primary/10 rounded-lg"
        dir={isRTL ? "rtl" : "ltr"}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
        ) : error ? (
          <AlertCircle className="w-4 h-4 text-destructive" />
        ) : (
          <MapPin className="w-4 h-4 text-primary" />
        )}
        
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <span className="text-xs text-muted-foreground">{t("findingLocation")}</span>
          ) : error ? (
            <span className="text-xs text-destructive truncate">{error}</span>
          ) : nearestFacilityName ? (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-foreground truncate">{nearestFacilityName}</span>
              <span className="text-xs text-primary bg-primary/20 px-1.5 py-0.5 rounded flex-shrink-0">
                {nearestFacilityDistance}
              </span>
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">{t("locationReady")}</span>
          )}
        </div>

        {accuracy && !isLoading && !error && (
          <Signal className={cn("w-3 h-3 flex-shrink-0", getAccuracyColor())} />
        )}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-primary/10 border border-primary/20 rounded-xl p-4"
      dir={isRTL ? "rtl" : "ltr"}
    >
      <div className="flex items-start gap-3">
        <div className={cn(
          "w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0",
          error ? "bg-destructive/20" : "bg-primary/20"
        )}>
          {isLoading ? (
            <Loader2 className="w-6 h-6 text-primary animate-spin" />
          ) : error ? (
            <AlertCircle className="w-6 h-6 text-destructive" />
          ) : (
            <MapPin className="w-6 h-6 text-primary" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <p className="text-sm font-medium text-foreground">{t("findingLocation")}</p>
                <p className="text-xs text-muted-foreground mt-1">{t("pleaseWait")}</p>
              </motion.div>
            ) : error ? (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <p className="text-sm font-medium text-destructive">{t("locationError")}</p>
                <p className="text-xs text-muted-foreground mt-1">{error}</p>
              </motion.div>
            ) : (
              <motion.div
                key="success"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-xs text-muted-foreground">{t("nearestFacility")}</p>
                  {accuracy && (
                    <span className={cn("flex items-center gap-1 text-xs", getAccuracyColor())}>
                      <Signal className="w-3 h-3" />
                      {getAccuracyLabel()}
                    </span>
                  )}
                </div>
                
                {nearestFacilityName ? (
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-foreground">
                      {nearestFacilityName}
                    </p>
                    <span className="text-xs text-primary bg-primary/20 px-2 py-0.5 rounded-full">
                      {nearestFacilityDistance} {t("away")}
                    </span>
                  </div>
                ) : userLocation ? (
                  <p className="text-sm text-foreground">
                    {userLocation[0].toFixed(5)}, {userLocation[1].toFixed(5)}
                  </p>
                ) : null}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {nearestFacilityLat && nearestFacilityLng && !isLoading && !error && (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              asChild
            >
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${nearestFacilityLat},${nearestFacilityLng}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Navigation className="w-4 h-4" />
                <span className="hidden sm:inline">{t("directions")}</span>
              </a>
            </Button>
          )}
          
          <Button
            variant="ghost"
            size="icon"
            onClick={onRefresh}
            disabled={isLoading}
          >
            <Loader2 className={cn("w-4 h-4", isLoading && "animate-spin")} />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
